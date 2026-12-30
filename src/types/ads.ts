/** Advertisement object returned by GET /api/v1/ads (see integration doc §4). */
export interface Ad {
  id: number;
  title: string;
  ad_type: 'image' | 'video' | 'audio';
  image_url: string;
  /** Primary media source (image banner, video, or audio file). */
  media_url: string;
  /** Video poster; mirrors the banner for images; "" for audio. */
  thumbnail: string;
  /** Media length in seconds (video/audio); null for images. */
  duration: number | null;
  /** Tap target; may be "" (then the ad is not clickable). */
  redirect_url: string;
  /** Relative click-tracking path, e.g. "/api/v1/ads/123/click". */
  click_url: string;
  platform: string; // "website" | "mobile" | "both"
  position: string;
  priority: number;
}

/** Mobile ad slots the app requests (doc §5). */
export type AdPosition =
  | 'home_top'
  | 'home_middle'
  | 'home_bottom'
  | 'between_epaper_cards';
