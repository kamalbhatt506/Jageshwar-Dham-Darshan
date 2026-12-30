import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Play,
  Square,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { appConfig } from '../data/appConfig';
import { UI_COPY } from '../data/translations';
import {
  AudioDiagnosticsSnapshot,
  AudioSourceMode,
  PerformancePreset,
  SeasonType,
  TimeOfDay,
  UserSettings,
  WeatherType,
} from '../data/types';
import { downloadJsonBackup, importSaveBackupJson } from '../utils/saveBackup';

interface SettingsModalProps {
  settings: UserSettings;
  aartiPlaying: boolean;
  audioDiagnostics: AudioDiagnosticsSnapshot | null;
  onProbeAudioDiagnostics: () => void;
  onTestBell: () => void;
  onTestShankh: () => void;
  onTestAarti: () => void;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetQuiz: () => void;
  onResetCollectibles: () => void;
  onResetMissions: () => void;
  onResetProgress: () => void;
  onImportComplete: () => void;
  onClose: () => void;
}

const PRESETS: PerformancePreset[] = ['auto', 'low', 'balanced', 'high'];
const TIME_PRESETS: TimeOfDay[] = ['morning', 'day', 'evening', 'night'];
const WEATHER_PRESETS: WeatherType[] = ['clear', 'mist', 'drizzle', 'snow'];
const SEASON_PRESETS: SeasonType[] = ['spring', 'monsoon', 'winter'];

type ConfirmTarget = null | 'quiz' | 'collectibles' | 'missions' | 'all';

function stopEvt(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  aartiPlaying,
  audioDiagnostics,
  onProbeAudioDiagnostics,
  onTestBell,
  onTestShankh,
  onTestAarti,
  onUpdateSettings,
  onResetQuiz,
  onResetCollectibles,
  onResetMissions,
  onResetProgress,
  onImportComplete,
  onClose,
}) => {
  const copy = UI_COPY[settings.language];
  const isHi = settings.language === 'hi';
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget>(null);
  const [statusNotice, setStatusNotice] = useState<{
    kind: 'ok' | 'err';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    onProbeAudioDiagnostics();
  }, [onProbeAudioDiagnostics, settings.aartiTrack]);

  const sourceLabel = (mode: AudioSourceMode | undefined) => {
    if (mode === 'local') return copy.audioSourceLocal;
    if (mode === 'procedural') return copy.audioSourceProcedural;
    if (mode === 'checking') return copy.audioSourceChecking;
    return copy.audioSourceUnknown;
  };

  const sourceClass = (mode: AudioSourceMode | undefined) => {
    if (mode === 'local') return 'is-local';
    if (mode === 'procedural') return 'is-procedural';
    return 'is-unknown';
  };

  const showNotice = (kind: 'ok' | 'err', text: string) => {
    setStatusNotice({ kind, text });
  };

  const handleExport = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const ok = downloadJsonBackup();
    showNotice(
      ok ? 'ok' : 'err',
      ok
        ? copy.exportSuccess
        : isHi
          ? 'बैकअप निर्यात करने में समस्या आई।'
          : 'Unable to export backup in this browser session.'
    );
  };

  const handleImportClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    fileInputRef.current?.click();
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = importSaveBackupJson(text);
      if (!result.ok) {
        showNotice('err', copy.importError);
        return;
      }
      showNotice('ok', copy.importSuccess);
      onImportComplete();
    } catch {
      showNotice('err', copy.importError);
    }
  };

  const handleConfirmReset = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (confirmTarget === 'quiz') {
      onResetQuiz();
      showNotice('ok', copy.resetQuizDone);
    } else if (confirmTarget === 'collectibles') {
      onResetCollectibles();
      showNotice('ok', copy.resetCollectiblesDone);
    } else if (confirmTarget === 'missions') {
      onResetMissions();
      showNotice('ok', copy.resetMissionsDone);
    } else if (confirmTarget === 'all') {
      onResetProgress();
      showNotice(
        'ok',
        isHi ? 'संपूर्ण प्रगति रीसेट की गई।' : 'All saved progress reset cleanly.'
      );
    }
    setConfirmTarget(null);
  };

  const diagnosticRows: Array<{
    key: 'bell' | 'shankh' | 'aarti';
    label: string;
    source: AudioSourceMode | undefined;
    fileHint: string;
    onTest: () => void;
    isPlaying?: boolean;
  }> = [
    {
      key: 'bell',
      label: isHi ? 'मंदिर घंटी' : 'Temple Bell',
      source: audioDiagnostics?.bell.source,
      fileHint: audioDiagnostics?.bell.fileUrl ?? '/audio/bell.mp3',
      onTest: onTestBell,
    },
    {
      key: 'shankh',
      label: isHi ? 'शंख' : 'Shankh',
      source: audioDiagnostics?.shankh.source,
      fileHint: audioDiagnostics?.shankh.fileUrl ?? '/audio/shankh.mp3',
      onTest: onTestShankh,
    },
    {
      key: 'aarti',
      label: isHi ? 'आरती' : 'Aarti',
      source: audioDiagnostics?.aarti.source,
      fileHint: audioDiagnostics?.aarti.fileUrl ?? '/audio/aarti-shiv.mp3',
      onTest: onTestAarti,
      isPlaying: aartiPlaying,
    },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onPointerDown={stopEvt}
      onTouchStart={stopEvt}
      onWheel={stopEvt}
    >
      <div className="modal-card modal-card-medium">
        <div className="modal-header">
          <div className="settings-title-wrap">
            <h2 id="settings-modal-title" className="modal-title">
              {copy.settingsTitle}
            </h2>
            <span className="settings-version-badge tabular-nums">
              v{appConfig.version} · {appConfig.buildTag}
            </span>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body modal-scroll">
          {/* Pilgrim Attire */}
          <section className="settings-group">
            <h3 className="section-label">{copy.avatarSection}</h3>

            <div className="toggle-row">
              <span className="toggle-title">{copy.kumaoniCapLabel}</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.avatar.kumaoniCap}
                className={`switch-btn ${settings.avatar.kumaoniCap ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateSettings({
                    avatar: { ...settings.avatar, kumaoniCap: !settings.avatar.kumaoniCap },
                  });
                }}
              >
                {settings.avatar.kumaoniCap ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="toggle-row">
              <span className="toggle-title">{copy.saffronShawlLabel}</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.avatar.saffronShawl}
                className={`switch-btn ${settings.avatar.saffronShawl ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateSettings({
                    avatar: { ...settings.avatar, saffronShawl: !settings.avatar.saffronShawl },
                  });
                }}
              >
                {settings.avatar.saffronShawl ? 'ON' : 'OFF'}
              </button>
            </div>
          </section>

          {/* Audio Section */}
          <section className="settings-group">
            <h3 className="section-label">{copy.audioSection}</h3>

            <label className="slider-row">
              <span>{copy.masterVolume}</span>
              <span className="tabular-nums">{Math.round(settings.volumes.master * 100)}%</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={settings.volumes.master}
                onChange={(e) =>
                  onUpdateSettings({
                    volumes: { ...settings.volumes, master: parseFloat(e.target.value) },
                  })
                }
              />
            </label>

            <label className="slider-row">
              <span>{copy.ambientVolume}</span>
              <span className="tabular-nums">{Math.round(settings.volumes.ambient * 100)}%</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={settings.volumes.ambient}
                onChange={(e) =>
                  onUpdateSettings({
                    volumes: { ...settings.volumes, ambient: parseFloat(e.target.value) },
                  })
                }
              />
            </label>

            <label className="slider-row">
              <span>{copy.bellVolume}</span>
              <span className="tabular-nums">{Math.round(settings.volumes.bell * 100)}%</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={settings.volumes.bell}
                onChange={(e) =>
                  onUpdateSettings({
                    volumes: { ...settings.volumes, bell: parseFloat(e.target.value) },
                  })
                }
              />
            </label>

            <label className="slider-row">
              <span>{copy.aartiVolumeLabel}</span>
              <span className="tabular-nums">
                {Math.round((settings.volumes.aarti ?? 0.75) * 100)}%
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={settings.volumes.aarti ?? 0.75}
                onChange={(e) =>
                  onUpdateSettings({
                    volumes: { ...settings.volumes, aarti: parseFloat(e.target.value) },
                  })
                }
              />
            </label>

            <div className="toggle-row">
              <span className="toggle-title">{copy.aartiMusicTitle}</span>
              <div className="segmented-control">
                <button
                  type="button"
                  className={`seg-btn ${settings.aartiTrack === 'jagdish' ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateSettings({ aartiTrack: 'jagdish' });
                  }}
                >
                  {isHi ? 'जगदीश आरती' : 'Jagdish Aarti'}
                </button>
                <button
                  type="button"
                  className={`seg-btn ${settings.aartiTrack === 'shiv' ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateSettings({ aartiTrack: 'shiv' });
                  }}
                >
                  {isHi ? 'शिव आरती' : 'Shiv Aarti'}
                </button>
              </div>
            </div>

            <label className="slider-row">
              <span>{copy.droneVolume}</span>
              <span className="tabular-nums">{Math.round(settings.volumes.drone * 100)}%</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={settings.volumes.drone}
                onChange={(e) =>
                  onUpdateSettings({
                    volumes: { ...settings.volumes, drone: parseFloat(e.target.value) },
                  })
                }
              />
            </label>

            <div className="toggle-row">
              <div>
                <div className="toggle-title">{copy.droneToggle}</div>
                <div className="toggle-sub">{copy.droneNote}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.droneEnabled}
                className={`switch-btn ${settings.droneEnabled ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateSettings({ droneEnabled: !settings.droneEnabled });
                }}
              >
                {settings.droneEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Compact Audio Diagnostics & Test Sound Buttons */}
            <div className="audio-diag-box">
              <div className="audio-diag-head">
                <span className="audio-diag-title">
                  <Volume2 size={14} />
                  <span>{copy.audioDiagnosticsLabel}</span>
                </span>
                {settings.muted && (
                  <button
                    type="button"
                    className="audio-unmute-link"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings({ muted: false });
                    }}
                  >
                    {copy.unmuteLabel}
                  </button>
                )}
              </div>

              {settings.muted && (
                <p className="audio-diag-muted-note">{copy.audioMutedNote}</p>
              )}

              <div className="audio-diag-list">
                {diagnosticRows.map((row) => (
                  <div key={row.key} className="audio-diag-row">
                    <div className="audio-diag-meta">
                      <span className="audio-diag-role">{row.label}</span>
                      <span
                        className={`audio-source-badge ${sourceClass(row.source)}`}
                        title={row.fileHint}
                      >
                        {sourceLabel(row.source)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`btn-secondary audio-test-btn ${row.isPlaying ? 'is-playing' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (settings.muted) {
                          onUpdateSettings({ muted: false });
                        }
                        row.onTest();
                        window.setTimeout(onProbeAudioDiagnostics, 250);
                      }}
                    >
                      {row.isPlaying ? <Square size={12} /> : <Play size={12} />}
                      <span>{row.isPlaying ? copy.stopTestLabel : copy.testSoundLabel}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Accessibility & Mobile Layout */}
          <section className="settings-group">
            <h3 className="section-label">{copy.accessibilitySection}</h3>

            <div className="toggle-row">
              <div>
                <div className="toggle-title">{copy.largeHudTextLabel}</div>
                <div className="toggle-sub">{copy.largeHudTextDesc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.largeHudText}
                className={`switch-btn ${settings.largeHudText ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateSettings({ largeHudText: !settings.largeHudText });
                }}
              >
                {settings.largeHudText ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <div className="toggle-title">{copy.swapTouchLayoutLabel}</div>
                <div className="toggle-sub">{copy.swapTouchLayoutDesc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.swapTouchControls}
                className={`switch-btn ${settings.swapTouchControls ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateSettings({ swapTouchControls: !settings.swapTouchControls });
                }}
              >
                {settings.swapTouchControls ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="toggle-row">
              <div>
                <div className="toggle-title">{copy.fpsCounterLabel}</div>
                <div className="toggle-sub">{copy.fpsCounterDesc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showFpsCounter}
                className={`switch-btn ${settings.showFpsCounter ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateSettings({ showFpsCounter: !settings.showFpsCounter });
                }}
              >
                {settings.showFpsCounter ? 'ON' : 'OFF'}
              </button>
            </div>
          </section>

          {/* Controls & Camera */}
          <section className="settings-group">
            <h3 className="section-label">{copy.controlsSection}</h3>

            <div className="toggle-row">
              <span className="toggle-title">{copy.cameraView}</span>
              <div className="segmented-control">
                <button
                  type="button"
                  className={`seg-btn ${settings.cameraMode === 'third-person' ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateSettings({ cameraMode: 'third-person' });
                  }}
                >
                  {copy.cameraThird}
                </button>
                <button
                  type="button"
                  className={`seg-btn ${settings.cameraMode === 'first-person' ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpdateSettings({ cameraMode: 'first-person' });
                  }}
                >
                  {copy.cameraFirst}
                </button>
              </div>
            </div>

            <label className="slider-row">
              <span>{copy.lookSensitivity}</span>
              <span className="tabular-nums">{settings.lookSensitivity.toFixed(1)}×</span>
              <input
                type="range"
                min={0.4}
                max={2.0}
                step={0.1}
                value={settings.lookSensitivity}
                onChange={(e) =>
                  onUpdateSettings({ lookSensitivity: parseFloat(e.target.value) })
                }
              />
            </label>

            <label className="slider-row">
              <span>{copy.walkSpeed}</span>
              <span className="tabular-nums">{settings.walkSpeed.toFixed(1)}×</span>
              <input
                type="range"
                min={0.6}
                max={1.6}
                step={0.1}
                value={settings.walkSpeed}
                onChange={(e) => onUpdateSettings({ walkSpeed: parseFloat(e.target.value) })}
              />
            </label>
          </section>

          {/* Graphics & Atmosphere */}
          <section className="settings-group">
            <h3 className="section-label">{copy.graphicsSection}</h3>

            <div className="toggle-row">
              <span className="toggle-title">
                {settings.language === 'en' ? 'Time of Day' : 'समय परिवेश'}
              </span>
              <div className="segmented-control">
                {TIME_PRESETS.map((tod) => (
                  <button
                    key={tod}
                    type="button"
                    className={`seg-btn ${settings.timeOfDay === tod ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings({ timeOfDay: tod });
                    }}
                  >
                    {copy.timeOfDay[tod]}
                  </button>
                ))}
              </div>
            </div>

            <div className="toggle-row">
              <span className="toggle-title">
                {settings.language === 'en' ? 'Mountain Weather' : 'पर्वतीय मौसम'}
              </span>
              <div className="segmented-control">
                {WEATHER_PRESETS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    className={`seg-btn ${settings.weather === w ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings({ weather: w });
                    }}
                  >
                    {copy.weatherLabels[w]}
                  </button>
                ))}
              </div>
            </div>

            <div className="toggle-row">
              <span className="toggle-title">{copy.seasonLabel}</span>
              <div className="segmented-control">
                {SEASON_PRESETS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`seg-btn ${settings.season === s ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings({ season: s });
                    }}
                  >
                    {copy.seasonLabels[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="toggle-row">
              <span className="toggle-title">{copy.performancePreset}</span>
              <div className="segmented-control">
                {PRESETS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`seg-btn ${settings.performancePreset === p ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings({ performancePreset: p });
                    }}
                  >
                    {copy.qualityLabels[p]}
                  </button>
                ))}
              </div>
            </div>

            <div className="toggle-row">
              <span className="toggle-title">{copy.showMinimapToggle}</span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.showMinimap}
                className={`switch-btn ${settings.showMinimap ? 'is-on' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateSettings({ showMinimap: !settings.showMinimap });
                }}
              >
                {settings.showMinimap ? 'ON' : 'OFF'}
              </button>
            </div>
          </section>

          {/* Save Backup (JSON Export / Import) */}
          <section className="settings-group">
            <h3 className="section-label">{copy.saveBackupSection}</h3>
            <div className="save-backup-row">
              <button type="button" className="btn-secondary" onClick={handleExport}>
                <Download size={14} />
                <span>{copy.exportSaveJson}</span>
              </button>
              <button type="button" className="btn-secondary" onClick={handleImportClick}>
                <Upload size={14} />
                <span>{copy.importSaveJson}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="sr-only-input"
                onChange={handleImportFile}
              />
            </div>

            {statusNotice && (
              <p
                className={`settings-status-note ${statusNotice.kind === 'err' ? 'is-error' : 'is-ok'}`}
                role="status"
              >
                {statusNotice.text}
              </p>
            )}
          </section>

          {/* Section Resets & Full Reset (inline confirmation, no window.confirm) */}
          <section className="settings-group">
            <h3 className="section-label">{copy.progressSection}</h3>

            <div className="section-reset-label">{copy.resetSectionTitle}</div>
            <div className="section-reset-grid">
              <button
                type="button"
                className="btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmTarget('quiz');
                }}
              >
                {copy.resetQuizLabel}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmTarget('collectibles');
                }}
              >
                {copy.resetCollectiblesLabel}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmTarget('missions');
                }}
              >
                {copy.resetMissionsLabel}
              </button>
            </div>

            {confirmTarget === null ? (
              <button
                type="button"
                className="btn-secondary"
                style={{ marginTop: '0.6rem' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setConfirmTarget('all');
                }}
              >
                {copy.resetProgress}
              </button>
            ) : (
              <div className="confirm-row" style={{ marginTop: '0.6rem' }}>
                <button type="button" className="btn-danger" onClick={handleConfirmReset}>
                  {copy.confirmReset}
                  {confirmTarget === 'quiz'
                    ? ` · ${copy.resetQuizLabel}`
                    : confirmTarget === 'collectibles'
                      ? ` · ${copy.resetCollectiblesLabel}`
                      : confirmTarget === 'missions'
                        ? ` · ${copy.resetMissionsLabel}`
                        : ''}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmTarget(null);
                  }}
                >
                  {copy.cancel}
                </button>
              </div>
            )}
          </section>
        </div>

        <div className="modal-footer modal-footer-split">
          <span className="settings-footer-version tabular-nums">
            {copy.versionLabel}: v{appConfig.version}
          </span>
          <button
            type="button"
            className="btn-primary"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
};
