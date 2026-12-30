import type { LanguageName } from '@app-types/epaper';

export type Locale = 'en' | 'hi' | 'mr';

/** Map the app's edition language to a UI locale. */
export const localeOf = (lang: LanguageName | null | undefined): Locale =>
  lang === 'Hindi' ? 'hi' : lang === 'Marathi' ? 'mr' : 'en';

type Entry = { en: string; hi: string; mr: string };

/**
 * UI string table. Keys are grouped by surface. Every value has all three
 * locales so the app can switch its chrome language when the user picks
 * Hindi / Marathi / English. Content (newspaper, articles) already comes from
 * the backend per-language; this only localises the app's own labels.
 */
export const STRINGS: Record<string, Entry> = {
  // Common
  'common.retry': { en: 'Retry', hi: 'पुनः प्रयास करें', mr: 'पुन्हा प्रयत्न करा' },
  'common.goBack': { en: 'Go back', hi: 'वापस जाएँ', mr: 'मागे जा' },
  'common.save': { en: 'Save', hi: 'सहेजें', mr: 'जतन करा' },
  'common.cancel': { en: 'Cancel', hi: 'रद्द करें', mr: 'रद्द करा' },
  'common.remove': { en: 'Remove', hi: 'हटाएँ', mr: 'काढा' },

  // Home
  'home.today': { en: "Today's ePaper", hi: 'आज का ई-पेपर', mr: 'आजचा ई-पेपर' },
  'home.chooseLanguage': { en: 'Choose Language', hi: 'भाषा चुनें', mr: 'भाषा निवडा' },
  'home.recentEditions': { en: 'Recent Editions', hi: 'हाल के संस्करण', mr: 'अलीकडील आवृत्त्या' },
  'home.seeAll': { en: 'See all', hi: 'सभी देखें', mr: 'सर्व पहा' },
  'home.readNow': { en: 'Read Now', hi: 'अभी पढ़ें', mr: 'आता वाचा' },
  'home.pages': { en: 'pages', hi: 'पृष्ठ', mr: 'पृष्ठे' },
  'home.continueReading': { en: 'Continue Reading', hi: 'पढ़ना जारी रखें', mr: 'वाचन सुरू ठेवा' },
  'home.searchHint': { en: 'Search editions & news', hi: 'संस्करण और खबरें खोजें', mr: 'आवृत्त्या व बातम्या शोधा' },

  // Quick actions / nav
  'action.latestNews': { en: 'Latest News', hi: 'ताज़ा खबरें', mr: 'ताज्या बातम्या' },
  'action.byDate': { en: 'By Date', hi: 'तारीख से', mr: 'तारखेनुसार' },
  'action.download': { en: 'Download', hi: 'डाउनलोड', mr: 'डाउनलोड' },
  'action.downloads': { en: 'Downloads', hi: 'डाउनलोड', mr: 'डाउनलोड' },
  'action.bookmarks': { en: 'Bookmarks', hi: 'बुकमार्क', mr: 'बुकमार्क' },
  'action.offline': { en: 'Offline', hi: 'ऑफ़लाइन', mr: 'ऑफलाइन' },
  'action.notifications': { en: 'Notifications', hi: 'सूचनाएँ', mr: 'सूचना' },
  'nav.home': { en: 'Home', hi: 'होम', mr: 'होम' },
  'nav.allEditions': { en: 'All Editions', hi: 'सभी संस्करण', mr: 'सर्व आवृत्त्या' },
  'nav.profile': { en: 'Profile', hi: 'प्रोफ़ाइल', mr: 'प्रोफाइल' },
  'nav.settings': { en: 'Settings', hi: 'सेटिंग्स', mr: 'सेटिंग्ज' },
  'nav.about': { en: 'About', hi: 'परिचय', mr: 'विषयी' },

  // Drawer
  'drawer.hi': { en: 'HI!', hi: 'नमस्ते!', mr: 'नमस्कार!' },
  'drawer.guest': { en: 'GUEST', hi: 'अतिथि', mr: 'पाहुणे' },
  'drawer.editProfile': { en: 'Edit Profile', hi: 'प्रोफ़ाइल संपादित करें', mr: 'प्रोफाइल संपादित करा' },
  'drawer.signIn': { en: 'Sign In', hi: 'साइन इन', mr: 'साइन इन' },
  'drawer.darkMode': { en: 'Dark Mode', hi: 'डार्क मोड', mr: 'डार्क मोड' },

  // States
  'state.noEdition': { en: 'No edition published yet', hi: 'अभी कोई संस्करण प्रकाशित नहीं हुआ', mr: 'अद्याप आवृत्ती प्रकाशित झाली नाही' },
  'state.checkBack': { en: 'Please check back soon.', hi: 'कृपया थोड़ी देर बाद देखें।', mr: 'कृपया थोड्या वेळाने पहा.' },
  'state.noEditions': { en: 'No editions found', hi: 'कोई संस्करण नहीं मिला', mr: 'आवृत्त्या आढळल्या नाहीत' },
  'state.loadingEdition': { en: 'Loading edition…', hi: 'संस्करण लोड हो रहा है…', mr: 'आवृत्ती लोड होत आहे…' },

  // Date picker
  'date.openByDate': { en: 'Open by date', hi: 'तारीख से खोलें', mr: 'तारखेनुसार उघडा' },
  'date.chooseLangFor': { en: 'Choose language for', hi: 'इस तारीख की भाषा चुनें:', mr: 'या तारखेची भाषा निवडा:' },
  'date.hint': { en: 'Highlighted dates have an edition. Tap one to open it.', hi: 'हाइलाइट की गई तारीखों के संस्करण उपलब्ध हैं। खोलने के लिए टैप करें।', mr: 'हायलाइट केलेल्या तारखांना आवृत्ती आहे. उघडण्यासाठी टॅप करा.' },
  'date.none': { en: 'No editions available yet.', hi: 'अभी कोई संस्करण उपलब्ध नहीं है।', mr: 'अद्याप कोणतीही आवृत्ती उपलब्ध नाही.' },

  // Reader
  'reader.read': { en: 'Read', hi: 'पढ़ें', mr: 'वाचा' },
  'reader.articles': { en: 'articles', hi: 'लेख', mr: 'लेख' },
  'reader.removeDownload': { en: 'Remove download', hi: 'डाउनलोड हटाएँ', mr: 'डाउनलोड काढा' },
  'reader.removeConfirm': { en: 'Delete this edition from your device?', hi: 'इस संस्करण को अपने डिवाइस से हटाएँ?', mr: 'ही आवृत्ती तुमच्या डिव्हाइसवरून हटवायची?' },

  // Article tools
  'article.title': { en: 'Article', hi: 'लेख', mr: 'लेख' },
  'article.listen': { en: 'Listen', hi: 'सुनें', mr: 'ऐका' },
  'article.stop': { en: 'Stop', hi: 'रोकें', mr: 'थांबा' },
  'article.translate': { en: 'Translate', hi: 'अनुवाद', mr: 'भाषांतर' },
  'article.summary': { en: 'Summary', hi: 'सारांश', mr: 'सारांश' },
  'article.listenIn': { en: 'Listen in', hi: 'इसमें सुनें', mr: 'यामध्ये ऐका' },
  'article.preparingAudio': { en: 'Preparing audio…', hi: 'ऑडियो तैयार हो रहा है…', mr: 'ऑडिओ तयार होत आहे…' },
  'article.pause': { en: 'Pause', hi: 'रोकें', mr: 'थांबवा' },
  'article.resume': { en: 'Resume', hi: 'जारी रखें', mr: 'पुन्हा सुरू' },
  'article.translating': { en: 'Translating…', hi: 'अनुवाद हो रहा है…', mr: 'भाषांतर होत आहे…' },
  'article.showOriginal': { en: 'Show original', hi: 'मूल दिखाएँ', mr: 'मूळ दाखवा' },
  'article.showTranslation': { en: 'Show translation', hi: 'अनुवाद दिखाएँ', mr: 'भाषांतर दाखवा' },
  'article.audioError': { en: "Couldn't play audio", hi: 'ऑडियो नहीं चल पाया', mr: 'ऑडिओ वाजू शकला नाही' },

  // Settings
  'settings.title': { en: 'Settings', hi: 'सेटिंग्स', mr: 'सेटिंग्ज' },
  'settings.account': { en: 'Account', hi: 'खाता', mr: 'खाते' },
  'settings.preferences': { en: 'Preferences', hi: 'प्राथमिकताएँ', mr: 'प्राधान्ये' },
  'settings.storage': { en: 'Storage', hi: 'स्टोरेज', mr: 'स्टोरेज' },
  'settings.about': { en: 'About & Legal', hi: 'परिचय व कानूनी', mr: 'विषयी व कायदेशीर' },
  'settings.editProfile': { en: 'Edit Profile', hi: 'प्रोफ़ाइल संपादित करें', mr: 'प्रोफाइल संपादित करा' },
  'settings.notifications': { en: 'Notifications', hi: 'सूचनाएँ', mr: 'सूचना' },
  'settings.language': { en: 'Language', hi: 'भाषा', mr: 'भाषा' },
  'settings.tts': { en: 'Text-to-Speech', hi: 'टेक्स्ट-टू-स्पीच', mr: 'टेक्स्ट-टू-स्पीच' },
  'settings.clearCache': { en: 'Clear Cache', hi: 'कैश साफ़ करें', mr: 'कॅशे साफ करा' },
  'settings.feedback': { en: 'Feedback', hi: 'प्रतिक्रिया', mr: 'अभिप्राय' },
  'settings.privacy': { en: 'Privacy Policy', hi: 'गोपनीयता नीति', mr: 'गोपनीयता धोरण' },
  'settings.terms': { en: 'Terms & Conditions', hi: 'नियम एवं शर्तें', mr: 'नियम व अटी' },
  'settings.version': { en: 'App Version', hi: 'ऐप वर्शन', mr: 'अ‍ॅप आवृत्ती' },
  'settings.logout': { en: 'Logout', hi: 'लॉग आउट', mr: 'लॉग आउट' },
  'settings.cacheCleared': { en: 'Cache cleared', hi: 'कैश साफ़ हो गया', mr: 'कॅशे साफ झाले' },
  'settings.loggedOut': { en: 'Logged out', hi: 'लॉग आउट हो गए', mr: 'लॉग आउट झाले' },
  'settings.clearCacheConfirm': { en: 'Clear cached audio and images? Your downloads and bookmarks stay.', hi: 'कैश किया ऑडियो और इमेज साफ़ करें? आपके डाउनलोड और बुकमार्क सुरक्षित रहेंगे।', mr: 'कॅशे केलेला ऑडिओ व प्रतिमा साफ करायच्या? तुमचे डाउनलोड व बुकमार्क राहतील.' },
  'settings.logoutConfirm': { en: 'Log out and clear your profile on this device?', hi: 'लॉग आउट करें और इस डिवाइस से प्रोफ़ाइल हटाएँ?', mr: 'लॉग आउट करून या डिव्हाइसवरील प्रोफाइल हटवायची?' },

  // TTS settings
  'tts.voiceGender': { en: 'Voice', hi: 'आवाज़', mr: 'आवाज' },
  'tts.male': { en: 'Male', hi: 'पुरुष', mr: 'पुरुष' },
  'tts.female': { en: 'Female', hi: 'महिला', mr: 'स्त्री' },
  'tts.speed': { en: 'Default speed', hi: 'डिफ़ॉल्ट गति', mr: 'डीफॉल्ट वेग' },

  // Edit Profile
  'profile.title': { en: 'Edit Profile', hi: 'प्रोफ़ाइल संपादित करें', mr: 'प्रोफाइल संपादित करा' },
  'profile.fullName': { en: 'Full Name', hi: 'पूरा नाम', mr: 'पूर्ण नाव' },
  'profile.email': { en: 'Email', hi: 'ईमेल', mr: 'ईमेल' },
  'profile.mobile': { en: 'Mobile Number', hi: 'मोबाइल नंबर', mr: 'मोबाइल नंबर' },
  'profile.preferredLanguage': { en: 'Preferred Language', hi: 'पसंदीदा भाषा', mr: 'पसंतीची भाषा' },
  'profile.save': { en: 'Save Changes', hi: 'बदलाव सहेजें', mr: 'बदल जतन करा' },
  'profile.saved': { en: 'Profile saved', hi: 'प्रोफ़ाइल सहेजी गई', mr: 'प्रोफाइल जतन झाली' },
  'profile.nameRequired': { en: 'Please enter your name', hi: 'कृपया अपना नाम दर्ज करें', mr: 'कृपया तुमचे नाव प्रविष्ट करा' },
  'profile.invalidEmail': { en: 'Enter a valid email', hi: 'मान्य ईमेल दर्ज करें', mr: 'वैध ईमेल प्रविष्ट करा' },
  'profile.invalidMobile': { en: 'Enter a valid 10-digit mobile', hi: 'मान्य 10-अंकों का मोबाइल दर्ज करें', mr: 'वैध 10-अंकी मोबाइल प्रविष्ट करा' },
  'profile.photoSoon': { en: 'Photo upload coming soon', hi: 'फ़ोटो अपलोड जल्द आ रहा है', mr: 'फोटो अपलोड लवकरच येत आहे' },
  'profile.guest': { en: 'Guest Reader', hi: 'अतिथि पाठक', mr: 'पाहुणे वाचक' },

  // Language selection
  'lang.choose': { en: 'Choose your language', hi: 'अपनी भाषा चुनें', mr: 'तुमची भाषा निवडा' },
  'lang.continue': { en: 'Continue', hi: 'जारी रखें', mr: 'पुढे चला' },
  'lang.hint': { en: 'You can change this anytime in Settings.', hi: 'आप इसे कभी भी सेटिंग्स में बदल सकते हैं।', mr: 'तुम्ही हे कधीही सेटिंग्जमध्ये बदलू शकता.' },
};
