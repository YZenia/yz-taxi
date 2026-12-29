/* ==========================================================================
   YZ TAXI — Application Script (v5.0)
   Dual-Theme 2027 (Light Pearl Chrome + Dark Titanium), Mobile-First,
   Single-Source Calculator, Full EN/PL/RU i18n, Anonymous Life in Drive Block
   ========================================================================== */

'use strict';

// ==================================================
// 0) API Endpoints (n8n Webhooks)
// ==================================================
const N8N_GET_SLOTS_URL = 'https://jeff204-20204.mikrus.cloud/webhook/bookings/slots';
const N8N_BOOK_SLOT_URL = 'https://jeff204-20204.mikrus.cloud/webhook/bookings';
const N8N_GET_STATUS_URL = 'https://jeff204-20204.mikrus.cloud/webhook/bookings/status';
const N8N_ACTION_URL = 'https://jeff204-20204.mikrus.cloud/webhook/bookings/action';
const N8N_AUTH_URL = 'https://jeff204-20204.mikrus.cloud/webhook/auth';
const N8N_HISTORY_URL = 'https://jeff204-20204.mikrus.cloud/webhook/bookings/history';
const N8N_GET_LOCATION_URL = 'https://jeff204-20204.mikrus.cloud/webhook/driver/location';

const PICKUP_FEE_PLN = 10.0;
const DAY_RATE_PER_KM = 3.0;
const NIGHT_RATE_PER_KM = 4.5; // +50% between 18:00 and 08:00

const BOOKING_HOURS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00'
];

// ==================================================
// 1) Translations (EN / PL / RU — zero duplicates)
// ==================================================
const translations = {
  en: {
    skipLink: 'Skip to content',
    navPricing: 'Pricing',
    navBooking: 'Book',
    navPayment: 'Payment',
    navMap: 'Map',
    navHobby: 'Digital',
    profileBtnText: 'Profile',
    driverStatusText: 'Driver online in Warsaw',
    heroTitle: 'Private taxi across Warsaw',
    heroSubtitle: 'Pearl White Toyota Corolla Touring Sports Hybrid. Direct booking with the driver, net rates from 3 PLN per km, and quiet rides to Chopin and Modlin.',
    heroCtaBook: 'Book a Ride',
    heroCtaTg: 'Telegram',
    heroQuickLabel: 'Quick transfer',
    heroM1Val: 'From 3 PLN',
    heroM1Lbl: 'Per km net',
    heroM2Val: 'Hybrid Estate',
    heroM2Lbl: 'Large luggage',
    heroM3Val: 'BLIK and Card',
    heroM3Lbl: 'Receipt +10%',
    pricingKicker: 'Transparent Rates',
    pricingTitle: 'Pricing',
    pricingSubtitle: 'Choose per-kilometer pricing or a fixed hourly package for city errands and intercity trips.',
    netBadge: 'NET',
    planBookBtn: 'Book plan',
    planStandardBtn: 'Pick a time',
    badgePerKm: 'Standard',
    badgeCity: 'City Quick',
    badgeMid: '4 Hours',
    badgePopular: 'Best Value',
    badgeLong: 'Long Trip',
    priceSlides: [
      { key: 'km', tier: 1, label: 'Per KM', price: 3, unit: 'PLN/km', desc: 'Standard per-kilometer rate (+10 PLN pickup fee)', fixedPrice: null, fixedKm: null, hours: null },
      { key: '1h', tier: 2, label: '1 Hour', price: 75, unit: 'PLN', desc: 'Up to 1 hour or ~20 km around Warsaw', fixedPrice: 75, fixedKm: 20, hours: 1 },
      { key: '4h', tier: 3, label: '4 Hours', price: 600, unit: 'PLN', desc: 'Up to 4 hours or ~250 km (+1.5 PLN extra km)', fixedPrice: 600, fixedKm: 250, hours: 4 },
      { key: '8h', tier: 4, label: 'Full Day', price: 825, unit: 'PLN', desc: '8 hours, 300 km in Warsaw (+1.5 PLN extra km)', fixedPrice: 825, fixedKm: 300, hours: 8, featured: true },
      { key: 'long', tier: 5, label: 'Long Day', price: 1200, unit: 'PLN', desc: '8 hours, 500 km long distance (+1.5 PLN extra km)', fixedPrice: 1200, fixedKm: 500, hours: 8 }
    ],
    pricingVatNotice: 'All prices are NET. If you require an official receipt or VAT invoice (Faktura), +10% is added to the price.',
    bookingKicker: 'Online Reservation',
    bookingTitle: 'Book a Ride',
    bookingDesc: 'Pick a day and time slot. Night hours (18:00 to 08:00) carry a +50% per-km rate.',
    legendDayText: 'Day 08:00 to 18:00',
    legendNightText: 'Night 18:00 to 08:00',
    legendOccupiedText: 'Unavailable',
    activePlanReset: 'Reset plan',
    activePlanMsg: (label, price) => `Selected plan: ${label} (${price} PLN + 10 PLN pickup fee). Pick a time slot below.`,
    standardPlanMsg: 'Standard per-km rate selected. Pick a date and time below.',
    allPassedNotice: 'No time slots left today. Switch to tomorrow to book a ride.',
    nextDayBtn: 'View tomorrow',
    dayRateLabel: 'Day rate',
    nightRateLabel: 'Night (+50%)',
    statusTaken: 'Occupied',
    statusPassed: 'Passed',
    paymentKicker: 'One-Tap Checkout',
    paymentTitle: 'Payment Methods',
    paymentSubtitle: 'Copy IBAN or BLIK phone in one tap, or settle in cash upon arrival.',
    cardTitle: 'Bank Transfer',
    payBlikSub: 'Phone transfer',
    payBadgeBlik: 'Instant 24h',
    blikTitle: 'BLIK Transfer',
    cashTitle: 'Cash Payment',
    payCashSub: 'On arrival',
    cashDesc: 'Pay the driver directly in cash upon completion of the ride.',
    payLblReceiver: 'Receiver',
    payLblBlikTitle: 'Title',
    payLblReceiptOpt: 'Receipt or Invoice',
    payLblReceiptVal: 'Available (+10%)',
    payBtnCopy: 'Copy',
    payBtnCopied: 'Copied',
    aboutKicker: 'Car and Driver',
    aboutTitle: 'About Me',
    aboutSubtitle: 'Engineering precision behind the wheel and spacious hybrid comfort across Warsaw.',
    aboutSlides: [
      'Master of Engineering specializing in internal combustion engines and hybrid powertrains.',
      'Spacious Pearl White Toyota Corolla Touring Sports Hybrid — quiet cabin and generous trunk for airport luggage.',
      'Outside driving, I build fullstack web apps, automation pipelines, and AI tools.'
    ],
    airportTag: 'Airport Transfers',
    airportTitle: 'Chopin WAW and Modlin WMI',
    airportDesc: 'Spacious Touring Sports trunk for suitcases and strollers. Fixed pickup time for flights, trains, and intercity trips.',
    airportCta: 'Reserve transfer',
    quoteTitle: 'Quote of the Ride',
    contactKicker: 'Direct Dispatch',
    contactTitle: 'Contact and Live Map',
    contactSubtitle: 'Direct line to the driver plus live map position and arrival time estimate.',
    contactPanelTitle: 'Need a ride right now?',
    contactPanelSub: 'Call or message the driver directly with no dispatch queues.',
    callText: 'Call Me',
    dockCallText: 'Call',
    telegramText: 'Order via Telegram',
    detailPhoneLbl: 'Phone and BLIK',
    detailCityLbl: 'Service area',
    detailCityVal: 'Warsaw and Poland',
    detailLangsLbl: 'Languages',
    mapTitle: 'Live Driver Location',
    mapDescription: 'Real-time position in Warsaw.',
    mapButton: 'Open Google Maps',
    locateUserBtn: 'Locate Me',
    locatingText: 'Locating...',
    etaPrefix: 'Estimated arrival:',
    etaBookBtn: 'Book from my location',
    mapPopupStatus: 'Online in Warsaw',
    mapPopupSub: 'Toyota Corolla Hybrid',
    userPopupTitle: 'You are here',
    userPopupSub: 'Pickup point',
    hobbyKicker: 'Off the Road',
    hobbyTitle: 'Digital hobby project — Life in Drive',
    hobbySubtitle: 'Outside driving, I anonymously build and automate a live e-commerce and AI ecosystem called Life in Drive. If you need a fast site, workflow automation, or marketing setup for your business, I can take the full stack from idea to launch.',
    hobbyCta: 'Discuss a project',
    hobbyItems: [
      { title: 'Websites and Apps', desc: 'Fast landing pages, online stores, booking engines, client portals, and mobile PWAs — like this site.' },
      { title: 'n8n and Bot Automation', desc: 'Order pipelines, Telegram bots, PostgreSQL databases, CRM sync, and instant notifications without manual work.' },
      { title: 'AI Agents and Content', desc: 'Custom AI assistants for support and sales, automated product catalogs, studio visuals, and banners.' },
      { title: 'Marketing and Analytics', desc: 'Conversion structure, technical SEO and AI search visibility, Google Analytics, and ad tracking.' },
      { title: 'Redesign and Speed', desc: 'Modern UI overhauls, Core Web Vitals optimization, and clean code refactoring for legacy sites.' }
    ],
    footerNote: 'Warsaw, Poland. All rates are net; receipt or VAT invoice +10%.',
    bookingModalTitle: 'Book Slot',
    labelName: 'Your Name',
    labelPhone: 'Phone Number',
    labelPickup: 'Pickup Address',
    lblAutodetectGps: 'Use GPS',
    gpsDetected: 'Detected',
    quickLocTitle: 'Quick Warsaw Destinations',
    labelDestination: 'Destination Address',
    calcDistance: 'Est. Distance',
    calcRate: 'Rate',
    calcPickupFee: 'Pickup fee',
    calcModifier: 'Time modifier',
    calcNightMod: 'Night rate (+50%)',
    calcTotal: 'Estimated Total (Net)',
    calcTotalLimit: 'km limit',
    calcVatNote: 'Net price. With receipt or VAT invoice: +10%',
    btnSubmitBooking: 'Confirm Booking Request',
    phoneInvalidMsg: 'Please enter a valid phone number (min. 7 digits).',
    sendingText: 'Sending request...',
    bookingSuccessText: 'Request sent. The driver will contact you shortly.',
    bookingErrorPrefix: 'Error: ',
    geoUnsupported: 'Geolocation is not supported by your browser.',
    geoDenied: 'Please allow location access in your browser settings.',
    profileModalTitle: 'Your Profile',
    authNotice: 'You can use any nickname and password. Real credentials are not required — this only protects your ride history.',
    labelAuthFullname: 'Name and Surname',
    labelAuthPassword: 'Password or PIN',
    labelAuthPhone: 'Phone Number (optional)',
    authSubmitBtn: 'Login or Register',
    authLoading: 'Authorizing...',
    authSuccess: 'Signed in.',
    profileWelcome: 'Welcome,',
    profilePhoneLabel: 'Phone:',
    historyTitle: 'Ride History',
    historyLoading: 'Loading history...',
    historyError: 'Error loading history.',
    historyNetworkError: 'Connection error.',
    noHistory: 'No rides yet.',
    cancelBtn: 'Cancel',
    cancelConfirm: 'Are you sure you want to cancel this booking?',
    logoutBtn: 'Log Out',
    widgetTitle: 'Active Ride Status',
    widgetTimerLabel: 'Confirming in:',
    widgetLblPrice: 'Price locked',
    widgetLblCounterMsg: 'Driver proposed a different price:',
    widgetBtnAccept: 'Accept',
    widgetBtnDecline: 'Decline',
    widgetCancelBtn: 'Cancel Request',
    badgePending: 'Pending',
    badgeConfirmed: 'Confirmed',
    badgeCounter: 'Offer received',
    badgeRejected: 'Declined'
  },
  pl: {
    skipLink: 'Przejdź do treści',
    navPricing: 'Cennik',
    navBooking: 'Rezerwacja',
    navPayment: 'Płatność',
    navMap: 'Mapa',
    navHobby: 'Digital',
    profileBtnText: 'Profil',
    driverStatusText: 'Kierowca dostępny w Warszawie',
    heroTitle: 'Prywatne taxi w Warszawie',
    heroSubtitle: 'Toyota Corolla Touring Sports Hybrid w kolorze Biała Perła. Bezpośredni kontakt z kierowcą, stawki netto od 3 PLN za km oraz ciche transfery na Chopin i Modlin.',
    heroCtaBook: 'Zarezerwuj kurs',
    heroCtaTg: 'Telegram',
    heroQuickLabel: 'Szybki transfer',
    heroM1Val: 'Od 3 PLN',
    heroM1Lbl: 'Za km netto',
    heroM2Val: 'Hybryda Kombi',
    heroM2Lbl: 'Duży bagażnik',
    heroM3Val: 'BLIK i Karta',
    heroM3Lbl: 'Faktura +10%',
    pricingKicker: 'Przejrzyste stawki',
    pricingTitle: 'Cennik',
    pricingSubtitle: 'Wybierz stawkę za kilometr albo pakiet godzinowy na przejazdy po mieście i dalsze trasy.',
    netBadge: 'NETTO',
    planBookBtn: 'Wybierz plan',
    planStandardBtn: 'Wybierz czas',
    badgePerKm: 'Standard',
    badgeCity: 'W mieście',
    badgeMid: '4 godziny',
    badgePopular: 'Najlepszy wybór',
    badgeLong: 'Długa trasa',
    priceSlides: [
      { key: 'km', tier: 1, label: 'Za KM', price: 3, unit: 'PLN/km', desc: 'Standardowa stawka za kilometr (+10 PLN opłata startowa)', fixedPrice: null, fixedKm: null, hours: null },
      { key: '1h', tier: 2, label: '1 godzina', price: 75, unit: 'PLN', desc: 'Do 1 godziny lub ~20 km po Warszawie', fixedPrice: 75, fixedKm: 20, hours: 1 },
      { key: '4h', tier: 3, label: '4 godziny', price: 600, unit: 'PLN', desc: 'Do 4 godzin lub ~250 km (+1.5 PLN za dodatkowy km)', fixedPrice: 600, fixedKm: 250, hours: 4 },
      { key: '8h', tier: 4, label: 'Cały dzień', price: 825, unit: 'PLN', desc: '8 godzin, 300 km w Warszawie (+1.5 PLN za dodatkowy km)', fixedPrice: 825, fixedKm: 300, hours: 8, featured: true },
      { key: 'long', tier: 5, label: 'Długa trasa', price: 1200, unit: 'PLN', desc: '8 godzin, 500 km trasa (+1.5 PLN za dodatkowy km)', fixedPrice: 1200, fixedKm: 500, hours: 8 }
    ],
    pricingVatNotice: 'Wszystkie ceny są cenami NETTO. W przypadku wystawienia paragonu lub faktury VAT doliczane jest +10%.',
    bookingKicker: 'Rezerwacja online',
    bookingTitle: 'Zarezerwuj przejazd',
    bookingDesc: 'Wybierz dzień i godzinę odbioru. W godzinach nocnych (18:00 do 08:00) obowiązuje stawka +50% za km.',
    legendDayText: 'Dzienna 08:00 do 18:00',
    legendNightText: 'Nocna 18:00 do 08:00',
    legendOccupiedText: 'Niedostępne',
    activePlanReset: 'Resetuj plan',
    activePlanMsg: (label, price) => `Wybrano plan: ${label} (${price} PLN + 10 PLN opłata startowa). Wybierz godzinę poniżej.`,
    standardPlanMsg: 'Wybrano taryfę standardową za kilometr. Wybierz datę i godzinę poniżej.',
    allPassedNotice: 'Na dziś nie ma już wolnych terminów. Przejdź na jutro, aby zamówić kurs.',
    nextDayBtn: 'Pokaż jutro',
    dayRateLabel: 'Dzienna',
    nightRateLabel: 'Nocna (+50%)',
    statusTaken: 'Zajęte',
    statusPassed: 'Minęło',
    paymentKicker: 'Płatność jednym kliknięciem',
    paymentTitle: 'Metody płatności',
    paymentSubtitle: 'Skopiuj numer konta lub BLIK jednym kliknięciem albo zapłać gotówką na miejscu.',
    cardTitle: 'Przelew bankowy',
    payBlikSub: 'Przelew na telefon',
    payBadgeBlik: 'Natychmiast',
    blikTitle: 'Przelew BLIK',
    cashTitle: 'Gotówka',
    payCashSub: 'Na miejscu',
    cashDesc: 'Zapłać kierowcy ustaloną kwotę w gotówce po zakończeniu kursu.',
    payLblReceiver: 'Odbiorca',
    payLblBlikTitle: 'Tytuł',
    payLblReceiptOpt: 'Paragon lub Faktura',
    payLblReceiptVal: 'Dostępne (+10%)',
    payBtnCopy: 'Kopiuj',
    payBtnCopied: 'Skopiowano',
    aboutKicker: 'Samochód i kierowca',
    aboutTitle: 'O mnie',
    aboutSubtitle: 'Inżynierskie podejście za kierownicą i przestronny komfort hybrydy w Warszawie.',
    aboutSlides: [
      'Z wykształcenia jestem magistrem inżynierem ds. silników spalinowych i układów hybrydowych.',
      'Przestronna Toyota Corolla Touring Sports Hybrid w kolorze Biała Perła — cicha jazda i duży bagażnik na walizki.',
      'Po godzinach tworzę aplikacje webowe, automatyzacje i rozwiązania AI dla biznesu.'
    ],
    airportTag: 'Transfery lotniskowe',
    airportTitle: 'Chopin WAW i Modlin WMI',
    airportDesc: 'Duży bagażnik kombi na walizki i wózki. Gwarantowana godzina odbioru na lot, pociąg lub trasę po Polsce.',
    airportCta: 'Zamów transfer',
    quoteTitle: 'Cytat z przejazdu',
    contactKicker: 'Bezpośredni kontakt',
    contactTitle: 'Kontakt i mapa na żywo',
    contactSubtitle: 'Bezpośrednia linia do kierowcy oraz aktualna pozycja i czas dojazdu.',
    contactPanelTitle: 'Potrzebujesz kursu teraz?',
    contactPanelSub: 'Zadzwoń lub napisz bezpośrednio do kierowcy — bez infolinii.',
    callText: 'Zadzwoń',
    dockCallText: 'Zadzwoń',
    telegramText: 'Zamów przez Telegram',
    detailPhoneLbl: 'Telefon i BLIK',
    detailCityLbl: 'Obszar działania',
    detailCityVal: 'Warszawa i Polska',
    detailLangsLbl: 'Języki',
    mapTitle: 'Lokalizacja kierowcy',
    mapDescription: 'Aktualna pozycja w Warszawie.',
    mapButton: 'Otwórz Google Maps',
    locateUserBtn: 'Zlokalizuj mnie',
    locatingText: 'Szukanie...',
    etaPrefix: 'Szacowany przyjazd:',
    etaBookBtn: 'Zamów z mojej lokalizacji',
    mapPopupStatus: 'Online w Warszawie',
    mapPopupSub: 'Toyota Corolla Hybrid',
    userPopupTitle: 'Jesteś tutaj',
    userPopupSub: 'Miejsce odbioru',
    hobbyKicker: 'Poza kierownicą',
    hobbyTitle: 'Hobbystyczny projekt cyfrowy — Życie w Drajwie',
    hobbySubtitle: 'W wolnym czasie anonimowo rozwijam własny ekosystem e-commerce i AI pod marką Życie w Drajwie. Jeśli potrzebujesz szybkiej strony, automatyzacji procesów lub marketingu, mogę przejąć cały proces od pomysłu do wdrożenia.',
    hobbyCta: 'Omów projekt',
    hobbyItems: [
      { title: 'Strony i aplikacje', desc: 'Szybkie landingi, sklepy internetowe, systemy rezerwacji, panele klienta i mobilne PWA — takie jak ta strona.' },
      { title: 'Automatyzacja n8n i boty', desc: 'Obsługa zgłoszeń, boty Telegram, bazy PostgreSQL, integracje CRM i powiadomienia bez ręcznej rutyny.' },
      { title: 'Agenci AI i treści', desc: 'Asystenci AI do obsługi i sprzedaży, automatyczne karty produktów, zdjęcia studyjne i banery.' },
      { title: 'Marketing i analityka', desc: 'Struktura sprzedażowa, SEO techniczne oraz widoczność w wyszukiwarkach AI, Google Analytics i reklamy.' },
      { title: 'Audyt i przyspieszanie', desc: 'Nowoczesny redesign starszych stron, optymalizacja Core Web Vitals i porządek w kodzie.' }
    ],
    footerNote: 'Warszawa, Polska. Ceny netto; paragon lub faktura VAT +10%.',
    bookingModalTitle: 'Rezerwacja terminu',
    labelName: 'Twoje imię',
    labelPhone: 'Numer telefonu',
    labelPickup: 'Adres odbioru',
    lblAutodetectGps: 'Użyj GPS',
    gpsDetected: 'Wykryto',
    quickLocTitle: 'Popularne miejsca w Warszawie',
    labelDestination: 'Adres docelowy',
    calcDistance: 'Szac. odległość',
    calcRate: 'Stawka',
    calcPickupFee: 'Opłata startowa',
    calcModifier: 'Taryfa czasowa',
    calcNightMod: 'Taryfa nocna (+50%)',
    calcTotal: 'Szacowana cena (Netto)',
    calcTotalLimit: 'km limitu',
    calcVatNote: 'Cena netto. Z paragonem lub fakturą VAT: +10%',
    btnSubmitBooking: 'Potwierdź rezerwację',
    phoneInvalidMsg: 'Wprowadź poprawny numer telefonu (min. 7 cyfr).',
    sendingText: 'Wysyłanie...',
    bookingSuccessText: 'Zapytanie wysłane. Kierowca wkrótce się skontaktuje.',
    bookingErrorPrefix: 'Błąd: ',
    geoUnsupported: 'Twoja przeglądarka nie obsługuje geolokalizacji.',
    geoDenied: 'Zezwól na dostęp do lokalizacji w ustawieniach przeglądarki.',
    profileModalTitle: 'Twój profil',
    authNotice: 'Możesz użyć dowolnego pseudonimu i hasła. Prawdziwe dane nie są wymagane — służą tylko do ochrony historii przejazdów.',
    labelAuthFullname: 'Imię i nazwisko',
    labelAuthPassword: 'Hasło lub PIN',
    labelAuthPhone: 'Numer telefonu (opcjonalnie)',
    authSubmitBtn: 'Zaloguj lub Zarejestruj',
    authLoading: 'Autoryzacja...',
    authSuccess: 'Zalogowano.',
    profileWelcome: 'Witaj,',
    profilePhoneLabel: 'Telefon:',
    historyTitle: 'Historia przejazdów',
    historyLoading: 'Ładowanie historii...',
    historyError: 'Błąd ładowania historii.',
    historyNetworkError: 'Błąd połączenia.',
    noHistory: 'Brak przejazdów.',
    cancelBtn: 'Anuluj',
    cancelConfirm: 'Czy na pewno chcesz anulować to zamówienie?',
    logoutBtn: 'Wyloguj się',
    widgetTitle: 'Status aktywnego kursu',
    widgetTimerLabel: 'Potwierdzenie za:',
    widgetLblPrice: 'Zablokowana cena',
    widgetLblCounterMsg: 'Kierowca zaproponował inną cenę:',
    widgetBtnAccept: 'Akceptuj',
    widgetBtnDecline: 'Odrzuć',
    widgetCancelBtn: 'Anuluj zamówienie',
    badgePending: 'Oczekuje',
    badgeConfirmed: 'Potwierdzony',
    badgeCounter: 'Nowa oferta',
    badgeRejected: 'Anulowany'
  },
  ru: {
    skipLink: 'Перейти к содержимому',
    navPricing: 'Цены',
    navBooking: 'Бронь',
    navPayment: 'Оплата',
    navMap: 'Карта',
    navHobby: 'Проекты',
    profileBtnText: 'Профиль',
    driverStatusText: 'Водитель онлайн в Варшаве',
    heroTitle: 'Частное такси по Варшаве',
    heroSubtitle: 'Toyota Corolla Touring Sports Hybrid в цвете Белая жемчужина. Прямой заказ у водителя, тариф нетто от 3 PLN за км, тихие поездки в Шопен и Модлин.',
    heroCtaBook: 'Забронировать',
    heroCtaTg: 'Telegram',
    heroQuickLabel: 'Быстрый трансфер',
    heroM1Val: 'От 3 PLN',
    heroM1Lbl: 'За км нетто',
    heroM2Val: 'Гибрид универсал',
    heroM2Lbl: 'Большой багажник',
    heroM3Val: 'BLIK и Карта',
    heroM3Lbl: 'Фактура +10%',
    pricingKicker: 'Прозрачные тарифы',
    pricingTitle: 'Цены',
    pricingSubtitle: 'Выберите стандартный тариф за километр или фиксированный пакет на городские и дальние поездки.',
    netBadge: 'НЕТТО',
    planBookBtn: 'Выбрать план',
    planStandardBtn: 'Выбрать время',
    badgePerKm: 'Стандарт',
    badgeCity: 'По городу',
    badgeMid: '4 часа',
    badgePopular: 'Лучший выбор',
    badgeLong: 'Дальняя',
    priceSlides: [
      { key: 'km', tier: 1, label: 'За КМ', price: 3, unit: 'PLN/км', desc: 'Стандартный тариф за километр (+10 PLN посадка)', fixedPrice: null, fixedKm: null, hours: null },
      { key: '1h', tier: 2, label: '1 час', price: 75, unit: 'PLN', desc: 'До 1 часа или ~20 км по Варшаве', fixedPrice: 75, fixedKm: 20, hours: 1 },
      { key: '4h', tier: 3, label: '4 часа', price: 600, unit: 'PLN', desc: 'До 4 часов или ~250 км (+1.5 PLN за доп. км)', fixedPrice: 600, fixedKm: 250, hours: 4 },
      { key: '8h', tier: 4, label: 'Целый день', price: 825, unit: 'PLN', desc: '8 часов, 300 км по Варшаве (+1.5 PLN за доп. км)', fixedPrice: 825, fixedKm: 300, hours: 8, featured: true },
      { key: 'long', tier: 5, label: 'Дальний выезд', price: 1200, unit: 'PLN', desc: '8 часов, 500 км дальняя дистанция (+1.5 PLN за доп. км)', fixedPrice: 1200, fixedKm: 500, hours: 8 }
    ],
    pricingVatNotice: 'Все цены указаны НЕТТО. При оформлении чека или счёта-фактуры VAT к стоимости добавляется +10%.',
    bookingKicker: 'Онлайн-запись',
    bookingTitle: 'Забронировать поездку',
    bookingDesc: 'Выберите день и свободное время. В ночные часы (с 18:00 до 08:00) действует коэффициент +50% за км.',
    legendDayText: 'Дневной 08:00 до 18:00',
    legendNightText: 'Ночной 18:00 до 08:00',
    legendOccupiedText: 'Недоступно',
    activePlanReset: 'Сбросить план',
    activePlanMsg: (label, price) => `Выбран план: ${label} (${price} PLN + 10 PLN посадка). Выберите время ниже.`,
    standardPlanMsg: 'Выбран стандартный тариф за километр. Выберите дату и время ниже.',
    allPassedNotice: 'На сегодня свободных слотов не осталось. Перейдите на завтра для записи.',
    nextDayBtn: 'Открыть завтра',
    dayRateLabel: 'День',
    nightRateLabel: 'Ночь (+50%)',
    statusTaken: 'Занято',
    statusPassed: 'Прошло',
    paymentKicker: 'Оплата в один клик',
    paymentTitle: 'Способы оплаты',
    paymentSubtitle: 'Скопируйте IBAN или номер BLIK в одно касание либо оплатите наличными по прибытии.',
    cardTitle: 'Перевод на счёт',
    payBlikSub: 'Перевод по номеру',
    payBadgeBlik: 'Мгновенно',
    blikTitle: 'Оплата BLIK',
    cashTitle: 'Наличные',
    payCashSub: 'По прибытии',
    cashDesc: 'Оплатите водителю оговорённую сумму наличными по завершении поездки.',
    payLblReceiver: 'Получатель',
    payLblBlikTitle: 'Назначение',
    payLblReceiptOpt: 'Чек или Фактура',
    payLblReceiptVal: 'Доступно (+10%)',
    payBtnCopy: 'Копировать',
    payBtnCopied: 'Готово',
    aboutKicker: 'Автомобиль и водитель',
    aboutTitle: 'Обо мне',
    aboutSubtitle: 'Инженерный подход за рулём и просторный комфорт гибрида по всей Варшаве.',
    aboutSlides: [
      'По образованию я магистр-инженер по двигателям внутреннего сгорания и гибридным силовым установкам.',
      'Вместительная Toyota Corolla Touring Sports Hybrid в цвете Белая жемчужина — тихий салон и большой багажник для чемоданов.',
      'В свободное время занимаюсь веб-разработкой, автоматизацией процессов и внедрением ИИ.'
    ],
    airportTag: 'Трансферы в аэропорт',
    airportTitle: 'Шопен WAW и Модлин WMI',
    airportDesc: 'Просторный багажник универсала для чемоданов и колясок. Фиксированное время подачи к рейсу, поезду или в поездку по Польше.',
    airportCta: 'Заказать трансфер',
    quoteTitle: 'Цитата поездки',
    contactKicker: 'Прямая связь',
    contactTitle: 'Контакты и карта',
    contactSubtitle: 'Прямая связь с водителем, живая позиция на карте и расчёт времени подачи.',
    contactPanelTitle: 'Нужна машина прямо сейчас?',
    contactPanelSub: 'Позвоните или напишите водителю напрямую — без диспетчерской.',
    callText: 'Позвонить',
    dockCallText: 'Звонок',
    telegramText: 'Заказать через Telegram',
    detailPhoneLbl: 'Телефон и BLIK',
    detailCityLbl: 'Зона работы',
    detailCityVal: 'Варшава и Польша',
    detailLangsLbl: 'Языки',
    mapTitle: 'Водитель на карте',
    mapDescription: 'Текущее положение в Варшаве.',
    mapButton: 'Открыть Google Maps',
    locateUserBtn: 'Найти меня',
    locatingText: 'Поиск...',
    etaPrefix: 'Расчётное время подачи:',
    etaBookBtn: 'Заказать отсюда',
    mapPopupStatus: 'Онлайн в Варшаве',
    mapPopupSub: 'Toyota Corolla Hybrid',
    userPopupTitle: 'Вы здесь',
    userPopupSub: 'Точка подачи',
    hobbyKicker: 'Вне руля',
    hobbyTitle: 'Хобби — проект «Жизнь в Драйве»',
    hobbySubtitle: 'В свободное время анонимно развиваю собственный цифровой проект и ИИ-экосистему «Жизнь в Драйве». Если вашему бизнесу нужен современный сайт, автоматизация рутины или маркетинг под ключ — могу взять задачу на себя.',
    hobbyCta: 'Обсудить задачу',
    hobbyItems: [
      { title: 'Сайты и веб-сервисы', desc: 'Быстрые лендинги, интернет-магазины, онлайн-бронирование, личные кабинеты и мобильные PWA — как этот сайт.' },
      { title: 'Автоматизация и боты', desc: 'Связки n8n, Telegram-боты, базы PostgreSQL, синхронизация CRM и мгновенные уведомления без ручной рутины.' },
      { title: 'Внедрение ИИ', desc: 'ИИ-агенты для поддержки и продаж, автоматическая сборка карточек товаров, студийных фото и баннеров.' },
      { title: 'Маркетинг и аналитика', desc: 'Структура продающих страниц, техническое SEO и AI-видимость (AEO/GEO), настройка Google Analytics и рекламы.' },
      { title: 'Редизайн и ускорение', desc: 'Обновление устаревших сайтов, ускорение загрузки (Core Web Vitals) и наведение порядка в коде.' }
    ],
    footerNote: 'Варшава, Польша. Все цены нетто; чек или счёт-фактура VAT +10%.',
    bookingModalTitle: 'Бронирование времени',
    labelName: 'Ваше имя',
    labelPhone: 'Номер телефона',
    labelPickup: 'Адрес подачи',
    lblAutodetectGps: 'Определить GPS',
    gpsDetected: 'Определено',
    quickLocTitle: 'Популярные места Варшавы',
    labelDestination: 'Адрес назначения',
    calcDistance: 'Расстояние',
    calcRate: 'Тариф',
    calcPickupFee: 'Посадка',
    calcModifier: 'Коэффициент',
    calcNightMod: 'Ночной тариф (+50%)',
    calcTotal: 'Ориентировочно (нетто)',
    calcTotalLimit: 'км лимит',
    calcVatNote: 'Цена нетто. С чеком или фактурой VAT: +10%',
    btnSubmitBooking: 'Подтвердить запрос бронирования',
    phoneInvalidMsg: 'Укажите корректный номер телефона (минимум 7 цифр).',
    sendingText: 'Отправка запроса...',
    bookingSuccessText: 'Запрос отправлен. Водитель свяжется с вами в ближайшее время.',
    bookingErrorPrefix: 'Ошибка: ',
    geoUnsupported: 'Геолокация не поддерживается вашим браузером.',
    geoDenied: 'Разрешите доступ к геолокации в настройках браузера.',
    profileModalTitle: 'Ваш профиль',
    authNotice: 'Можно указать любое имя и пароль. Настоящие данные не требуются — это нужно только для защиты истории поездок.',
    labelAuthFullname: 'Имя и фамилия',
    labelAuthPassword: 'Пароль или PIN',
    labelAuthPhone: 'Номер телефона (необязательно)',
    authSubmitBtn: 'Войти или Создать',
    authLoading: 'Авторизация...',
    authSuccess: 'Вход выполнен.',
    profileWelcome: 'Добро пожаловать,',
    profilePhoneLabel: 'Телефон:',
    historyTitle: 'История поездок',
    historyLoading: 'Загрузка истории...',
    historyError: 'Ошибка загрузки истории.',
    historyNetworkError: 'Ошибка соединения.',
    noHistory: 'Поездок пока нет.',
    cancelBtn: 'Отмена',
    cancelConfirm: 'Вы уверены, что хотите отменить этот заказ?',
    logoutBtn: 'Выйти',
    widgetTitle: 'Статус активной поездки',
    widgetTimerLabel: 'Подтверждение в течение:',
    widgetLblPrice: 'Цена зафиксирована',
    widgetLblCounterMsg: 'Водитель предложил другую цену:',
    widgetBtnAccept: 'Принять',
    widgetBtnDecline: 'Отклонить',
    widgetCancelBtn: 'Отменить заказ',
    badgePending: 'Ожидание',
    badgeConfirmed: 'Подтверждён',
    badgeCounter: 'Есть предложение',
    badgeRejected: 'Отклонён'
  }
};

const quotes = {
  en: [
    'The journey of a thousand miles begins with a single step.',
    'Speed is useful only if you are running in the right direction.',
    'A smooth ride can still take you far.',
    'Well begun is half done.'
  ],
  pl: [
    'Podróż tysiąca mil zaczyna się od jednego kroku.',
    'Prędkość jest użyteczna tylko wtedy, gdy jedziesz we właściwym kierunku.',
    'Płynna jazda potrafi zaprowadzić daleko.',
    'Dobry początek to połowa sukcesu.'
  ],
  ru: [
    'Путь в тысячу миль начинается с одного шага.',
    'Скорость полезна, только если ты движешься в верном направлении.',
    'Плавная поездка может завести далеко.',
    'Хорошее начало — половина дела.'
  ]
};

const daysShortMap = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  pl: ['Nie', 'Pon', 'Wt', 'Śr', 'Czw', 'Pią', 'Sob'],
  ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']
};

const aboutIcons = [
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>',
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 17H3v-5l2-5h14l2 5v5h-2"></path><circle cx="7.5" cy="17.5" r="2"></circle><circle cx="16.5" cy="17.5" r="2"></circle><path d="M9.5 17.5h5"></path></svg>',
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>'
];

const hobbyIcons = [
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="14" rx="2"></rect><path d="M8 20h8M12 18v2"></path></svg>',
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"></circle><circle cx="18" cy="18" r="3"></circle><path d="M9 6h6a3 3 0 0 1 3 3v6M6 9v6a3 3 0 0 0 3 3h6"></path></svg>',
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path></svg>',
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"></path><path d="M18 9l-5 5-3-3-4 4"></path></svg>',
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>'
];

// ==================================================
// 2) State
// ==================================================
let currentLanguage = 'en';
let currentTheme = 'light';
let selectedDateStr = '';
let selectedTimeStr = '';
let availableDates = [];
let bookingData = {};
let selectedPlan = null;

let liveMapInstance = null;
let liveTaxiMarker = null;
let clientUserMarker = null;
let etaRouteLayer = null;
let currentDriverCoords = { lat: 52.2297, lon: 21.0122 };
let currentClientCoords = null;

let statusTimerInterval = null;
let statusPollingInterval = null;
let calcDebounceTimer = null;
let debouncePickupTimer = null;
let debounceDestTimer = null;
let currentQuoteIdx = 0;

// ==================================================
// 3) Dual-Theme Switcher (Light Pearl Chrome / Dark Titanium)
// ==================================================
function applyTheme(theme) {
  currentTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);

  try {
    localStorage.setItem('yz_taxi_theme', currentTheme);
  } catch (_) {}

  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    metaTheme.setAttribute('content', currentTheme === 'dark' ? '#0a0c10' : '#eef1f5');
  }

  const moonIcon = document.getElementById('theme-icon-moon');
  const sunIcon = document.getElementById('theme-icon-sun');
  if (moonIcon && sunIcon) {
    moonIcon.classList.toggle('hidden', currentTheme === 'dark');
    sunIcon.classList.toggle('hidden', currentTheme !== 'dark');
  }

  if (etaRouteLayer && etaRouteLayer.setStyle) {
    etaRouteLayer.setStyle({
      color: currentTheme === 'dark' ? '#eef2f7' : '#11151c'
    });
  }
}

function toggleTheme(event) {
  triggerHaptic(12);
  const next = currentTheme === 'dark' ? 'light' : 'dark';
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!document.startViewTransition || reduced) {
    applyTheme(next);
    return;
  }

  const btn = document.getElementById('theme-toggle-btn');
  const rect = btn ? btn.getBoundingClientRect() : null;
  const x = event && typeof event.clientX === 'number' && event.clientX > 0
    ? event.clientX
    : rect ? rect.left + rect.width / 2 : window.innerWidth - 40;
  const y = event && typeof event.clientY === 'number' && event.clientY > 0
    ? event.clientY
    : rect ? rect.top + rect.height / 2 : 32;

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(() => {
    applyTheme(next);
  });

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`
        ]
      },
      {
        duration: 540,
        easing: 'cubic-bezier(0.76, 0, 0.24, 1)',
        pseudoElement: '::view-transition-new(root)'
      }
    );
  }).catch(() => {});
}

// ==================================================
// 4) Utilities
// ==================================================
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Editorial typographer: binds short prepositions, dashes, and units with NBSP
function typografText(value) {
  if (typeof value !== 'string' || value.length < 4) return value;
  return value
    // Non-breaking space before long dash
    .replace(/ — /g, '\u00A0— ')
    // Bind numbers with currency/units (2 PLN, +10%, 20 km, 24h, 8 часов)
    .replace(/(\d)\s+(PLN|EUR|USD|km|км|min|мин|WAW|WMI|часа|часов|час|godziny|godzin|godzina|hours|hour|%)/gi, '$1\u00A0$2')
    // Bind short RU/PL/EN prepositions & conjunctions so they never dangle at line end
    .replace(/(^|[\s(«„"])([вксзуоиая]|на|по|от|до|из|за|не|ни|но|же|ли|бы|во|со|об|ко|w|z|i|a|o|u|na|do|po|od|za|we|ze|a|to|in|of|on|or|by|at|as|an|is|we|my)\s+/gi, '$1$2\u00A0');
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el && value !== undefined && value !== null) {
    el.textContent = typografText(String(value));
  }
}

function triggerHaptic(duration = 14) {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(duration);
    }
  } catch (_) {}
}

function showToast(message) {
  const old = document.querySelector('.toast-banner');
  if (old) old.remove();
  const toast = document.createElement('div');
  toast.className = 'toast-banner';
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3400);
}

function setFormStatus(el, type, message) {
  if (!el) return;
  el.className = 'form-status is-shown';
  if (type === 'success') el.classList.add('is-success');
  else if (type === 'error') el.classList.add('is-error');
  else el.classList.add('is-info');
  el.textContent = message;
}

function clearFormStatus(el) {
  if (!el) return;
  el.className = 'form-status';
  el.textContent = '';
}

function formatDateLocal(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  return isoDate.split('T')[0].split('-').reverse().join('.');
}

function isNightRate(timeStr) {
  if (!timeStr) return false;
  const hour = parseInt(timeStr.split(':')[0], 10);
  return hour < 8 || hour >= 18;
}

function isSlotInPast(dateStr, timeStr) {
  if (!dateStr || !timeStr) return false;
  const now = new Date();
  const [y, m, d] = dateStr.split('-').map((n) => parseInt(n, 10));
  const selMidnight = new Date(y, m - 1, d);
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (selMidnight < todayMidnight) return true;
  if (selMidnight.getTime() === todayMidnight.getTime()) {
    const [sh, sm] = timeStr.split(':').map((n) => parseInt(n, 10));
    if (sh < now.getHours() || (sh === now.getHours() && sm <= now.getMinutes())) {
      return true;
    }
  }
  return false;
}

// ==================================================
// 5) Language & Dynamic Section Rendering
// ==================================================
function changeLanguage(lang) {
  if (!translations[lang]) return;
  currentLanguage = lang;
  try {
    localStorage.setItem('yz_taxi_lang', lang);
  } catch (_) {}

  document.documentElement.lang = lang;
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const active = btn.getAttribute('data-lang') === lang;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });

  setLanguage(lang);
  renderPricingGrid();
  renderAboutCards();
  renderHobbyGrid();
  renderQuote();
  updateActivePlanBanner();
  generateDays(true);

  if (selectedDateStr) {
    loadSlots(selectedDateStr);
  }

  updateDriverPopupContent();
  refreshActiveWidgetLanguage();
}

function setLanguage(lang) {
  const t = translations[lang];

  setText('skip-link', t.skipLink);
  setText('nav-pricing', t.navPricing);
  setText('nav-booking', t.navBooking);
  setText('nav-payment', t.navPayment);
  setText('nav-map', t.navMap);
  setText('nav-hobby', t.navHobby);

  const profileLabel = document.getElementById('profile-btn-label');
  if (profileLabel) {
    const saved = getSavedUser();
    profileLabel.textContent = saved && saved.fullName ? saved.fullName.split(' ')[0] : t.profileBtnText;
  }

  setText('driver-status-text', t.driverStatusText);
  setText('hero-title', t.heroTitle);
  setText('hero-subtitle', t.heroSubtitle);
  setText('hero-cta-book', t.heroCtaBook);
  setText('hero-cta-tg', t.heroCtaTg);
  setText('hero-quick-label', t.heroQuickLabel);
  setText('hero-m1-val', t.heroM1Val);
  setText('hero-m1-lbl', t.heroM1Lbl);
  setText('hero-m2-val', t.heroM2Val);
  setText('hero-m2-lbl', t.heroM2Lbl);
  setText('hero-m3-val', t.heroM3Val);
  setText('hero-m3-lbl', t.heroM3Lbl);

  setText('pricing-kicker', t.pricingKicker);
  setText('pricing-title', t.pricingTitle);
  setText('pricing-subtitle', t.pricingSubtitle);
  setText('pricing-vat-text', t.pricingVatNotice);

  setText('booking-kicker', t.bookingKicker);
  setText('booking-title', t.bookingTitle);
  setText('booking-desc', t.bookingDesc);
  setText('legend-day-text', t.legendDayText);
  setText('legend-night-text', t.legendNightText);
  setText('legend-occupied-text', t.legendOccupiedText);
  setText('active-plan-clear', t.activePlanReset);
  setText('slots-notice-text', t.allPassedNotice);
  setText('slots-notice-btn', t.nextDayBtn);

  setText('payment-kicker', t.paymentKicker);
  setText('payment-title', t.paymentTitle);
  setText('payment-subtitle', t.paymentSubtitle);
  setText('pay-card-title', t.cardTitle);
  setText('pay-blik-title', t.blikTitle);
  setText('pay-blik-sub', t.payBlikSub);
  setText('pay-badge-blik', t.payBadgeBlik);
  setText('pay-cash-title', t.cashTitle);
  setText('pay-cash-sub', t.payCashSub);
  setText('pay-cash-text', t.cashDesc);
  setText('pay-lbl-receiver', t.payLblReceiver);
  setText('pay-lbl-blik-title', t.payLblBlikTitle);
  setText('pay-lbl-receipt-opt', t.payLblReceiptOpt);
  setText('pay-lbl-receipt-val', t.payLblReceiptVal);

  ['pay-btn-copy-card', 'pay-btn-copy-blik'].forEach((id) => {
    const el = document.getElementById(id);
    if (el && !el.classList.contains('is-copied')) {
      el.textContent = t.payBtnCopy;
      el.dataset.label = t.payBtnCopy;
    }
  });

  setText('about-kicker', t.aboutKicker);
  setText('about-title', t.aboutTitle);
  setText('about-subtitle', t.aboutSubtitle);
  setText('airport-tag', t.airportTag);
  setText('airport-title', t.airportTitle);
  setText('airport-desc', t.airportDesc);
  setText('airport-cta', t.airportCta);
  setText('quote-title', t.quoteTitle);

  setText('contact-kicker', t.contactKicker);
  setText('contact-title', t.contactTitle);
  setText('contact-subtitle', t.contactSubtitle);
  setText('contact-panel-title', t.contactPanelTitle);
  setText('contact-panel-sub', t.contactPanelSub);
  setText('call-btn-label', t.callText);
  setText('telegram-btn-label', t.telegramText);
  setText('detail-phone-lbl', t.detailPhoneLbl);
  setText('detail-city-lbl', t.detailCityLbl);
  setText('detail-city-val', t.detailCityVal);
  setText('detail-langs-lbl', t.detailLangsLbl);

  setText('map-title', t.mapTitle);
  setText('map-description', t.mapDescription);
  setText('map-btn-label', t.mapButton);
  setText('lbl-locate-user', t.locateUserBtn);
  setText('lbl-eta-prefix', t.etaPrefix);
  setText('lbl-eta-book', t.etaBookBtn);

  setText('hobby-kicker', t.hobbyKicker);
  setText('hobby-title', t.hobbyTitle);
  setText('hobby-subtitle', t.hobbySubtitle);
  setText('hobby-cta', t.hobbyCta);

  setText('footer-note', t.footerNote);
  setText('footer-pricing', t.navPricing);
  setText('footer-booking', t.navBooking);
  setText('footer-hobby', t.navHobby);

  setText('booking-modal-title', t.bookingModalTitle);
  setText('label-name', t.labelName);
  setText('label-phone', t.labelPhone);
  setText('label-pickup', t.labelPickup);
  setText('lbl-autodetect-gps', t.lblAutodetectGps);
  setText('quick-loc-title', t.quickLocTitle);
  setText('label-destination', t.labelDestination);
  setText('calc-lbl-distance', t.calcDistance);
  setText('calc-lbl-rate', t.calcRate);
  setText('calc-lbl-pickup', t.calcPickupFee);
  setText('calc-lbl-surcharge', t.calcModifier);
  setText('calc-lbl-total', t.calcTotal);
  setText('calc-lbl-vat-note', t.calcVatNote);
  setText('btn-submit-booking', t.btnSubmitBooking);

  setText('profile-modal-title', t.profileModalTitle);
  setText('auth-notice', t.authNotice);
  setText('label-auth-fullname', t.labelAuthFullname);
  setText('label-auth-password', t.labelAuthPassword);
  setText('label-auth-phone', t.labelAuthPhone);
  setText('auth-submit-btn', t.authSubmitBtn);
  setText('profile-welcome', t.profileWelcome);
  setText('profile-phone-label', t.profilePhoneLabel);
  setText('history-title', t.historyTitle);
  setText('logout-btn', t.logoutBtn);

  setText('widget-title', t.widgetTitle);
  setText('widget-timer-label', t.widgetTimerLabel);
  setText('widget-lbl-price', t.widgetLblPrice);
  setText('widget-lbl-counter-msg', t.widgetLblCounterMsg);
  setText('widget-btn-accept', t.widgetBtnAccept);
  setText('widget-btn-decline', t.widgetBtnDecline);

  setText('dock-btn-book', t.navBooking);
  setText('dock-btn-call', t.dockCallText);
}

function renderPricingGrid() {
  const grid = document.getElementById('pricing-grid');
  if (!grid) return;
  const t = translations[currentLanguage];

  const badgeByKey = {
    km: t.badgePerKm,
    '1h': t.badgeCity,
    '4h': t.badgeMid,
    '8h': t.badgePopular,
    long: t.badgeLong
  };

  grid.innerHTML = '';
  t.priceSlides.forEach((plan) => {
    const isPerKm = plan.fixedPrice === null;
    const card = document.createElement('article');
    card.className = `price-card chrome-plate spotlight-card${plan.featured ? ' is-featured' : ''}`;
    card.setAttribute('data-tier', String(plan.tier || 1));

    const btnClass = plan.featured ? 'btn btn-primary btn-sm btn-full' : 'btn btn-secondary btn-sm btn-full';
    const btnLabel = isPerKm ? t.planStandardBtn : t.planBookBtn;

    card.innerHTML = `
      <div class="price-card-top">
        <span class="price-badge">${escapeHtml(badgeByKey[plan.key] || '')}</span>
        <span class="price-net-tag">${escapeHtml(t.netBadge)}</span>
      </div>
      <div class="price-name">${escapeHtml(plan.label)}</div>
      <div class="price-value-row">
        <span class="price-amount tabular" data-count="${plan.price}">${plan.price}</span>
        <span class="price-unit">${escapeHtml(plan.unit)}</span>
      </div>
      <p class="price-desc">${escapeHtml(typografText(plan.desc))}</p>
      <button type="button" class="${btnClass}">${escapeHtml(btnLabel)}</button>
    `;

    card.querySelector('button').addEventListener('click', () => {
      if (isPerKm) selectStandardRate();
      else bookPricingPlan(plan);
    });

    grid.appendChild(card);
  });
}

function renderAboutCards() {
  const container = document.getElementById('about-cards');
  if (!container) return;
  container.innerHTML = translations[currentLanguage].aboutSlides
    .map(
      (text, idx) => `
      <div class="about-card">
        <div class="about-icon">${aboutIcons[idx] || aboutIcons[0]}</div>
        <p class="about-card-text">${escapeHtml(typografText(text))}</p>
        <span class="about-card-num" aria-hidden="true">0${idx + 1}</span>
      </div>`
    )
    .join('');
}

function renderHobbyGrid() {
  const grid = document.getElementById('hobby-grid');
  if (!grid) return;
  const items = translations[currentLanguage].hobbyItems || [];
  grid.innerHTML = items
    .map(
      (item, idx) => `
      <article class="hobby-card spotlight-card">
        <div class="hobby-card-head">
          <div class="hobby-card-icon">${hobbyIcons[idx] || hobbyIcons[0]}</div>
          <span class="hobby-card-num" aria-hidden="true">0${idx + 1}</span>
        </div>
        <h3 class="hobby-card-title">${escapeHtml(typografText(item.title))}</h3>
        <p class="hobby-card-desc">${escapeHtml(typografText(item.desc))}</p>
      </article>`
    )
    .join('');
}

function renderQuote() {
  const list = quotes[currentLanguage] || quotes.en;
  setText('quote-text', list[currentQuoteIdx % list.length]);
}

// ==================================================
// 6) Clipboard Copy (race-safe)
// ==================================================
function copyToClipboard(value, el) {
  triggerHaptic(16);
  const done = () => {
    if (!el) return;
    const badge = el.querySelector('.copy-btn-badge');
    if (!badge) return;
    const t = translations[currentLanguage];
    clearTimeout(badge._resetTimer);
    badge.textContent = t.payBtnCopied;
    badge.classList.add('is-copied');
    badge._resetTimer = setTimeout(() => {
      badge.textContent = translations[currentLanguage].payBtnCopy;
      badge.classList.remove('is-copied');
    }, 2000);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(value).then(done).catch(() => fallbackCopy(value, done));
  } else {
    fallbackCopy(value, done);
  }
}

function fallbackCopy(value, cb) {
  const ta = document.createElement('textarea');
  ta.value = value;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    if (cb) cb();
  } catch (_) {}
  document.body.removeChild(ta);
}

// ==================================================
// 7) Interactive Map (Adaptive Light / Dark OSM)
// ==================================================
function getDriverPopupHtml() {
  const t = translations[currentLanguage];
  return `
    <div class="leaflet-popup-card">
      <strong class="leaflet-popup-title">YZ TAXI</strong>
      <div class="leaflet-popup-status">${escapeHtml(t.mapPopupStatus)}</div>
      <div class="leaflet-popup-sub">${escapeHtml(t.mapPopupSub)}</div>
    </div>
  `;
}

function updateDriverPopupContent() {
  if (liveTaxiMarker) liveTaxiMarker.setPopupContent(getDriverPopupHtml());
  if (clientUserMarker) {
    const t = translations[currentLanguage];
    clientUserMarker.setPopupContent(`
      <div class="leaflet-popup-card">
        <strong class="leaflet-popup-title">${escapeHtml(t.userPopupTitle)}</strong>
        <div class="leaflet-popup-status leaflet-popup-status-user">${escapeHtml(t.userPopupSub)}</div>
      </div>
    `);
  }
}

function initLeafletMap(lat = 52.2297, lon = 21.0122) {
  const mapContainer = document.getElementById('live-leaflet-map');
  if (!mapContainer || typeof L === 'undefined') return;

  if (liveMapInstance) {
    if (liveTaxiMarker) liveTaxiMarker.setLatLng([lat, lon]);
    return;
  }

  try {
    liveMapInstance = L.map('live-leaflet-map', {
      zoomControl: false,
      scrollWheelZoom: false
    }).setView([lat, lon], 12);

    if (liveMapInstance.attributionControl) {
      liveMapInstance.attributionControl.setPrefix('Leaflet');
    }

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(liveMapInstance);

    L.control.zoom({ position: 'bottomright' }).addTo(liveMapInstance);

    const taxiIcon = L.divIcon({
      className: 'custom-map-marker',
      html: `
        <div class="taxi-marker-wrap">
          <div class="taxi-marker-pulse"></div>
          <div class="taxi-marker-core">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 17H3v-5l2-5h14l2 5v5h-2"></path>
              <circle cx="7.5" cy="17.5" r="2"></circle>
              <circle cx="16.5" cy="17.5" r="2"></circle>
              <path d="M9.5 17.5h5"></path>
            </svg>
          </div>
        </div>
      `,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
      popupAnchor: [0, -18]
    });

    liveTaxiMarker = L.marker([lat, lon], { icon: taxiIcon, zIndexOffset: 1000 }).addTo(liveMapInstance);
    liveTaxiMarker.bindPopup(getDriverPopupHtml(), { autoClose: false, closeOnClick: false }).openPopup();

    setTimeout(() => {
      if (liveMapInstance) liveMapInstance.invalidateSize();
    }, 350);
  } catch (e) {
    console.warn('Leaflet init error:', e);
  }
}

async function fetchDriverLocation() {
  if (N8N_GET_LOCATION_URL) {
    try {
      const res = await fetch(N8N_GET_LOCATION_URL);
      if (res.ok) {
        let data = await res.json();
        if (Array.isArray(data)) data = data[0] || {};
        if (data && data.url) {
          const mapBtn = document.getElementById('map-button');
          if (mapBtn) mapBtn.href = data.url;
        }
        if (data && data.lat && data.lon) {
          currentDriverCoords = { lat: parseFloat(data.lat), lon: parseFloat(data.lon) };
          initLeafletMap(currentDriverCoords.lat, currentDriverCoords.lon);
          return;
        }
      }
    } catch (e) {
      console.warn('Live location fallback:', e);
    }
  }
  initLeafletMap(currentDriverCoords.lat, currentDriverCoords.lon);
}

function locateClientAndCalculateETA() {
  triggerHaptic(18);
  const t = translations[currentLanguage];
  const btn = document.getElementById('btn-locate-user');
  const labelEl = document.getElementById('lbl-locate-user');

  if (!navigator.geolocation) {
    showToast(t.geoUnsupported);
    return;
  }

  if (btn) btn.disabled = true;
  if (labelEl) labelEl.textContent = t.locatingText;

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const cLat = position.coords.latitude;
      const cLon = position.coords.longitude;
      currentClientCoords = { lat: cLat, lon: cLon };

      if (!liveMapInstance) initLeafletMap(currentDriverCoords.lat, currentDriverCoords.lon);

      if (liveMapInstance && typeof L !== 'undefined') {
        const userIcon = L.divIcon({
          className: 'custom-map-marker',
          html: '<div class="user-marker-wrap"><div class="user-marker-pulse"></div><div class="user-marker-core"></div></div>',
          iconSize: [44, 44],
          iconAnchor: [22, 22],
          popupAnchor: [0, -14]
        });

        if (clientUserMarker) clientUserMarker.setLatLng([cLat, cLon]);
        else clientUserMarker = L.marker([cLat, cLon], { icon: userIcon, zIndexOffset: 900 }).addTo(liveMapInstance);
        updateDriverPopupContent();
        clientUserMarker.openPopup();
      }

      try {
        const dLat = currentDriverCoords.lat;
        const dLon = currentDriverCoords.lon;
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${dLon},${dLat};${cLon},${cLat}?overview=full&geometries=geojson`;
        const osrmRes = await fetch(osrmUrl);
        if (osrmRes.ok) {
          const osrmData = await osrmRes.json();
          if (osrmData.routes && osrmData.routes.length > 0) {
            const route = osrmData.routes[0];
            const distanceKm = (route.distance / 1000).toFixed(1);
            const durationMin = Math.max(3, Math.round(route.duration / 60) + 2);

            if (liveMapInstance && typeof L !== 'undefined') {
              if (etaRouteLayer) liveMapInstance.removeLayer(etaRouteLayer);
              etaRouteLayer = L.geoJSON(route.geometry, {
                style: {
                  color: currentTheme === 'dark' ? '#eef2f7' : '#11151c',
                  weight: 4,
                  opacity: 0.9,
                  dashArray: '6, 8',
                  lineCap: 'round',
                  lineJoin: 'round'
                }
              }).addTo(liveMapInstance);

              liveMapInstance.fitBounds([[dLat, dLon], [cLat, cLon]], { padding: [44, 44] });
            }

            const etaCard = document.getElementById('client-eta-card');
            if (etaCard) {
              etaCard.classList.add('is-shown');
              setText('eta-time-val', `~${durationMin} min`);
              setText('eta-distance-val', `(${distanceKm} km)`);
            }
          }
        }
      } catch (err) {
        console.warn('OSRM ETA error:', err);
      }

      if (btn) btn.disabled = false;
      if (labelEl) labelEl.textContent = translations[currentLanguage].locateUserBtn;
    },
    () => {
      showToast(translations[currentLanguage].geoDenied);
      if (btn) btn.disabled = false;
      if (labelEl) labelEl.textContent = translations[currentLanguage].locateUserBtn;
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
  );
}

async function reverseGeocodeCoords(lat, lon) {
  try {
    const res = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lon}`);
    if (res.ok) {
      const data = await res.json();
      if (data.features && data.features.length > 0) {
        const p = data.features[0].properties || {};
        const street = p.name || p.street || 'Current location';
        const num = p.housenumber ? ` ${p.housenumber}` : '';
        const district = p.district || p.suburb || p.city || 'Warszawa';
        return `${street}${num}, ${district}`;
      }
    }
  } catch (e) {
    console.warn('Reverse geocoding error:', e);
  }
  return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
}

async function autoDetectPickupAddress() {
  triggerHaptic(16);
  const t = translations[currentLanguage];
  const pickupInput = document.getElementById('ride-pickup');
  const labelEl = document.getElementById('lbl-autodetect-gps');
  if (!pickupInput) return;

  const applyCoords = async (lat, lon) => {
    currentClientCoords = { lat, lon };
    const addr = await reverseGeocodeCoords(lat, lon);
    pickupInput.value = addr;
    pickupInput.dataset.lat = String(lat);
    pickupInput.dataset.lon = String(lon);
    calculateAccurateRoute();
    if (labelEl) {
      labelEl.textContent = t.gpsDetected;
      setTimeout(() => {
        labelEl.textContent = translations[currentLanguage].lblAutodetectGps;
      }, 2000);
    }
  };

  if (labelEl) labelEl.textContent = t.locatingText;

  if (currentClientCoords) {
    await applyCoords(currentClientCoords.lat, currentClientCoords.lon);
    return;
  }

  if (!navigator.geolocation) {
    showToast(t.geoUnsupported);
    if (labelEl) labelEl.textContent = t.lblAutodetectGps;
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      await applyCoords(pos.coords.latitude, pos.coords.longitude);
    },
    () => {
      showToast(translations[currentLanguage].geoDenied);
      if (labelEl) labelEl.textContent = translations[currentLanguage].lblAutodetectGps;
    },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
  );
}

async function openBookingWithClientLocation() {
  triggerHaptic(16);
  scrollToBooking();
  if (currentClientCoords) {
    const pickupInput = document.getElementById('ride-pickup');
    if (pickupInput) {
      const addr = await reverseGeocodeCoords(currentClientCoords.lat, currentClientCoords.lon);
      pickupInput.value = addr;
      pickupInput.dataset.lat = String(currentClientCoords.lat);
      pickupInput.dataset.lon = String(currentClientCoords.lon);
    }
  }
}

// ==================================================
// 8) Autocomplete & Single-Source Calculator
// ==================================================
function initAddressAutocomplete() {
  const pickupInput = document.getElementById('ride-pickup');
  const destInput = document.getElementById('ride-destination');
  const pickupList = document.getElementById('pickup-suggestions');
  const destList = document.getElementById('dest-suggestions');

  const wireInput = (input, dropdown, timerKey) => {
    if (!input || !dropdown) return;
    input.addEventListener('input', () => {
      delete input.dataset.lat;
      delete input.dataset.lon;

      clearTimeout(calcDebounceTimer);
      calcDebounceTimer = setTimeout(calculateAccurateRoute, 350);

      const q = input.value.trim();
      const prevTimer = timerKey === 'pickup' ? debouncePickupTimer : debounceDestTimer;
      clearTimeout(prevTimer);

      if (q.length < 3) {
        dropdown.style.display = 'none';
        return;
      }

      const newTimer = setTimeout(() => {
        fetchPhotonSuggestions(q, dropdown, (item) => {
          input.value = item.name;
          input.dataset.lat = String(item.lat);
          input.dataset.lon = String(item.lon);
          dropdown.style.display = 'none';
          calculateAccurateRoute();
        });
      }, 250);

      if (timerKey === 'pickup') debouncePickupTimer = newTimer;
      else debounceDestTimer = newTimer;
    });
  };

  wireInput(pickupInput, pickupList, 'pickup');
  wireInput(destInput, destList, 'dest');

  document.addEventListener('click', (e) => {
    if (pickupList && !pickupList.contains(e.target) && e.target !== pickupInput) {
      pickupList.style.display = 'none';
    }
    if (destList && !destList.contains(e.target) && e.target !== destInput) {
      destList.style.display = 'none';
    }
  });
}

async function fetchPhotonSuggestions(query, container, onSelect) {
  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&lat=52.2297&lon=21.0122&limit=5`;
    const res = await fetch(url);
    if (!res.ok) return;
    const data = await res.json();

    container.innerHTML = '';
    if (!data.features || data.features.length === 0) {
      container.style.display = 'none';
      return;
    }

    data.features.forEach((feat) => {
      const p = feat.properties || {};
      const street = p.name || p.street || query;
      const num = p.housenumber ? ` ${p.housenumber}` : '';
      const district = p.district || p.suburb || p.city || 'Warszawa';
      const displayName = `${street}${num}`;
      const subName = `${district}, ${p.country || 'Poland'}`;

      const item = document.createElement('div');
      item.className = 'autocomplete-item';
      item.innerHTML = `
        <span class="main-name">${escapeHtml(displayName)}</span>
        <span class="sub-name">${escapeHtml(subName)}</span>
      `;
      item.addEventListener('click', () => {
        onSelect({
          name: `${displayName}, ${district}`,
          lat: feat.geometry.coordinates[1],
          lon: feat.geometry.coordinates[0]
        });
      });
      container.appendChild(item);
    });
    container.style.display = 'block';
  } catch (e) {
    console.warn('Autocomplete error:', e);
    container.style.display = 'none';
  }
}

function calculateRateDetails(timeStr) {
  const night = isNightRate(timeStr || '12:00');
  const baseRate = night ? NIGHT_RATE_PER_KM : DAY_RATE_PER_KM;
  return { baseRate, isNight: night };
}

function calculateEstimatedDistance(pickup, destination) {
  const p = (pickup || '').toLowerCase();
  const d = (destination || '').toLowerCase();

  if (d.includes('modlin') || p.includes('modlin')) return 40;
  if (d.includes('chopin') || p.includes('chopin') || d.includes('okęcie') || p.includes('okęcie') || d.includes('lotnisko') || p.includes('lotnisko')) return 14;
  if (d.includes('arkadia') || p.includes('arkadia')) return 7;
  if (d.includes('stare miasto') || p.includes('stare miasto') || d.includes('starówka') || p.includes('old town')) return 6;
  if (d.includes('centraln') || p.includes('centraln') || d.includes('dworzec')) return 5;
  if (d.includes('kultur') || p.includes('kultur') || d.includes('pkin')) return 4;

  return 8;
}

async function calculateAccurateRoute() {
  if (selectedPlan && selectedPlan.fixedPrice !== null) return;

  const pickupInput = document.getElementById('ride-pickup');
  const destInput = document.getElementById('ride-destination');
  const calcBox = document.getElementById('calculator-result');
  if (!pickupInput || !destInput || !calcBox) return;

  const pickup = pickupInput.value.trim();
  const dest = destInput.value.trim();
  if (!pickup || !dest) {
    calcBox.classList.add('hidden');
    return;
  }

  let distanceKm = null;
  const pLat = parseFloat(pickupInput.dataset.lat);
  const pLon = parseFloat(pickupInput.dataset.lon);
  const dLat = parseFloat(destInput.dataset.lat);
  const dLon = parseFloat(destInput.dataset.lon);

  if (!isNaN(pLat) && !isNaN(pLon) && !isNaN(dLat) && !isNaN(dLon)) {
    try {
      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${pLon},${pLat};${dLon},${dLat}?overview=false`;
      const res = await fetch(osrmUrl);
      if (res.ok) {
        const data = await res.json();
        if (data.routes && data.routes.length > 0) {
          distanceKm = parseFloat((data.routes[0].distance / 1000).toFixed(1));
        }
      }
    } catch (e) {
      console.warn('OSRM routing fallback:', e);
    }
  }

  if (distanceKm === null) {
    distanceKm = calculateEstimatedDistance(pickup, dest);
  }

  const rateDetails = calculateRateDetails(selectedTimeStr || '12:00');
  const totalPrice = parseFloat((PICKUP_FEE_PLN + distanceKm * rateDetails.baseRate).toFixed(2));

  bookingData.distance = distanceKm;
  bookingData.price = totalPrice;

  const t = translations[currentLanguage];
  setText('calc-val-distance', `~${distanceKm} km`);
  setText('calc-val-rate', `${rateDetails.baseRate.toFixed(2)} PLN/km`);
  setText('calc-val-pickup', `${PICKUP_FEE_PLN.toFixed(2)} PLN`);

  const modRow = document.getElementById('calc-modifier-row');
  if (modRow) {
    if (rateDetails.isNight) {
      modRow.classList.remove('hidden');
      setText('calc-val-surcharge', t.calcNightMod);
    } else {
      modRow.classList.add('hidden');
    }
  }

  setText('calc-val-total', `${totalPrice.toFixed(2)} PLN`);
  calcBox.classList.remove('hidden');
}

function setQuickDestination(destName, lat, lon) {
  triggerHaptic(14);
  const destInput = document.getElementById('ride-destination');
  const pickupInput = document.getElementById('ride-pickup');

  if (destInput) {
    destInput.value = destName;
    if (lat && lon) {
      destInput.dataset.lat = String(lat);
      destInput.dataset.lon = String(lon);
    }
  }
  if (pickupInput && !pickupInput.value.trim()) {
    pickupInput.value = 'Warszawa Centralna';
    pickupInput.dataset.lat = '52.2289';
    pickupInput.dataset.lon = '21.0032';
  }
  calculateAccurateRoute();
}

// One-tap airport transfer booking right from Hero (P47)
function quickAirportBook(destName, lat, lon) {
  triggerHaptic(16);
  selectedPlan = null;
  updateActivePlanBanner();

  const targetDate = selectedDateStr || (availableDates[1] && availableDates[1].iso) || formatDateLocal(new Date());
  const firstOpen = BOOKING_HOURS.find((h) => !isSlotInPast(targetDate, h)) || '10:00';
  openBookingModal(targetDate, firstOpen);
  setQuickDestination(destName, lat, lon);
}

// ==================================================
// 9) Calendar & Slots
// ==================================================
function generateDays(preserveSelection = false) {
  const daySelector = document.getElementById('day-selector');
  if (!daySelector) return;

  const today = new Date();
  availableDates = [];
  const daysShort = daysShortMap[currentLanguage] || daysShortMap.en;

  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    availableDates.push({
      iso: formatDateLocal(d),
      name: daysShort[d.getDay()],
      shortDate: `${d.getDate()}.${d.getMonth() + 1}`
    });
  }

  if (!preserveSelection || !selectedDateStr || !availableDates.some((x) => x.iso === selectedDateStr)) {
    const todayIso = availableDates[0].iso;
    const anyLeftToday = BOOKING_HOURS.some((h) => !isSlotInPast(todayIso, h));
    selectedDateStr = anyLeftToday ? todayIso : availableDates[1].iso;
  }

  daySelector.innerHTML = '';
  availableDates.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `day-btn${item.iso === selectedDateStr ? ' active' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', item.iso === selectedDateStr ? 'true' : 'false');
    btn.setAttribute('data-date', item.iso);
    btn.innerHTML = `
      <span class="day-name">${escapeHtml(item.name)}</span>
      <span class="day-date tabular">${escapeHtml(item.shortDate)}</span>
    `;
    btn.addEventListener('click', () => selectDay(btn, item.iso));
    daySelector.appendChild(btn);
  });

  setText('selected-date-label', formatDisplayDate(selectedDateStr));
}

function selectDay(element, dateString) {
  triggerHaptic(12);
  document.querySelectorAll('.day-btn').forEach((btn) => {
    btn.classList.remove('active');
    btn.setAttribute('aria-selected', 'false');
  });
  element.classList.add('active');
  element.setAttribute('aria-selected', 'true');
  selectedDateStr = dateString;
  setText('selected-date-label', formatDisplayDate(dateString));
  loadSlots(dateString);
}

function selectNextDay() {
  if (availableDates.length < 2) return;
  const tomorrowIso = availableDates[1].iso;
  const tomorrowBtn = document.querySelector(`.day-btn[data-date="${tomorrowIso}"]`);
  if (tomorrowBtn) selectDay(tomorrowBtn, tomorrowIso);
}

async function loadSlots(dateString) {
  const slotsContainer = document.getElementById('slots-container');
  if (!slotsContainer) return;

  slotsContainer.innerHTML = new Array(15).fill('<div class="slot-skeleton" aria-hidden="true"></div>').join('');

  let occupiedSlots = [];
  if (N8N_GET_SLOTS_URL) {
    try {
      const response = await fetch(`${N8N_GET_SLOTS_URL}?date=${encodeURIComponent(dateString)}`);
      if (response.ok) {
        const rawSlots = await response.json();
        if (Array.isArray(rawSlots)) {
          occupiedSlots = rawSlots
            .map((item) => (typeof item === 'object' && item !== null ? item.booking_time || item.time : item))
            .filter(Boolean);
        }
      }
    } catch (e) {
      console.warn('Slots fetch error:', e);
    }
  }

  try {
    const localBookings = JSON.parse(localStorage.getItem('taxi_local_bookings') || '{}');
    const localTimes = JSON.parse(localStorage.getItem('taxi_local_bookings_times') || '{}');
    const now = Date.now();
    (localBookings[dateString] || []).forEach((slot) => {
      const ts = localTimes[`${dateString}_${slot}`] || 0;
      if (now - ts < 30000 && !occupiedSlots.includes(slot)) {
        occupiedSlots.push(slot);
      }
    });
  } catch (_) {}

  renderSlots(occupiedSlots);
}

function renderSlots(occupiedSlots) {
  const slotsContainer = document.getElementById('slots-container');
  const notice = document.getElementById('slots-notice');
  if (!slotsContainer) return;
  slotsContainer.innerHTML = '';

  const t = translations[currentLanguage];
  let allPast = true;

  BOOKING_HOURS.forEach((time) => {
    const isOccupied = occupiedSlots.includes(time);
    const isPast = isSlotInPast(selectedDateStr, time);
    const night = isNightRate(time);

    if (!isPast) allPast = false;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn';

    if (isOccupied || isPast) {
      btn.classList.add('occupied');
      btn.disabled = true;
    } else if (night) {
      btn.classList.add('night-rate');
    } else {
      btn.classList.add('day-rate');
    }

    const labelText = isPast
      ? t.statusPassed
      : isOccupied
      ? t.statusTaken
      : night
      ? t.nightRateLabel
      : t.dayRateLabel;

    btn.innerHTML = `
      <span class="slot-time tabular">${time}</span>
      <span class="slot-label">${escapeHtml(labelText)}</span>
    `;

    if (!isOccupied && !isPast) {
      btn.addEventListener('click', () => openBookingModal(selectedDateStr, time));
    }

    slotsContainer.appendChild(btn);
  });

  if (notice) {
    const isToday = availableDates[0] && selectedDateStr === availableDates[0].iso;
    notice.classList.toggle('is-shown', isToday && allPast);
  }
}

function bookPricingPlan(plan) {
  selectedPlan = plan;
  updateActivePlanBanner();
  scrollToBooking();
  showToast(translations[currentLanguage].activePlanMsg(plan.label, plan.price));
}

function selectStandardRate() {
  selectedPlan = null;
  updateActivePlanBanner();
  scrollToBooking();
  showToast(translations[currentLanguage].standardPlanMsg);
}

function clearSelectedPlan() {
  selectedPlan = null;
  updateActivePlanBanner();
}

function updateActivePlanBanner() {
  const banner = document.getElementById('active-plan-banner');
  const textEl = document.getElementById('active-plan-text');
  if (!banner || !textEl) return;
  if (selectedPlan && selectedPlan.fixedPrice !== null) {
    textEl.textContent = translations[currentLanguage].activePlanMsg(selectedPlan.label, selectedPlan.price);
    banner.classList.add('is-shown');
  } else {
    banner.classList.remove('is-shown');
  }
}

function scrollToBooking() {
  triggerHaptic(14);
  const el = document.getElementById('booking-section');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// ==================================================
// 10) Booking Modal & Submission
// ==================================================
function openBookingModal(date, time) {
  selectedDateStr = date;
  selectedTimeStr = time;
  bookingData = {};

  const modal = document.getElementById('booking-modal');
  const modalInfo = document.getElementById('booking-modal-info');
  const destGroup = document.getElementById('destination-group');
  const destInput = document.getElementById('ride-destination');
  const calcBox = document.getElementById('calculator-result');
  const statusMsg = document.getElementById('booking-status-message');
  const submitBtn = document.getElementById('btn-submit-booking');
  if (!modal) return;

  clearFormStatus(statusMsg);
  if (submitBtn) submitBtn.disabled = false;
  if (calcBox) calcBox.classList.add('hidden');

  const t = translations[currentLanguage];
  const night = isNightRate(time);
  const rateText = night ? t.nightRateLabel : t.dayRateLabel;
  if (modalInfo) modalInfo.textContent = `${formatDisplayDate(date)}, ${time} (${rateText})`;

  const savedUser = getSavedUser();
  if (savedUser) {
    const nameInput = document.getElementById('client-name');
    const phoneInput = document.getElementById('client-phone');
    if (nameInput && !nameInput.value.trim() && savedUser.fullName) nameInput.value = savedUser.fullName;
    if (phoneInput && !phoneInput.value.trim() && savedUser.phone) phoneInput.value = savedUser.phone;
  }

  if (selectedPlan && selectedPlan.fixedPrice !== null) {
    if (savedUser) {
      if (destGroup) destGroup.classList.add('hidden');
      if (destInput) {
        destInput.removeAttribute('required');
        destInput.value = `Plan: ${selectedPlan.label}`;
      }
    } else {
      if (destGroup) destGroup.classList.remove('hidden');
      if (destInput) {
        destInput.setAttribute('required', 'required');
        destInput.value = '';
      }
    }

    const total = selectedPlan.fixedPrice + PICKUP_FEE_PLN;
    bookingData.price = total;
    bookingData.distance = selectedPlan.fixedKm || 0;

    setText('calc-val-distance', selectedPlan.fixedKm ? `${selectedPlan.fixedKm} ${t.calcTotalLimit}` : '-');
    setText('calc-val-rate', `${selectedPlan.price.toFixed(2)} PLN`);
    setText('calc-val-pickup', `${PICKUP_FEE_PLN.toFixed(2)} PLN`);
    const modRow = document.getElementById('calc-modifier-row');
    if (modRow) modRow.classList.add('hidden');
    setText('calc-val-total', `${total.toFixed(2)} PLN`);
    if (calcBox) calcBox.classList.remove('hidden');
  } else {
    if (destGroup) destGroup.classList.remove('hidden');
    if (destInput) {
      destInput.setAttribute('required', 'required');
      destInput.value = '';
    }
  }

  const pickupInput = document.getElementById('ride-pickup');
  if (pickupInput && !pickupInput.value.trim() && currentClientCoords) {
    reverseGeocodeCoords(currentClientCoords.lat, currentClientCoords.lon).then((addr) => {
      pickupInput.value = addr;
      pickupInput.dataset.lat = String(currentClientCoords.lat);
      pickupInput.dataset.lon = String(currentClientCoords.lon);
      calculateAccurateRoute();
    });
  }

  modal.classList.add('show');
}

function closeBookingModal() {
  const modal = document.getElementById('booking-modal');
  if (modal) modal.classList.remove('show');
  const form = document.getElementById('booking-form');
  if (form) form.reset();
  clearFormStatus(document.getElementById('booking-status-message'));
  const calcBox = document.getElementById('calculator-result');
  if (calcBox) calcBox.classList.add('hidden');
}

async function submitBooking(event) {
  event.preventDefault();
  const t = translations[currentLanguage];
  const statusMsg = document.getElementById('booking-status-message');
  const submitBtn = document.getElementById('btn-submit-booking');
  if (!statusMsg || !submitBtn) return;

  const name = document.getElementById('client-name').value.trim();
  const phone = document.getElementById('client-phone').value.trim();
  const pickup = document.getElementById('ride-pickup').value.trim();
  const destination = document.getElementById('ride-destination').value.trim();

  const phoneClean = phone.replace(/[\s\-()]/g, '');
  if (phoneClean.length < 7 || phoneClean.length > 18) {
    setFormStatus(statusMsg, 'error', t.phoneInvalidMsg);
    triggerHaptic([30, 40, 30]);
    return;
  }

  triggerHaptic(18);

  if (selectedPlan && selectedPlan.fixedPrice !== null) {
    bookingData.price = selectedPlan.fixedPrice + PICKUP_FEE_PLN;
    bookingData.distance = selectedPlan.fixedKm || 0;
  } else if (!bookingData.price) {
    bookingData.distance = calculateEstimatedDistance(pickup, destination);
    const rate = calculateRateDetails(selectedTimeStr);
    bookingData.price = parseFloat((PICKUP_FEE_PLN + bookingData.distance * rate.baseRate).toFixed(2));
  }

  const bookingId =
    window.crypto && crypto.randomUUID
      ? crypto.randomUUID()
      : `booking-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  const payload = {
    bookingId,
    date: selectedDateStr,
    time: selectedTimeStr,
    name,
    phone,
    pickup_address: pickup,
    destination_address: destination,
    estimated_distance: bookingData.distance,
    price: bookingData.price
  };

  const savedUser = getSavedUser();
  if (savedUser && savedUser.id) payload.userId = savedUser.id;

  setFormStatus(statusMsg, 'info', t.sendingText);
  submitBtn.disabled = true;

  try {
    const response = await fetch(N8N_BOOK_SLOT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (response.ok) {
      showBookingSuccess(statusMsg, bookingId, payload);
    } else {
      const errData = await response.json().catch(() => ({}));
      setFormStatus(statusMsg, 'error', `${t.bookingErrorPrefix}${errData.error || 'Server error'}`);
      submitBtn.disabled = false;
    }
  } catch (e) {
    console.warn('Booking network error:', e);
    setFormStatus(statusMsg, 'error', t.historyNetworkError);
    submitBtn.disabled = false;
  }
}

function showBookingSuccess(statusMsg, bookingId, payload) {
  setFormStatus(statusMsg, 'success', translations[currentLanguage].bookingSuccessText);

  try {
    const localBookings = JSON.parse(localStorage.getItem('taxi_local_bookings') || '{}');
    if (!localBookings[selectedDateStr]) localBookings[selectedDateStr] = [];
    if (!localBookings[selectedDateStr].includes(selectedTimeStr)) {
      localBookings[selectedDateStr].push(selectedTimeStr);
    }
    localStorage.setItem('taxi_local_bookings', JSON.stringify(localBookings));

    const localTimes = JSON.parse(localStorage.getItem('taxi_local_bookings_times') || '{}');
    localTimes[`${selectedDateStr}_${selectedTimeStr}`] = Date.now();
    localStorage.setItem('taxi_local_bookings_times', JSON.stringify(localTimes));
  } catch (_) {}

  const activeBooking = {
    id: bookingId,
    date: payload.date,
    time: payload.time,
    pickup_address: payload.pickup_address,
    destination_address: payload.destination_address,
    price: payload.price,
    distance: payload.estimated_distance,
    status: 'pending',
    timestamp: Date.now()
  };
  saveBookingState(activeBooking);

  selectedPlan = null;
  updateActivePlanBanner();

  setTimeout(() => {
    closeBookingModal();
    loadSlots(selectedDateStr);
    showStatusWidget(activeBooking);
    startStatusWidgetEngine(activeBooking);
  }, 1500);
}

// ==================================================
// 11) User Profile & History
// ==================================================
function getSavedUser() {
  try {
    const raw = localStorage.getItem('currentUser');
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function openProfileModal() {
  const modal = document.getElementById('profile-modal');
  if (!modal) return;
  modal.classList.add('show');

  const user = getSavedUser();
  if (user && user.id) {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('profile-section').classList.remove('hidden');
    setText('profile-user-name', user.fullName || '');
    setText('profile-user-phone', user.phone || '-');
    loadRideHistory(user.id);
  } else {
    showLoggedOutUI();
  }
}

function showLoggedOutUI() {
  document.getElementById('auth-section').classList.remove('hidden');
  document.getElementById('profile-section').classList.add('hidden');
  const form = document.getElementById('auth-form');
  if (form) form.reset();
  clearFormStatus(document.getElementById('auth-status-message'));
}

function closeProfileModal() {
  const modal = document.getElementById('profile-modal');
  if (modal) modal.classList.remove('show');
}

async function submitAuth(event) {
  event.preventDefault();
  const t = translations[currentLanguage];
  const statusMsg = document.getElementById('auth-status-message');
  const submitBtn = document.getElementById('auth-submit-btn');
  if (!statusMsg || !submitBtn) return;

  const fullName = document.getElementById('auth-fullname').value.trim();
  const password = document.getElementById('auth-password').value;
  const phone = document.getElementById('auth-phone').value.trim();

  setFormStatus(statusMsg, 'info', t.authLoading);
  submitBtn.disabled = true;

  try {
    const response = await fetch(N8N_AUTH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, password, phone })
    });

    if (response.ok) {
      let res = await response.json();
      if (Array.isArray(res)) res = res[0] || {};
      if (res.success) {
        const user = { id: res.userId, fullName: res.fullName, phone: res.phone };
        localStorage.setItem('currentUser', JSON.stringify(user));

        const nameInput = document.getElementById('client-name');
        const phoneInput = document.getElementById('client-phone');
        if (nameInput) nameInput.value = user.fullName;
        if (phoneInput && user.phone) phoneInput.value = user.phone;

        setText('profile-btn-label', user.fullName.split(' ')[0]);
        setFormStatus(statusMsg, 'success', t.authSuccess);

        setTimeout(() => {
          document.getElementById('auth-section').classList.add('hidden');
          document.getElementById('profile-section').classList.remove('hidden');
          setText('profile-user-name', user.fullName);
          setText('profile-user-phone', user.phone || '-');
          clearFormStatus(statusMsg);
          loadRideHistory(user.id);
        }, 700);
      } else {
        setFormStatus(statusMsg, 'error', res.message || 'Authentication failed');
      }
    } else {
      setFormStatus(statusMsg, 'error', 'Server error');
    }
  } catch (e) {
    console.warn('Auth error:', e);
    setFormStatus(statusMsg, 'error', t.historyNetworkError);
  } finally {
    submitBtn.disabled = false;
  }
}

async function loadRideHistory(userId) {
  const container = document.getElementById('history-container');
  if (!container) return;
  const t = translations[currentLanguage];
  container.innerHTML = `<div class="history-empty">${escapeHtml(t.historyLoading)}</div>`;

  try {
    const response = await fetch(`${N8N_HISTORY_URL}?userId=${encodeURIComponent(userId)}`);
    if (!response.ok) {
      container.innerHTML = `<div class="history-empty">${escapeHtml(t.historyError)}</div>`;
      return;
    }

    let bookings = await response.json();
    if (!Array.isArray(bookings)) bookings = [bookings];
    const valid = bookings.filter((b) => b && b.id);

    try {
      const localBookings = JSON.parse(localStorage.getItem('taxi_local_bookings') || '{}');
      let changed = false;
      valid.forEach((b) => {
        if ((b.status === 'rejected' || b.status === 'cancelled') && localBookings[b.booking_date]) {
          const prevLen = localBookings[b.booking_date].length;
          localBookings[b.booking_date] = localBookings[b.booking_date].filter((x) => x !== b.booking_time);
          if (localBookings[b.booking_date].length !== prevLen) changed = true;
        }
      });
      if (changed) {
        localStorage.setItem('taxi_local_bookings', JSON.stringify(localBookings));
        if (selectedDateStr) loadSlots(selectedDateStr);
      }
    } catch (_) {}

    renderHistoryList(valid, container);
  } catch (e) {
    console.warn('History error:', e);
    container.innerHTML = `<div class="history-empty">${escapeHtml(t.historyNetworkError)}</div>`;
  }
}

function renderHistoryList(bookings, container) {
  const t = translations[currentLanguage];
  if (!bookings || bookings.length === 0) {
    container.innerHTML = `<div class="history-empty">${escapeHtml(t.noHistory)}</div>`;
    return;
  }

  const labelMap = {
    confirmed: t.badgeConfirmed,
    rejected: t.badgeRejected,
    pending: t.badgePending,
    counter_offer: t.badgeCounter
  };

  container.innerHTML = '';
  bookings.forEach((b) => {
    const statusClass = labelMap[b.status] ? b.status : 'pending';
    const statusText = labelMap[b.status] || b.status;
    const priceVal = Number(b.proposed_price || b.price || 0).toFixed(2);
    const canCancel = b.status === 'pending' || b.status === 'confirmed' || b.status === 'counter_offer';

    const card = document.createElement('div');
    card.className = 'history-item';
    card.innerHTML = `
      <div>
        <div class="history-route-main tabular">${escapeHtml(formatDisplayDate(b.booking_date))}, ${escapeHtml(b.booking_time)}</div>
        <div class="history-route-sub">${escapeHtml(b.pickup_address)} — ${escapeHtml(b.destination_address)}</div>
      </div>
      <div class="history-side">
        <span class="history-price tabular">${priceVal} PLN</span>
        <span class="status-chip ${statusClass}">${escapeHtml(statusText)}</span>
        ${canCancel ? `<button type="button" class="btn btn-danger btn-sm">${escapeHtml(t.cancelBtn)}</button>` : ''}
      </div>
    `;

    if (canCancel) {
      card.querySelector('button').addEventListener('click', () => cancelBookingFromHistory(b.id));
    }

    container.appendChild(card);
  });
}

async function cancelBookingFromHistory(bookingId) {
  const t = translations[currentLanguage];
  if (!confirm(t.cancelConfirm)) return;

  try {
    const response = await fetch(N8N_ACTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: bookingId, action: 'decline' })
    });
    if (response.ok) {
      const active = getActiveBooking();
      if (active && active.id === bookingId) {
        freeLocalSlot(active.date, active.time);
        dismissStatusWidget();
      }
      if (selectedDateStr) loadSlots(selectedDateStr);
      const user = getSavedUser();
      if (user && user.id) loadRideHistory(user.id);
    } else {
      showToast(t.historyError);
    }
  } catch (e) {
    console.warn('Cancel error:', e);
    showToast(t.historyNetworkError);
  }
}

function logout() {
  localStorage.removeItem('currentUser');
  setText('profile-btn-label', translations[currentLanguage].profileBtnText);
  showLoggedOutUI();
  const nameInput = document.getElementById('client-name');
  const phoneInput = document.getElementById('client-phone');
  if (nameInput) nameInput.value = '';
  if (phoneInput) phoneInput.value = '';
}

function initUserAuth() {
  const user = getSavedUser();
  if (!user) return;
  const nameInput = document.getElementById('client-name');
  const phoneInput = document.getElementById('client-phone');
  if (nameInput && user.fullName) nameInput.value = user.fullName;
  if (phoneInput && user.phone) phoneInput.value = user.phone;
  if (user.fullName) setText('profile-btn-label', user.fullName.split(' ')[0]);
}

// ==================================================
// 12) Active Booking Status Widget
// ==================================================
function getActiveBooking() {
  try {
    const raw = localStorage.getItem('active_taxi_booking');
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function saveBookingState(booking) {
  localStorage.setItem('active_taxi_booking', JSON.stringify(booking));
}

function freeLocalSlot(date, time) {
  try {
    const localBookings = JSON.parse(localStorage.getItem('taxi_local_bookings') || '{}');
    if (localBookings[date]) {
      localBookings[date] = localBookings[date].filter((x) => x !== time);
      localStorage.setItem('taxi_local_bookings', JSON.stringify(localBookings));
    }
  } catch (_) {}
}

function checkActiveBookingOnLoad() {
  const active = getActiveBooking();
  if (!active) return;
  const elapsed = Math.floor((Date.now() - active.timestamp) / 1000);
  if (elapsed >= 600 || active.status === 'rejected') {
    localStorage.removeItem('active_taxi_booking');
    return;
  }
  showStatusWidget(active);
  startStatusWidgetEngine(active);
}

function showStatusWidget(booking) {
  const widget = document.getElementById('booking-status-widget');
  if (!widget) return;

  setText('widget-val-pickup', booking.pickup_address);
  setText('widget-val-destination', booking.destination_address);
  setText('widget-val-price', `${Number(booking.price).toFixed(2)} PLN`);
  setText('widget-val-datetime', `${formatDisplayDate(booking.date)}, ${booking.time}`);

  renderStatusWidget(booking);
  widget.classList.remove('hidden');
}

function refreshActiveWidgetLanguage() {
  const active = getActiveBooking();
  if (active) renderStatusWidget(active);
}

function renderStatusWidget(booking) {
  const t = translations[currentLanguage];
  const badge = document.getElementById('widget-status-badge');
  const timerBox = document.getElementById('widget-timer-container');
  const counterBox = document.getElementById('widget-counter-box');
  const priceBox = document.getElementById('widget-price-box');
  const cancelBtn = document.getElementById('widget-general-cancel-btn');
  if (!badge) return;

  badge.className = 'status-chip';

  if (booking.status === 'pending') {
    badge.classList.add('pending');
    badge.textContent = t.badgePending;
    if (timerBox) timerBox.classList.remove('hidden');
    if (counterBox) counterBox.style.display = 'none';
    if (priceBox) priceBox.classList.remove('hidden');
    if (cancelBtn) {
      cancelBtn.classList.remove('hidden');
      cancelBtn.textContent = t.widgetCancelBtn;
    }
  } else if (booking.status === 'confirmed') {
    badge.classList.add('confirmed');
    badge.textContent = t.badgeConfirmed;
    if (timerBox) timerBox.classList.add('hidden');
    if (counterBox) counterBox.style.display = 'none';
    if (priceBox) priceBox.classList.remove('hidden');
    setText('widget-val-price', `${Number(booking.price).toFixed(2)} PLN`);
    if (cancelBtn) {
      cancelBtn.classList.remove('hidden');
      cancelBtn.textContent = t.widgetCancelBtn;
    }
  } else if (booking.status === 'counter_offer') {
    badge.classList.add('counter_offer');
    badge.textContent = t.badgeCounter;
    if (timerBox) timerBox.classList.add('hidden');
    if (priceBox) priceBox.classList.add('hidden');
    if (cancelBtn) cancelBtn.classList.add('hidden');
    setText('widget-val-counter-price', Number(booking.proposed_price).toFixed(2));
    if (counterBox) counterBox.style.display = 'block';
  } else if (booking.status === 'rejected') {
    badge.classList.add('rejected');
    badge.textContent = t.badgeRejected;
    if (timerBox) timerBox.classList.add('hidden');
    if (counterBox) counterBox.style.display = 'none';
    if (priceBox) priceBox.classList.remove('hidden');
    if (cancelBtn) cancelBtn.classList.add('hidden');
  }
}

function startStatusWidgetEngine(booking) {
  clearInterval(statusTimerInterval);
  clearInterval(statusPollingInterval);

  const clock = document.getElementById('widget-timer-clock');
  const totalSeconds = 600;

  statusTimerInterval = setInterval(() => {
    const elapsed = Math.floor((Date.now() - booking.timestamp) / 1000);
    const remaining = totalSeconds - elapsed;
    if (remaining <= 0) {
      clearInterval(statusTimerInterval);
      clearInterval(statusPollingInterval);
      if (clock) clock.textContent = '00:00';
      booking.status = 'rejected';
      saveBookingState(booking);
      renderStatusWidget(booking);
      freeLocalSlot(booking.date, booking.time);
      loadSlots(booking.date);
    } else if (clock) {
      const m = Math.floor(remaining / 60);
      const s = remaining % 60;
      clock.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
  }, 1000);

  statusPollingInterval = setInterval(async () => {
    if (booking.status === 'confirmed' || booking.status === 'rejected') {
      clearInterval(statusPollingInterval);
      return;
    }
    try {
      const res = await fetch(`${N8N_GET_STATUS_URL}?id=${encodeURIComponent(booking.id)}`);
      if (!res.ok) return;
      let data = await res.json();
      if (Array.isArray(data)) data = data[0] || {};
      if (data.status && data.status !== booking.status) {
        booking.status = data.status;
        if (data.proposed_price) booking.proposed_price = data.proposed_price;
        saveBookingState(booking);
        renderStatusWidget(booking);
        if (booking.status === 'rejected') {
          freeLocalSlot(booking.date, booking.time);
          loadSlots(booking.date);
        } else if (booking.status === 'confirmed') {
          loadSlots(booking.date);
        }
      }
    } catch (e) {
      console.warn('Status polling error:', e);
    }
  }, 5000);
}

function minimizeStatusWidget() {
  const widget = document.getElementById('booking-status-widget');
  if (widget) widget.classList.add('hidden');

  let bubble = document.getElementById('booking-bubble');
  if (!bubble) {
    bubble = document.createElement('button');
    bubble.type = 'button';
    bubble.id = 'booking-bubble';
    bubble.className = 'booking-bubble';
    bubble.setAttribute('aria-label', translations[currentLanguage].widgetTitle);
    bubble.innerHTML = `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 17H3v-5l2-5h14l2 5v5h-2"></path>
        <circle cx="7.5" cy="17.5" r="2"></circle>
        <circle cx="16.5" cy="17.5" r="2"></circle>
        <path d="M9.5 17.5h5"></path>
      </svg>
    `;
    bubble.addEventListener('click', () => {
      bubble.remove();
      const bk = getActiveBooking();
      if (bk) showStatusWidget(bk);
    });
    document.body.appendChild(bubble);
  }
}

function dismissStatusWidget() {
  const widget = document.getElementById('booking-status-widget');
  if (widget) widget.classList.add('hidden');
  const bubble = document.getElementById('booking-bubble');
  if (bubble) bubble.remove();

  clearInterval(statusTimerInterval);
  clearInterval(statusPollingInterval);

  const booking = getActiveBooking();
  if (booking && (booking.status === 'rejected' || booking.status === 'confirmed')) {
    localStorage.removeItem('active_taxi_booking');
  }
}

async function respondToCounter(isAccepted) {
  const booking = getActiveBooking();
  if (!booking) return;

  booking.status = isAccepted ? 'confirmed' : 'rejected';
  if (isAccepted && booking.proposed_price) booking.price = booking.proposed_price;
  saveBookingState(booking);
  renderStatusWidget(booking);

  try {
    await fetch(N8N_ACTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: booking.id,
        action: isAccepted ? 'accept' : 'decline'
      })
    });
  } catch (e) {
    console.warn('Action error:', e);
  }

  if (booking.status === 'confirmed') {
    try {
      const localBookings = JSON.parse(localStorage.getItem('taxi_local_bookings') || '{}');
      if (!localBookings[booking.date]) localBookings[booking.date] = [];
      if (!localBookings[booking.date].includes(booking.time)) {
        localBookings[booking.date].push(booking.time);
        localStorage.setItem('taxi_local_bookings', JSON.stringify(localBookings));
      }
    } catch (_) {}
  } else {
    freeLocalSlot(booking.date, booking.time);
  }
  loadSlots(booking.date);
}

// ==================================================
// 13) Modal Events & Blur-In Scroll Reveal
// ==================================================
function initModalEvents() {
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        if (overlay.id === 'booking-modal') closeBookingModal();
        else if (overlay.id === 'profile-modal') closeProfileModal();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBookingModal();
      closeProfileModal();
    }
  });
}

function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          if (entry.target.id === 'pricing-section') {
            animatePriceCounters();
          }
          if (entry.target.id === 'contact-section' && liveMapInstance) {
            setTimeout(() => liveMapInstance.invalidateSize(), 200);
          }
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -24px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}

// ==================================================
// 13.5) 2027 Wow Motion Engine (60 FPS, Touch-Gated, Reduced-Motion Safe)
// ==================================================
let priceCountersPlayed = false;

function animatePriceCounters() {
  if (priceCountersPlayed) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    priceCountersPlayed = true;
    return;
  }
  const els = document.querySelectorAll('.price-amount[data-count]');
  if (!els.length) return;
  priceCountersPlayed = true;

  const duration = 680;
  const start = performance.now();

  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    els.forEach((el) => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      if (!isNaN(target)) {
        el.textContent = String(Math.max(1, Math.round(target * eased)));
      }
    });
    if (progress < 1) requestAnimationFrame(step);
    else {
      els.forEach((el) => {
        el.textContent = el.getAttribute('data-count');
      });
    }
  };
  requestAnimationFrame(step);
}

function initScrollEffects() {
  const progressBar = document.getElementById('scroll-progress');
  const carBackdrop = document.querySelector('.hero-car-backdrop');
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ticking = false;

  const update = () => {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const docH = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar && docH > 0) {
      const ratio = Math.min(1, Math.max(0, scrollY / docH));
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (carBackdrop && !reduced && scrollY < 760) {
      const shift = Math.min(26, scrollY * 0.06);
      carBackdrop.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}

function initDesktopSpotlightAndTilt() {
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Add spotlight class to payment cards too
  document.querySelectorAll('.pay-card').forEach((c) => c.classList.add('spotlight-card'));

  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.spotlight-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mx', `${x}px`);
    card.style.setProperty('--my', `${y}px`);

    if (card.classList.contains('pay-card')) {
      const rx = ((y / rect.height) - 0.5) * -5;
      const ry = ((x / rect.width) - 0.5) * 5;
      card.classList.add('is-tilting');
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    }
  }, { passive: true });

  document.querySelectorAll('.pay-card').forEach((card) => {
    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  });
}

// ==================================================
// 14) Boot
// ==================================================
document.addEventListener('DOMContentLoaded', () => {
  currentQuoteIdx = Math.floor(Math.random() * quotes.en.length);

  let savedTheme = 'light';
  try {
    const t = localStorage.getItem('yz_taxi_theme');
    if (t === 'dark' || t === 'light') savedTheme = t;
  } catch (_) {}
  applyTheme(savedTheme);

  let savedLang = 'en';
  try {
    const stored = localStorage.getItem('yz_taxi_lang');
    if (stored && translations[stored]) savedLang = stored;
  } catch (_) {}

  initScrollReveal();
  initScrollEffects();
  initModalEvents();
  initUserAuth();
  initAddressAutocomplete();
  changeLanguage(savedLang);
  initDesktopSpotlightAndTilt();
  checkActiveBookingOnLoad();

  fetchDriverLocation();
  setInterval(fetchDriverLocation, 30000);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service worker registration failed:', err);
    });
  }
});
