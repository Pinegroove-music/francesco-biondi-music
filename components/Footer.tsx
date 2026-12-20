import React from 'react';
import { SOCIAL_LINKS } from '../config/site';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const handleOpenCookieSettings = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.CookieConsent) {
      try {
        window.CookieConsent.showPreferences();
      } catch (err) {
        console.error('CookieConsent error:', err);
      }
    }
  };

  return (
    <footer className="py-12 px-6 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center space-y-8 md:space-y-0">
        <div className="text-center md:text-left">
          <h3 className="font-cinzel text-xl font-bold tracking-widest text-white mb-2 uppercase">
            FRANCESCO BIONDI
          </h3>
          <p className="text-zinc-500 text-xs uppercase tracking-[0.2em]">
            © {currentYear} All Rights Reserved
          </p>
          <div className="mt-2 flex items-center justify-center md:justify-start gap-4">
            <a
              href="#privacy"
              className="text-zinc-500 hover:text-amber-500 text-[10px] uppercase tracking-widest transition-colors duration-300 underline underline-offset-4"
            >
              Privacy Policy
            </a>
            <button
              type="button"
              onClick={handleOpenCookieSettings}
              className="text-zinc-500 hover:text-amber-500 text-[10px] uppercase tracking-widest transition-colors duration-300 underline underline-offset-4"
            >
              Cookie Notice
            </button>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-8">
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative w-5 h-5 transition-transform duration-300"
              aria-label={social.name}
              title={social.name}
            >
              <img
                src={`https://cdn.simpleicons.org/${social.slug}/white`}
                alt={social.name}
                className="absolute inset-0 w-full h-full object-contain opacity-40 group-hover:opacity-0 transition-opacity duration-300"
              />
              <img
                src={`https://cdn.simpleicons.org/${social.slug}/${social.color}`}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-contain opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />
            </a>
          ))}
        </div>

        <div className="text-zinc-500 text-[10px] uppercase tracking-widest">
          Designed for Excellence
        </div>
      </div>
    </footer>
  );
};

export default Footer;
