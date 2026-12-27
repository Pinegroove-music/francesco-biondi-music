import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll and support Escape key when mobile menu is open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const navLinks = [
    { name: 'Bio', href: '#bio' },
    { name: 'Latest Work', href: '#featured' },
    { name: 'Composer Reel', href: '#reel' },
    { name: 'Credits', href: '#credits' },
    { name: 'Discography', href: '#discography' },
    { name: 'Licensing', href: '#licensing' },
    { name: 'Contact Me', href: '#contact' },
  ];

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-zinc-950/80 backdrop-blur-md py-4 border-b border-zinc-800/50'
            : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center gap-4">
          <a
            href="#"
            className="font-cinzel text-lg lg:text-2xl font-bold tracking-[0.2em] text-amber-500 whitespace-nowrap"
          >
            FRANCESCO BIONDI
          </a>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4 lg:space-x-7">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-[11px] lg:text-xs uppercase tracking-widest font-medium text-zinc-400 hover:text-amber-500 transition-colors duration-300 whitespace-nowrap"
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* Mobile Toggle */}
          <button
            type="button"
            className="md:hidden text-zinc-100 hover:text-amber-500 transition-colors focus:outline-none p-1"
            onClick={() => setIsOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={isOpen}
          >
            <Menu size={28} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay — rendered outside <nav> so backdrop-blur never clips fixed positioning */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!isOpen}
        className={`fixed inset-0 bg-zinc-950 z-[60] transition-transform duration-300 ease-out md:hidden flex flex-col ${
          isOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
        }`}
      >
        {/* Overlay Header with Close Button */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-zinc-800/60">
          <a
            href="#"
            onClick={() => setIsOpen(false)}
            className="font-cinzel text-lg font-bold tracking-[0.2em] text-amber-500 whitespace-nowrap"
          >
            FRANCESCO BIONDI
          </a>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close navigation menu"
            className="text-zinc-100 hover:text-amber-500 transition-colors focus:outline-none p-1"
          >
            <X size={28} />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 flex flex-col items-center justify-center space-y-7 px-6 py-10 overflow-y-auto">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-2xl font-cinzel tracking-widest text-zinc-100 hover:text-amber-500 transition-colors uppercase"
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </a>
          ))}
        </div>
      </div>
    </>
  );
};

export default Navbar;
