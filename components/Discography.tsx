import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, Disc3, Music2, Play, Pause, Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import { SUPABASE_URL, SUPABASE_KEY } from '../config/site';

interface AlbumTrack {
  title: string;
  url: string;
}

type RawAlbumTrack = string | AlbumTrack;

function formatTrackTitleFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const rawFile = decodeURIComponent(pathname.split('/').pop() || '');
    const withoutExt = rawFile.replace(/\.[^.]+$/, '');
    return withoutExt
      .replace(/[-_]+/g, ' ')
      .trim()
      .replace(/\b\w/g, (char) => char.toUpperCase());
  } catch {
    return 'Track Preview';
  }
}

function normalizeTracks(tracks: RawAlbumTrack[] | null | undefined): AlbumTrack[] {
  if (!Array.isArray(tracks)) return [];
  const result: AlbumTrack[] = [];
  for (const item of tracks) {
    if (typeof item === 'string' && item.trim()) {
      const url = item.trim();
      result.push({ title: formatTrackTitleFromUrl(url), url });
    } else if (
      item &&
      typeof item === 'object' &&
      typeof item.url === 'string' &&
      item.url.trim()
    ) {
      const url = item.url.trim();
      const title =
        typeof item.title === 'string' && item.title.trim()
          ? item.title.trim()
          : formatTrackTitleFromUrl(url);
      result.push({ title, url });
    }
  }
  return result;
}

interface Album {
  id: number;
  title: string;
  composer: string;
  cover_url: string | null;
  description: string | null;
  apm_url: string | null;
  pinegroove_url: string | null;
  telecinesound_url: string | null;
  spotify_url: string | null;
  apple_music_url: string | null;
  youtube_music_url: string | null;
  amazon_music_url: string | null;
  deezer_url: string | null;
  tidal_url: string | null;
  qobuz_url: string | null;
  tracks?: RawAlbumTrack[] | null;
}

interface PlatformConfig {
  key: keyof Pick<
    Album,
    | 'apm_url'
    | 'pinegroove_url'
    | 'telecinesound_url'
    | 'spotify_url'
    | 'apple_music_url'
    | 'youtube_music_url'
    | 'amazon_music_url'
    | 'deezer_url'
    | 'tidal_url'
    | 'qobuz_url'
  >;
  label: string;
  cta: string;
  iconUrl?: string;
  accentBg: string;
  monogram?: string;
}

const STREAMING_PLATFORMS: PlatformConfig[] = [
  {
    key: 'apm_url',
    label: 'APM Music',
    cta: 'Listen & License',
    accentBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    monogram: 'APM',
  },
  {
    key: 'pinegroove_url',
    label: 'Pinegroove',
    cta: 'License Music',
    iconUrl: 'https://media.pinegroove.net/media/logo-pinegroove.svg',
    accentBg: 'bg-amber-500/15 border-amber-500/30',
  },
  {
    key: 'telecinesound_url',
    label: 'Telecinesound',
    cta: 'Open Catalog',
    accentBg: 'bg-zinc-800 text-zinc-200 border-zinc-700',
    monogram: 'TCS',
  },
  {
    key: 'spotify_url',
    label: 'Spotify',
    cta: 'Play',
    iconUrl: 'https://cdn.simpleicons.org/spotify/1DB954',
    accentBg: 'bg-[#1DB954]/10 border-[#1DB954]/25',
  },
  {
    key: 'apple_music_url',
    label: 'Apple Music',
    cta: 'Play',
    iconUrl: 'https://cdn.simpleicons.org/applemusic/FA243C',
    accentBg: 'bg-[#FA243C]/10 border-[#FA243C]/25',
  },
  {
    key: 'youtube_music_url',
    label: 'YouTube Music',
    cta: 'Play',
    iconUrl: 'https://cdn.simpleicons.org/youtubemusic/FF0000',
    accentBg: 'bg-[#FF0000]/10 border-[#FF0000]/25',
  },
  {
    key: 'amazon_music_url',
    label: 'Amazon Music',
    cta: 'Play',
    iconUrl: 'https://cdn.simpleicons.org/amazonmusic/25D1DA',
    accentBg: 'bg-[#25D1DA]/10 border-[#25D1DA]/25',
  },
  {
    key: 'deezer_url',
    label: 'Deezer',
    cta: 'Play',
    iconUrl: 'https://cdn.simpleicons.org/deezer/A238FF',
    accentBg: 'bg-[#A238FF]/10 border-[#A238FF]/25',
  },
  {
    key: 'tidal_url',
    label: 'Tidal',
    cta: 'Play',
    iconUrl: 'https://cdn.simpleicons.org/tidal/FFFFFF',
    accentBg: 'bg-white/10 border-white/20',
  },
  {
    key: 'qobuz_url',
    label: 'Qobuz',
    cta: 'Play',
    iconUrl: 'https://cdn.simpleicons.org/qobuz/FFFFFF',
    accentBg: 'bg-white/10 border-white/20',
  },
];

const COVER_FALLBACK_SVG =
  'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#18181b"/><text x="50%" y="50%" fill="#71717a" font-family="sans-serif" font-size="18" text-anchor="middle" dominant-baseline="middle">Album Cover</text></svg>`
  );

const AUTO_SCROLL_SPEED_PX_PER_SEC = 32; // Smooth, gentle drift
const PREVIEW_MAX_SECONDS = 30;
const FADE_OUT_START_SECONDS = 28;

function getAppleMusicAlbumId(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(/music\.apple\.com\/[^?#]*\/(\d+)(?:[?#]|$)/);
  return match ? match[1] : null;
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface CustomTrackPreviewProps {
  tracks: AlbumTrack[];
}

const CustomTrackPreview: React.FC<CustomTrackPreviewProps> = ({ tracks }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // Clean up audio when unmounting (modal closed)
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.volume = 1;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleToggleTrack = (index: number) => {
    const track = tracks[index];
    if (!track) return;

    // Clicking the currently active track toggles play/pause
    if (activeIndex === index && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        if (audioRef.current.currentTime >= PREVIEW_MAX_SECONDS) {
          audioRef.current.currentTime = 0;
        }
        audioRef.current.volume = 1;
        audioRef.current.play().catch((err) => console.error('Audio play error:', err));
        setIsPlaying(true);
      }
      return;
    }

    // Switching to a new track
    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(track.url);
    audio.preload = 'metadata';
    audio.volume = 1;

    audio.ontimeupdate = () => {
      const t = audio.currentTime;
      if (t >= PREVIEW_MAX_SECONDS) {
        stopPlayback();
        return;
      }
      // Smooth fade-out over the last 2 seconds
      if (t >= FADE_OUT_START_SECONDS) {
        const remaining = (PREVIEW_MAX_SECONDS - t) / (PREVIEW_MAX_SECONDS - FADE_OUT_START_SECONDS);
        audio.volume = Math.max(0, Math.min(1, remaining));
      } else {
        audio.volume = 1;
      }
      setCurrentTime(t);
    };

    audio.onended = () => {
      stopPlayback();
    };

    audioRef.current = audio;
    setActiveIndex(index);
    setCurrentTime(0);
    setIsPlaying(true);
    audio.play().catch((err) => {
      console.error('Audio play error:', err);
      setIsPlaying(false);
    });
  };

  return (
    <div className="bg-zinc-900/70 border border-zinc-800 p-3.5">
      <div className="flex items-center justify-between mb-3 px-0.5">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-amber-500 font-semibold">
          <Volume2 size={13} />
          <span>30s Track Previews</span>
        </div>
        {activeIndex !== null && (
          <span className="text-[10px] font-mono text-zinc-400">
            {formatTime(currentTime)} / {formatTime(PREVIEW_MAX_SECONDS)}
          </span>
        )}
      </div>

      <div className="md:max-h-64 md:overflow-y-auto no-scrollbar space-y-1.5">
        {tracks.map((track, idx) => {
          const isCurrent = activeIndex === idx;
          const progressPct = isCurrent
            ? Math.min(100, (currentTime / PREVIEW_MAX_SECONDS) * 100)
            : 0;

          return (
            <button
              key={`${track.title}-${idx}`}
              type="button"
              onClick={() => handleToggleTrack(idx)}
              className={`relative w-full text-left overflow-hidden flex items-center gap-3 px-3 py-2.5 border transition-colors ${
                isCurrent
                  ? 'bg-zinc-950 border-amber-500/50 text-white'
                  : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300 hover:border-zinc-700 hover:text-white'
              }`}
            >
              {/* Subtle progress fill */}
              {isCurrent && (
                <div
                  className="absolute inset-y-0 left-0 bg-amber-500/12 pointer-events-none transition-[width] duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              )}

              <span
                className={`relative z-10 w-6 h-6 flex-none rounded-full flex items-center justify-center ${
                  isCurrent && isPlaying
                    ? 'bg-amber-500 text-zinc-950'
                    : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {isCurrent && isPlaying ? (
                  <Pause size={11} className="fill-current" />
                ) : (
                  <Play size={11} className="ml-0.5 fill-current" />
                )}
              </span>

              <span className="relative z-10 text-xs font-medium truncate flex-1">
                {idx + 1}. {track.title}
              </span>

              <span className="relative z-10 text-[9px] uppercase tracking-widest text-zinc-500 flex-none">
                {isCurrent && isPlaying ? 'Playing' : '0:30'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Discography: React.FC = () => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [isDraggingUI, setIsDraggingUI] = useState(false);
  const [fetchedTracks, setFetchedTracks] = useState<AlbumTrack[]>([]);
  const [tracksLoading, setTracksLoading] = useState(false);

  const itunesCacheRef = useRef<Record<string, AlbumTrack[]>>({});
  const selectedAlbum = selectedIndex !== null ? albums[selectedIndex] ?? null : null;

  const trackRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const modalOpenRef = useRef(false);

  useEffect(() => {
    modalOpenRef.current = selectedAlbum !== null;
  }, [selectedAlbum]);

  // Fetch albums from Supabase
  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${SUPABASE_URL}/rest/v1/album?select=*&order=id.desc`, {
          method: 'GET',
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const data: Album[] = await response.json();
        setAlbums(data);
      } catch (err) {
        console.error('Error fetching albums:', err);
        setError('Unable to load discography at the moment.');
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, []);

  // Seamless infinite slow auto-scroll via requestAnimationFrame
  useEffect(() => {
    if (albums.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const el = trackRef.current;
      if (el && !isHoveredRef.current && !isDraggingRef.current && !modalOpenRef.current) {
        el.scrollLeft += AUTO_SCROLL_SPEED_PX_PER_SEC * dt;
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }

      animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [albums]);

  const goToPrevAlbum = () => {
    if (albums.length <= 1) return;
    setSlideDirection(-1);
    setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + albums.length) % albums.length));
  };

  const goToNextAlbum = () => {
    if (albums.length <= 1) return;
    setSlideDirection(1);
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % albums.length));
  };

  // Lock body scroll & Keyboard navigation (Escape, Left, Right) when modal is open
  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight' && albums.length > 1) {
        setSlideDirection(1);
        setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % albums.length));
      } else if (e.key === 'ArrowLeft' && albums.length > 1) {
        setSlideDirection(-1);
        setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + albums.length) % albums.length));
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedIndex, albums.length]);

  // Hold-click & drag handlers (faster horizontal scrolling)
  const handleMouseDown = (e: React.MouseEvent) => {
    const el = trackRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    setIsDraggingUI(true);
    dragStartXRef.current = e.pageX;
    dragStartScrollLeftRef.current = el.scrollLeft;
    dragDistanceRef.current = 0;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !trackRef.current) return;
    e.preventDefault();
    const dx = e.pageX - dragStartXRef.current;
    dragDistanceRef.current = Math.max(dragDistanceRef.current, Math.abs(dx));

    const el = trackRef.current;
    const halfWidth = el.scrollWidth / 2;
    let nextScrollLeft = dragStartScrollLeftRef.current - dx * 1.8;

    if (halfWidth > 0) {
      if (nextScrollLeft < 0) {
        nextScrollLeft += halfWidth;
        dragStartScrollLeftRef.current += halfWidth;
      } else if (nextScrollLeft >= halfWidth) {
        nextScrollLeft -= halfWidth;
        dragStartScrollLeftRef.current -= halfWidth;
      }
    }

    el.scrollLeft = nextScrollLeft;
  };

  const endDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDraggingUI(false);
  };

  const handleAlbumClick = (albumIndex: number) => {
    if (dragDistanceRef.current > 6) return;
    setSlideDirection(1);
    setSelectedIndex(albumIndex);
  };

  const carouselItems = albums.length > 0 ? [...albums, ...albums] : [];

  const availableLinks = selectedAlbum
    ? STREAMING_PLATFORMS.filter((platform) => {
        const value = selectedAlbum[platform.key];
        return typeof value === 'string' && value.trim().length > 0;
      })
    : [];

  const manualTracks = selectedAlbum ? normalizeTracks(selectedAlbum.tracks) : [];
  const appleAlbumId = selectedAlbum ? getAppleMusicAlbumId(selectedAlbum.apple_music_url) : null;

  // Auto-fetch official 30s track previews from iTunes Lookup API when no manual tracks exist
  useEffect(() => {
    if (!selectedAlbum || manualTracks.length > 0 || !appleAlbumId) {
      setFetchedTracks([]);
      setTracksLoading(false);
      return;
    }

    const cached = itunesCacheRef.current[appleAlbumId];
    if (cached) {
      setFetchedTracks(cached);
      setTracksLoading(false);
      return;
    }

    let cancelled = false;
    setTracksLoading(true);

    fetch(`https://itunes.apple.com/lookup?id=${appleAlbumId}&entity=song`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const results = Array.isArray(data?.results) ? data.results : [];
        const tracks: AlbumTrack[] = results
          .filter(
            (item: any) =>
              item.wrapperType === 'track' &&
              typeof item.trackName === 'string' &&
              typeof item.previewUrl === 'string' &&
              item.previewUrl.trim().length > 0
          )
          .map((item: any) => ({
            title: item.trackName,
            url: item.previewUrl,
          }));
        itunesCacheRef.current[appleAlbumId] = tracks;
        setFetchedTracks(tracks);
      })
      .catch((err) => {
        console.error('Error fetching iTunes previews:', err);
        if (!cancelled) setFetchedTracks([]);
      })
      .finally(() => {
        if (!cancelled) setTracksLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedAlbum?.id, appleAlbumId, manualTracks.length]);

  const previewTracks = manualTracks.length > 0 ? manualTracks : fetchedTracks;

  return (
    <section
      id="discography"
      className="py-24 bg-zinc-950 border-t border-zinc-900 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-zinc-800/80 pb-8">
          <div>
            <div className="flex items-center space-x-3 mb-3">
              <div className="h-px w-8 bg-amber-500" />
              <span className="text-[10px] uppercase tracking-[0.35em] text-amber-500 font-semibold">
                Albums &amp; Releases
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-cinzel font-bold tracking-wide text-zinc-100 uppercase">
              Discography
            </h2>
          </div>
          <p className="text-zinc-500 mt-4 md:mt-0 uppercase tracking-[0.2em] text-[10px]">
            Drag to explore &bull; Hover to pause &bull; Click an album to listen
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center py-16 border border-dashed border-zinc-800">
            <p className="text-zinc-500 font-cinzel tracking-widest uppercase text-sm">{error}</p>
          </div>
        </div>
      ) : albums.length === 0 ? (
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center py-16 border border-dashed border-zinc-800">
            <p className="text-zinc-500 font-cinzel tracking-widest uppercase text-sm">
              No albums available yet.
            </p>
          </div>
        </div>
      ) : (
        <div className="relative">
          {/* Smooth Horizontal Carousel Track */}
          <div
            ref={trackRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={endDrag}
            onMouseLeave={() => {
              endDrag();
              isHoveredRef.current = false;
            }}
            className={`flex gap-6 overflow-x-auto no-scrollbar px-6 py-4 select-none ${
              isDraggingUI ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {carouselItems.map((album, idx) => (
              <div
                key={`${album.id}-${idx}`}
                onMouseEnter={() => {
                  isHoveredRef.current = true;
                }}
                onMouseLeave={() => {
                  isHoveredRef.current = false;
                }}
                onClick={() => handleAlbumClick(idx % albums.length)}
                role="button"
                tabIndex={idx < albums.length ? 0 : -1}
                aria-label={`Open ${album.title} listening links`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSlideDirection(1);
                    setSelectedIndex(idx % albums.length);
                  }
                }}
                className="relative flex-none w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 group overflow-hidden bg-zinc-900 border border-zinc-800/80 hover:border-amber-500/60 shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <img
                  src={album.cover_url || COVER_FALLBACK_SVG}
                  alt={album.title}
                  loading="lazy"
                  draggable={false}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = COVER_FALLBACK_SVG;
                  }}
                  className="w-full h-full object-cover pointer-events-none transition-transform duration-700 group-hover:scale-105"
                />

                {/* Hover Overlay with Album Title */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5">
                  <span className="text-[9px] uppercase tracking-[0.28em] text-amber-400 font-semibold mb-1.5">
                    Listen &amp; Details
                  </span>
                  <h3 className="font-cinzel text-sm sm:text-base font-bold tracking-wider text-white uppercase leading-snug line-clamp-2">
                    {album.title}
                  </h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 mt-1 truncate">
                    {album.composer}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Subtle Side Edge Fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-16 md:w-28 bg-gradient-to-r from-zinc-950 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-16 md:w-28 bg-gradient-to-l from-zinc-950 to-transparent" />
        </div>
      )}

      {/* ToneDen / Apple Music-Style Expanded Modal with Seamless Ambient Blur & Album Navigation */}
      <AnimatePresence>
        {selectedAlbum && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={selectedAlbum.title}
            className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-8"
          >
            {/* Separate blurred backdrop sibling (keeps iframe ancestors free of backdrop-filter) */}
            <div
              onClick={() => setSelectedIndex(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-xl"
            />

            {/* Desktop Side Navigation Arrows */}
            {albums.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goToPrevAlbum}
                  aria-label="Previous album"
                  className="hidden lg:flex absolute left-6 z-20 p-3 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-zinc-200 hover:border-amber-500 hover:text-amber-400 transition-colors"
                >
                  <ChevronLeft size={24} />
                </button>
                <button
                  type="button"
                  onClick={goToNextAlbum}
                  aria-label="Next album"
                  className="hidden lg:flex absolute right-6 z-20 p-3 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-zinc-200 hover:border-amber-500 hover:text-amber-400 transition-colors"
                >
                  <ChevronRight size={24} />
                </button>
              </>
            )}

            {/* Modal Shell (opacity-only transition — no CSS transform on iframe ancestor!) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 w-full max-w-lg md:max-w-4xl bg-zinc-950 border border-white/15 rounded-xl shadow-[0_35px_100px_rgba(0,0,0,0.92)]"
            >
              {/* Seamless Full-Modal Ambient Cover Color Wash (crossfades smoothly between albums) */}
              <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
                <AnimatePresence mode="sync">
                  {selectedAlbum.cover_url && (
                    <motion.div
                      key={`bg-${selectedAlbum.id}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45 }}
                      className="absolute inset-0"
                    >
                      <div
                        className="absolute inset-0 bg-cover bg-center scale-150 blur-[90px] saturate-150 opacity-50"
                        style={{ backgroundImage: `url('${selectedAlbum.cover_url}')` }}
                      />
                      <div
                        className="absolute inset-0 bg-cover bg-top scale-125 blur-[60px] saturate-125 opacity-30"
                        style={{ backgroundImage: `url('${selectedAlbum.cover_url}')` }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-br from-zinc-950/55 via-zinc-950/75 to-zinc-950/92" />
              </div>

              {/* Top Utility Bar: Prev / Counter / Next + Close */}
              <div className="relative z-20 flex items-center justify-between px-4 sm:px-6 md:px-8 pt-4 pb-3 border-b border-white/10">
                {albums.length > 1 ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={goToPrevAlbum}
                      aria-label="Previous album"
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-black/40 border border-white/15 text-[10px] uppercase tracking-[0.2em] text-zinc-200 hover:border-amber-500 hover:text-amber-400 transition-colors"
                    >
                      <ChevronLeft size={14} />
                      <span className="hidden sm:inline">Prev</span>
                    </button>
                    <span className="text-[10px] font-mono tracking-widest text-zinc-400 px-1.5">
                      {selectedIndex + 1} / {albums.length}
                    </span>
                    <button
                      type="button"
                      onClick={goToNextAlbum}
                      aria-label="Next album"
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-black/40 border border-white/15 text-[10px] uppercase tracking-[0.2em] text-zinc-200 hover:border-amber-500 hover:text-amber-400 transition-colors"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                ) : (
                  <div />
                )}

                <button
                  type="button"
                  onClick={() => setSelectedIndex(null)}
                  aria-label="Close album modal"
                  className="p-2 rounded-full bg-black/50 border border-white/15 text-zinc-200 hover:border-amber-500 hover:text-amber-400 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Content Wrapper */}
              <div className="relative z-10 max-h-[82vh] overflow-y-auto no-scrollbar">
                {/* Responsive 2-Column Content (Cover+Info | Store Links + Preview) */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 p-4 sm:p-6 md:p-8 items-start">
                  {/* Left Box: Cover & Album Info (smooth directional slide transition) */}
                  <div className="md:col-span-5 min-w-0 w-full overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`info-${selectedAlbum.id}`}
                        initial={{ opacity: 0, x: slideDirection * 28 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: slideDirection * -28 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                        className="flex flex-col items-center md:items-start text-center md:text-left"
                      >
                        <div className="w-48 sm:w-56 md:w-full md:max-w-[260px] aspect-square overflow-hidden rounded-lg border border-white/15 bg-zinc-900 shadow-[0_24px_60px_rgba(0,0,0,0.75)] mb-6">
                          <img
                            src={selectedAlbum.cover_url || COVER_FALLBACK_SVG}
                            alt={selectedAlbum.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <h3 className="font-cinzel text-xl sm:text-2xl md:text-[26px] font-bold text-white uppercase tracking-wide leading-tight">
                          {selectedAlbum.title}
                        </h3>
                        <p className="text-amber-400 text-[11px] uppercase tracking-[0.25em] font-semibold mt-2">
                          {selectedAlbum.composer}
                        </p>

                        {selectedAlbum.description && (
                          <p className="text-zinc-300/90 text-xs sm:text-sm leading-relaxed mt-4">
                            {selectedAlbum.description}
                          </p>
                        )}

                        <div className="hidden md:flex items-center gap-2 mt-6 pt-4 border-t border-white/10 w-full text-[10px] uppercase tracking-[0.25em] text-zinc-400/80">
                          <Disc3 size={12} className="text-amber-400/80" />
                          <span>Francesco Biondi Discography</span>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Right Box: Store Links FIRST (Priority), Audio Preview Below */}
                  <div className="md:col-span-7 min-w-0 w-full flex flex-col space-y-6 md:pt-1">
                    {/* 1. Store Links (Priority — smooth slide transition) */}
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={`links-${selectedAlbum.id}`}
                        initial={{ opacity: 0, x: slideDirection * 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: slideDirection * -24 }}
                        transition={{ duration: 0.22, ease: 'easeOut' }}
                      >
                        <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-300/80 font-semibold text-center md:text-left mb-3.5">
                          Listen &amp; License On
                        </p>

                        {availableLinks.length > 0 ? (
                          <div className="space-y-2.5">
                            {availableLinks.map((platform) => {
                              const href = selectedAlbum[platform.key]!;
                              return (
                                <a
                                  key={platform.key}
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center justify-between px-4 py-3 rounded-lg bg-black/45 hover:bg-black/65 border border-white/10 hover:border-amber-500/60 transition-all duration-200 group"
                                >
                                  <div className="flex items-center space-x-3.5 min-w-0">
                                    <div
                                      className={`w-9 h-9 rounded-md flex-none flex items-center justify-center border ${platform.accentBg}`}
                                    >
                                      {platform.iconUrl ? (
                                        <img
                                          src={platform.iconUrl}
                                          alt=""
                                          aria-hidden="true"
                                          className="w-4 h-4 object-contain"
                                        />
                                      ) : (
                                        <span className="text-[10px] font-bold tracking-wider">
                                          {platform.monogram}
                                        </span>
                                      )}
                                    </div>
                                    <span className="font-medium text-sm text-zinc-100 group-hover:text-white truncate">
                                      {platform.label}
                                    </span>
                                  </div>

                                  <span className="flex items-center space-x-1.5 text-[10px] uppercase tracking-[0.2em] font-bold px-3 py-1.5 rounded-md bg-white/5 border border-white/15 text-zinc-200 group-hover:bg-amber-500 group-hover:border-amber-500 group-hover:text-zinc-950 transition-colors flex-none">
                                    <span>{platform.cta}</span>
                                    <ExternalLink size={11} />
                                  </span>
                                </a>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-6 text-zinc-400 text-xs uppercase tracking-widest flex flex-col items-center gap-2 rounded-lg bg-black/30 border border-white/10">
                            <Music2 size={20} className="text-zinc-500" />
                            <span>Listening links coming soon</span>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>

                    {/* 2. Audio Preview (100% Native Responsive Player — zero iframes, zero scrollbar glitches) */}
                    {(tracksLoading || previewTracks.length > 0) && (
                      <div className="w-full">
                        <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-300/80 font-semibold text-center md:text-left mb-3">
                          Audio Preview
                        </p>

                        {tracksLoading ? (
                          <div className="flex items-center justify-center py-8 rounded-lg bg-black/35 border border-white/10">
                            <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
                          </div>
                        ) : (
                          <CustomTrackPreview
                            key={`tracks-${selectedAlbum.id}`}
                            tracks={previewTracks}
                          />
                        )}
                      </div>
                    )}

                    {/* Mobile Footer Label */}
                    <div className="flex md:hidden items-center justify-center gap-2 pt-4 border-t border-white/10 text-[10px] uppercase tracking-[0.25em] text-zinc-400/80">
                      <Disc3 size={12} className="text-amber-400/80" />
                      <span>Francesco Biondi Discography</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Discography;
