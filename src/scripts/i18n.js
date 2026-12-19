// src/scripts/i18n.js
// i18n Architecture for Jamea Platform

const dictionary = {
  lang_toggle: { en: 'عربي / English', ar: 'English / عربي' },
  start_learning: {
    en: '<span class="cta-label">Start Learning</span><span class="cta-orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></span>',
    ar: '<span class="cta-label">ابدأ التعلم</span><span class="cta-orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg></span>'
  },
  student_code_placeholder: { en: 'Email or student code', ar: 'البريد الإلكتروني أو كود الطالب' },
  enter_student_code: { en: 'Sign in with Google, email, or student code to begin', ar: 'سجل الدخول بجوجل أو البريد أو كود الطالب للبدء' },

  choose_journey: { en: 'Choose Your Journey', ar: 'اختر رحلتك' },
  select_track: { en: 'Select a track to continue your learning', ar: 'اختر مسارًا لمتابعة التعلم' },

  arabic_language: { en: 'Arabic Language', ar: 'اللغة العربية' },
  arabic_desc: { en: 'Letters, Reading, and Grammar Rules', ar: 'الحروف، القراءة، والقواعد' },

  holy_quran: { en: 'Holy Quran', ar: 'القرآن الكريم' },
  quran_desc: { en: 'Reading, Memorization, and Tajweed', ar: 'التلاوة، الحفظ، والتجويد' },

  islamic_studies: { en: 'Islamic Studies', ar: 'الدراسات الإسلامية' },
  islamic_desc: { en: 'Aqeedah, Fiqh, Seerah, and Manners', ar: 'العقيدة، الفقه، السيرة، والآداب' },

  overall_progress: { en: 'Overall Progress', ar: 'التقدم العام' },
  phase_1_title: {
    en: '<span class="phase-svg" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18.2L5.8 21.5L7 14.5L2 9.5L9 8.5L12 2Z"/></svg></span><span>Phase 1: Learning to Read</span>',
    ar: '<span class="phase-svg" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L15 8.5L22 9.5L17 14.5L18.2 21.5L12 18.2L5.8 21.5L7 14.5L2 9.5L9 8.5L12 2Z"/></svg></span><span>المرحلة الأولى: تأسيس القراءة</span>'
  },
  node_alphabet: { en: 'Alphabet', ar: 'الحروف' },
  node_sukoon: { en: 'Sukoon', ar: 'السكون' },
  node_madd: { en: 'Madd', ar: 'المدود' },
  node_shadda: { en: 'Shadda', ar: 'الشدة' },
  node_tanween: { en: 'Tanween', ar: 'التنوين' },

  phase_2_title: {
    en: '<span class="phase-svg" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.4a2 2 0 0 1-.5 1.3L4.8 15.3A2.5 2.5 0 0 0 6.7 19.5h10.6a2.5 2.5 0 0 0 1.9-4.2l-4.7-5.6a2 2 0 0 1-.5-1.3V3"/><path d="M8.5 14h7"/></svg></span><span>Phase 2: The Verb Lab</span><span class="phase-cta-orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg></span>',
    ar: '<span class="phase-svg" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v5.4a2 2 0 0 1-.5 1.3L4.8 15.3A2.5 2.5 0 0 0 6.7 19.5h10.6a2.5 2.5 0 0 0 1.9-4.2l-4.7-5.6a2 2 0 0 1-.5-1.3V3"/><path d="M8.5 14h7"/></svg></span><span>المستوى الثاني: مختبر الأفعال</span><span class="phase-cta-orb" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 17 7 7"/><path d="M16 7H7v9"/></svg></span>'
  },
  phase_2_desc: { en: 'Verbs, Pronouns, Tenses, and Sentences', ar: 'الأفعال، الضمائر، الأزمنة، وبناء الجمل' },

  phase_3_title: {
    en: '<span class="phase-svg" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span><span>Phase 3: Speaking &amp; Structures</span>',
    ar: '<span class="phase-svg" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></span><span>المستوى الثالث: التحدث والتراكيب</span>'
  },
  phase_3_desc: { en: 'Conversation and Common Idioms', ar: 'المحادثة والتعبيرات الشائعة' },
};

let currentLang = localStorage.getItem('jamea_lang') || 'en';

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('jamea_lang', lang);

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const value = dictionary[key] && dictionary[key][lang];
    if (!value) return;

    if (el.matches('input, textarea')) {
      el.setAttribute('placeholder', value);
    } else {
      el.innerHTML = value;
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    const value = dictionary[key] && dictionary[key][lang];
    if (value) el.setAttribute('title', value.replace(/<[^>]*>/g, ''));
  });
}

window.toggleLanguage = function() {
  const newLang = currentLang === 'en' ? 'ar' : 'en';
  setLanguage(newLang);
  if (typeof showToast === 'function') {
    showToast(newLang === 'ar' ? 'تم التبديل للعربية' : 'Switched to English', 1500);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  setLanguage(currentLang);
});
