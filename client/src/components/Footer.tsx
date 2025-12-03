import { Link } from 'wouter';
import { useLanguage } from '@/contexts/LanguageContext';
import { Heart, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

export default function Footer() {
  const { t, isRTL } = useLanguage();

  const footerLinks = {
    company: [
      { href: '/about', label: t('nav.about') },
      { href: '/contact', label: t('nav.contact') },
      { href: '/careers', label: isRTL ? 'الوظائف' : 'Carrières' },
    ],
    patients: [
      { href: '/search', label: t('nav.search') },
      { href: '/doctors', label: t('nav.doctors') },
      { href: '/faq', label: isRTL ? 'الأسئلة الشائعة' : 'FAQ' },
    ],
    doctors: [
      { href: '/doctor/register', label: isRTL ? 'انضم كطبيب' : 'Rejoindre en tant que médecin' },
      { href: '/subscriptions', label: t('nav.subscriptions') },
      { href: '/doctor/help', label: isRTL ? 'مركز المساعدة' : 'Centre d\'aide' },
    ],
    legal: [
      { href: '/privacy', label: t('footer.privacy') },
      { href: '/terms', label: t('footer.terms') },
      { href: '/help', label: t('footer.help') },
    ],
  };

  return (
    <footer className="bg-card border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary">
                <Heart className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-primary">طبيبي</span>
            </Link>
            <p className="text-muted-foreground text-sm mb-4 max-w-sm">
              {isRTL 
                ? 'منصة حجز المواعيد الطبية الرائدة في المغرب. نساعدك في العثور على أفضل الأطباء وحجز موعدك بسهولة.'
                : 'La plateforme leader de réservation de rendez-vous médicaux au Maroc. Nous vous aidons à trouver les meilleurs médecins et à prendre rendez-vous facilement.'
              }
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-facebook">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-twitter">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-instagram">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="link-linkedin">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{isRTL ? 'الشركة' : 'Entreprise'}</h4>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{isRTL ? 'للمرضى' : 'Pour les patients'}</h4>
            <ul className="space-y-2">
              {footerLinks.patients.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">{isRTL ? 'للأطباء' : 'Pour les médecins'}</h4>
            <ul className="space-y-2">
              {footerLinks.doctors.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} طبيبي. {t('footer.rights')}
          </p>
          <div className="flex items-center gap-4">
            {footerLinks.legal.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
