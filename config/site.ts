export const SUPABASE_URL = 'https://dmwssfpytvwvqshgqufb.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_yS5dc2D0k-fXzTfpZ5ZK5Q_DQBpheo2';

export interface SocialLink {
  name: string;
  slug: string;
  color: string;
  href: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  {
    name: 'Spotify',
    slug: 'spotify',
    color: '1DB954',
    href: 'https://open.spotify.com/intl-it/artist/5wkrrI2WhHqfxw1tozdOYt?si=aSRGplY4TVi35YZD_97DZg&nd=1&dlsi=0810a64abd504be7',
  },
  {
    name: 'Apple Music',
    slug: 'applemusic',
    color: 'FA243C',
    href: 'https://music.apple.com/it/artist/francesco-biondi/447030642',
  },
  {
    name: 'YouTube Music',
    slug: 'youtubemusic',
    color: 'FF0000',
    href: 'https://music.youtube.com/channel/UCvgS_73rQlPnkeHk30cU2GA',
  },
  {
    name: 'SoundCloud',
    slug: 'soundcloud',
    color: 'FF3300',
    href: 'https://soundcloud.com/francescobiondi?utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing',
  },
  {
    name: 'Instagram',
    slug: 'instagram',
    color: 'E4405F',
    href: 'https://www.instagram.com/pinegroovemusic/?hl=it',
  },
];
