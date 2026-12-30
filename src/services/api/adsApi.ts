import axios from 'axios';
import { ADS_BASE_URL } from '@constants/config';
import type { Ad, AdPosition } from '@app-types/ads';

/**
 * Read-only client for the public Advertisement APIs (no auth). Uses axios (the
 * same transport as the rest of the app — reliable on-device). Ads are managed
 * by staff in the website admin panel; the app only consumes them.
 * Doc: GET /api/v1/ads · POST /api/v1/ads/{id}/impression · GET /api/v1/ads/{id}/click
 */
const client = axios.create({
  baseURL: ADS_BASE_URL,
  timeout: 10000,
  headers: { Accept: 'application/json' },
});

export const adsApi = {
  /**
   * Active ads for a mobile slot, highest priority first. `platform=mobile`
   * returns both "mobile" and "both" ads. Fails safe → [] (render nothing).
   */
  async getAds(position: AdPosition, limit = 1): Promise<Ad[]> {
    try {
      const { data } = await client.get('/api/v1/ads', {
        params: { platform: 'mobile', position, limit },
      });
      return Array.isArray(data?.ads) ? (data.ads as Ad[]) : [];
    } catch {
      return [];
    }
  },

  /** Record an impression once the ad is visible. Fire-and-forget. */
  trackImpression(id: number): void {
    client.post(`/api/v1/ads/${id}/impression`).catch(() => {});
  },

  /** Absolute click URL — opening it counts the click, then 302-redirects. */
  clickUrl(ad: Ad): string {
    return `${ADS_BASE_URL}${ad.click_url}`;
  },
};
