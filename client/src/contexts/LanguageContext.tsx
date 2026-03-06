import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'ar' | 'fr';

interface Translations {
  [key: string]: {
    ar: string;
    fr: string;
  };
}

const translations: Translations = {
  // Navigation
  'nav.home': { ar: 'الرئيسية', fr: 'Accueil' },
  'nav.search': { ar: 'البحث', fr: 'Recherche' },
  'nav.doctors': { ar: 'الأطباء', fr: 'Médecins' },
  'nav.about': { ar: 'من نحن', fr: 'À propos' },
  'nav.contact': { ar: 'اتصل بنا', fr: 'Contact' },
  'nav.homeVisit': { ar: 'طبيب في المنزل', fr: 'Médecin à domicile' },
  'nav.teleconsultation': { ar: 'استشارة عن بعد', fr: 'Téléconsultation' },
  'nav.login': { ar: 'تسجيل الدخول', fr: 'Connexion' },
  'nav.register': { ar: 'إنشاء حساب', fr: 'Inscription' },
  'nav.logout': { ar: 'تسجيل الخروج', fr: 'Déconnexion' },
  'nav.dashboard': { ar: 'لوحة التحكم', fr: 'Tableau de bord' },
  'nav.profile': { ar: 'الملف الشخصي', fr: 'Profil' },
  'nav.appointments': { ar: 'المواعيد', fr: 'Rendez-vous' },
  'nav.messages': { ar: 'الرسائل', fr: 'Messages' },
  'nav.settings': { ar: 'الإعدادات', fr: 'Paramètres' },
  'nav.subscriptions': { ar: 'الاشتراكات', fr: 'Abonnements' },
  'nav.schedule': { ar: 'جدول المواعيد', fr: 'Emploi du temps' },
  'nav.notifications': { ar: 'الإشعارات', fr: 'Notifications' },
  'nav.reviews': { ar: 'التقييمات', fr: 'Avis' },
  'nav.patients': { ar: 'المرضى', fr: 'Patients' },
  'nav.statistics': { ar: 'الإحصائيات', fr: 'Statistiques' },

  // Hero Section
  'hero.title': { ar: 'احجز موعدك الطبي بسهولة', fr: 'Réservez votre rendez-vous médical facilement' },
  'hero.subtitle': { ar: 'ابحث عن أفضل الأطباء في المغرب واحجز موعدك في دقائق', fr: 'Trouvez les meilleurs médecins au Maroc et prenez rendez-vous en quelques minutes' },
  'hero.searchPlaceholder': { ar: 'ابحث عن طبيب أو تخصص...', fr: 'Rechercher un médecin ou une spécialité...' },
  'hero.findDoctors': { ar: 'ابحث عن طبيب', fr: 'Trouver un médecin' },
  'hero.getStarted': { ar: 'ابدأ الآن', fr: 'Commencer' },
  'hero.verifiedDoctors': { ar: 'أطباء موثقون', fr: 'Médecins Vérifiés' },
  'hero.verifiedDoctorsDesc': { ar: 'متخصصون في مجال الرعاية الصحية', fr: 'Professionnels de la santé' },
  'hero.specialties': { ar: 'تخصصات طبية', fr: 'Spécialités' },
  'hero.specialtiesDesc': { ar: 'تغطية شاملة لجميع المجالات الطبية', fr: 'Couverture de tous les domaines médicaux' },
  'hero.available': { ar: 'متوفر دائماً', fr: 'Disponible' },
  'hero.availableDesc': { ar: 'دعم على مدار الساعة', fr: 'Support 24/7' },

  // Search
  'search.city': { ar: 'المدينة', fr: 'Ville' },
  'search.specialty': { ar: 'التخصص', fr: 'Spécialité' },
  'search.button': { ar: 'بحث', fr: 'Rechercher' },
  'search.selectCity': { ar: 'اختر المدينة', fr: 'Choisir la ville' },
  'search.selectSpecialty': { ar: 'اختر التخصص', fr: 'Choisir la spécialité' },
  'search.results': { ar: 'نتائج البحث', fr: 'Résultats de recherche' },
  'search.noResults': { ar: 'لا توجد نتائج', fr: 'Aucun résultat' },
  'search.filters': { ar: 'الفلاتر', fr: 'Filtres' },
  'search.sortBy': { ar: 'ترتيب حسب', fr: 'Trier par' },
  'search.price': { ar: 'السعر', fr: 'Prix' },
  'search.rating': { ar: 'التقييم', fr: 'Note' },
  'search.availability': { ar: 'التوفر', fr: 'Disponibilité' },

  // Cities
  'city.casablanca': { ar: 'الدار البيضاء', fr: 'Casablanca' },
  'city.rabat': { ar: 'الرباط', fr: 'Rabat' },
  'city.marrakech': { ar: 'مراكش', fr: 'Marrakech' },
  'city.fes': { ar: 'فاس', fr: 'Fès' },
  'city.tangier': { ar: 'طنجة', fr: 'Tanger' },
  'city.agadir': { ar: 'أكادير', fr: 'Agadir' },
  'city.meknes': { ar: 'مكناس', fr: 'Meknès' },
  'city.oujda': { ar: 'وجدة', fr: 'Oujda' },

  // Specialties
  'specialty.general': { ar: 'طب عام', fr: 'Médecine générale' },
  'specialty.cardiology': { ar: 'أمراض القلب', fr: 'Cardiologie' },
  'specialty.dermatology': { ar: 'الأمراض الجلدية', fr: 'Dermatologie' },
  'specialty.pediatrics': { ar: 'طب الأطفال', fr: 'Pédiatrie' },
  'specialty.gynecology': { ar: 'أمراض النساء', fr: 'Gynécologie' },
  'specialty.ophthalmology': { ar: 'طب العيون', fr: 'Ophtalmologie' },
  'specialty.dentistry': { ar: 'طب الأسنان', fr: 'Dentisterie' },
  'specialty.orthopedics': { ar: 'جراحة العظام', fr: 'Orthopédie' },
  'specialty.psychiatry': { ar: 'الطب النفسي', fr: 'Psychiatrie' },
  'specialty.neurology': { ar: 'طب الأعصاب', fr: 'Neurologie' },

  // Doctor Profile
  'doctor.viewProfile': { ar: 'عرض الملف', fr: 'Voir le profil' },
  'doctor.bookAppointment': { ar: 'حجز موعد', fr: 'Prendre rendez-vous' },
  'doctor.price': { ar: 'سعر الاستشارة', fr: 'Prix de consultation' },
  'doctor.experience': { ar: 'سنوات الخبرة', fr: 'Années d\'expérience' },
  'doctor.reviews': { ar: 'التقييمات', fr: 'Avis' },
  'doctor.about': { ar: 'نبذة عن الطبيب', fr: 'À propos du médecin' },
  'doctor.schedule': { ar: 'أوقات العمل', fr: 'Horaires de travail' },
  'doctor.address': { ar: 'العنوان', fr: 'Adresse' },
  'doctor.phone': { ar: 'الهاتف', fr: 'Téléphone' },
  'doctor.featured': { ar: 'طبيب مميز', fr: 'Médecin en vedette' },
  'doctor.verified': { ar: 'موثق', fr: 'Vérifié' },
  'doctor.available': { ar: 'متوفر اليوم', fr: 'Disponible aujourd\'hui' },
  'doctor.bio': { ar: 'السيرة الذاتية', fr: 'Biographie' },

  // Booking
  'booking.selectDate': { ar: 'اختر التاريخ', fr: 'Choisir la date' },
  'booking.selectTime': { ar: 'اختر الوقت', fr: 'Choisir l\'heure' },
  'booking.confirm': { ar: 'تأكيد الحجز', fr: 'Confirmer la réservation' },
  'booking.cancel': { ar: 'إلغاء', fr: 'Annuler' },
  'booking.reason': { ar: 'سبب الزيارة', fr: 'Motif de la visite' },
  'booking.notes': { ar: 'ملاحظات', fr: 'Notes' },
  'booking.success': { ar: 'تم الحجز بنجاح', fr: 'Réservation réussie' },
  'booking.morning': { ar: 'صباحاً', fr: 'Matin' },
  'booking.afternoon': { ar: 'مساءً', fr: 'Après-midi' },

  // Appointments
  'appointment.upcoming': { ar: 'المواعيد القادمة', fr: 'Rendez-vous à venir' },
  'appointment.past': { ar: 'المواعيد السابقة', fr: 'Rendez-vous passés' },
  'appointment.pending': { ar: 'في انتظار التأكيد', fr: 'En attente de confirmation' },
  'appointment.confirmed': { ar: 'مؤكد', fr: 'Confirmé' },
  'appointment.completed': { ar: 'مكتمل', fr: 'Terminé' },
  'appointment.cancelled': { ar: 'ملغي', fr: 'Annulé' },
  'appointment.reschedule': { ar: 'إعادة جدولة', fr: 'Reprogrammer' },
  'appointment.cancelAppointment': { ar: 'إلغاء الموعد', fr: 'Annuler le rendez-vous' },
  'appointment.noAppointments': { ar: 'لا توجد مواعيد', fr: 'Aucun rendez-vous' },

  // Reviews
  'review.writeReview': { ar: 'اكتب تقييم', fr: 'Écrire un avis' },
  'review.rating': { ar: 'التقييم', fr: 'Note' },
  'review.comment': { ar: 'التعليق', fr: 'Commentaire' },
  'review.submit': { ar: 'إرسال', fr: 'Soumettre' },
  'review.helpful': { ar: 'مفيد', fr: 'Utile' },

  // Messages
  'message.send': { ar: 'إرسال', fr: 'Envoyer' },
  'message.typeMessage': { ar: 'اكتب رسالتك...', fr: 'Tapez votre message...' },
  'message.noMessages': { ar: 'لا توجد رسائل', fr: 'Aucun message' },
  'message.inbox': { ar: 'صندوق الوارد', fr: 'Boîte de réception' },
  'message.sent': { ar: 'المرسلة', fr: 'Envoyés' },

  // Auth
  'auth.email': { ar: 'البريد الإلكتروني', fr: 'Email' },
  'auth.password': { ar: 'كلمة المرور', fr: 'Mot de passe' },
  'auth.confirmPassword': { ar: 'تأكيد كلمة المرور', fr: 'Confirmer le mot de passe' },
  'auth.fullName': { ar: 'الاسم الكامل', fr: 'Nom complet' },
  'auth.phone': { ar: 'رقم الهاتف', fr: 'Numéro de téléphone' },
  'auth.loginButton': { ar: 'دخول', fr: 'Se connecter' },
  'auth.registerButton': { ar: 'تسجيل', fr: 'S\'inscrire' },
  'auth.forgotPassword': { ar: 'نسيت كلمة المرور؟', fr: 'Mot de passe oublié?' },
  'auth.noAccount': { ar: 'ليس لديك حساب؟', fr: 'Pas de compte?' },
  'auth.hasAccount': { ar: 'لديك حساب بالفعل؟', fr: 'Déjà un compte?' },
  'auth.asPatient': { ar: 'كمريض', fr: 'En tant que patient' },
  'auth.asDoctor': { ar: 'كطبيب', fr: 'En tant que médecin' },

  // Dashboard
  'dashboard.welcome': { ar: 'مرحباً', fr: 'Bienvenue' },
  'dashboard.todayAppointments': { ar: 'مواعيد اليوم', fr: 'Rendez-vous aujourd\'hui' },
  'dashboard.totalPatients': { ar: 'إجمالي المرضى', fr: 'Total patients' },
  'dashboard.totalDoctors': { ar: 'إجمالي الأطباء', fr: 'Total médecins' },
  'dashboard.totalAppointments': { ar: 'إجمالي المواعيد', fr: 'Total rendez-vous' },
  'dashboard.revenue': { ar: 'الإيرادات', fr: 'Revenus' },
  'dashboard.recentActivity': { ar: 'النشاط الأخير', fr: 'Activité récente' },

  // Subscription
  'subscription.basic': { ar: 'الباقة الأساسية', fr: 'Forfait basique' },
  'subscription.premium': { ar: 'الباقة المميزة', fr: 'Forfait premium' },
  'subscription.professional': { ar: 'الباقة الاحترافية', fr: 'Forfait professionnel' },
  'subscription.monthly': { ar: 'شهرياً', fr: 'Par mois' },
  'subscription.yearly': { ar: 'سنوياً', fr: 'Par an' },
  'subscription.subscribe': { ar: 'اشتراك', fr: 'S\'abonner' },
  'subscription.currentPlan': { ar: 'الباقة الحالية', fr: 'Forfait actuel' },
  'subscription.upgrade': { ar: 'ترقية', fr: 'Mettre à niveau' },
  'subscription.features': { ar: 'المميزات', fr: 'Fonctionnalités' },

  // Admin
  'admin.dashboard': { ar: 'لوحة الإدارة', fr: 'Panneau d\'administration' },
  'admin.doctors': { ar: 'إدارة الأطباء', fr: 'Gestion des médecins' },
  'admin.patients': { ar: 'إدارة المرضى', fr: 'Gestion des patients' },
  'admin.appointments': { ar: 'إدارة المواعيد', fr: 'Gestion des rendez-vous' },
  'admin.reviews': { ar: 'إدارة التقييمات', fr: 'Gestion des avis' },
  'admin.subscriptions': { ar: 'إدارة الاشتراكات', fr: 'Gestion des abonnements' },
  'admin.statistics': { ar: 'الإحصائيات', fr: 'Statistiques' },
  'admin.approve': { ar: 'موافقة', fr: 'Approuver' },
  'admin.reject': { ar: 'رفض', fr: 'Rejeter' },
  'admin.suspend': { ar: 'تعليق', fr: 'Suspendre' },
  'admin.delete': { ar: 'حذف', fr: 'Supprimer' },
  'admin.edit': { ar: 'تعديل', fr: 'Modifier' },
  'admin.view': { ar: 'عرض', fr: 'Voir' },

  // Common
  'common.save': { ar: 'حفظ', fr: 'Enregistrer' },
  'common.cancel': { ar: 'إلغاء', fr: 'Annuler' },
  'common.close': { ar: 'إغلاق', fr: 'Fermer' },
  'common.confirm': { ar: 'تأكيد', fr: 'Confirmer' },
  'common.loading': { ar: 'جاري التحميل...', fr: 'Chargement...' },
  'common.error': { ar: 'حدث خطأ', fr: 'Une erreur est survenue' },
  'common.success': { ar: 'تمت العملية بنجاح', fr: 'Opération réussie' },
  'common.currency': { ar: 'درهم', fr: 'MAD' },
  'common.perMonth': { ar: '/شهر', fr: '/mois' },
  'common.seeAll': { ar: 'عرض الكل', fr: 'Voir tout' },
  'common.back': { ar: 'رجوع', fr: 'Retour' },
  'common.next': { ar: 'التالي', fr: 'Suivant' },
  'common.previous': { ar: 'السابق', fr: 'Précédent' },
  'common.search': { ar: 'بحث', fr: 'Rechercher' },

  // Days of week
  'day.sunday': { ar: 'الأحد', fr: 'Dimanche' },
  'day.monday': { ar: 'الاثنين', fr: 'Lundi' },
  'day.tuesday': { ar: 'الثلاثاء', fr: 'Mardi' },
  'day.wednesday': { ar: 'الأربعاء', fr: 'Mercredi' },
  'day.thursday': { ar: 'الخميس', fr: 'Jeudi' },
  'day.friday': { ar: 'الجمعة', fr: 'Vendredi' },
  'day.saturday': { ar: 'السبت', fr: 'Samedi' },

  // Footer
  'footer.rights': { ar: 'جميع الحقوق محفوظة', fr: 'Tous droits réservés' },
  'footer.privacy': { ar: 'سياسة الخصوصية', fr: 'Politique de confidentialité' },
  'footer.terms': { ar: 'شروط الاستخدام', fr: 'Conditions d\'utilisation' },
  'footer.help': { ar: 'المساعدة', fr: 'Aide' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('ar');

  useEffect(() => {
    const savedLang = localStorage.getItem('language') as Language;
    if (savedLang && (savedLang === 'ar' || savedLang === 'fr')) {
      setLanguage(savedLang);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key: string): string => {
    const translation = translations[key];
    if (translation) {
      return translation[language];
    }
    console.warn(`Missing translation for key: ${key}`);
    return key;
  };

  const isRTL = language === 'ar';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
