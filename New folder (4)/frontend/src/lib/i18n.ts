export type Language = 'ar' | 'en'

export interface Translations {
  nav: {
    dashboard: string
    leaderboards: string
    scrims: string
    dm: string
    login: string
    signup: string
    logout: string
    admin: string
  }
  auth: {
    welcomeBack: string
    createAccount: string
    joinScrimX: string
    signIn: string
    username: string
    email: string
    password: string
    sendVerificationCode: string
    verifyEmail: string
    verificationCode: string
    codeSent: string
    emailVerified: string
    completeRegistration: string
    continueWithDiscord: string
    resendCode: string
  }
  home: {
    tournaments: string
    chooseTournament: string
    noTournaments: string
    checkBackSoon: string
    primeStyle: string
  }
  dashboard: {
    title: string
    tournaments: string
  }
  admin: {
    title: string
    manageTournaments: string
    newTournament: string
    allTournaments: string
    createTournament: string
    editTournament: string
    deleteTournament: string
    tournamentTitle: string
    game: string
    gameCode: string
    season: string
    prize: string
    prizeCurrency: string
    date: string
    endDate: string
    description: string
    allowAllRanks: string
    minRank: string
    maxPlayers: string
    tournamentImage: string
    save: string
    cancel: string
    delete: string
    edit: string
  }
  common: {
    loading: string
    error: string
    success: string
    confirm: string
    cancel: string
    save: string
    delete: string
    edit: string
    join: string
    players: string
  }
}

const translations: Record<Language, Translations> = {
  ar: {
    nav: {
      dashboard: 'لوحة التحكم',
      leaderboards: 'لوحة المتصدرين',
      scrims: 'المباريات',
      dm: 'الرسائل',
      login: 'تسجيل الدخول',
      signup: 'إنشاء حساب',
      logout: 'تسجيل الخروج',
      admin: 'الإدارة',
    },
    auth: {
      welcomeBack: 'مرحباً بعودتك',
      createAccount: 'إنشاء حساب',
      joinScrimX: 'انضم إلى ScrimX Arena',
      signIn: 'تسجيل الدخول',
      username: 'اسم المستخدم',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      phone: 'رقم الجوال',
      continueWithDiscord: 'المتابعة مع Discord',
    },
    home: {
      tournaments: 'بطولات ScrimX',
      chooseTournament: 'اختر البطولة، وبعدها بنخلي لها صفحة Leaderboard داخل التطبيق 🔥',
      noTournaments: 'لا توجد بطولات متاحة حالياً',
      checkBackSoon: 'تحقق مرة أخرى قريباً لبطولات مثيرة!',
      primeStyle: 'PRIME STYLE',
    },
    dashboard: {
      title: 'البطولات',
      tournaments: 'البطولات',
    },
    admin: {
      title: 'لوحة الإدارة',
      manageTournaments: 'إدارة البطولات وإعدادات المنصة',
      newTournament: 'بطولة جديدة',
      allTournaments: 'جميع البطولات',
      createTournament: 'إنشاء بطولة',
      editTournament: 'تعديل البطولة',
      deleteTournament: 'حذف البطولة',
      tournamentTitle: 'عنوان البطولة',
      game: 'اللعبة',
      gameCode: 'رمز اللعبة',
      season: 'الموسم',
      prize: 'الجائزة',
      prizeCurrency: 'العملة',
      date: 'التاريخ',
      endDate: 'تاريخ الانتهاء',
      description: 'الوصف',
      allowAllRanks: 'السماح لجميع الرتب',
      minRank: 'الحد الأدنى للرتبة',
      maxPlayers: 'الحد الأقصى للاعبين',
      tournamentImage: 'صورة البطولة',
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      edit: 'تعديل',
    },
    common: {
      loading: 'جاري التحميل...',
      error: 'خطأ',
      success: 'نجح',
      confirm: 'تأكيد',
      cancel: 'إلغاء',
      save: 'حفظ',
      delete: 'حذف',
      edit: 'تعديل',
      join: 'انضم',
      players: 'لاعب',
    },
  },
  en: {
    nav: {
      dashboard: 'Dashboard',
      leaderboards: 'Leaderboards',
      scrims: 'Scrims',
      dm: 'DM',
      login: 'Log in',
      signup: 'Sign up',
      logout: 'Logout',
      admin: 'Admin',
    },
    auth: {
      welcomeBack: 'Welcome Back',
      createAccount: 'Create Account',
      joinScrimX: 'Join ScrimX Arena',
      signIn: 'Sign in',
      username: 'Username',
      email: 'Email',
      password: 'Password',
      phone: 'Phone Number',
      continueWithDiscord: 'Continue with Discord',
    },
    home: {
      tournaments: 'ScrimX Tournaments',
      chooseTournament: 'Choose the tournament, and then we will make a Leaderboard page for it inside the application 🔥',
      noTournaments: 'No tournaments available yet',
      checkBackSoon: 'Check back soon for exciting tournaments!',
      primeStyle: 'PRIME STYLE',
    },
    dashboard: {
      title: 'Tournaments',
      tournaments: 'Tournaments',
    },
    admin: {
      title: 'Admin Panel',
      manageTournaments: 'Manage tournaments and platform settings',
      newTournament: 'New Tournament',
      allTournaments: 'All Tournaments',
      createTournament: 'Create Tournament',
      editTournament: 'Edit Tournament',
      deleteTournament: 'Delete Tournament',
      tournamentTitle: 'Tournament Title',
      game: 'Game',
      gameCode: 'Game Code',
      season: 'Season',
      prize: 'Prize',
      prizeCurrency: 'Currency',
      date: 'Date',
      endDate: 'End Date',
      description: 'Description',
      allowAllRanks: 'Allow All Ranks',
      minRank: 'Minimum Rank',
      maxPlayers: 'Max Players',
      tournamentImage: 'Tournament Image',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
    },
    common: {
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      confirm: 'Confirm',
      cancel: 'Cancel',
      save: 'Save',
      delete: 'Delete',
      edit: 'Edit',
      join: 'Join',
      players: 'players',
    },
  },
}

export const getLanguage = (): Language => {
  if (typeof window === 'undefined') return 'en'
  try {
    return (localStorage.getItem('language') as Language) || 'en'
  } catch {
    return 'en'
  }
}

export const setLanguage = (lang: Language): void => {
  if (typeof window === 'undefined') return
  localStorage.setItem('language', lang)
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  document.documentElement.lang = lang
}

export const t = (key: string, lang?: Language): string => {
  const language = lang || getLanguage()
  const keys = key.split('.') as any[]
  let value: any = translations[language]
  for (const k of keys) {
    value = value?.[k]
  }
  return value || key
}

// Initialize language on load (client-side only)
if (typeof window !== 'undefined') {
  try {
    const lang = getLanguage()
    setLanguage(lang)
  } catch (e) {
    // Silent fail
  }
}

