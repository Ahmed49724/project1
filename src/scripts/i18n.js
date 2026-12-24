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

  // login screen
  login_headline: { en: 'Your Learning Journey', ar: 'رحلة التعلم والإتقان' },
  login_google: { en: 'Continue with Google', ar: 'المتابعة عبر Google' },
  login_or_code: { en: 'or with a code', ar: 'أو عبر الكود' },
  parent_sign_in: { en: 'Sign in', ar: 'تسجيل دخول' },
  parent_new_account: { en: 'New account', ar: 'حساب جديد' },
  parent_name: { en: 'Parent name', ar: 'اسم ولي الأمر' },
  parent_password: { en: 'Password', ar: 'كلمة المرور' },

  // parent portal
  parent_portal: { en: 'Parent Portal', ar: 'بوابة ولي الأمر' },
  parent_portal_sub: { en: 'Create child access codes and enter student mode safely.', ar: 'أنشئ أكوادًا لأطفالك وادخل وضع الطالب بأمان.' },
  parent_signed_in: { en: 'Signed in as', ar: 'الحساب:' },
  parent_role: { en: 'Parent', ar: 'ولي الأمر' },
  child_name: { en: 'Child display name', ar: 'اسم الطفل' },
  child_create_code: { en: 'Create Child Code', ar: 'إنشاء كود للطفل' },
  backup_title: { en: 'Progress Backup', ar: 'نسخة احتياطية للتقدّم' },
  backup_desc: { en: 'Export progress before switching devices or clearing browser data.', ar: 'احفظ التقدّم قبل تغيير الجهاز أو مسح بيانات المتصفح.' },
  backup_export: { en: 'Export', ar: 'تصدير' },
  backup_import: { en: 'Import', ar: 'استيراد' },

  // Arabic, Quran and Islamic Studies page
  track_ar_title: { en: 'Arabic, Quran &amp; Islamic Studies', ar: 'العربي والقرآن والإسلاميات' },
  switch_track: { en: 'Switch track', ar: 'غيّر المسار' },
  en_path_intro: { en: 'Level 5: reading and games. 7 islands, each with 5 short steps. Finishing one opens the next.', ar: 'المستوى الخامس: القراءة والألعاب. ٧ جزر، في كل جزيرة ٥ خطوات قصيرة، ولما تخلّصها تتفتح اللي بعدها.' },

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

  // top bar
  brand_name: { en: 'Jamea', ar: 'جامع' },
  nav_back: { en: 'Back', ar: 'رجوع' },
  nav_home: { en: 'Home', ar: 'الرئيسية' },
  nav_theme: { en: 'Light / dark mode', ar: 'تبديل المظهر' },
  nav_logout: { en: 'Log out', ar: 'تسجيل الخروج' },
  nav_stars: { en: 'Stars earned', ar: 'النجوم المكتسبة' },
  nav_student: { en: 'Student name', ar: 'اسم الطالب' },
  nav_controls: { en: 'Controls', ar: 'أدوات التحكم' },
  calm_mode: { en: 'Calm mode', ar: 'وضع هادئ' },
  focus_mode: { en: 'Focus Mode', ar: 'وضع التركيز' },
  focus_mode_hint: { en: 'Focus Mode — one activity, full screen', ar: 'وضع التركيز — نشاط واحد بملء الشاشة' },

  // XO games: whose turn it is
  xo_turn: { en: 'Turn:', ar: 'الدور:' },

  // section bar inside a lesson
  section_nav: { en: 'Section navigation', ar: 'التنقل بين الأقسام' },
  section_prev: { en: 'Previous section', ar: 'القسم السابق' },
  section_next: { en: 'Next section', ar: 'القسم التالي' },
  section_list: { en: 'Sections', ar: 'الأقسام' },

  // tools menu and mobile drawer
  tools_title: { en: 'Learning Tools', ar: 'الأدوات التعليمية' },
  tools_learning: { en: 'Learning Tools', ar: 'أدوات التعلم' },
  tools_teacher: { en: 'Teacher Tools', ar: 'أدوات المعلم' },
  tool_break: { en: 'Break Timer', ar: 'استراحة ومؤقت' },
  tool_quran: { en: 'Quran Puzzle', ar: 'لغز القرآن' },
  tool_grammar: { en: 'Grammar Rules', ar: 'القواعد النحوية' },
  tool_grammar_short: { en: 'Grammar', ar: 'القواعد' },
  tool_words: { en: 'Word Builder', ar: 'بناء الكلمات' },
  tool_stars: { en: 'Grant +1000 Stars', ar: 'منح +1000 نجمة' },
  tool_voice_check: { en: 'Auto Voice Check', ar: 'التصحيح الصوتي التلقائي' },
  tool_voice_check_short: { en: 'Voice Check', ar: 'التصحيح الصوتي' },
  tool_teacher_voice: { en: 'Record Teacher Voice', ar: 'تسجيل صوت المعلم' },

  // bottom tabs
  tab_focus: { en: 'Focus', ar: 'التركيز' },
  tab_tools: { en: 'Tools', ar: 'الأدوات' },
  tab_me: { en: 'Me', ar: 'أنا' },
  tab_account: { en: 'My account', ar: 'حسابي' },

  // Quran puzzle window
  close: { en: 'Close', ar: 'إغلاق' },
  quran_puzzle_title: { en: 'Quran Ayah Puzzle', ar: 'لغز القرآن الكريم' },
  quran_puzzle_sub: { en: 'Arrange the words to complete the ayah', ar: 'رتّب الكلمات لتكمل الآية' },
  quran_puzzle_drop: { en: 'Answer area — tap a word to remove it', ar: 'منطقة الترتيب — اضغط على كلمة لإزالتها' },
  quran_puzzle_words: { en: 'Available words', ar: 'الكلمات المتاحة' },
  quran_puzzle_start: { en: 'Put the words in order!', ar: 'رتّب الكلمات!' },
  quran_puzzle_how: { en: 'Tap the words in the right order', ar: 'اضغط على الكلمات بالترتيب الصحيح' },
  quran_puzzle_done: { en: '🎉 Well done! Here comes a new ayah…', ar: '🎉 أحسنت! آية جديدة...' },
  quran_puzzle_retry: { en: 'So close — try again! 💪', ar: 'حاول مرة أخرى! 💪' },
};

let currentLang = 'en';
try { currentLang = localStorage.getItem('jamea_lang') || 'en'; } catch (e) {}

function setLanguage(lang) {
  currentLang = lang;
  try { localStorage.setItem('jamea_lang', lang); } catch (e) {}

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const value = uiText(el.getAttribute('data-i18n'));
    if (!value) return;
    // On the parent side auth-session.js writes this button (Login / Create Account).
    if (el.id === 'loginPrimaryAction' && document.body.dataset.loginMode === 'parent') return;

    if (el.matches('input, textarea')) {
      el.setAttribute('placeholder', value);
    } else {
      el.innerHTML = value;
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const value = uiText(el.getAttribute('data-i18n-title'));
    if (value) el.setAttribute('title', value.replace(/<[^>]*>/g, ''));
  });

  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const value = uiText(el.getAttribute('data-i18n-aria'));
    if (value) el.setAttribute('aria-label', value);
  });

  syncTabName();
}

// One dictionary text in the current language, for labels written by other scripts.
function uiText(key) {
  return (dictionary[key] && dictionary[key][currentLang]) || '';
}

// Fixed breadcrumb names; a letter or a lesson title is not listed and stays as it is.
const CRUMBS_EN = {
  'جامع': 'Jamea', 'العربية': 'Arabic', 'الإنجليزية': 'English', 'مختبر الأفعال': 'Verb Lab', 'حرف': 'Letter',
  'السكون': 'Sukoon', 'المد': 'Madd', 'الشدة': 'Shadda', 'التنوين': 'Tanween',
};
function crumbText(label) {
  const plain = String(label).replace(/\u0640/g, '');   // «الإنجلـيزية» may be written stretched
  return (currentLang === 'en' && CRUMBS_EN[plain]) || label;
}

// The last tab shows the student's name; without one ('Student' is the login's placeholder)
// it says «أنا» / "Me". A real name is never touched.
function syncTabName() {
  const el = document.getElementById('tab-name');
  if (el && ['', 'Student', dictionary.tab_me.ar, dictionary.tab_me.en].includes(el.textContent.trim())) {
    el.textContent = uiText('tab_me');
  }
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
