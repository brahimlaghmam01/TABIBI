import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Users, Heart, CheckCircle, Globe, Award, Zap } from 'lucide-react';
import { useLocation } from 'wouter';

export default function About() {
  const { t, isRTL } = useLanguage();
  const [, setLocation] = useLocation();

  const values = [
    {
      icon: Heart,
      titleAr: 'الرعاية الصحية',
      titleFr: 'Soins de Santé',
      descAr: 'نضع صحة المريض في المقام الأول',
      descFr: 'La santé du patient est notre priorité',
    },
    {
      icon: Users,
      titleAr: 'سهولة الوصول',
      titleFr: 'Accessibilité',
      descAr: 'توصيل الرعاية الطبية للجميع بسهولة',
      descFr: 'Rendre les soins accessibles à tous',
    },
    {
      icon: CheckCircle,
      titleAr: 'الجودة والموثوقية',
      titleFr: 'Qualité et Fiabilité',
      descAr: 'أطباء موثوقون ومتخصصون',
      descFr: 'Médecins vérifiés et professionnels',
    },
    {
      icon: Zap,
      titleAr: 'الابتكار والسرعة',
      titleFr: 'Innovation et Rapidité',
      descAr: 'تقنيات حديثة لخدمة أفضل',
      descFr: 'Technologies modernes pour un meilleur service',
    },
  ];

  const stats = [
    { number: '5000+', labelAr: 'طبيب موثق', labelFr: 'Médecins Vérifiés' },
    { number: '50+', labelAr: 'تخصص طبي', labelFr: 'Spécialités' },
    { number: '100K+', labelAr: 'مريض راضي', labelFr: 'Patients Heureux' },
    { number: '500K+', labelAr: 'موعد محجوز', labelFr: 'Rendez-vous' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-20 bg-gradient-to-br from-slate-800 via-teal-700 to-emerald-500">
          <div className="container mx-auto px-4 text-center text-white">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              {isRTL ? 'من نحن' : 'À Propos de Nous'}
            </h1>
            <p className="max-w-3xl mx-auto text-lg md:text-xl text-white/90">
              {isRTL
                ? 'منصة طبيبي توصل المرضى بأفضل الأطباء في المغرب. نؤمن بجعل الرعاية الصحية متاحة وسهلة للجميع.'
                : 'TABIBI est une plateforme qui connecte les patients avec les meilleurs médecins au Maroc. Nous croyons en rendant les soins de santé accessibles et faciles pour tous.'}
            </p>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                    {stat.number}
                  </div>
                  <div className="text-sm md:text-base text-muted-foreground">
                    {isRTL ? stat.labelAr : stat.labelFr}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="py-20 bg-slate-50 dark:bg-slate-900">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Mission */}
              <div>
                <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">
                  {isRTL ? 'مهمتنا' : 'Notre Mission'}
                </h2>
                <p className="text-lg text-muted-foreground mb-6">
                  {isRTL
                    ? 'توفير منصة سهلة وآمنة تربط المرضى بالأطباء المتخصصين في جميع أنحاء المغرب. نهدف إلى تقليل المسافات والانتظار وجعل الرعاية الصحية في متناول الجميع.'
                    : 'Fournir une plateforme facile et sécurisée qui connecte les patients avec des médecins spécialisés dans tout le Maroc. Nous visons à réduire les distances et les délais d\'attente et rendre les soins de santé accessibles à tous.'}
                </p>
                <ul className="space-y-3">
                  {[
                    { ar: '✓ حجز المواعيد بسهولة وسرعة', fr: '✓ Réserver facilement et rapidement' },
                    { ar: '✓ التشاور مع أطباء متخصصين', fr: '✓ Consulter des médecins spécialisés' },
                    { ar: '✓ دعم عملاء 24/7', fr: '✓ Support client 24/7' },
                  ].map((item, i) => (
                    <li key={i} className="text-foreground">
                      {isRTL ? item.ar : item.fr}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Vision */}
              <div>
                <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">
                  {isRTL ? 'رؤيتنا' : 'Notre Vision'}
                </h2>
                <p className="text-lg text-muted-foreground mb-6">
                  {isRTL
                    ? 'نؤمن أن الرعاية الصحية الجيدة يجب أن تكون في متناول الجميع، بغض النظر عن الموقع أو الظروف المالية. رؤيتنا هي إنشاء نظام صحي أكثر كفاءة وإنسانية.'
                    : 'Nous croyons que les bons soins de santé doivent être accessibles à tous, quel que soit le lieu ou la situation financière. Notre vision est de créer un système de santé plus efficace et humain.'}
                </p>
                <ul className="space-y-3">
                  {[
                    { ar: '✓ تحسين جودة الخدمات الصحية', fr: '✓ Améliorer la qualité des services de santé' },
                    { ar: '✓ تعزيز الثقة بين المرضى والأطباء', fr: '✓ Renforcer la confiance patient-médecin' },
                    { ar: '✓ تطوير تقنيات صحية حديثة', fr: '✓ Développer des technologies médicales modernes' },
                  ].map((item, i) => (
                    <li key={i} className="text-foreground">
                      {isRTL ? item.ar : item.fr}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Core Values */}
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-16">
              {isRTL ? 'قيمنا الأساسية' : 'Nos Valeurs Fondamentales'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => {
                const Icon = value.icon;
                return (
                  <div
                    key={index}
                    className="bg-slate-50 dark:bg-slate-900 rounded-lg p-8 text-center hover:shadow-lg transition-shadow"
                  >
                    <div className="flex justify-center mb-4">
                      <Icon className="h-12 w-12 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">
                      {isRTL ? value.titleAr : value.titleFr}
                    </h3>
                    <p className="text-muted-foreground">
                      {isRTL ? value.descAr : value.descFr}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-primary/10 to-primary/5">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              {isRTL ? 'هل أنت مستعد لتجربة الخدمة؟' : 'Êtes-vous prêt à essayer TABIBI?'}
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              {isRTL
                ? 'انضم إلى آلاف المرضى الراضين واكتشف الرعاية الصحية المتقدمة.'
                : 'Rejoignez des milliers de patients satisfaits et découvrez les soins de santé avancés.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => setLocation('/search')}
                className="bg-primary text-primary-foreground"
              >
                {isRTL ? 'ابحث عن طبيب' : 'Trouver un Médecin'}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setLocation('/register')}
              >
                {isRTL ? 'سجل الآن' : 'S\'inscrire Maintenant'}
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
