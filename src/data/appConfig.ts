/**
 * Central application configuration.
 * Leave reviewUrl, feedbackEmail, and supportRecipientName empty until configured
 * with real verified details. No placeholder/fake URLs or payment IDs are used.
 */
export interface AppConfig {
  readonly appName: string;
  readonly appNameHi: string;
  /** External review URL — the review button remains disabled while empty. */
  readonly reviewUrl: string;
  /** Optional contact email for sending written feedback via mailto:. */
  readonly feedbackEmail: string;
  /** Optional recipient display name for voluntary support card (empty by default). */
  readonly supportRecipientName: string;
  /** Deterministic world seed for reproducible shrine & deodar placement. */
  readonly worldSeed: number;
  /** Total discovery points in the virtual darshan. */
  readonly totalDiscoveries: number;
  /** Semantic release version displayed in the Settings & About badge. */
  readonly version: string;
  /** Short human-readable build tag for the showcase badge. */
  readonly buildTag: string;
}

export const appConfig: AppConfig = {
  appName: 'Jageshwar Dham Virtual Darshan',
  appNameHi: 'जागेश्वर धाम वर्चुअल दर्शन',
  reviewUrl: '',
  feedbackEmail: '',
  supportRecipientName: '',
  worldSeed: 1082025,
  totalDiscoveries: 8,
  version: '2.4.0',
  buildTag: 'Showcase Build',
};
