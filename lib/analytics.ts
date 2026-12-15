// ============================================================================
// Lead conversion events for GA4 and the OpenAI Ads pixel. The tags are
// components/Analytics.tsx and components/OpenAIPixel.tsx; when either is not
// configured its global never exists and that half is a no-op.
// ============================================================================

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    oaiq?: (...args: unknown[]) => void;
  }
}

/** The forms whose successful submission counts as a lead. */
export type LeadForm =
  | 'contact'
  | 'webinar'
  | 'path_quiz'
  | 'usa_assessment'
  | 'startup_work_permit'
  | 'pnp_assessment'
  | 'team_match';

/**
 * Records a successful lead-form submission: GA4's generate_lead, and OpenAI's
 * lead_created with the event id the server action already sent through the
 * Conversions API (lib/openaiAds.ts), so OpenAI counts it once.
 */
export function trackLead(form: LeadForm, locale: string, eventId?: string, source?: { from: string; route: string } | null): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'generate_lead', { form_name: form, locale, ...(source ? { lead_from: source.from, lead_route: source.route } : {}) });
  }
  if (typeof window.oaiq === 'function' && eventId) {
    window.oaiq('measure', 'lead_created', { type: 'customer_action' }, { event_id: eventId });
  }
}

export type AppPromptEvent = 'app_prompt_shown' | 'app_prompt_click' | 'app_prompt_dismiss';

/** The phone "get the app" prompts: the article card and the bottom bar (lib/app-prompt.ts). */
export function trackAppPrompt(
  event: AppPromptEvent,
  params: { platform: 'ios' | 'android'; locale: string; browser: 'in_app' | 'standard'; placement?: 'article' | 'bar' },
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', event, { placement: 'article', ...params });
}

/**
 * The partner page (/partners). Google's booking iframe is cross-origin, so a
 * completed booking cannot be seen from here: these events measure intent
 * (CTA clicks, the calendar opened, the fallbacks used), not bookings.
 */
export type PartnerEvent =
  | 'partner_cta_click'
  | 'partner_calendar_open'
  | 'partner_calendar_new_tab'
  | 'partner_contact_click';

/** Where the click happened. 'cta' = the calendar was opened by a Book button elsewhere on the page. */
export type PartnerPlacement = 'hero' | 'sticky' | 'final' | 'booking' | 'cta';

export function trackPartner(
  event: PartnerEvent,
  params: { locale: string; placement: PartnerPlacement; channel?: 'email' | 'telegram' },
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', event, { ...params, page_type: 'partners' });
}

/**
 * The pricing page (/pricing). pricing_cta_click carries the route group's
 * key as route_key ('hero' / 'final' for the page-level buttons); the
 * readiness link also carries it as utm_content.
 */
export type PricingEvent = 'pricing_cta_click' | 'pricing_faq_open' | 'pricing_partner_click';

export function trackPricing(
  event: PricingEvent,
  params: { locale: string; route_key?: string; faq_question?: string },
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', event, { ...params, page_type: 'pricing' });
}

/**
 * The v2 FAQ hub (spec 23 §8): a search's result count (never the query
 * text, which can carry personal detail), an opened answer, a copied link.
 */
export function trackFaq(event: 'faq_search' | 'faq_open' | 'faq_copy_link', params: { results?: number; id?: string }): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', event, { ...params, locale: 'fa', page_type: 'faq' });
}

/**
 * A click on a header, drawer or footer link. GA4 enhanced measurement only
 * sees outbound links, so internal menu use was invisible before this.
 */
export function trackNav(params: {
  locale: string;
  area: 'header' | 'mega' | 'drawer' | 'footer' | 'cta' | 'page';
  label: string;
  href: string;
}): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'nav_click', {
    locale: params.locale,
    nav_area: params.area,
    link_text: params.label,
    link_url: params.href,
  });
}

/**
 * /fa/destinations: two destinations put side by side. Only the two atlas
 * keys (e.g. 'denmark', 'finland') are sent — never the search text.
 */
export function trackDestinationsCompare(first: string, second: string): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'destinations_compare', { locale: 'fa', first, second });
}

/**
 * /fa/book-meeting (spec 08 §8). Booking intent only: the booking itself
 * happens inside Google's frame and is never seen here, so no lead event.
 * No personal data: event name, locale, placement, channel.
 */
export type BookingEvent =
  | 'booking_calendar_open'
  | 'booking_calendar_new_tab'
  | 'booking_contact_click'
  // Own booking (spec 19-1 phase 2). Step numbers and outcomes only: never a name, email, number, time or answer.
  | 'booking_step'
  | 'booking_confirmed'
  | 'booking_failed'
  | 'booking_fallback'
  | 'booking_cancelled';
export type BookingChannel = 'telegram' | 'whatsapp' | 'phone' | 'email' | 'youtube';

export function trackBooking(
  event: BookingEvent,
  params: { locale: string; placement: string; channel?: BookingChannel; step?: number; reason?: 'taken' | 'failed' | 'slots' | 'off' | 'rate' | 'exists' | 'closed' | 'pending' },
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', event, { ...params, page_type: 'book_meeting' });
}

/**
 * The Persian tools section (spec design/silk-road/specs/tools.md §6): a click
 * on a tool card, and a tool reaching a result. No personal data and no
 * answers: the tool, where the card sat, and the link.
 */
export type ToolPlacement = 'guide' | 'article' | 'which-path' | 'hub' | 'checker' | 'booking';

export function trackToolCard(params: { tool: string; placement: ToolPlacement; href: string }): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'tool_card_click', { locale: 'fa', tool: params.tool, placement: params.placement, link_url: params.href });
}

export function trackToolResult(tool: string): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'tool_result', { locale: 'fa', tool });
}
