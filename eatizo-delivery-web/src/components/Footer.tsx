import { Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react';

const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932L18.901 1.153zM17.61 20.644h2.039L6.486 3.24H4.298L17.61 20.644z" />
  </svg>
);

const footerLinks = {
  company: [
    { name: 'About Eatizo', href: '#' },
    { name: 'Careers', href: '#' },
    { name: 'Blog', href: '#' },
    { name: 'Contact Us', href: '#' },
  ],
  partners: [
    { name: 'Become a Partner', href: '#download' },
    { name: 'Restaurant Partners', href: '#' },
    { name: 'Partner Support', href: '#' },
    { name: 'FAQs', href: '#' },
  ],
  legal: [
    { name: 'Terms & Conditions', href: '#' },
    { name: 'Privacy Policy', href: '#' },
    { name: 'Cookie Policy', href: '#' },
  ],
};

const Footer = () => {
  return (
    <footer className="bg-dark-soft text-white">
      <div className="max-w-7xl mx-auto px-5 md:px-8 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-2 flex flex-col gap-4 sm:gap-5">
            <img src="/logo.png" alt="Eatizo" className="h-10 sm:h-12 w-auto self-start brightness-0 invert" />
            <p className="text-white/50 text-sm sm:text-[15px] leading-relaxed max-w-sm">
              India's fastest-growing food delivery platform. We connect hungry customers with the best restaurants through our amazing delivery partners.
            </p>
            <div className="flex items-center gap-2.5 sm:gap-3 mt-1 sm:mt-2">
              <a href="#" className="w-9 sm:w-10 h-9 sm:h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors" aria-label="Facebook">
                <Facebook size={18} fill="currentColor" stroke="none" />
              </a>
              <a href="#" className="w-9 sm:w-10 h-9 sm:h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="#" className="w-9 sm:w-10 h-9 sm:h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors p-2 sm:p-2.5" aria-label="X/Twitter">
                <XIcon />
              </a>
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider mb-3 sm:mb-5 text-white/80">Company</h4>
            <ul className="space-y-2 sm:space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="text-white/50 hover:text-primary text-sm sm:text-[15px] transition-colors">{link.name}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Partners */}
          <div>
            <h4 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider mb-3 sm:mb-5 text-white/80">Partners</h4>
            <ul className="space-y-2 sm:space-y-3">
              {footerLinks.partners.map((link) => (
                <li key={link.name}>
                  <a href={link.href} className="text-white/50 hover:text-primary text-sm sm:text-[15px] transition-colors">{link.name}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider mb-3 sm:mb-5 text-white/80">Contact</h4>
            <ul className="space-y-2 sm:space-y-3">
              <li className="flex items-start gap-2.5">
                <Mail size={16} className="text-primary mt-0.5 shrink-0" />
                <span className="text-white/50 text-sm sm:text-[15px]">support@eatizo.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone size={16} className="text-primary mt-0.5 shrink-0" />
                <span className="text-white/50 text-sm sm:text-[15px]">1800-XXX-XXXX</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-primary mt-0.5 shrink-0" />
                <span className="text-white/50 text-sm sm:text-[15px]">Hyderabad, India</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-white/40 text-xs sm:text-sm">© {new Date().getFullYear()} Eatizo. All rights reserved.</p>
          <div className="flex items-center gap-4 sm:gap-6 flex-wrap justify-center">
            {footerLinks.legal.map((link) => (
              <a key={link.name} href={link.href} className="text-white/40 hover:text-primary text-xs sm:text-sm transition-colors">
                {link.name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
