// ============================================================================
// content/en/booking.ts
// NEW ENGLISH COPY, mirrors content/fa/booking.ts. Our own booking flow on
// /en/book-meeting (spec 19-1 phase 2), in the same shape as the Persian
// `flow`, `ZONE_NAMES`, `COMMON_ZONES` and `meetApps`, plus the page labels
// (same keys as `bookingLabels` in content/fa/silk-road-labels.ts).
// Facts come from the Persian flow (60-minute free Google Meet session, up to
// five companions, Telegram reminders a day and an hour before, retention
// months from config, recording notice) and the live English page
// (BookMeetingEn: welcome, privacy, free session, reminders, checklist,
// partners). No prices, no new claims. Client-safe: no content imports.
// ============================================================================
import type { flow as faFlow, meetApps as faMeetApps } from '../fa/booking';
import type { bookingLabels as faBookingLabels } from '../fa/silk-road-labels';

/** The Persian copy's shape with every literal widened to string (functions keep their parameters). */
export type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Widen<R>
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { [K in keyof T]: Widen<T[K]> }
        : T;

export type FlowCopy = Widen<typeof faFlow>;
export type MeetAppsCopy = Widen<typeof faMeetApps>;
export type BookingLabelsCopy = Widen<typeof faBookingLabels>;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const flow: FlowCopy = {
  railLabel: 'Шаги записи',
  steps: ['Несколько коротких вопросов', 'Время встречи', 'Ваши данные', 'Проверка и подтверждение'],
  stepShort: ['Вопросы', 'Время', 'Данные', 'Подтверждение'],
  stepDone: 'done',
  stepN: (i: number) => `Шаг ${i}`,
  stepOf: (i: number, n: number) => `Шаг ${i} из ${n}`,
  stepCurrent: 'Текущий шаг',
  railLocked: 'Сначала завершите предыдущий шаг',
  /** Under the rail until step 4: the booking is made only by the last button. */
  confirmReminder: 'Обратите внимание: сессия считается забронированной только после нажатия «Подтвердить и записаться» на последнем шаге.',
  notice: 'Эта сессия — первичная оценка; она не гарантирует получение визы или зачисление.',
  back: 'Назад',
  prevStep: 'Предыдущий шаг',

  intake: {
    title: 'Несколько коротких вопросов',
    lead: 'Три вопроса, по одному нажатию на каждый. Так сессия с первой минуты будет посвящена именно вашей ситуации.',
    counter: (i: number, n: number) => `Вопрос ${i} из ${n}`,
    route: 'Какое направление интересует вас больше всего?',
    doorTitle: 'Для кого эта сессия?',
    doorPerson: 'Для меня',
    doorPersonDetail: 'Основатель или специалист — для моего собственного маршрута',
    doorBusiness: 'Для моего бизнеса',
    doorBusinessDetail: 'Консультант, агентство, акселератор или компания (B2B)',
    b2bRoute: 'Какие направления чаще всего интересуют ваших клиентов или команду?',
    b2bStage: 'Какой у вас бизнес?',
    b2bTopic: 'О чём вы хотите поговорить?',
    moreRoutes: 'Другие направления',
    moreRoutesCount: (n: number) => plural(n, 'другое направление', 'других направлений'),
    stage: 'Что лучше всего описывает вас сейчас?',
    answersLabel: 'Ваши ответы',
    change: 'Изменить',
    noteLabel: 'Что вы хотели бы сообщить нам до сессии?',
    optional: 'optional',
    noteHint: 'Не указывайте номера паспортов, финансовые данные и личные документы. Этот текст остаётся только у нас.',
    noteCount: (n: number) => `${n} из 1 000 символов`,
    next: 'Далее: выбор времени',
    prefilled: (title: string) =>
      title ? `Ваши ответы взяты из оценки маршрута (${title}). При необходимости измените их.` : 'Ваши ответы взяты из оценки маршрута. При необходимости измените их.',
  },

  time: {
    title: 'Выберите время встречи',
    lead: 'Бесплатная онлайн-сессия на 60 минут в Google Meet.',
    zoneLabel: 'Ваш часовой пояс',
    /** Followed by the zone's name: "Times shown in Toronto". */
    zoneLine: 'Время показано по поясу',
    nowThere: (t: string) => `сейчас ${t}`,
    zoneChange: 'Изменить',
    attendTitle: 'С кем вы встретитесь',
    attendSure: 'На сессии',
    attendMaybe: 'Может присоединиться',
    attendNote: 'В зависимости от вашего маршрута и вопроса к сессии может присоединиться один из этих менторов.',
    linkedin: 'LinkedIn',
    prevWeek: 'Предыдущая неделя',
    nextWeek: 'Следующая неделя',
    weekRange: (a: string, b: string) => `${a} – ${b}`,
    zoneHint: 'Время показано в этом поясе. Если его изменить, встреча не сдвинется — изменится только отображение времени.',
    zoneCommon: 'Популярные',
    zoneAll: 'Все часовые пояса',
    daysLabel: 'Дни',
    daysHint: 'Используйте клавиши со стрелками, чтобы переходить между днями.',
    dayFree: (n: number) => `${plural(n, 'свободный интервал', 'свободных интервалов')}`,
    dayFull: 'full',
    dayOff: 'closed',
    emptyOff: 'В этот день мы не работаем, сессий нет.',
    dayToday: 'Сегодня',
    slotsLabel: (day: string) => `Свободное время на ${day}`,
    slotEnd: (t: string) => `до ${t}`,
    nextDay: (day: string) => `Первый свободный день: ${day}`,
    empty: 'В этот день нет свободного времени.',
    emptyWindow: 'В ближайшие дни свободного времени не осталось. Напишите нам в Telegram, и мы договоримся о времени.',
    loading: 'Загружаем свободное время',
    error: 'Не удалось загрузить время.',
    errorLead: 'Не удалось связаться с календарём. Попробуйте ещё раз или запишитесь через Telegram или WhatsApp.',
    retry: 'Попробовать ещё раз',
    useGoogle: 'Записаться другим способом',
    chosen: (when: string) => `Выбранное время: ${when}`,
    toronto: (when: string) => `Время в Торонто: ${when}`,
    clocksLabel: 'Время сессии в двух часовых поясах',
    yourTime: 'Ваше время',
    teamTime: 'Наша команда',
    sameZone: 'Совпадает с поясом нашей команды',
    day: 'day',
    night: 'night',
    zoneCheck: 'Будете в другом месте во время звонка? Измените часовой пояс.',
    pickFirst: 'Сначала выберите время.',
    next: 'Далее: ваши данные',
  },

  details: {
    title: 'Ваши данные',
    lead: 'Чтобы отправить приглашение и организовать эту сессию.',
    required: 'required',
    name: 'Полное имя',
    email: 'Эл. почта',
    emailHint: 'На этот адрес придёт приглашение Google со ссылкой на встречу.',
    phone: 'Номер телефона',
    phoneHint: 'Выберите страну и введите номер без ведущего нуля, например 416 555 0123',
    country: 'Country code',
    emailTypo: (s: string) => `Вы имели в виду ${s}?`,
    emailTypoUse: 'Да, использовать этот адрес',
    guests: 'Другие участники сессии (необязательно)',
    guestsHint: 'Если к сессии присоединится сооснователь или другой член команды, добавьте его адрес эл. почты — приглашение Google придёт и ему. Не более 5 человек.',
    guestN: (n: number) => `Участник ${n} — адрес эл. почты`,
    guestAdd: 'Добавить участника',
    guestRemove: (n: number) => `Удалить участника ${n}`,
    guestsFull: 'Не более 5 участников.',
    recordingTitle: 'Сессия записывается',
    recording:
      'Мы записываем сессию, чтобы потом к ней вернуться. Мы не публикуем запись без разрешения всех участников и никому её не передаём. Ваша конфиденциальность соблюдается.',
    whatsappSame: 'Мой номер WhatsApp совпадает с номером телефона',
    whatsapp: 'Номер WhatsApp',
    telegram: 'Имя пользователя в Telegram',
    telegramHint: 'Введите только имя пользователя, без @. После записи вы получите в Telegram чек-лист к сессии.',
    consent: 'Я согласен(-на), что VisaRoads Inc. хранит информацию из этой формы только для организации этой сессии и связи со мной.',
    /** Names every recipient (security review M3): Google, Telegram, Resend. */
    privacy: (months: number) =>
      `Часть ваших данных получают следующие сервисы: Google (Calendar и Meet) — ваше имя, адрес эл. почты и адреса других участников, чтобы создать встречу и отправить приглашение; Telegram передаёт вашу запись в чат нашей команды со всем, что вы ввели, включая контакты и примечание; Resend, наш почтовый сервис, — ваше имя и адрес эл. почты, если мы отправляем письмо с подтверждением. Ваши данные хранятся ${plural(months, 'month', 'months')} после сессии, затем удаляются.`,
    privacyLink: 'Политика конфиденциальности',
    next: 'Далее: проверка',
    errorsTitle: 'Пожалуйста, исправьте',
  },

  errors: {
    name: 'Укажите полное имя буквами, без цифр и символов.',
    email: 'Введите действительный адрес эл. почты, например name@gmail.com',
    emailFake: 'Этот адрес похож на временный или недействительный. Укажите адрес, который вы действительно проверяете: на него придёт приглашение на встречу.',
    guests: "Проверьте адреса участников: настоящие адреса, без повторов и не ваш собственный.",
    phone: 'Введите номер с кодом страны, например +1 416 555 0123',
    whatsapp: 'Введите номер WhatsApp с кодом страны или отметьте «совпадает с номером телефона».',
    telegram: 'Имя пользователя в Telegram — от 5 до 32 латинских букв и цифр, например username',
    consent: 'Чтобы записаться, нужно согласиться на хранение этой информации.',
    note: 'Примечание может содержать не более 1 000 символов.',
    route: 'Выберите направление.',
    stage: 'Выберите вашу ситуацию.',
    horizon: 'Выберите сроки.',
    start: 'Выберите время встречи ещё раз.',
    tz: 'Выберите часовой пояс ещё раз.',
  },

  review: {
    title: 'Проверка и подтверждение',
    lead: 'Проверьте всё в последний раз. После подтверждения встреча будет создана в календаре, и Google отправит приглашение.',
    passLabel: 'Черновик билета',
    notBooked: 'Ещё не забронировано',
    barHint: 'Остался один шаг: подтвердите запись на сессию.',
    zoneMismatch: (country: string, zone: string) =>
      `Ваш номер телефона — из страны ${country}, но время показано по поясу ${zone}. Если во время звонка вы будете в стране ${country}, измените часовой пояс.`,
    zoneSwitch: (zone: string) => `Показать по поясу ${zone} (местное время)`,
    zonePick: 'Выберите часовой пояс',
    zoneKeep: 'Всё верно',
    b2bKind: 'Вид бизнеса',
    b2bTopic: 'Тема',
    when: 'Время',
    zone: 'Часовой пояс',
    who: 'Имя',
    email: 'Эл. почта',
    phone: 'Телефон',
    whatsapp: 'WhatsApp',
    telegram: 'Telegram',
    guests: 'Участники',
    route: 'Направление',
    stage: 'Ситуация',
    horizon: 'Сроки',
    note: 'Примечание',
    none: '—',
    changeTime: 'Изменить время',
    changeDetails: 'Изменить данные',
    changeAnswers: 'Изменить ответы',
    confirm: 'Подтвердить и записаться',
    submitting: 'Запись…',
    taken: 'Это время только что заняли; выберите, пожалуйста, другое.',
    failedTitle: 'Запись не прошла',
    failed: 'Встреча не создана, ничего не сохранено. Попробуйте ещё раз или напишите нам в Telegram.',
    rate: 'Слишком много запросов. Попробуйте через несколько минут.',
    invalid: 'Нужно кое-что исправить.',
    pendingTitle: 'Календарь долго не отвечал',
    pending:
      'Пока неизвестно, создана ли встреча. Если в течение нескольких минут придёт приглашение Google, значит, создана. Можно снова нажать «Подтвердить и записаться» — вторая встреча не будет создана.',
    existsTitle: 'На этот адрес уже забронировано несколько сессий',
    exists:
      'Для этого адреса достигнут лимит предстоящих сессий. Чтобы записаться ещё раз, отмените одну из них по ссылке «Отменить или перенести» в её приглашении Google или напишите нам в Telegram.',
  },

  done: {
    sub: 'Билет на сессию',
    title: 'Ваша сессия забронирована',
    lead: 'Приглашение Google со ссылкой на встречу отправлено на вашу эл. почту.',
    ref: 'Номер записи',
    date: 'Дата',
    time: 'Время',
    zone: 'Часовой пояс',
    length: 'Длительность',
    lengthValue: '60 минут · Google Meet',
    meet: 'Ссылка на встречу — в приглашении Google.',
    spam: 'Если письмо не придёт в течение нескольких минут, проверьте папку «Спам» или сообщите нам в Telegram.',
    ics: 'Добавить в календарь',
    icsHint: 'Файл .ics для календаря на телефоне или компьютере',
    manage: 'Отменить или перенести',
    manageHint: 'Эта ссылка есть и в приглашении. По ней можно отменить сессию и выбрать новое время.',
    stub: 'До встречи',
  },

  manage: {
    title: 'Управление записью',
    loading: 'Открываем вашу запись',
    invalid: 'Ссылка недействительна или скопирована не полностью. Напишите нам в Telegram, и мы поможем.',
    cancelled: 'Эта сессия отменена.',
    past: 'Время этой сессии прошло.',
    cancel: 'Отменить сессию',
    cancelConfirm: 'Отменить сессию? Приглашение Google тоже будет отменено, и это действие нельзя отменить.',
    cancelYes: 'Да, отменить',
    cancelNo: 'Нет, оставить',
    cancelling: 'Отмена…',
    cancelledNow: 'Сессия отменена. Google пришлёт вам письмо об отмене.',
    cancelFailed: 'Отмена не прошла. Попробуйте ещё раз или сообщите нам в Telegram.',
    rebook: 'Записаться на новое время',
    when: (date: string, time: string) => `${date}, ${time}`,
    hello: (name: string) => (name ? `${name}, ваша запись:` : 'Ваша запись:'),
    close: 'Закрыть',
    timeRange: (a: string, b: string) => `${a} – ${b}`,
    stateBooked: 'Забронировано',
    stateCancelled: 'Отменено',
    statePast: 'Прошло',
  },

  closed: {
    title: 'Онлайн-запись на сегодня заполнена',
    lead: 'Онлайн-запись на сегодня достигла лимита. Напишите нам в Telegram, и мы договоримся о времени, или вернитесь завтра.',
    telegram: 'Написать в Telegram',
  },

  unavailable: {
    title: 'Онлайн-запись временно недоступна',
    lead: 'Напишите нам в Telegram или WhatsApp, и мы вместе подберём время.',
    telegram: 'Написать в Telegram',
    whatsapp: 'Написать в WhatsApp',
  },

  telegram: {
    checklistTitle: 'Получите чек-лист к сессии в Telegram',
    checklistFor: (handle: string) => `Для @${handle}: нажмите кнопку и отправьте нашему боту «Start». До этого Telegram не позволяет боту писать вам.`,
    button: 'Напоминания в Telegram',
    hint: 'Там бот подтвердит сессию и напомнит о ней за день и за час.',
    emailLine: 'Чтобы получать напоминания в Telegram, откройте эту ссылку и нажмите «Start»:',
    icsLine: 'Напоминания в Telegram:',
  },

  noscript: 'Для записи на этой странице нужен JavaScript. Без него напишите нам в Telegram или WhatsApp, чтобы договориться о времени.',
  eventTitle: (ref: string) => `Консультация VisaRoads · ${ref}`,
};

/** English names for the common zones in the select (the rest show their IANA id). Same keys as the Persian list. */
export const ZONE_NAMES: Record<string, string> = {
  'America/Toronto': 'Торонто',
  'America/Vancouver': 'Ванкувер',
  'America/Montreal': 'Монреаль',
  'America/Halifax': 'Галифакс',
  'America/Edmonton': 'Эдмонтон',
  'America/New_York': 'Нью-Йорк',
  'America/Los_Angeles': 'Лос-Анджелес',
  'Europe/London': 'Лондон',
  'Europe/Amsterdam': 'Амстердам',
  'Europe/Copenhagen': 'Копенгаген',
  'Europe/Berlin': 'Берлин',
  'Europe/Paris': 'Париж',
  'Europe/Madrid': 'Мадрид',
  'Europe/Rome': 'Рим',
  'Europe/Stockholm': 'Стокгольм',
  'Europe/Helsinki': 'Хельсинки',
  'Europe/Tallinn': 'Таллин',
  'Europe/Istanbul': 'Стамбул',
  'Asia/Dubai': 'Дубай',
  'Asia/Tehran': 'Тегеран',
  'Asia/Baku': 'Баку',
  'Asia/Yerevan': 'Ереван',
  'Asia/Tbilisi': 'Тбилиси',
  'Australia/Sydney': 'Сидней',
};

/** Shown first in the select: Toronto (our business zone) and the North American zones, then Europe and the rest. */
export const COMMON_ZONES = Object.keys(ZONE_NAMES);

/** After booking: get Google Meet ready. */
export const meetApps: MeetAppsCopy = {
  title: 'Подготовьте Google Meet заранее',
  hint: 'На телефоне нужно приложение Google Meet; на компьютере достаточно браузера.',
  ios: 'iPhone',
  android: 'Android',
  web: 'Meet в браузере',
};

/**
 * Page labels for /en/book-meeting (same keys as the Persian bookingLabels).
 * Welcome, privacy box, free session, reminders, checklist and help block are
 * the live English page's words (BookMeetingEn in app/[locale]/(public)/book-meeting/page.tsx).
 */
export const bookingLabels: BookingLabelsCopy = {
  h1: 'Записаться на встречу',
  crumbHome: 'Главная',
  crumb: 'Записаться на встречу',
  stepsLabel: 'Шаги записи',
  steps: ['Время встречи', 'Данные', 'Подтверждение'],
  remembered: (title: string) => `Предложенный вам маршрут: ${title}`,

  chips: ['Онлайн-встреча', 'Бесплатные встречи по 60 мин', 'Данные Google Meet придут после записи'],

  workspaceTitle: 'Выберите день и время сессии',
  clocksLabel: 'Текущее время',
  zones: [
    { id: 'Asia/Tehran', label: 'Тегеран' },
    { id: 'America/Toronto', label: 'Торонто' },
    { id: 'Europe/Helsinki', label: 'Хельсинки' },
  ],
  workingHours: 'Рабочие часы',
  clockNote: 'Время в календаре показано по часовому поясу вашего устройства.',
  frameTitle: 'Календарь записи на бесплатную консультацию',
  open: 'Открыть календарь',
  opening: 'Календарь открывается',
  tag: 'Google Calendar · открывается по нажатию',
  thirdParty: "При открытии календаря загружается страница записи Google. Google получает имя и адрес эл. почты, которые вы там вводите, чтобы создать встречу и отправить приглашение.",
  slow: 'Календарь не открывается? Откройте страницу записи в новой вкладке или запишитесь в Telegram.',
  newTab: 'Страница записи в новой вкладке',
  newWindow: '(откроется в новом окне)',
  skipFrame: 'Пропустить календарь',
  alternatives: 'Другие способы записаться',
  telegram: 'Записаться в Telegram',
  whatsapp: 'WhatsApp',

  asideTitle: 'Что происходит на сессии?',
  asideLead: 'Приходите подготовленными, и мы честно оценим вашу ситуацию и подходящий вам маршрут. Консультации проводятся на английском языке.',
  asideList: ['Бесплатно · 60 минут · онлайн в Google Meet', 'Главное — подготовка вашего бизнеса', 'Без юридических консультаций и без подачи иммиграционных документов'],
  asideAlt: 'Четыре участника команды VisaRoads на видеозвонке',
  asideFoot: 'Ещё не выбрали маршрут?',
  momentsTitle: 'Наши сессии и мероприятия',
  momentsLead: 'Большая часть нашей работы проходит онлайн; вот несколько моментов из сессий с командами и мероприятий, в которых мы участвовали.',

  ticketSub: 'После записи',
  ticketTitle: 'Вот что придёт вам на почту',
  ticketMeta: [
    { k: 'Приглашение', v: 'Из Google Calendar' },
    { k: 'Ссылка на встречу', v: 'Google Meet, внутри приглашения' },
    { k: 'Длительность', v: '60 минут' },
  ],
  ticketNotice: 'Если письмо не придёт в течение нескольких минут, проверьте папку «Спам» или сообщите нам в Telegram.',
  ticketStub: 'Этот билет вам пришлёт Google',

  welcomeTitle: 'Здравствуйте, дорогой друг.',
  welcome:
    'Спасибо за доверие. Мы сделаем всё возможное, чтобы дать ответ, который подходит вашим задачам. Собранная информация будет использоваться строго в ваших целях, и никто не будет вас беспокоить.',
  privacyBox:
    'Заверяем вас: ваша конфиденциальность — ваш самый ценный актив и для нас красная линия. Даже многие наши коллеги в Data Processors (материнской компании) не имеют доступа к этой информации.',
  freeTitle: 'Консультации бесплатны',
  free: 'За консультацию плата не взимается. Выберите время в календаре, приходите подготовленными, и мы честно оценим вашу ситуацию и подходящий вам маршрут.',
  freeItem: 'Онлайн-сессия на один час, бесплатно',
  partners: { before: 'Иммиграционные компании и партнёры: записывайтесь на ', link: 'странице для партнёров', middle: ' или пишите на ', after: '' },
  remindersTitle: 'Важные напоминания',
  reminders: [
    { k: 'Только менторство:', v: 'Мы — менторы стартапов. Мы никогда не называли себя юристами или иммиграционными агентствами.' },
    { k: 'Платформа:', v: 'Все встречи проходят на платформе Google Meet.' },
    {
      k: 'Конфиденциальность и запись:',
      v: 'Встречи записываются. Ни мы, ни вы не вправе публиковать эти встречи. Публикация без разрешения обязательно повлечёт юридические меры. Конфиденциальность всех участников строго соблюдается.',
    },
  ],
  checklistTitle: 'Ваш чек-лист для успешной встречи',
  checklist: [
    'Регулярно проверяйте почту и убеждайтесь, что письма приходят от нас.',
    'Ссылку на встречу Google пришлёт автоматически.',
    'Подключайтесь точно в выбранное время.',
    'Указывайте верную и точную информацию.',
  ],
  helpTitle: 'Нужна помощь?',
  phone: 'Телефон',
  whatsappChat: 'Написать нам в WhatsApp',
  email: 'Эл. почта',
  telegramSupport: 'Telegram',
  youtube: 'YouTube',
  webinar: 'Регистрация на вебинар',
  webinarLead: 'Предпочитаете бесплатную групповую сессию?',
};

/**
 * English captions for the shipped team photos (lib/team-photos.ts STATIC_MOMENTS, by URL).
 * Admin photos carry Persian captions: on the English page an unknown Persian caption is dropped (see momentsForEn).
 */
export const MOMENT_CAPTIONS: Record<string, string> = {
  '/img/moments/team-call.webp': "Еженедельная встреча команды менторов",
  '/img/moments/elevate-badge.webp': 'Elevate Festival, Торонто',
  '/img/moments/founders-call.webp': "Онлайн-сессия с основателями команды",
  '/img/moments/event-group.webp': 'На предпринимательском мероприятии в Канаде',
  '/img/moments/program-call.webp': "Встреча с директором программы акселератора",
  '/img/moments/studio.webp': 'Сессии проходят онлайн',
  '/img/moments/elevate-techstars.webp': 'Elevate, с руководителем Techstars Toronto',
  '/img/moments/community-event.webp': "Онлайн-мероприятие сообщества основателей",
  '/img/moments/mentors-call-2.webp': "Менторы работают над кейсом команды",
  '/img/moments/schulich-event.webp': 'Мероприятие в Schulich School of Business',
  '/img/moments/google-office.webp': "Офис Google в Торонто",
  '/img/moments/elevate-investor.webp': 'Elevate, с инвестором',
  '/img/moments/daily-call.webp': 'Ежедневная сессия с командой',
  '/img/moments/program-cohort.webp': 'Групповая сессия программы акселератора',
  '/img/moments/mentors-call.webp': 'Встреча менторов',
  '/img/moments/elevate-backdrop.webp': 'Elevate Festival',
};

/** The photos with English captions: known ones translated, other Persian captions dropped. */
export function momentsForEn<T extends { url: string; caption: string }>(photos: T[]): T[] {
  return photos.map((p) => ({ ...p, caption: MOMENT_CAPTIONS[p.url] ?? (/[؀-ۿ]/.test(p.caption) ? '' : p.caption) }));
}
