import profileData from '../../public/content/profile.json';

// Set NEXT_PUBLIC_SITE_URL in your hosting env (e.g. https://asadullahilgalib.com)
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000')
).replace(/\/$/, '');

export const SITE_NAME = 'Asadullahil Galib';
export const SITE_TITLE = 'Asadullahil Galib — Filmmaker & Visual Storyteller';
export const SITE_DESCRIPTION =
  'Asadullahil Galib is an award-winning Bangladeshi filmmaker, cinematographer and visual storyteller. Explore his films, commercial work, photographs and artworks.';

export const SOCIAL_LINKS = Object.values(profileData.socialLinks ?? {}).filter(Boolean) as string[];

export const OG_IMAGE = profileData.profileImage || '/images/galib_hero.png';
