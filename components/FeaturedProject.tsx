import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, ExternalLink, ChevronLeft, ChevronRight, Expand } from 'lucide-react';

const YOUTUBE_VIDEO_ID = 'XGPzXqVCHdg';
const YOUTUBE_WATCH_URL = `https://youtu.be/${YOUTUBE_VIDEO_ID}`;
const YOUTUBE_EMBED_URL = `https://www.youtube-nocookie.com/embed/${YOUTUBE_VIDEO_ID}?autoplay=1&rel=0&modestbranding=1`;
const YOUTUBE_THUMB_MAX = `https://i.ytimg.com/vi/${YOUTUBE_VIDEO_ID}/maxresdefault.jpg`;
const YOUTUBE_THUMB_FALLBACK = `https://i.ytimg.com/vi/${YOUTUBE_VIDEO_ID}/hqdefault.jpg`;
const APM_ALBUM_URL = 'https://www.apmmusic.com/albums/TCS-0212';
const ALBUM_COVER_URL =
  'https://media.pinegroove.net/cover-art/telecinesound/fancy-free-orchestra.jpg';

const STUDIO_PHOTOS = [
  {
    src: 'https://assets.pinegroove.net/francesco-biondi-music/abbey-rocchi1.webp',
    alt: 'Fancy Free Orchestra recording session at Abbey Rocchi Studios — Photo 1',
  },
  {
    src: 'https://assets.pinegroove.net/francesco-biondi-music/abbey-rocchi2.webp',
    alt: 'Fancy Free Orchestra recording session at Abbey Rocchi Studios — Photo 2',
  },
  {
    src: 'https://assets.pinegroove.net/francesco-biondi-music/abbey-rocchi3.webp',
    alt: 'Fancy Free Orchestra recording session at Abbey Rocchi Studios — Photo 3',
  },
];

const FeaturedProject: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);
  const [thumbSrc, setThumbSrc] = useState(YOUTUBE_THUMB_MAX);

  const isAnyModalOpen = isModalOpen || activePhotoIndex !== null;

  useEffect(() => {
    if (!isAnyModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        setActivePhotoIndex(null);
      } else if (activePhotoIndex !== null) {
        if (e.key === 'ArrowRight') {
          setActivePhotoIndex((prev) =>
            prev === null ? null : (prev + 1) % STUDIO_PHOTOS.length
          );
        } else if (e.key === 'ArrowLeft') {
          setActivePhotoIndex((prev) =>
            prev === null ? null : (prev - 1 + STUDIO_PHOTOS.length) % STUDIO_PHOTOS.length
          );
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAnyModalOpen, activePhotoIndex]);

  const showPrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIndex((prev) =>
      prev === null ? null : (prev - 1 + STUDIO_PHOTOS.length) % STUDIO_PHOTOS.length
    );
  };

  const showNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIndex((prev) =>
      prev === null ? null : (prev + 1) % STUDIO_PHOTOS.length
    );
  };

  return (
    <section
      id="featured"
      className="py-24 px-6 md:px-12 bg-gradient-to-b from-zinc-950 via-zinc-900/40 to-zinc-950 border-y border-zinc-800/50"
    >
      <div className="max-w-7xl mx-auto">
        {/* Eyebrow Header */}
        <div className="flex items-center space-x-4 mb-10">
          <div className="h-px w-10 bg-amber-500" />
          <span className="text-xs uppercase tracking-[0.35em] text-amber-500 font-semibold">
            Latest Studio Highlight
          </span>
        </div>

        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Video Preview + Album Card & Studio Mini Gallery */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7"
          >
            {/* Interactive YouTube Thumbnail Card */}
            <div className="relative group">
              <div className="absolute -inset-3 border border-amber-500/20 group-hover:border-amber-500/45 transition-colors duration-500 pointer-events-none" />
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                aria-label="Play Behind the Scenes of Fancy Free Orchestra video"
                className="relative block w-full aspect-video overflow-hidden bg-zinc-900 shadow-[0_25px_60px_rgba(0,0,0,0.65)] text-left focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <img
                  src={thumbSrc}
                  alt='Behind the Scenes of My New Album "Fancy Free Orchestra" - Francesco Biondi'
                  loading="lazy"
                  onError={() => {
                    if (thumbSrc !== YOUTUBE_THUMB_FALLBACK) {
                      setThumbSrc(YOUTUBE_THUMB_FALLBACK);
                    }
                  }}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Subtle cinematic overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/15 group-hover:via-black/15 transition-colors duration-500" />

                {/* Centered Play Button */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="relative flex items-center justify-center">
                    <span className="absolute w-20 h-20 md:w-24 md:h-24 rounded-full bg-amber-500/20 group-hover:scale-125 transition-transform duration-500" />
                    <span className="relative w-16 h-16 md:w-20 md:h-20 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center shadow-[0_0_40px_rgba(245,158,11,0.45)] group-hover:bg-amber-400 group-hover:scale-105 transition-all duration-300">
                      <Play size={28} className="ml-1 fill-current" />
                    </span>
                  </div>
                </div>

                {/* Bottom Metadata Strip */}
                <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-[10px] uppercase tracking-[0.25em] text-zinc-200/90">
                  <span className="bg-black/60 backdrop-blur-sm px-3 py-1.5 border border-zinc-700/50">
                    Behind the Scenes • Live Strings
                  </span>
                  <span className="hidden sm:inline-block text-amber-400 font-semibold drop-shadow">
                    Watch Video
                  </span>
                </div>
              </button>
            </div>

            {/* Below Video: Album Card + 3-Shot Studio Mini Gallery */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
              {/* Album Release Card (APM Music) */}
              <a
                href={APM_ALBUM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sm:col-span-6 flex items-center gap-3.5 p-3 bg-zinc-900/70 border border-zinc-800 hover:border-amber-500/50 transition-all duration-300 group"
              >
                <div className="relative w-16 h-16 flex-none overflow-hidden border border-zinc-700/60 bg-zinc-950 shadow-lg">
                  <img
                    src={ALBUM_COVER_URL}
                    alt="Fancy Free Orchestra Album Cover"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] uppercase tracking-[0.22em] text-amber-500 font-semibold">
                    Listen on APM Music
                  </p>
                  <p className="font-cinzel text-xs md:text-sm font-bold text-zinc-100 group-hover:text-amber-400 transition-colors truncate uppercase mt-0.5">
                    Fancy Free Orchestra
                  </p>
                  <p className="text-[9px] uppercase tracking-[0.18em] text-zinc-500 mt-1 truncate">
                    Telecinesound • TCS-0212
                  </p>
                </div>
                <ExternalLink
                  size={15}
                  className="flex-none mr-1 text-zinc-500 group-hover:text-amber-500 transition-colors"
                />
              </a>

              {/* Studio Session Mini Gallery (3 shots) */}
              <div className="sm:col-span-6 p-2.5 bg-zinc-900/50 border border-zinc-800 flex flex-col justify-between">
                <div className="flex items-center justify-between px-0.5 mb-2">
                  <span className="text-[9px] uppercase tracking-[0.22em] text-zinc-400 font-semibold">
                    Studio Sessions
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.18em] text-zinc-600">
                    Click to expand
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 flex-1">
                  {STUDIO_PHOTOS.map((photo, index) => (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setActivePhotoIndex(index)}
                      aria-label={`View studio session photo ${index + 1}`}
                      className="relative aspect-[4/3] overflow-hidden bg-zinc-950 border border-zinc-800 hover:border-amber-500/60 transition-all duration-300 group/thumb focus:outline-none focus:ring-1 focus:ring-amber-500"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        className="w-full h-full object-cover grayscale-[25%] group-hover/thumb:grayscale-0 group-hover/thumb:scale-110 transition-all duration-500"
                      />
                      <div className="absolute inset-0 bg-black/25 group-hover/thumb:bg-black/0 transition-colors flex items-center justify-center">
                        <Expand
                          size={12}
                          className="text-white opacity-0 group-hover/thumb:opacity-100 drop-shadow transition-opacity duration-300"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <h2 className="text-2xl md:text-4xl font-cinzel font-bold text-zinc-100 tracking-wide uppercase leading-tight mb-4">
              Behind the Scenes of My New Album &ldquo;Fancy Free Orchestra&rdquo;
            </h2>
            <div className="h-1 w-20 bg-amber-500/40 mb-6" />

            <div className="space-y-4 text-zinc-400 leading-relaxed text-base md:text-lg">
              <p>
                Join me behind the scenes of my new album,{' '}
                <strong className="text-zinc-200 font-medium">&ldquo;Fancy Free Orchestra&rdquo;</strong>{' '}
                (published by{' '}
                <a
                  href="https://www.telecinesound.it/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-500 hover:text-amber-400 underline underline-offset-4 transition-colors"
                >
                  Telecinesound
                </a>{' '}
                and released exclusively via{' '}
                <a
                  href={APM_ALBUM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-500 hover:text-amber-400 underline underline-offset-4 transition-colors"
                >
                  APM Music
                </a>
                ). In this video, I share a quick breakdown of the creative process, musical
                influences, orchestration techniques, and the experience of recording a live string
                section for the first time.
              </p>
              <p>
                Dedicated to the iconic 1950s &amp; 1960s Easy Listening and Vintage Light Comedy
                sound, this project pays homage to Italian cinema masters like Piero Piccioni &amp;
                Piero Umiliani, library music pioneers (Heinz Kiessling, Werner Tautz, Alan Braden),
                and orchestration legends like Neil Hefti.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="bg-amber-500 text-zinc-950 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.2em] flex items-center space-x-2.5 hover:bg-amber-400 transition-colors"
              >
                <Play size={14} className="fill-current" />
                <span>Watch Highlights</span>
              </button>

              <a
                href={YOUTUBE_WATCH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="border border-zinc-700 text-zinc-300 px-5 py-3.5 text-xs uppercase tracking-[0.2em] flex items-center space-x-2 hover:border-amber-500 hover:text-amber-500 transition-colors"
              >
                <span>YouTube</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Cinema Lightbox Modal (YouTube Video) */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setIsModalOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label='Behind the Scenes of My New Album "Fancy Free Orchestra"'
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-amber-500 font-semibold">
                    Studio Highlights
                  </p>
                  <h3 className="font-cinzel text-sm md:text-lg text-zinc-100 tracking-wider uppercase">
                    Fancy Free Orchestra — Behind the Scenes
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close video modal"
                  className="p-2.5 rounded-full border border-zinc-700 text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* 16:9 YouTube Player (privacy-enhanced domain, loaded on demand) */}
              <div className="relative aspect-video w-full bg-black border border-zinc-800 shadow-[0_30px_80px_rgba(0,0,0,0.85)] overflow-hidden">
                <iframe
                  src={YOUTUBE_EMBED_URL}
                  title='Behind the Scenes of My New Album "Fancy Free Orchestra"'
                  className="absolute inset-0 w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Studio Photo Lightbox Modal */}
      <AnimatePresence>
        {activePhotoIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActivePhotoIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label="Studio session photo gallery"
            className="fixed inset-0 z-[100] bg-black/92 backdrop-blur-md flex items-center justify-center p-4 md:p-10"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl"
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] uppercase tracking-[0.3em] text-amber-500 font-semibold">
                  Studio Session — {activePhotoIndex + 1} / {STUDIO_PHOTOS.length}
                </p>
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex(null)}
                  aria-label="Close photo lightbox"
                  className="p-2 rounded-full border border-zinc-700 text-zinc-300 hover:border-amber-500 hover:text-amber-500 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="relative bg-zinc-950 border border-zinc-800 shadow-[0_30px_80px_rgba(0,0,0,0.85)] overflow-hidden">
                <img
                  src={STUDIO_PHOTOS[activePhotoIndex].src}
                  alt={STUDIO_PHOTOS[activePhotoIndex].alt}
                  className="w-full max-h-[78vh] object-contain mx-auto"
                />

                <button
                  type="button"
                  onClick={showPrevPhoto}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/70 border border-zinc-700 text-zinc-200 hover:border-amber-500 hover:text-amber-500 transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  onClick={showNextPhoto}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/70 border border-zinc-700 text-zinc-200 hover:border-amber-500 hover:text-amber-500 transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default FeaturedProject;
