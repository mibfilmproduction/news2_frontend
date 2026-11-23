/**
 * Admin-editable SEO settings (stored by the backend in SiteSetting, group "seo").
 * Keep these keys in sync with SETTING_KEYS in news2_backend/config/site.js.
 */
export interface SeoSettings {
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  seoDefaultKeywords: string;
  seoDefaultOgImage: string;
  seoTwitterHandle: string;
  seoFacebookUrl: string;
  seoInstagramUrl: string;
  seoYoutubeUrl: string;
  seoNewsPublicationName: string;
}

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  seoDefaultTitle: 'Mibnews - Latest Hindi & English News, Breaking News Today',
  seoDefaultDescription:
    'Mibnews brings you breaking news, latest headlines and live updates from India and the world in Hindi and English - politics, sports, entertainment, business and more.',
  seoDefaultKeywords: 'mibnews, latest news, breaking news, hindi news, india news, live updates, today news',
  seoDefaultOgImage: '/mibnews-logo.png',
  seoTwitterHandle: '@mibnews',
  seoFacebookUrl: 'https://www.facebook.com/mibnews',
  seoInstagramUrl: 'https://www.instagram.com/mibnews/',
  seoYoutubeUrl: 'https://www.youtube.com/@mibnews',
  seoNewsPublicationName: 'Mibnews',
};
