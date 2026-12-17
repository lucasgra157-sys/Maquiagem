import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  ProductLibrary,
  AccessoryLibrary,
  SCENES_META,
  RandomGenerator,
  MakeoverConfig,
  StudioSettings,
} from './engine/library';
import { clamp, fmtTime } from './engine/utils';
import { TimelineEngine, AnimationEngine } from './engine/timelineAndRender';
import { AudioManager } from './engine/audioManager';
import { VideoExporter } from './engine/videoExporter';
import {
  drawToolThumb,
  drawCharThumb,
  drawHairThumb,
  drawOutfitThumb,
  drawSceneThumb,
  drawAccThumb,
} from './engine/thumbnails';

const STORAGE_KEY = 'salao-magico-v2';

const DEFAULT_SETTINGS: StudioSettings = {
  speed: 1,
  intensity: 1,
  magic: 1,
  zoom: 1,
  hud: true,
  loop: false,
  sound: true,
  fps: 30,
  dur: 90,
};

function defaultCfg(): MakeoverConfig {
  return RandomGenerator.applyTheme(ProductLibrary.themes[0]);
}

function loadSavedState(): { cfg: MakeoverConfig; settings: StudioSettings } {
  const fallback = { cfg: defaultCfg(), settings: { ...DEFAULT_SETTINGS } };
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('salao-magico-v1');
    if (!raw) return fallback;
    const d = JSON.parse(raw);
    const base = defaultCfg();
    if (d.cfg && d.cfg.char && ProductLibrary.chars[d.cfg.char]) {
      const mergedCfg: MakeoverConfig = {
        ...base,
        ...d.cfg,
        shadow: { ...base.shadow, ...(d.cfg.shadow || {}) },
        liner: { ...base.liner, ...(d.cfg.liner || {}) },
        lip: { ...base.lip, ...(d.cfg.lip || {}) },
        hair: { ...base.hair, ...(d.cfg.hair || {}) },
      };
      return {
        cfg: mergedCfg,
        settings: { ...DEFAULT_SETTINGS, ...(d.settings || {}) },
      };
    }
  } catch {
    // fallback to default
  }
  return fallback;
}

const TABS = [
  { id: 'temas', label: '✨ Temas' },
  { id: 'bonecas', label: '👧 Bonecas' },
  { id: 'skincare', label: '🫧 Skincare' },
  { id: 'base', label: '🧴 Base' },
  { id: 'olhos', label: '👁️ Olhos' },
  { id: 'blush', label: '🌸 Blush' },
  { id: 'labios', label: '💋 Lábios' },
  { id: 'cabelo', label: '💇‍♀️ Cabelo' },
  { id: 'acessorios', label: '👑 Acessórios' },
  { id: 'roupas', label: '👗 Roupas' },
  { id: 'cenarios', label: '🏙️ Cenários' },
] as const;

type TabId = (typeof TABS)[number]['id'];

function ThumbCanvas({
  size,
  draw,
  deps,
}: {
  size: number;
  draw: (cv: HTMLCanvasElement) => void;
  deps: unknown[];
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) draw(ref.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return <canvas ref={ref} width={size * 2} height={size * 2} />;
}

export default function App() {
  const initial = useMemo(() => loadSavedState(), []);
  const [cfg, setCfg] = useState<MakeoverConfig>(initial.cfg);
  const [settings, setSettings] = useState<StudioSettings>(initial.settings);
  const [activeTab, setActiveTab] = useState<TabId>('temas');
  const [playing, setPlaying] = useState(true);
  const [timeUi, setTimeUi] = useState(0);
  const [soundHint, setSoundHint] = useState(true);
  const [importedName, setImportedName] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  // Export modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [exportState, setExportState] = useState<'idle' | 'running' | 'done'>('idle');
  const [expPhase, setExpPhase] = useState('Preparando…');
  const [expFrac, setExpFrac] = useState(0);
  const [expDetail, setExpDetail] = useState('—');
  const [expEta, setExpEta] = useState('');
  const [expVideoUrl, setExpVideoUrl] = useState<string | null>(null);
  const [expMeta, setExpMeta] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Mutable animation loop refs
  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const dirtyRef = useRef(true);
  const previewStopRef = useRef<number | null>(null);
  const lastStepIdxRef = useRef(-1);
  const exportingRef = useRef(false);
  const cfgRef = useRef(cfg);
  const settingsRef = useRef(settings);

  const steps = useMemo(() => TimelineEngine.build(cfg, settings.dur), [cfg, settings.dur]);
  const stepsRef = useRef(steps);

  useEffect(() => {
    cfgRef.current = cfg;
    settingsRef.current = settings;
    stepsRef.current = steps;
    timeRef.current = clamp(timeRef.current, 0, settings.dur);
    dirtyRef.current = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ cfg, settings }));
    } catch {
      // ignore storage quota
    }
  }, [cfg, settings, steps]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2600);
  }, []);

  const updatePlaying = useCallback(
    (on: boolean) => {
      playingRef.current = on;
      setPlaying(on);
      if (on) {
        previewStopRef.current = null;
        if (settingsRef.current.sound) AudioManager.startLive();
      } else {
        AudioManager.stopLive();
      }
    },
    []
  );

  const seek = useCallback(
    (t: number, play?: boolean) => {
      timeRef.current = clamp(t, 0, settingsRef.current.dur);
      dirtyRef.current = true;
      lastStepIdxRef.current = -1;
      setTimeUi(timeRef.current);
      if (play !== undefined) updatePlaying(play);
    },
    [updatePlaying]
  );

  const previewProduct = useCallback(
    (stepId: string, nextCfg?: MakeoverConfig, nextDur?: number) => {
      const targetSteps = nextCfg
        ? TimelineEngine.build(nextCfg, nextDur ?? settingsRef.current.dur)
        : stepsRef.current;
      const s = targetSteps.find((x) => x.id === stepId);
      if (!s) return;
      timeRef.current = s.start;
      previewStopRef.current = s.start + s.dur;
      dirtyRef.current = true;
      lastStepIdxRef.current = -1;
      setTimeUi(s.start);
      playingRef.current = true;
      setPlaying(true);
      if (settingsRef.current.sound) AudioManager.startLive();
    },
    []
  );

  // Sync audio enable state
  useEffect(() => {
    AudioManager.setEnabled(settings.sound);
    if (settings.sound && playingRef.current && !exportingRef.current) {
      AudioManager.startLive();
    } else if (!settings.sound) {
      AudioManager.stopLive();
    }
  }, [settings.sound]);

  // First interaction kicks audio
  useEffect(() => {
    const kick = () => {
      if (settingsRef.current.sound && playingRef.current) AudioManager.startLive();
      setSoundHint(false);
      window.removeEventListener('pointerdown', kick);
      window.removeEventListener('keydown', kick);
    };
    window.addEventListener('pointerdown', kick);
    window.addEventListener('keydown', kick);
    return () => {
      window.removeEventListener('pointerdown', kick);
      window.removeEventListener('keydown', kick);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!playingRef.current && timeRef.current >= settingsRef.current.dur - 0.05) {
          timeRef.current = 0;
        }
        updatePlaying(!playingRef.current);
      } else if (e.code === 'ArrowRight') {
        const nx = stepsRef.current.find((s) => s.start > timeRef.current + 0.05);
        if (nx) seek(nx.start, true);
        else seek(settingsRef.current.dur - 0.01, false);
      } else if (e.code === 'ArrowLeft') {
        let target = 0;
        for (let i = stepsRef.current.length - 1; i >= 0; i--) {
          if (stepsRef.current[i].start < timeRef.current - 0.3) {
            target = stepsRef.current[i].start;
            break;
          }
        }
        seek(target, true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [seek, updatePlaying]);

  // Main render RAF loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = 0;
    let lastUiSync = 0;

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        dirtyRef.current = true;
      });
    }

    const loop = (ts: number) => {
      rafId = requestAnimationFrame(loop);
      if (exportingRef.current) {
        lastTs = ts;
        return;
      }
      const dt = Math.min((ts - (lastTs || ts)) / 1000, 0.06);
      lastTs = ts;

      if (playingRef.current) {
        timeRef.current += dt * settingsRef.current.speed;
        const dur = settingsRef.current.dur;
        if (previewStopRef.current !== null && timeRef.current >= previewStopRef.current) {
          timeRef.current = previewStopRef.current;
          previewStopRef.current = null;
          updatePlaying(false);
        }
        if (timeRef.current >= dur) {
          if (settingsRef.current.loop) {
            timeRef.current = 0;
            lastStepIdxRef.current = -1;
          } else {
            timeRef.current = dur;
            updatePlaying(false);
          }
        }
        dirtyRef.current = true;

        const idx = stepsRef.current.findIndex(
          (s) => timeRef.current >= s.start && timeRef.current < s.start + s.dur
        );
        if (idx !== lastStepIdxRef.current) {
          if (
            idx >= 0 &&
            settingsRef.current.sound &&
            stepsRef.current[idx].sfx &&
            stepsRef.current[idx].id !== 'intro'
          ) {
            AudioManager.sfx(stepsRef.current[idx].sfx!);
          }
          lastStepIdxRef.current = idx;
        }
      }

      if (dirtyRef.current && canvasRef.current) {
        dirtyRef.current = false;
        const ctx = canvasRef.current.getContext('2d', { alpha: false });
        if (ctx) {
          AnimationEngine.render(
            ctx,
            timeRef.current,
            cfgRef.current,
            settingsRef.current,
            stepsRef.current
          );
        }
        if (ts - lastUiSync > 50 || !playingRef.current) {
          lastUiSync = ts;
          setTimeUi(timeRef.current);
        }
      }
    };
    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      AudioManager.stopLive();
    };
  }, [updatePlaying]);

  const cycleVal = <T,>(arr: T[], cur: T): T => arr[(arr.indexOf(cur) + 1) % arr.length];

  const handleImportAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const ok = await AudioManager.importFile(f);
    if (ok) {
      setImportedName(f.name);
      showToast('🎵 Música importada: ' + f.name);
      if (playingRef.current && settings.sound) AudioManager.startLive();
    } else {
      showToast('⚠️ Não consegui ler esse arquivo de áudio.');
    }
    e.target.value = '';
  };

  const openExportModal = () => {
    setModalOpen(true);
    setExportState('idle');
    setExpFrac(0);
    setExpDetail('—');
    setExpEta('');
    setExpVideoUrl(null);
  };

  const startExport = async () => {
    if (VideoExporter.busy) return;
    setExportState('running');
    setExpFrac(0);
    exportingRef.current = true;
    const wasSound = settings.sound;
    updatePlaying(false);
    AudioManager.stopLive();

    try {
      await VideoExporter.export({
        fps: settings.fps,
        dur: settings.dur,
        cfg,
        settings: { ...settings },
        onProgress: (phase, frac, detail, eta) => {
          setExpFrac(frac);
          setExpPhase(
            phase === 'audio'
              ? '🎵 Áudio'
              : phase === 'video'
                ? '🎞️ Renderizando quadros'
                : phase === 'final'
                  ? '📦 Finalizando'
                  : '✅ Concluído'
          );
          setExpDetail(detail || '');
          setExpEta(eta && isFinite(eta) ? `~${fmtTime(eta)} restantes` : '');
        },
      });
      setExportState('done');
      setExpVideoUrl(VideoExporter.lastUrl);
      const mb = VideoExporter.lastBlob ? (VideoExporter.lastBlob.size / 1048576).toFixed(1) : '0.0';
      setExpMeta(
        `${VideoExporter.lastName} · ${mb} MB · ${settings.dur}s · ${settings.fps} fps · 1080×1920`
      );
      VideoExporter.download();
      showToast('🎬 Vídeo pronto e baixado!');
    } catch (err) {
      const msg = String((err as Error)?.message || err);
      if (msg.includes('cancelado')) {
        showToast('Exportação cancelada.');
      } else {
        console.error(err);
        showToast('⚠️ Erro na exportação: ' + msg);
      }
      setExportState('idle');
    } finally {
      exportingRef.current = false;
      dirtyRef.current = true;
      if (wasSound && playingRef.current) AudioManager.startLive();
    }
  };

  const activeSceneIdx = TimelineEngine.sceneAt(timeUi, settings.dur);
  const activeStep = steps.find((s) => timeUi >= s.start && timeUi < s.start + s.dur);
  const P = ProductLibrary;
  const supportsWebCodecs = typeof window !== 'undefined' && 'VideoEncoder' in window;

  return (
    <>
      <div className="blob b1" />
      <div className="blob b2" />
      <div className="blob b3" />

      <header className="studio-header">
        <div className="brand">
          <div className="logo-wrap brand-logo">🎀</div>
          <span>Salão Mágico</span>
        </div>
        <div className="flex-1" />
        {soundHint && (
          <span className="sound-hint text-xs text-[var(--ink-soft)] whitespace-nowrap">
            O som ativa no primeiro toque
          </span>
        )}
        <button
          className="btn soft icon"
          onClick={() => setSettings((s) => ({ ...s, sound: !s.sound }))}
          title="Ligar / desligar todo o som"
          aria-label="Alternar som"
        >
          {settings.sound ? '🔊' : '🔇'}
        </button>
        <button
          className="btn ghost"
          onClick={() => fileInputRef.current?.click()}
          title="Importar música MP3 ou WAV"
        >
          🎵<span className="bl">Importar música</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".mp3,.wav,audio/*"
          hidden
          onChange={handleImportAudio}
        />
        <button
          className="btn gold"
          onClick={openExportModal}
          title="Exportar vídeo MP4 1080×1920"
        >
          ⬇️<span className="bl">Exportar MP4</span>
        </button>
      </header>

      <main className="studio-main">
        <section className="stage-col">
          <div className="stage-frame">
            <canvas ref={canvasRef} width={1080} height={1920} />
            <div className="stage-meta">
              9:16 · 1080×1920 · {settings.fps} fps
            </div>
          </div>

          <div className="transport">
            <div className="transport-row">
              <button
                className="tbtn"
                title="Etapa anterior"
                onClick={() => {
                  let target = 0;
                  for (let i = steps.length - 1; i >= 0; i--) {
                    if (steps[i].start < timeRef.current - 0.3) {
                      target = steps[i].start;
                      break;
                    }
                  }
                  seek(target, true);
                }}
              >
                ⏮
              </button>
              <button
                className="tbtn"
                title="Reiniciar"
                onClick={() => {
                  previewStopRef.current = null;
                  seek(0, true);
                  showToast('↺ Reiniciado!');
                }}
              >
                ↺
              </button>
              <button
                className="tbtn play"
                title="Reproduzir / Pausar"
                onClick={() => {
                  if (!playingRef.current && timeRef.current >= settings.dur - 0.05) {
                    timeRef.current = 0;
                  }
                  updatePlaying(!playingRef.current);
                }}
              >
                {playing ? '❚❚' : '▶'}
              </button>
              <button
                className="tbtn"
                title="Próxima etapa"
                onClick={() => {
                  const nx = steps.find((s) => s.start > timeRef.current + 0.05);
                  if (nx) seek(nx.start, true);
                  else seek(settings.dur - 0.01, false);
                }}
              >
                ⏭
              </button>
              <button
                className={`tbtn ${settings.loop ? 'on' : ''}`}
                title="Repetir automaticamente"
                onClick={() => setSettings((s) => ({ ...s, loop: !s.loop }))}
              >
                🔁
              </button>
              <span className="time-label">
                {fmtTime(timeUi)} / {fmtTime(settings.dur)}
              </span>
            </div>

            <input
              type="range"
              className="scrub"
              min={0}
              max={settings.dur}
              step={0.05}
              value={timeUi}
              style={{ '--fill': `${(timeUi / settings.dur) * 100}%` } as React.CSSProperties}
              onChange={(e) => seek(parseFloat(e.target.value))}
            />

            <div className="scene-chips">
              {SCENES_META.map((sc, i) => (
                <button
                  key={sc.id}
                  className={`scene-chip ${activeSceneIdx === i ? 'active' : ''}`}
                  onClick={() => seek((sc.t0 / 90) * settings.dur, true)}
                >
                  {sc.icon} {sc.name}
                </button>
              ))}
            </div>

            <div className="now-playing">
              {timeUi >= settings.dur - 0.02 ? (
                <>
                  💖 <b>Look completo!</b> Toque em ↺ para rever a transformação.
                </>
              ) : activeStep ? (
                <>
                  Etapa: <b>{activeStep.label}</b>
                </>
              ) : (
                '✨ Preparando a magia…'
              )}
            </div>
          </div>
        </section>

        <aside className="panel">
          <div className="panel-scroll">
            <div className="quick-grid">
              <button
                className="btn wide"
                onClick={() => {
                  const next = RandomGenerator.generate(Math.floor(Math.random() * 1e9));
                  setCfg(next);
                  seek(0, true);
                  showToast('🎲 Nova transformação surpresa!');
                }}
              >
                🎲 Maquiagem Aleatória
              </button>
              <button
                className="btn soft"
                onClick={() => {
                  const nextChar = cycleVal(Object.keys(P.chars), cfg.char);
                  setCfg((c) => ({ ...c, char: nextChar }));
                  showToast('👧 Boneca: ' + P.chars[nextChar].name);
                }}
              >
                👧 Trocar Boneca
              </button>
              <button
                className="btn soft"
                onClick={() => {
                  const ids = P.hairStyles.filter((h) => h.id !== 'natural').map((h) => h.id);
                  const nextStyle = cycleVal(ids, cfg.hair.style);
                  const nextCfg = { ...cfg, hair: { ...cfg.hair, style: nextStyle } };
                  setCfg(nextCfg);
                  previewProduct('penteado', nextCfg);
                  showToast('💇‍♀️ ' + P.hairStyles.find((h) => h.id === nextStyle)?.name);
                }}
              >
                💇‍♀️ Trocar Penteado
              </button>
              <button
                className="btn soft"
                onClick={() => {
                  const nextLip = cycleVal(Object.keys(P.lipColors), cfg.lip.color);
                  const nextCfg = { ...cfg, lip: { ...cfg.lip, color: nextLip } };
                  setCfg(nextCfg);
                  previewProduct('batom', nextCfg);
                  showToast('💄 ' + P.lipColors[nextLip].name);
                }}
              >
                💄 Trocar Batom
              </button>
              <button
                className="btn soft"
                onClick={() => {
                  const nextScene = cycleVal(
                    P.scenes.map((s) => s.id),
                    cfg.scene
                  );
                  setCfg((c) => ({ ...c, scene: nextScene }));
                  showToast('🏙️ ' + P.scenes.find((s) => s.id === nextScene)?.name);
                }}
              >
                🏙️ Trocar Cenário
              </button>
              <button
                className="btn ghost"
                style={{ gridColumn: '1 / -1' }}
                onClick={() => {
                  previewStopRef.current = null;
                  seek(settings.dur - 0.01, false);
                  showToast('👀 Look final completo!');
                }}
              >
                👀 Ver Look Final
              </button>
            </div>

            <div className="section-title">Ajustes ao vivo</div>
            <div className="adjust">
              <div className="adj">
                <label>
                  Velocidade da prévia <output>{settings.speed.toFixed(1)}×</output>
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={settings.speed}
                  style={{ '--fill': `${((settings.speed - 0.5) / 1.5) * 100}%` } as React.CSSProperties}
                  onChange={(e) => setSettings((s) => ({ ...s, speed: parseFloat(e.target.value) }))}
                />
              </div>
              <div className="adj">
                <label>
                  Intensidade da maquiagem <output>{Math.round(settings.intensity * 100)}%</output>
                </label>
                <input
                  type="range"
                  min={0.4}
                  max={1}
                  step={0.05}
                  value={settings.intensity}
                  style={{ '--fill': `${((settings.intensity - 0.4) / 0.6) * 100}%` } as React.CSSProperties}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, intensity: parseFloat(e.target.value) }))
                  }
                />
              </div>
              <div className="adj">
                <label>
                  Magia & partículas <output>{Math.round(settings.magic * 100)}%</output>
                </label>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.1}
                  value={settings.magic}
                  style={{ '--fill': `${(settings.magic / 2) * 100}%` } as React.CSSProperties}
                  onChange={(e) => setSettings((s) => ({ ...s, magic: parseFloat(e.target.value) }))}
                />
              </div>
              <div className="adj">
                <label>
                  Zoom da câmera <output>{Math.round(settings.zoom * 100)}%</output>
                </label>
                <input
                  type="range"
                  min={0.9}
                  max={1.25}
                  step={0.01}
                  value={settings.zoom}
                  style={{ '--fill': `${((settings.zoom - 0.9) / 0.35) * 100}%` } as React.CSSProperties}
                  onChange={(e) => setSettings((s) => ({ ...s, zoom: parseFloat(e.target.value) }))}
                />
              </div>
              <div className="toggles">
                <button
                  type="button"
                  className={`toggle ${settings.hud ? 'on' : ''}`}
                  onClick={() => setSettings((s) => ({ ...s, hud: !s.hud }))}
                >
                  <span className="tk" />
                  Legendas no vídeo
                </button>
                <button
                  type="button"
                  className={`toggle ${settings.sound ? 'on' : ''}`}
                  onClick={() => setSettings((s) => ({ ...s, sound: !s.sound }))}
                >
                  <span className="tk" />
                  Som & música
                </button>
              </div>
            </div>

            <nav className="tabs">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  className={`tab ${activeTab === t.id ? 'active' : ''}`}
                  onClick={() => setActiveTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </nav>

            {activeTab === 'temas' && (
              <div className="pane">
                <div className="hint">
                  Escolha um tema completo ou toque em 🎲 para gerar uma combinação única: boneca, pele, maquiagem, penteado, acessórios, roupa e cenário.
                </div>
                <div className="grid wide">
                  {P.themes.map((th) => (
                    <button
                      key={th.name}
                      className={`theme-card ${cfg.theme === th.name ? 'sel' : ''}`}
                      style={{ background: `linear-gradient(135deg, ${th.g.join(',')})` }}
                      onClick={() => {
                        const next = RandomGenerator.applyTheme(th);
                        setCfg(next);
                        seek(0, true);
                        showToast(`${th.em} Tema aplicado: ${th.name}`);
                      }}
                    >
                      <span className="em">{th.em}</span>
                      {th.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'bonecas' && (
              <div className="pane">
                <div className="hint">
                  Escolha entre {Object.keys(P.chars).length} modelos de bonecas com traços, olhos e tons de pele exclusivos.
                </div>
                <div className="grid wide">
                  {Object.values(P.chars).map((ch) => (
                    <button
                      key={ch.id}
                      className={`card big ${cfg.char === ch.id ? 'sel' : ''}`}
                      onClick={() => {
                        setCfg((c) => ({ ...c, char: ch.id }));
                        showToast('👧 Boneca: ' + ch.name);
                      }}
                    >
                      <ThumbCanvas
                        size={86}
                        draw={(cv) => drawCharThumb(cv, cfg, ch.id)}
                        deps={[ch.id, cfg.skin]}
                      />
                      <div className="nm">
                        {ch.name}
                        <br />
                        <span style={{ color: '#754a68', fontWeight: 600 }}>{ch.desc}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="sub-label">Subtom da pele</div>
                <div className="chips">
                  {Object.entries(P.skinTones).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.skin === id ? 'sel' : ''}`}
                      onClick={() => setCfg((c) => ({ ...c, skin: id }))}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'skincare' && (
              <div className="pane">
                <div className="hint">
                  Toque para incluir na rotina (até 4, na ordem de escolha). Tocar novamente remove. A prévia salta para a aplicação. 🫧
                </div>
                <div className="grid">
                  {P.skincare.map((pr) => {
                    const idx = cfg.skincare.indexOf(pr.id);
                    return (
                      <button
                        key={pr.id}
                        className={`card ${idx >= 0 ? 'sel' : ''}`}
                        onClick={() => {
                          const arr = [...cfg.skincare];
                          const i = arr.indexOf(pr.id);
                          if (i >= 0) {
                            if (arr.length > 1) {
                              arr.splice(i, 1);
                              setCfg({ ...cfg, skincare: arr });
                              showToast('Removido: ' + pr.name);
                            }
                            return;
                          }
                          if (arr.length >= 4) arr.shift();
                          arr.push(pr.id);
                          const nextCfg = { ...cfg, skincare: arr };
                          setCfg(nextCfg);
                          previewProduct(pr.id, nextCfg);
                          showToast('🫧 ' + pr.name + ' aplicado!');
                        }}
                      >
                        <ThumbCanvas size={64} draw={(cv) => drawToolThumb(cv, pr.tool)} deps={[pr.tool]} />
                        <div className="nm">{pr.name}</div>
                        {idx >= 0 && <div className="order">{idx + 1}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'base' && (
              <div className="pane">
                <div className="hint">
                  Escolha até 4 produtos de preparação de pele — cada item entra com seu pincel ou aplicador próprio. ✨
                </div>
                <div className="grid">
                  {P.base.map((pr) => {
                    const idx = cfg.base.indexOf(pr.id);
                    return (
                      <button
                        key={pr.id}
                        className={`card ${idx >= 0 ? 'sel' : ''}`}
                        onClick={() => {
                          const arr = [...cfg.base];
                          const i = arr.indexOf(pr.id);
                          if (i >= 0) {
                            if (arr.length > 1) {
                              arr.splice(i, 1);
                              setCfg({ ...cfg, base: arr });
                              showToast('Removido: ' + pr.name);
                            }
                            return;
                          }
                          if (arr.length >= 4) arr.shift();
                          arr.push(pr.id);
                          const nextCfg = { ...cfg, base: arr };
                          setCfg(nextCfg);
                          previewProduct(pr.id, nextCfg);
                          showToast('🧴 ' + pr.name + ' aplicado!');
                        }}
                      >
                        <ThumbCanvas size={64} draw={(cv) => drawToolThumb(cv, pr.tool)} deps={[pr.tool]} />
                        <div className="nm">{pr.name}</div>
                        {idx >= 0 && <div className="order">{idx + 1}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'olhos' && (
              <div className="pane">
                <div className="sub-label">Paleta de sombras</div>
                <div className="grid">
                  {Object.entries(P.shadowColors).map(([id, def]) => {
                    const swatch = def.rainbow
                      ? 'conic-gradient(#ff6fae,#f5b83d,#58d6a3,#4ea8ff,#9b5de5,#ff6fae)'
                      : def.c;
                    return (
                      <button
                        key={id}
                        className={`card ${cfg.shadow.color === id ? 'sel' : ''}`}
                        onClick={() => {
                          const nextCfg = { ...cfg, shadow: { ...cfg.shadow, color: id } };
                          setCfg(nextCfg);
                          previewProduct('sombra', nextCfg);
                          showToast('👁️ Sombra ' + def.name);
                        }}
                      >
                        <div className="sw" style={{ background: swatch }} />
                        <div className="nm">{def.name}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="sub-label">Acabamento</div>
                <div className="chips">
                  {Object.entries(P.shadowFinishes).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.shadow.finish === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, shadow: { ...cfg.shadow, finish: id } };
                        setCfg(nextCfg);
                        previewProduct('sombra', nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <div className="sub-label">Ferramenta</div>
                <div className="chips">
                  {Object.entries(P.shadowTools).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.shadow.tool === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, shadow: { ...cfg.shadow, tool: id } };
                        setCfg(nextCfg);
                        previewProduct('sombra', nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <div className="sub-label">Delineado</div>
                <div className="chips">
                  {Object.entries(P.linerTypes).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.liner.type === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, liner: { ...cfg.liner, type: id } };
                        setCfg(nextCfg);
                        previewProduct(id, nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <div className="chips">
                  {Object.entries(P.linerStyles).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.liner.style === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, liner: { ...cfg.liner, style: id } };
                        setCfg(nextCfg);
                        previewProduct(nextCfg.liner.type, nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <div className="sub-label">Cílios</div>
                <div className="chips">
                  {Object.entries(P.lashTypes).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.lashes === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, lashes: id };
                        setCfg(nextCfg);
                        previewProduct(id, nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <div className="sub-label">Toque final nos olhos</div>
                <div className="chips">
                  {Object.entries(P.eyeFinals).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.eyeFinal === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, eyeFinal: id };
                        setCfg(nextCfg);
                        previewProduct(id, nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'blush' && (
              <div className="pane">
                <div className="hint">
                  O pincel grande aplica o blush em movimentos circulares nas duas bochechas. 🌸
                </div>
                <div className="grid">
                  {Object.entries(P.blushColors).map(([id, def]) => (
                    <button
                      key={id}
                      className={`card ${cfg.blush === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, blush: id };
                        setCfg(nextCfg);
                        previewProduct('blush', nextCfg);
                        showToast('🌸 ' + def.name);
                      }}
                    >
                      <div className="sw" style={{ background: def.c }} />
                      <div className="nm">{def.name}</div>
                    </button>
                  ))}
                </div>
                <div className="sub-label">Esculpir</div>
                <div className="chips">
                  {Object.entries(P.cheekExtras).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.cheekExtra === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, cheekExtra: id };
                        setCfg(nextCfg);
                        previewProduct(id, nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <div>
                  <button
                    type="button"
                    className={`toggle ${cfg.faceHighlight ? 'on' : ''}`}
                    onClick={() => {
                      const next = !cfg.faceHighlight;
                      const nextCfg = { ...cfg, faceHighlight: next };
                      setCfg(nextCfg);
                      if (next) previewProduct('iluminadorFacial', nextCfg);
                    }}
                  >
                    <span className="tk" />
                    Iluminador facial
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'labios' && (
              <div className="pane">
                <div className="grid">
                  {Object.entries(P.lipColors).map(([id, def]) => (
                    <button
                      key={id}
                      className={`card ${cfg.lip.color === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, lip: { ...cfg.lip, color: id } };
                        setCfg(nextCfg);
                        previewProduct('batom', nextCfg);
                        showToast('💋 ' + def.name);
                      }}
                    >
                      <div className="sw" style={{ background: def.c }} />
                      <div className="nm">{def.name}</div>
                    </button>
                  ))}
                </div>
                <div className="sub-label">Acabamento</div>
                <div className="chips">
                  {Object.entries(P.lipFinishes).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.lip.finish === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, lip: { ...cfg.lip, finish: id } };
                        setCfg(nextCfg);
                        previewProduct('batom', nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <div className="sub-label">Finalização</div>
                <div className="chips">
                  {Object.entries(P.lipFinals).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.lipFinal === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, lipFinal: id };
                        setCfg(nextCfg);
                        previewProduct(id, nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'cabelo' && (
              <div className="pane">
                <div className="sub-label">Penteados ({P.hairStyles.length} estilos)</div>
                <div className="grid">
                  {P.hairStyles.map((hs) => (
                    <button
                      key={hs.id}
                      className={`card ${cfg.hair.style === hs.id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, hair: { ...cfg.hair, style: hs.id } };
                        setCfg(nextCfg);
                        previewProduct('penteado', nextCfg);
                        showToast('💇‍♀️ ' + hs.name);
                      }}
                    >
                      <ThumbCanvas
                        size={64}
                        draw={(cv) => drawHairThumb(cv, cfg, hs.id)}
                        deps={[hs.id, cfg.char, cfg.hair.color, cfg.skin]}
                      />
                      <div className="nm">{hs.name}</div>
                    </button>
                  ))}
                </div>

                <div className="sub-label">Cor do cabelo</div>
                <div className="grid">
                  {Object.entries(P.hairColors).map(([id, def]) => {
                    const swatch = def.rainbow
                      ? 'linear-gradient(180deg,#ff8fc0,#b98fff,#5fc4ff,#4fd8b8)'
                      : def.cottonCandy
                        ? 'linear-gradient(180deg,#ffe0f2,#ff9fd2,#b99cff,#75b8ff)'
                        : def.base;
                    return (
                      <button
                        key={id}
                        className={`card ${cfg.hair.color === id ? 'sel' : ''}`}
                        onClick={() => {
                          const nextCfg = { ...cfg, hair: { ...cfg.hair, color: id } };
                          setCfg(nextCfg);
                          previewProduct('penteado', nextCfg);
                        }}
                      >
                        <div className="sw" style={{ background: swatch }} />
                        <div className="nm">{def.name}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="sub-label">Ferramenta de styling</div>
                <div className="chips">
                  {Object.entries(P.hairTools).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${cfg.hair.tool === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...cfg, hair: { ...cfg.hair, tool: id } };
                        setCfg(nextCfg);
                        previewProduct('escovar', nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'acessorios' && (
              <div className="pane">
                <div className="hint">
                  Até 4 acessórios — cada um entra girando, encaixa na boneca e solta brilhos. 👑
                </div>
                <div className="grid">
                  {AccessoryLibrary.items.map((it) => {
                    const idx = cfg.accessories.indexOf(it.id);
                    return (
                      <button
                        key={it.id}
                        className={`card ${idx >= 0 ? 'sel' : ''}`}
                        onClick={() => {
                          const arr = [...cfg.accessories];
                          const i = arr.indexOf(it.id);
                          if (i >= 0) {
                            arr.splice(i, 1);
                            setCfg({ ...cfg, accessories: arr });
                            showToast('Removido: ' + it.name);
                            return;
                          }
                          if (arr.length >= 4) arr.shift();
                          arr.push(it.id);
                          const nextCfg = { ...cfg, accessories: arr };
                          setCfg(nextCfg);
                          previewProduct(it.id, nextCfg);
                          showToast('👑 ' + it.name + ' colocado!');
                        }}
                      >
                        <ThumbCanvas size={64} draw={(cv) => drawAccThumb(cv, it.id)} deps={[it.id]} />
                        <div className="nm">{it.name}</div>
                        {idx >= 0 && <div className="order">{idx + 1}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'roupas' && (
              <div className="pane">
                <div className="hint">
                  Escolha o look da revelação final ({P.outfits.length - 1} modelos disponíveis). 👗
                </div>
                <div className="grid">
                  {P.outfits
                    .filter((o) => o.id !== 'robe')
                    .map((o) => (
                      <button
                        key={o.id}
                        className={`card ${cfg.outfit === o.id ? 'sel' : ''}`}
                        onClick={() => {
                          const nextCfg = { ...cfg, outfit: o.id };
                          setCfg(nextCfg);
                          const rev = TimelineEngine.build(nextCfg, settings.dur).slice(-1)[0];
                          timeRef.current = rev.start;
                          previewStopRef.current = rev.start + rev.dur * 0.55;
                          dirtyRef.current = true;
                          setTimeUi(rev.start);
                          updatePlaying(true);
                          showToast('👗 ' + o.name);
                        }}
                      >
                        <ThumbCanvas
                          size={64}
                          draw={(cv) => drawOutfitThumb(cv, cfg, o.id)}
                          deps={[o.id, cfg.char, cfg.skin]}
                        />
                        <div className="nm">{o.name}</div>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {activeTab === 'cenarios' && (
              <div className="pane">
                <div className="grid wide">
                  {P.scenes.map((sc) => (
                    <button
                      key={sc.id}
                      className={`card big ${cfg.scene === sc.id ? 'sel' : ''}`}
                      onClick={() => {
                        setCfg((c) => ({ ...c, scene: sc.id }));
                        showToast(`${sc.icon} Cenário: ${sc.name}`);
                      }}
                    >
                      <ThumbCanvas size={86} draw={(cv) => drawSceneThumb(cv, sc.id)} deps={[sc.id]} />
                      <div className="nm">
                        {sc.icon} {sc.name}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="sub-label">Música</div>
                <div className="chips">
                  <button className="chip" onClick={() => fileInputRef.current?.click()}>
                    🎵 Importar MP3 / WAV
                  </button>
                  <button
                    className="chip"
                    onClick={() => {
                      AudioManager.importedBuffer = null;
                      AudioManager.importedName = '';
                      setImportedName('');
                      if (playingRef.current && settings.sound) AudioManager.startLive();
                      showToast('🎵 Música padrão restaurada');
                    }}
                  >
                    ↺ Música padrão do salão
                  </button>
                </div>
                <div className="hint">
                  {importedName
                    ? `Tocando: ${importedName}`
                    : 'Tocando: música instrumental do salão (gerada ao vivo).'}
                </div>
              </div>
            )}
          </div>

          <div className="export-bar">
            <div className="export-row">
              <select
                className="select"
                value={settings.dur}
                title="Duração do vídeo"
                onChange={(e) => setSettings((s) => ({ ...s, dur: parseInt(e.target.value, 10) }))}
              >
                <option value={15}>15 segundos</option>
                <option value={30}>30 segundos</option>
                <option value={60}>60 segundos</option>
                <option value={90}>90 s · sequência padrão</option>
                <option value={180}>3 minutos</option>
                <option value={300}>5 minutos</option>
                <option value={600}>10 minutos</option>
              </select>
              <select
                className="select"
                value={settings.fps}
                title="Quadros por segundo"
                onChange={(e) => setSettings((s) => ({ ...s, fps: parseInt(e.target.value, 10) }))}
              >
                <option value={30}>30 FPS</option>
                <option value={60}>60 FPS</option>
              </select>
            </div>
            <button className="btn gold big" onClick={openExportModal}>
              🎬 EXPORTAR MP4 · 1080×1920
            </button>
            <div className="export-note">
              MP4 real (H.264 + AAC) gerado no navegador com WebCodecs + mp4-muxer. Durações longas levam mais tempo para codificar.
            </div>
          </div>
        </aside>
      </main>

      <footer className="studio-footer">
        Feito para YouTube Shorts 💖 — cada produto é aplicado sobre a boneca escolhida, do skincare ao look final.
      </footer>

      {modalOpen && (
        <div className="modal-scrim">
          <div className="modal">
            <h2 className="font-[family-name:var(--font-display)] text-[22px] font-bold flex items-center gap-2 mb-1">
              🎬 Exportar MP4
            </h2>
            <p className="text-[13px] text-[var(--ink-soft)] mb-4 leading-relaxed">
              {supportsWebCodecs ? (
                <>
                  O vídeo é renderizado quadro a quadro em <b>1080 × 1920 (9:16)</b> com música e efeitos sincronizados, e convertido em um arquivo <b>MP4 real</b> (H.264 + AAC).
                </>
              ) : (
                'Seu navegador usará gravação em tempo real (MediaRecorder). Para MP4 nativo quadro a quadro, use Chrome ou Edge atualizados.'
              )}
            </p>

            {exportState !== 'running' && (
              <div className="flex gap-3 mb-4">
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[11.5px] font-extrabold text-[var(--ink-soft)]">Duração</label>
                  <select
                    className="select"
                    value={settings.dur}
                    onChange={(e) => setSettings((s) => ({ ...s, dur: parseInt(e.target.value, 10) }))}
                  >
                    <option value={15}>15 s</option>
                    <option value={30}>30 s</option>
                    <option value={60}>60 s</option>
                    <option value={90}>90 s</option>
                    <option value={180}>3 min</option>
                    <option value={300}>5 min</option>
                    <option value={600}>10 min</option>
                  </select>
                </div>
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[11.5px] font-extrabold text-[var(--ink-soft)]">FPS</label>
                  <select
                    className="select"
                    value={settings.fps}
                    onChange={(e) => setSettings((s) => ({ ...s, fps: parseInt(e.target.value, 10) }))}
                  >
                    <option value={30}>30</option>
                    <option value={60}>60</option>
                  </select>
                </div>
              </div>
            )}

            {exportState === 'running' && (
              <div className="flex flex-col gap-2.5 my-3">
                <div className="flex justify-between text-[12.5px] font-bold text-[var(--ink-soft)]">
                  <span>{expPhase}</span>
                  <b className="text-[var(--magenta)] font-[family-name:var(--font-display)] tabular-nums">
                    {Math.round(expFrac * 100)}%
                  </b>
                </div>
                <div className="pbar">
                  <div className="fill" style={{ width: `${(expFrac * 100).toFixed(1)}%` }} />
                </div>
                <div className="flex justify-between text-[12px] font-bold text-[var(--ink-soft)]">
                  <span>{expDetail}</span>
                  <span className="tabular-nums">{expEta}</span>
                </div>
              </div>
            )}

            {exportState === 'done' && expVideoUrl && (
              <div className="flex flex-col gap-3 mt-2 mb-3">
                <video
                  src={expVideoUrl}
                  controls
                  playsInline
                  loop
                  autoPlay
                  className="w-[190px] rounded-2xl self-center shadow-xl bg-black"
                />
                <div className="text-[12.5px] text-[var(--ink-soft)] text-center font-bold">
                  {expMeta}
                </div>
              </div>
            )}

            <div className="flex gap-2.5 justify-center flex-wrap mt-2">
              {exportState !== 'running' && (
                <button className="btn gold big" onClick={startExport}>
                  {exportState === 'done' ? '✨ Gerar outro vídeo' : '✨ Gerar MP4 agora'}
                </button>
              )}
              {exportState === 'running' && (
                <button className="btn soft" onClick={() => (VideoExporter.cancelled = true)}>
                  Cancelar
                </button>
              )}
              {exportState === 'done' && (
                <button className="btn big" onClick={() => VideoExporter.download()}>
                  ⬇️ Baixar MP4
                </button>
              )}
              <button
                className="btn ghost"
                onClick={() => {
                  if (VideoExporter.busy) {
                    VideoExporter.cancelled = true;
                    return;
                  }
                  setModalOpen(false);
                }}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      <div className={`toast ${toastVisible ? 'show' : ''}`}>{toastMsg}</div>
    </>
  );
}
