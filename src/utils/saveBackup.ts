import { appConfig } from '../data/appConfig';

export const SAVE_STORAGE_KEYS = {
  settings: 'jageshwar_darshan_settings_v2',
  progress: 'jageshwar_darshan_progress_v2',
  simulation: 'jageshwar_darshan_life_sim_v1',
  upgrade: 'jageshwar_darshan_upgrade_v1',
} as const;

const BACKUP_APP_ID = 'jageshwar-dham-virtual-darshan';

export interface SaveBackupPayload {
  app: string;
  schemaVersion: number;
  appVersion: string;
  exportedAt: string;
  data: {
    settings?: Record<string, unknown>;
    progress?: Record<string, unknown>;
    simulation?: Record<string, unknown>;
    upgrade?: Record<string, unknown>;
  };
}

function readJsonObject(key: string): Record<string, unknown> | undefined {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function exportAllSaveData(): SaveBackupPayload {
  return {
    app: BACKUP_APP_ID,
    schemaVersion: 1,
    appVersion: appConfig.version,
    exportedAt: new Date().toISOString(),
    data: {
      settings: readJsonObject(SAVE_STORAGE_KEYS.settings),
      progress: readJsonObject(SAVE_STORAGE_KEYS.progress),
      simulation: readJsonObject(SAVE_STORAGE_KEYS.simulation),
      upgrade: readJsonObject(SAVE_STORAGE_KEYS.upgrade),
    },
  };
}

export function downloadJsonBackup(): boolean {
  try {
    const payload = exportAllSaveData();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `jageshwar-darshan-backup-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}

export type ImportBackupResult =
  | { ok: true; sectionsRestored: string[] }
  | { ok: false };

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

/**
 * Safely validates and restores a Jageshwar Dham Virtual Darshan JSON backup
 * into localStorage. Never throws and rejects unrelated/malformed JSON payloads.
 */
export function importSaveBackupJson(rawText: string): ImportBackupResult {
  try {
    if (!rawText || rawText.trim().length === 0 || rawText.length > 2_000_000) {
      return { ok: false };
    }
    const parsed: unknown = JSON.parse(rawText);
    if (!isPlainObject(parsed)) return { ok: false };

    // Require matching app identifier if provided, and require a valid `data` section object
    if (parsed.app !== undefined && parsed.app !== BACKUP_APP_ID) {
      return { ok: false };
    }
    const data = isPlainObject(parsed.data) ? parsed.data : null;
    if (!data) return { ok: false };

    const entries: Array<[keyof typeof SAVE_STORAGE_KEYS, unknown]> = [
      ['settings', data.settings],
      ['progress', data.progress],
      ['simulation', data.simulation],
      ['upgrade', data.upgrade],
    ];

    const validEntries = entries.filter(([, value]) => isPlainObject(value)) as Array<
      [keyof typeof SAVE_STORAGE_KEYS, Record<string, unknown>]
    >;
    if (validEntries.length === 0) return { ok: false };

    const sectionsRestored: string[] = [];
    for (const [section, value] of validEntries) {
      window.localStorage.setItem(SAVE_STORAGE_KEYS[section], JSON.stringify(value));
      sectionsRestored.push(section);
    }

    return { ok: true, sectionsRestored };
  } catch {
    return { ok: false };
  }
}
