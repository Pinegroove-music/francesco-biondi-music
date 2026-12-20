import { useEffect } from 'react';

declare global {
  interface Window {
    CookieConsent: any;
  }
}

const CookieConsentComponent = () => {
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;

    const initCookieConsent = () => {
      if (window.CookieConsent && !document.documentElement.classList.contains('cc--setup')) {
        if (interval) clearInterval(interval);

        window.CookieConsent.run({
          guiOptions: {
            consentModal: {
              layout: 'box',
              position: 'bottom right',
              equalWeightButtons: true,
              flipButtons: false,
            },
            preferencesModal: {
              layout: 'box',
              position: 'right',
              equalWeightButtons: true,
              flipButtons: false,
            },
          },
          categories: {
            necessary: {
              readOnly: true,
            },
          },
          language: {
            default: 'en',
            translations: {
              en: {
                consentModal: {
                  title: 'Privacy & Cookies',
                  description:
                    'This portfolio does not collect personal tracking data. Essential cookies and embedded players (Vimeo, Spotify) may be used to display audio and video content.',
                  acceptAllBtn: 'Got it',
                  footer: '<a href="#privacy" class="cc-link">Privacy Policy</a>',
                },
                preferencesModal: {
                  title: 'Cookie Notice',
                  acceptAllBtn: 'Got it',
                  savePreferencesBtn: 'Save preferences',
                  closeIconLabel: 'Close',
                  sections: [
                    {
                      title: 'Cookie usage',
                      description:
                        'This website does not use profiling or advertising cookies. For more details, please read the <a href="#privacy" class="cc-link">Privacy Policy</a>.',
                    },
                    {
                      title: 'Strictly necessary cookies',
                      description:
                        'These cookies are essential for the proper functioning of the website and cannot be disabled.',
                      linkedCategory: 'necessary',
                    },
                  ],
                },
              },
            },
          },
        });

        document.documentElement.classList.add('cc--setup');
      }
    };

    if (window.CookieConsent) {
      initCookieConsent();
    } else {
      let attempts = 0;
      interval = setInterval(() => {
        attempts++;
        if (window.CookieConsent || attempts > 50) {
          initCookieConsent();
          if (interval) clearInterval(interval);
        }
      }, 100);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, []);

  return null;
};

export default CookieConsentComponent;
