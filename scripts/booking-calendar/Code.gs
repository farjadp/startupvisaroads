/**
 * VisaRoads own booking → Google Calendar (spec 19-1 phase 2, option B1).
 *
 * The site (lib/booking/calendar.ts) calls this web app with three actions:
 *   freebusy  { from, to }                    → { ok, busy: [{ start, end }] }
 *   create    { start, end, title, description, email, name, guests?, requestId }
 *             guests: more emails on the same event (the visitor's invitees and the team), at most 13
 *                                             → { ok, status: 'created' | 'exists' | 'taken', eventId, meetUrl }
 *   cancel    { eventId }                     → { ok, status: 'cancelled' | 'gone' }
 *   purge     { eventId }                     → { ok, status: 'purged' | 'gone' }   (no emails)
 *   lookup    { requestId }                   → { ok, status: 'found' | 'none', eventId, meetUrl }
 * meetUrl is the event's Google Meet link (hangoutLink) when Google has made
 * it; the site stores it for the Telegram notices and reminders.
 * Every call carries the shared SECRET. The event gets a Google Meet link and
 * the visitor as guest; sendUpdates 'all' makes GOOGLE send the invitation
 * (and the cancellation) email, so the site needs no mail service.
 *
 * Deployment steps: docs/engineering/booking-calendar.md. In short, as the
 * account that owns the consultation calendar:
 *   1. New Apps Script project, paste this file.
 *   2. Services (+) → "Google Calendar API" (identifier: Calendar).
 *   3. Run setup() once and authorise. Copy SECRET from Project Settings →
 *      Script properties into BOOKING_CALENDAR_SECRET on Cloud Run.
 *   4. Deploy → New deployment → Web app; Execute as: Me; Who has access:
 *      Anyone. Copy the /exec URL into BOOKING_CALENDAR_URL.
 *
 * Optional script property BUSY_CALENDARS: extra calendar ids (comma
 * separated) whose busy times also block slots, e.g. a personal calendar
 * shared with this account. Events are always created on CALENDAR_ID.
 */

var CALENDAR_ID = 'primary';
var MAX_RANGE_DAYS = 100;

function doPost(e) {
  var body;
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'unauthorized' });
  }
  // The secret is checked before any other work, in constant time.
  var secret = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!secret || !sameSecret_(String(body.secret || ''), secret)) return json_({ ok: false, error: 'unauthorized' });
  try {
    switch (body.action) {
      case 'freebusy':
        return json_(freeBusy_(body.from, body.to));
      case 'create':
        return json_(create_(body));
      case 'cancel':
        return json_(cancel_(String(body.eventId || '')));
      case 'purge':
        return json_(purge_(String(body.eventId || '')));
      case 'lookup':
        return json_(lookup_(String(body.requestId || '')));
      default:
        return json_({ ok: false, error: 'unknown action' });
    }
  } catch (err) {
    // Never hand the error text back: it can carry the guest's email. The editor's Executions log keeps the type only.
    console.error('booking bridge error: ' + (err && err.name ? err.name : 'Error'));
    return json_({ ok: false, error: 'error' });
  }
}

/** Compares SHA-256 digests byte by byte, without an early exit. */
function sameSecret_(given, expected) {
  var a = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, given, Utilities.Charset.UTF_8);
  var b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, expected, Utilities.Charset.UTF_8);
  var diff = a.length ^ b.length;
  for (var i = 0; i < a.length && i < b.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function calendars_() {
  var extra = PropertiesService.getScriptProperties().getProperty('BUSY_CALENDARS') || '';
  var ids = [CALENDAR_ID];
  extra.split(',').forEach(function (id) {
    id = id.trim();
    if (id && ids.indexOf(id) < 0) ids.push(id);
  });
  return ids;
}

function freeBusy_(from, to) {
  var a = new Date(from);
  var b = new Date(to);
  if (isNaN(a) || isNaN(b) || b <= a || b - a > MAX_RANGE_DAYS * 864e5) return { ok: false, error: 'bad range' };
  var ids = calendars_();
  var res = Calendar.Freebusy.query({
    timeMin: a.toISOString(),
    timeMax: b.toISOString(),
    items: ids.map(function (id) { return { id: id }; }),
  });
  var busy = [];
  ids.forEach(function (id) {
    var cal = res.calendars && res.calendars[id];
    if (!cal) return;
    if (cal.errors && cal.errors.length) throw new Error('freebusy error on ' + id);
    (cal.busy || []).forEach(function (x) { busy.push({ start: x.start, end: x.end }); });
  });
  return { ok: true, busy: busy };
}

function create_(b) {
  var start = new Date(b.start);
  var end = new Date(b.end);
  var email = String(b.email || '').trim().toLowerCase();
  var requestId = String(b.requestId || '').trim();
  if (isNaN(start) || isNaN(end) || end <= start || end - start > 4 * 36e5) return { ok: false, error: 'bad time' };
  if (start.getTime() < Date.now()) return { ok: false, error: 'past' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[A-Za-z0-9_-]{16,64}$/.test(requestId)) return { ok: false, error: 'bad input' };

  // One booking at a time: the free/busy check and the insert must not interleave.
  // Wait at most 8 s, well inside the site's 30 s: a busy lock is a clean "try again", never a lost answer.
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, error: 'busy' };
  try {
    // Retry of the same request → the event it already made.
    var prior = Calendar.Events.list(CALENDAR_ID, {
      privateExtendedProperty: 'vrRequest=' + requestId,
      timeMin: new Date(start.getTime() - 864e5).toISOString(),
      timeMax: new Date(end.getTime() + 864e5).toISOString(),
      showDeleted: false,
    });
    if (prior.items && prior.items.length) return { ok: true, status: 'exists', eventId: prior.items[0].id, meetUrl: prior.items[0].hangoutLink || undefined };

    var fb = freeBusy_(start.toISOString(), end.toISOString());
    if (fb.busy.some(function (x) { return new Date(x.start) < end && start < new Date(x.end); })) {
      return { ok: true, status: 'taken' };
    }

    var event = Calendar.Events.insert(
      {
        summary: String(b.title || 'VisaRoads').slice(0, 200),
        description: String(b.description || '').slice(0, 2000),
        start: { dateTime: start.toISOString() },
        end: { dateTime: end.toISOString() },
        attendees: [{ email: email, displayName: cleanName_(b.name) || undefined }].concat(extraGuests_(b.guests, email)),
        guestsCanSeeOtherGuests: false,
        guestsCanInviteOthers: false,
        guestsCanModify: false,
        reminders: { useDefault: true },
        conferenceData: { createRequest: { requestId: requestId, conferenceSolutionKey: { type: 'hangoutsMeet' } } },
        extendedProperties: { private: { vrRequest: requestId, source: 'visaroads-booking' } },
      },
      CALENDAR_ID,
      { conferenceDataVersion: 1, sendUpdates: 'all' }
    );
    return { ok: true, status: 'created', eventId: event.id, meetUrl: event.hangoutLink || undefined };
  } finally {
    lock.releaseLock();
  }
}

/** More guests (15 Dec 2026): valid, distinct emails only, never the visitor twice, at most 13. */
function extraGuests_(list, visitor) {
  if (!Array.isArray(list)) return [];
  var seen = {};
  seen[visitor] = true;
  var out = [];
  for (var i = 0; i < list.length && out.length < 13; i++) {
    var g = String(list[i] || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g) || seen[g]) continue;
    seen[g] = true;
    out.push({ email: g });
  }
  return out;
}

/** Letters, marks, spaces and . ' - only, first and last word, 80 characters: the site already checks; this is the second lock. */
function cleanName_(raw) {
  var words = String(raw || '')
    .replace(/[^\p{L}\p{M}\u200c .'\-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(function (w) { return w; });
  var name = words.length > 1 ? words[0] + ' ' + words[words.length - 1] : words[0] || '';
  return name.slice(0, 80);
}

/** End of retention: delete a booking event without telling anyone (the meeting is long past). */
function purge_(eventId) {
  if (!/^[a-v0-9_]{5,1024}$/i.test(eventId)) return { ok: false, error: 'bad id' };
  var event;
  try {
    event = Calendar.Events.get(CALENDAR_ID, eventId);
  } catch (err) {
    return { ok: true, status: 'gone' };
  }
  var props = (event.extendedProperties && event.extendedProperties.private) || {};
  if (props.source !== 'visaroads-booking') return { ok: false, error: 'not a booking event' };
  if (event.status === 'cancelled') return { ok: true, status: 'gone' };
  Calendar.Events.remove(CALENDAR_ID, eventId, { sendUpdates: 'none' });
  return { ok: true, status: 'purged' };
}

/** The event a create request made, found by its requestId (a lost answer is resolved with this). */
function lookup_(requestId) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(requestId)) return { ok: false, error: 'bad input' };
  var found = Calendar.Events.list(CALENDAR_ID, { privateExtendedProperty: 'vrRequest=' + requestId, showDeleted: false, maxResults: 1 });
  if (found.items && found.items.length) return { ok: true, status: 'found', eventId: found.items[0].id, meetUrl: found.items[0].hangoutLink || undefined };
  return { ok: true, status: 'none' };
}

function cancel_(eventId) {
  if (!/^[a-v0-9_]{5,1024}$/i.test(eventId)) return { ok: false, error: 'bad id' };
  var event;
  try {
    event = Calendar.Events.get(CALENDAR_ID, eventId);
  } catch (err) {
    return { ok: true, status: 'gone' };
  }
  // Only events this script made can be cancelled through it.
  var props = (event.extendedProperties && event.extendedProperties.private) || {};
  if (props.source !== 'visaroads-booking') return { ok: false, error: 'not a booking event' };
  if (event.status === 'cancelled') return { ok: true, status: 'gone' };
  Calendar.Events.remove(CALENDAR_ID, eventId, { sendUpdates: 'all' });
  return { ok: true, status: 'cancelled' };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Run once from the editor. Creates SECRET if missing (never logs it), and
 * reads free/busy for the next day so the Calendar scope is granted.
 */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var secret = props.getProperty('SECRET');
  if (!secret) {
    secret = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    props.setProperty('SECRET', secret);
  }
  var now = new Date();
  var fb = freeBusy_(now.toISOString(), new Date(now.getTime() + 864e5).toISOString());
  Logger.log('Calendar access OK: ' + fb.busy.length + ' busy period(s) in the next day.');
  // The secret is never written to the log: read it in Project Settings → Script properties → SECRET.
  Logger.log('SECRET is set. Copy it from Project Settings → Script properties into BOOKING_CALENDAR_SECRET.');
}

/** Editor-only check: books, then cancels, a slot 3 days out. Replace the address with your own second address first. */
function testCreateAndCancel() {
  var start = new Date(Date.now() + 3 * 864e5);
  start.setUTCMinutes(0, 0, 0);
  var r = create_({
    start: start.toISOString(),
    end: new Date(start.getTime() + 36e5).toISOString(),
    title: 'VisaRoads booking test',
    description: 'test',
    email: 'your-second-address@example.com',
    name: 'Test',
    requestId: 'editor-test-' + Utilities.getUuid().replace(/-/g, ''),
  });
  Logger.log(JSON.stringify(r));
  if (r.eventId) Logger.log(JSON.stringify(cancel_(r.eventId)));
}
