import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  ProductLibrary,
  AccessoryLibrary,
  SCENES_META,
  RandomGenerator,
  MakeoverConfig,
  StudioSettings,
  StudioMode,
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
  drawStickerThumb,
  drawAccThumb,
} from './engine/thumbnails';
import { YoutubeSeoPanel } from './components/YoutubeSeoPanel';
import { copyTextSafe, generateYoutubeKidsSeo } from './engine/youtubeSeo';

const STORAGE_KEY = 'salao-magico-v3';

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
  mode: 'transformacao',
  splitRatio: 0.5,
};

function defaultCfg(): MakeoverConfig {
  return RandomGenerator.applyTheme(ProductLibrary.themes[0]);
}

function defaultCfgB(): MakeoverConfig {
  return RandomGenerator.applyTheme(ProductLibrary.themes[1]);
}

function migrateConfig(raw: Partial<MakeoverConfig> | undefined, base: MakeoverConfig): MakeoverConfig {
  if (!raw) return base;
  const P = ProductLibrary;
  const accValid = new Set(AccessoryLibrary.items.map((a) => a.id));
  const accLegacyMap: Record<string, string> = {
    colar: 'colarPerolas',
    laco: 'lacoGigante',
  };
  const migratedAccs = (Array.isArray(raw.accessories) ? raw.accessories : base.accessories)
    .map((id) => accLegacyMap[id] || id)
    .filter((id) => accValid.has(id));

  const sceneLegacyMap: Record<string, string> = {
    princesa: 'castelo',
    magico: 'espaco',
    estudio: 'passarela',
  };
  const rawScene = sceneLegacyMap[raw.scene || ''] || raw.scene || base.scene;
  const validScene = P.scenes.some((s) => s.id === rawScene) ? rawScene : base.scene;

  const lashLegacyMap: Record<string, string> = {
    rimos: 'naturais',
    posticos: 'boneca',
  };
  const rawLashes = lashLegacyMap[raw.lashes || ''] || raw.lashes || base.lashes;
  const validLashes = P.lashTypes[rawLashes] ? rawLashes : base.lashes;

  const rawChar = raw.char && P.chars[raw.char] ? raw.char : base.char;
  const rawSkin = raw.skin && P.skinTones[raw.skin] ? raw.skin : base.skin;
  const shadowColor = raw.shadow?.color && P.shadowColors[raw.shadow.color] ? raw.shadow.color : base.shadow.color;
  const lipColor = raw.lip?.color && P.lipColors[raw.lip.color] ? raw.lip.color : base.lip.color;
  const blush = raw.blush && P.blushColors[raw.blush] ? raw.blush : base.blush;
  const hairStyle =
    raw.hair?.style && P.hairStyles.some((h) => h.id === raw.hair?.style)
      ? raw.hair.style
      : base.hair.style;
  const hairColor = raw.hair?.color && P.hairColors[raw.hair.color] ? raw.hair.color : base.hair.color;
  const outfit =
    raw.outfit && P.outfits.some((o) => o.id === raw.outfit) ? raw.outfit : base.outfit;

  return {
    ...base,
    ...raw,
    char: rawChar,
    skin: rawSkin,
    freckles: raw.freckles || 'auto',
    dimples: raw.dimples || 'auto',
    browStyle: raw.browStyle && P.browStyles[raw.browStyle] ? raw.browStyle : base.browStyle,
    lashes: validLashes,
    blush,
    faceSticker:
      raw.faceSticker && P.faceStickers.some((s) => s.id === raw.faceSticker)
        ? raw.faceSticker
        : base.faceSticker,
    shadow: { ...base.shadow, ...(raw.shadow || {}), color: shadowColor },
    liner: { ...base.liner, ...(raw.liner || {}) },
    lip: { ...base.lip, ...(raw.lip || {}), color: lipColor },
    hair: { ...base.hair, ...(raw.hair || {}), style: hairStyle, color: hairColor },
    accessories: migratedAccs.length ? migratedAccs : base.accessories,
    outfit,
    scene: validScene,
  };
}

function loadSavedState(): {
  cfg: MakeoverConfig;
  cfgB: MakeoverConfig;
  settings: StudioSettings;
} {
  const fallback = {
    cfg: defaultCfg(),
    cfgB: defaultCfgB(),
    settings: { ...DEFAULT_SETTINGS },
  };
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('salao-magico-v2') ||
      localStorage.getItem('salao-magico-v1');
    if (!raw) return fallback;
    const d = JSON.parse(raw);
    return {
      cfg: migrateConfig(d.cfg, fallback.cfg),
      cfgB: migrateConfig(d.cfgB, fallback.cfgB),
      settings: {
        ...DEFAULT_SETTINGS,
        ...(d.settings || {}),
        mode: d.settings?.mode || DEFAULT_SETTINGS.mode,
        splitRatio:
          typeof d.settings?.splitRatio === 'number'
            ? clamp(d.settings.splitRatio, 0.12, 0.88)
            : 0.5,
      },
    };
  } catch {
    return fallback;
  }
}

const STUDIO_MODES: { id: StudioMode; icon: string; label: string; hint: string }[] = [
  {
    id: 'transformacao',
    icon: '🎭',
    label: 'Transformação',
    hint: 'Antes → Depois completo com abertura e revelação na cortina.',
  },
  {
    id: 'surpresa',
    icon: '🎲',
    label: 'Look Surpresa',
    hint: 'Sorteia boneca, maquiagem, adesivo, cabelo, roupa e cenário de uma vez!',
  },
  {
    id: 'desafioCor',
    icon: '🎨',
    label: 'Desafio da Cor',
    hint: 'Escolha uma cor para combinar sombra, blush, batom, cabelo, roupa e cenário.',
  },
  {
    id: 'batalha',
    icon: '👯',
    label: 'Batalha de Looks',
    hint: 'Duas bonecas estilizadas lado a lado para comparar looks incríveis.',
  },
  {
    id: 'antesDepois',
    icon: '🪞',
    label: 'Antes & Depois',
    hint: 'Tela dividida — arraste na imagem ou no controle abaixo para comparar.',
  },
  {
    id: 'desfile',
    icon: '👠',
    label: 'Desfile Final',
    hint: 'Passarela iluminada com flashes, holofotes e chuva de confete!',
  },
];

const TABS = [
  { id: 'temas', label: '✨ Temas' },
  { id: 'seo', label: '🚀 SEO Kids' },
  { id: 'bonecas', label: '👧 Bonecas' },
  { id: 'skincare', label: '🫧 Skincare' },
  { id: 'base', label: '🧴 Base' },
  { id: 'olhos', label: '👁️ Olhos' },
  { id: 'blush', label: '🌸 Blush & Adesivo' },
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
  const [cfgB, setCfgB] = useState<MakeoverConfig>(initial.cfgB);
  const [editSlot, setEditSlot] = useState<'A' | 'B'>('A');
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
  const draggingSplitRef = useRef(false);

  // Mutable animation loop refs
  const timeRef = useRef(0);
  const playingRef = useRef(true);
  const dirtyRef = useRef(true);
  const previewStopRef = useRef<number | null>(null);
  const lastStepIdxRef = useRef(-1);
  const exportingRef = useRef(false);
  const cfgRef = useRef(cfg);
  const cfgBRef = useRef(cfgB);
  const settingsRef = useRef(settings);

  const isEditingB = settings.mode === 'batalha' && editSlot === 'B';
  const activeCfg = isEditingB ? cfgB : cfg;
  const setActiveCfg = useCallback(
    (updater: MakeoverConfig | ((prev: MakeoverConfig) => MakeoverConfig)) => {
      if (settingsRef.current.mode === 'batalha' && editSlot === 'B') {
        setCfgB(updater);
      } else {
        setCfg(updater);
      }
    },
    [editSlot]
  );

  const steps = useMemo(() => TimelineEngine.build(cfg, settings.dur), [cfg, settings.dur]);
  const stepsRef = useRef(steps);

  useEffect(() => {
    cfgRef.current = cfg;
    cfgBRef.current = cfgB;
    settingsRef.current = settings;
    stepsRef.current = steps;
    timeRef.current = clamp(timeRef.current, 0, settings.dur);
    dirtyRef.current = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ cfg, cfgB, settings }));
    } catch {
      // ignore storage quota
    }
  }, [cfg, cfgB, settings, steps]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastVisible(false), 2600);
  }, []);

  const updatePlaying = useCallback((on: boolean) => {
    playingRef.current = on;
    setPlaying(on);
    if (on) {
      previewStopRef.current = null;
      if (settingsRef.current.sound) AudioManager.startLive();
    } else {
      AudioManager.stopLive();
    }
  }, []);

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
      if (settingsRef.current.mode === 'antesDepois' || settingsRef.current.mode === 'desfile') {
        dirtyRef.current = true;
        return;
      }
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
          if (settingsRef.current.loop || settingsRef.current.mode === 'desfile') {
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
            stepsRef.current[idx].id !== 'intro' &&
            settingsRef.current.mode !== 'antesDepois' &&
            settingsRef.current.mode !== 'desfile'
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
            stepsRef.current,
            { cfgB: cfgBRef.current }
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

  const handleModeSelect = (modeId: StudioMode) => {
    setSettings((s) => ({ ...s, mode: modeId }));
    if (modeId === 'surpresa') {
      const next = RandomGenerator.generate(Math.floor(Math.random() * 1e9));
      setCfg(next);
      seek(0, true);
      showToast('🎲 Look Surpresa sorteado!');
    } else if (modeId === 'desafioCor') {
      const ch = ProductLibrary.colorChallenges[0];
      const next: MakeoverConfig = {
        ...cfg,
        shadow: ch.patch.shadow,
        blush: ch.patch.blush,
        lip: ch.patch.lip,
        hair: { ...cfg.hair, color: ch.patch.hairColor },
        outfit: ch.patch.outfit,
        scene: ch.patch.scene,
        faceSticker: ch.patch.faceSticker,
        theme: ch.name,
      };
      setCfg(next);
      seek(0, true);
      showToast('🎨 Modo Desafio da Cor ativado!');
    } else if (modeId === 'batalha') {
      seek(settings.dur * 0.96, true);
      showToast('👯 Batalha de Looks: A × B!');
    } else if (modeId === 'antesDepois') {
      seek(0, true);
      showToast('🪞 Tela dividida: arraste para comparar!');
    } else if (modeId === 'desfile') {
      setCfg((c) => ({ ...c, scene: 'passarela' }));
      seek(0, true);
      showToast('👠 Desfile Final na Passarela!');
    } else {
      seek(0, true);
      showToast('🎭 Transformação Completa com cortina!');
    }
  };

  const updateSplitFromPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (settings.mode !== 'antesDepois' || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const ratio = clamp((e.clientX - rect.left) / rect.width, 0.12, 0.88);
    setSettings((s) => ({ ...s, splitRatio: ratio }));
  };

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
      const seoQuick = generateYoutubeKidsSeo({
        cfg,
        cfgB,
        settings: { ...settings },
        steps,
        language: 'pt',
        chapterMode: 'cenas',
        importedAudioName: importedName,
      });
      await VideoExporter.export({
        fps: settings.fps,
        dur: settings.dur,
        cfg,
        cfgB,
        settings: { ...settings },
        fileName: seoQuick.fileName,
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
  const currentModeInfo = STUDIO_MODES.find((m) => m.id === settings.mode) || STUDIO_MODES[0];

  const shadowSwatch = (def: (typeof P.shadowColors)[string]) => {
    if (def.rainbow) return 'conic-gradient(#ff6fae,#f5b83d,#58d6a3,#4ea8ff,#9b5de5,#ff6fae)';
    if (def.galaxy) return 'radial-gradient(circle at 30% 30%, #ff79c6, #4b2991 55%, #160936)';
    if (def.sunset) return 'linear-gradient(135deg, #ff5f8a, #ff964f, #ffd866)';
    if (def.cottonCandy) return 'linear-gradient(135deg, #ff9fd2, #a8e8ff)';
    if (def.neon) return 'linear-gradient(135deg, #ff2ef5, #00f0ff)';
    if (def.butterfly) return 'linear-gradient(135deg, #9b5de5, #5fc4ff, #ff8fc7)';
    if (def.heart) return 'radial-gradient(circle at 50% 45%, #ff85b3, #e8286b)';
    return def.c;
  };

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
            <canvas
              ref={canvasRef}
              width={1080}
              height={1920}
              style={{ cursor: settings.mode === 'antesDepois' ? 'ew-resize' : 'default' }}
              onPointerDown={(e) => {
                if (settings.mode === 'antesDepois') {
                  draggingSplitRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateSplitFromPointer(e);
                }
              }}
              onPointerMove={(e) => {
                if (draggingSplitRef.current) updateSplitFromPointer(e);
              }}
              onPointerUp={() => {
                draggingSplitRef.current = false;
              }}
            />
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
              {settings.mode === 'antesDepois' ? (
                <>
                  🪞 <b>Tela Dividida:</b> arraste na prévia para comparar Antes e Depois.
                </>
              ) : settings.mode === 'batalha' ? (
                <>
                  👯 <b>Batalha de Looks:</b> editando <b>Boneca {editSlot}</b>.
                </>
              ) : settings.mode === 'desfile' ? (
                <>
                  👠 <b>Desfile Final:</b> passarela ativada com confete e holofotes!
                </>
              ) : timeUi >= settings.dur - 0.02 ? (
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
            <div className="mode-box">
              <div className="section-title">Modos do Estúdio</div>
              <div className="mode-grid">
                {STUDIO_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`mode-btn ${settings.mode === m.id ? 'active' : ''}`}
                    onClick={() => handleModeSelect(m.id)}
                  >
                    <span className="text-[18px] leading-none">{m.icon}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
              <div className="hint">{currentModeInfo.hint}</div>

              {settings.mode === 'desafioCor' && (
                <div className="mode-extra">
                  <div className="sub-label">Escolha a cor do desafio</div>
                  <div className="chips">
                    {P.colorChallenges.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        className={`chip ${activeCfg.theme === ch.name ? 'sel' : ''}`}
                        onClick={() => {
                          setActiveCfg((c) => ({
                            ...c,
                            shadow: ch.patch.shadow,
                            blush: ch.patch.blush,
                            lip: ch.patch.lip,
                            hair: { ...c.hair, color: ch.patch.hairColor },
                            outfit: ch.patch.outfit,
                            scene: ch.patch.scene,
                            faceSticker: ch.patch.faceSticker,
                            theme: ch.name,
                          }));
                          seek(0, true);
                          showToast(`🎨 Desafio: ${ch.name}!`);
                        }}
                      >
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full mr-1.5 align-middle"
                          style={{ background: ch.swatch }}
                        />
                        {ch.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {settings.mode === 'batalha' && (
                <div className="mode-extra">
                  <div className="sub-label">Personalizar na Batalha de Looks</div>
                  <div className="chips">
                    <button
                      type="button"
                      className={`chip ${editSlot === 'A' ? 'sel' : ''}`}
                      onClick={() => setEditSlot('A')}
                    >
                      ✏️ Editando Boneca A ({P.chars[cfg.char]?.name})
                    </button>
                    <button
                      type="button"
                      className={`chip ${editSlot === 'B' ? 'sel' : ''}`}
                      onClick={() => setEditSlot('B')}
                    >
                      ✏️ Editando Boneca B ({P.chars[cfgB.char]?.name})
                    </button>
                    <button
                      type="button"
                      className="chip"
                      onClick={() => {
                        setCfgB(RandomGenerator.generate(Math.floor(Math.random() * 1e9)));
                        showToast('🎲 Novo look para Boneca B!');
                      }}
                    >
                      🎲 Sortear Boneca B
                    </button>
                  </div>
                </div>
              )}

              {settings.mode === 'antesDepois' && (
                <div className="mode-extra">
                  <div className="adj">
                    <label>
                      Linha de divisão (Antes / Depois)
                      <output>{Math.round(settings.splitRatio * 100)}%</output>
                    </label>
                    <input
                      type="range"
                      min={0.12}
                      max={0.88}
                      step={0.01}
                      value={settings.splitRatio}
                      style={
                        {
                          '--fill': `${((settings.splitRatio - 0.12) / 0.76) * 100}%`,
                        } as React.CSSProperties
                      }
                      onChange={(e) =>
                        setSettings((s) => ({ ...s, splitRatio: parseFloat(e.target.value) }))
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="quick-grid">
              <button
                className="btn wide"
                onClick={() => {
                  const next = RandomGenerator.generate(Math.floor(Math.random() * 1e9));
                  setActiveCfg(next);
                  seek(0, true);
                  showToast('🎲 Nova transformação surpresa!');
                }}
              >
                🎲 Look Surpresa Aleatório
              </button>
              <button
                className="btn soft"
                onClick={() => {
                  const nextChar = cycleVal(Object.keys(P.chars), activeCfg.char);
                  setActiveCfg((c) => ({ ...c, char: nextChar }));
                  showToast('👧 Boneca: ' + P.chars[nextChar].name);
                }}
              >
                👧 Trocar Boneca
              </button>
              <button
                className="btn soft"
                onClick={() => {
                  const ids = P.hairStyles.filter((h) => h.id !== 'natural').map((h) => h.id);
                  const nextStyle = cycleVal(ids, activeCfg.hair.style);
                  const nextCfg = { ...activeCfg, hair: { ...activeCfg.hair, style: nextStyle } };
                  setActiveCfg(nextCfg);
                  if (!isEditingB) previewProduct('penteado', nextCfg);
                  showToast('💇‍♀️ ' + P.hairStyles.find((h) => h.id === nextStyle)?.name);
                }}
              >
                💇‍♀️ Trocar Penteado
              </button>
              <button
                className="btn soft"
                onClick={() => {
                  const nextLip = cycleVal(Object.keys(P.lipColors), activeCfg.lip.color);
                  const nextCfg = { ...activeCfg, lip: { ...activeCfg.lip, color: nextLip } };
                  setActiveCfg(nextCfg);
                  if (!isEditingB) previewProduct('batom', nextCfg);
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
                  Escolha um tema completo ou toque em 🎲 para gerar uma combinação única: boneca, pele, maquiagem, adesivo, penteado, acessórios, roupa e cenário.
                </div>
                <div className="grid wide">
                  {P.themes.map((th) => (
                    <button
                      key={th.name}
                      className={`theme-card ${activeCfg.theme === th.name ? 'sel' : ''}`}
                      style={{ background: `linear-gradient(135deg, ${th.g.join(',')})` }}
                      onClick={() => {
                        const next = RandomGenerator.applyTheme(th);
                        setActiveCfg(next);
                        if (!isEditingB) seek(0, true);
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
                  Escolha entre {Object.keys(P.chars).length} modelos de bonecas com traços, orelhas, chifres, olhos e tons de pele exclusivos.
                </div>
                <div className="grid wide">
                  {Object.values(P.chars).map((ch) => (
                    <button
                      key={ch.id}
                      className={`card big ${activeCfg.char === ch.id ? 'sel' : ''}`}
                      onClick={() => {
                        setActiveCfg((c) => ({ ...c, char: ch.id }));
                        showToast('👧 Boneca: ' + ch.name);
                      }}
                    >
                      <ThumbCanvas
                        size={86}
                        draw={(cv) => drawCharThumb(cv, activeCfg, ch.id)}
                        deps={[ch.id, activeCfg.skin, activeCfg.freckles, activeCfg.dimples]}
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
                      className={`chip ${activeCfg.skin === id ? 'sel' : ''}`}
                      onClick={() => setActiveCfg((c) => ({ ...c, skin: id }))}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <div className="sub-label">Sardas</div>
                <div className="chips">
                  {(
                    [
                      ['auto', 'Padrão da boneca'],
                      ['on', 'Com sardas'],
                      ['off', 'Sem sardas'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      className={`chip ${activeCfg.freckles === val ? 'sel' : ''}`}
                      onClick={() => setActiveCfg((c) => ({ ...c, freckles: val }))}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="sub-label">Covinhas</div>
                <div className="chips">
                  {(
                    [
                      ['auto', 'Padrão da boneca'],
                      ['on', 'Com covinhas'],
                      ['off', 'Sem covinhas'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      className={`chip ${activeCfg.dimples === val ? 'sel' : ''}`}
                      onClick={() => setActiveCfg((c) => ({ ...c, dimples: val }))}
                    >
                      {label}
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
                    const idx = activeCfg.skincare.indexOf(pr.id);
                    return (
                      <button
                        key={pr.id}
                        className={`card ${idx >= 0 ? 'sel' : ''}`}
                        onClick={() => {
                          const arr = [...activeCfg.skincare];
                          const i = arr.indexOf(pr.id);
                          if (i >= 0) {
                            if (arr.length > 1) {
                              arr.splice(i, 1);
                              setActiveCfg({ ...activeCfg, skincare: arr });
                              showToast('Removido: ' + pr.name);
                            }
                            return;
                          }
                          if (arr.length >= 4) arr.shift();
                          arr.push(pr.id);
                          const nextCfg = { ...activeCfg, skincare: arr };
                          setActiveCfg(nextCfg);
                          if (!isEditingB) previewProduct(pr.id, nextCfg);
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
                    const idx = activeCfg.base.indexOf(pr.id);
                    return (
                      <button
                        key={pr.id}
                        className={`card ${idx >= 0 ? 'sel' : ''}`}
                        onClick={() => {
                          const arr = [...activeCfg.base];
                          const i = arr.indexOf(pr.id);
                          if (i >= 0) {
                            if (arr.length > 1) {
                              arr.splice(i, 1);
                              setActiveCfg({ ...activeCfg, base: arr });
                              showToast('Removido: ' + pr.name);
                            }
                            return;
                          }
                          if (arr.length >= 4) arr.shift();
                          arr.push(pr.id);
                          const nextCfg = { ...activeCfg, base: arr };
                          setActiveCfg(nextCfg);
                          if (!isEditingB) previewProduct(pr.id, nextCfg);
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
                  {Object.entries(P.shadowColors).map(([id, def]) => (
                    <button
                      key={id}
                      className={`card ${activeCfg.shadow.color === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, shadow: { ...activeCfg.shadow, color: id } };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct('sombra', nextCfg);
                        showToast('👁️ Sombra ' + def.name);
                      }}
                    >
                      <div className="sw" style={{ background: shadowSwatch(def) }} />
                      <div className="nm">{def.name}</div>
                    </button>
                  ))}
                </div>

                <div className="sub-label">Acabamento</div>
                <div className="chips">
                  {Object.entries(P.shadowFinishes).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${activeCfg.shadow.finish === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, shadow: { ...activeCfg.shadow, finish: id } };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct('sombra', nextCfg);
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
                      className={`chip ${activeCfg.shadow.tool === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, shadow: { ...activeCfg.shadow, tool: id } };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct('sombra', nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <div className="sub-label">Sobrancelhas</div>
                <div className="chips">
                  {Object.entries(P.browStyles).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${activeCfg.browStyle === id ? 'sel' : ''}`}
                      onClick={() => {
                        setActiveCfg((c) => ({ ...c, browStyle: id }));
                        showToast('✨ Sobrancelha: ' + name);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <div className="sub-label">Delineado (inclui Gatinho)</div>
                <div className="chips">
                  {Object.entries(P.linerTypes).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${activeCfg.liner.type === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, liner: { ...activeCfg.liner, type: id } };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct(id, nextCfg);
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
                      className={`chip ${activeCfg.liner.style === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, liner: { ...activeCfg.liner, style: id } };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct(nextCfg.liner.type, nextCfg);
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
                      className={`chip ${activeCfg.lashes === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, lashes: id };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct(id, nextCfg);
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
                      className={`chip ${activeCfg.eyeFinal === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, eyeFinal: id };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct(id, nextCfg);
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
                  Escolha o blush (com brilho ou em forma de coração) e aplique adesivos fofos no rosto! 🌸
                </div>
                <div className="grid">
                  {Object.entries(P.blushColors).map(([id, def]) => (
                    <button
                      key={id}
                      className={`card ${activeCfg.blush === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, blush: id };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct('blush', nextCfg);
                        showToast('🌸 ' + def.name);
                      }}
                    >
                      <div
                        className="sw flex items-center justify-center text-white text-lg font-bold"
                        style={{ background: def.c }}
                      >
                        {def.heartShape ? '♥' : def.shimmer ? '✨' : ''}
                      </div>
                      <div className="nm">{def.name}</div>
                    </button>
                  ))}
                </div>

                <div className="sub-label">Adesivos de rosto</div>
                <div className="grid">
                  {P.faceStickers.map((st) => (
                    <button
                      key={st.id}
                      className={`card ${activeCfg.faceSticker === st.id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, faceSticker: st.id };
                        setActiveCfg(nextCfg);
                        if (!isEditingB && st.id !== 'nenhum') previewProduct('adesivoRosto', nextCfg);
                        showToast('✨ Adesivo: ' + st.name);
                      }}
                    >
                      <ThumbCanvas
                        size={64}
                        draw={(cv) => drawStickerThumb(cv, st.id)}
                        deps={[st.id]}
                      />
                      <div className="nm">{st.name}</div>
                    </button>
                  ))}
                </div>

                <div className="sub-label">Esculpir</div>
                <div className="chips">
                  {Object.entries(P.cheekExtras).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${activeCfg.cheekExtra === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, cheekExtra: id };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct(id, nextCfg);
                      }}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <div>
                  <button
                    type="button"
                    className={`toggle ${activeCfg.faceHighlight ? 'on' : ''}`}
                    onClick={() => {
                      const next = !activeCfg.faceHighlight;
                      const nextCfg = { ...activeCfg, faceHighlight: next };
                      setActiveCfg(nextCfg);
                      if (!isEditingB && next) previewProduct('iluminadorFacial', nextCfg);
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
                  {Object.entries(P.lipColors).map(([id, def]) => {
                    const bg = def.rainbow
                      ? 'linear-gradient(90deg, #ff5f9e, #ffc94d, #58d6a3, #4ea8ff, #9b5de5)'
                      : def.c;
                    return (
                      <button
                        key={id}
                        className={`card ${activeCfg.lip.color === id ? 'sel' : ''}`}
                        onClick={() => {
                          const nextCfg = { ...activeCfg, lip: { ...activeCfg.lip, color: id } };
                          setActiveCfg(nextCfg);
                          if (!isEditingB) previewProduct('batom', nextCfg);
                          showToast('💋 ' + def.name);
                        }}
                      >
                        <div
                          className="sw flex items-center justify-center text-white text-base font-bold"
                          style={{ background: bg }}
                        >
                          {def.glitterLip ? '✨' : ''}
                        </div>
                        <div className="nm">{def.name}</div>
                      </button>
                    );
                  })}
                </div>
                <div className="sub-label">Acabamento</div>
                <div className="chips">
                  {Object.entries(P.lipFinishes).map(([id, name]) => (
                    <button
                      key={id}
                      className={`chip ${activeCfg.lip.finish === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, lip: { ...activeCfg.lip, finish: id } };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct('batom', nextCfg);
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
                      className={`chip ${activeCfg.lipFinal === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, lipFinal: id };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct(id, nextCfg);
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
                      className={`card ${activeCfg.hair.style === hs.id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, hair: { ...activeCfg.hair, style: hs.id } };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct('penteado', nextCfg);
                        showToast('💇‍♀️ ' + hs.name);
                      }}
                    >
                      <ThumbCanvas
                        size={64}
                        draw={(cv) => drawHairThumb(cv, activeCfg, hs.id)}
                        deps={[
                          hs.id,
                          activeCfg.char,
                          activeCfg.hair.color,
                          activeCfg.skin,
                          activeCfg.freckles,
                          activeCfg.dimples,
                        ]}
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
                        : def.fire
                          ? 'linear-gradient(180deg,#ffcb47,#ff5e3a,#b31b1b)'
                          : def.ice
                            ? 'linear-gradient(180deg,#ffffff,#a8e8ff,#5b9cd6)'
                            : def.galaxy
                              ? 'linear-gradient(180deg,#1c0f3d,#4b2991,#a46eff)'
                              : def.base;
                    return (
                      <button
                        key={id}
                        className={`card ${activeCfg.hair.color === id ? 'sel' : ''}`}
                        onClick={() => {
                          const nextCfg = { ...activeCfg, hair: { ...activeCfg.hair, color: id } };
                          setActiveCfg(nextCfg);
                          if (!isEditingB) previewProduct('penteado', nextCfg);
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
                      className={`chip ${activeCfg.hair.tool === id ? 'sel' : ''}`}
                      onClick={() => {
                        const nextCfg = { ...activeCfg, hair: { ...activeCfg.hair, tool: id } };
                        setActiveCfg(nextCfg);
                        if (!isEditingB) previewProduct('escovar', nextCfg);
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
                  Até 4 acessórios ({AccessoryLibrary.items.length} disponíveis) — cada um entra girando, encaixa na boneca e solta brilhos. 👑
                </div>
                <div className="grid">
                  {AccessoryLibrary.items.map((it) => {
                    const idx = activeCfg.accessories.indexOf(it.id);
                    return (
                      <button
                        key={it.id}
                        className={`card ${idx >= 0 ? 'sel' : ''}`}
                        onClick={() => {
                          const arr = [...activeCfg.accessories];
                          const i = arr.indexOf(it.id);
                          if (i >= 0) {
                            arr.splice(i, 1);
                            setActiveCfg({ ...activeCfg, accessories: arr });
                            showToast('Removido: ' + it.name);
                            return;
                          }
                          if (arr.length >= 4) arr.shift();
                          arr.push(it.id);
                          const nextCfg = { ...activeCfg, accessories: arr };
                          setActiveCfg(nextCfg);
                          if (!isEditingB) previewProduct(it.id, nextCfg);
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
                        className={`card ${activeCfg.outfit === o.id ? 'sel' : ''}`}
                        onClick={() => {
                          const nextCfg = { ...activeCfg, outfit: o.id };
                          setActiveCfg(nextCfg);
                          if (!isEditingB && settings.mode !== 'antesDepois' && settings.mode !== 'desfile') {
                            const rev = TimelineEngine.build(nextCfg, settings.dur).slice(-1)[0];
                            timeRef.current = rev.start;
                            previewStopRef.current = rev.start + rev.dur * 0.55;
                            dirtyRef.current = true;
                            setTimeUi(rev.start);
                            updatePlaying(true);
                          }
                          showToast('👗 ' + o.name);
                        }}
                      >
                        <ThumbCanvas
                          size={64}
                          draw={(cv) => drawOutfitThumb(cv, activeCfg, o.id)}
                          deps={[o.id, activeCfg.char, activeCfg.skin]}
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

            {activeTab === 'seo' && (
              <YoutubeSeoPanel
                cfg={cfg}
                cfgB={cfgB}
                settings={settings}
                steps={steps}
                importedAudioName={importedName}
                onSeek={(sec) => seek(sec, true)}
                onToast={showToast}
              />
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
            <div className="flex gap-2">
              <button className="btn gold big flex-1" onClick={openExportModal}>
                🎬 EXPORTAR MP4 · 1080×1920
              </button>
              <button
                type="button"
                className="btn soft"
                title="Abrir SEO pronto para YouTube Kids"
                onClick={() => setActiveTab('seo')}
              >
                🚀 SEO
              </button>
            </div>
            <div className="export-note">
              MP4 real (H.264 + AAC) com nome de arquivo SEO pronto para YouTube Kids. Durações longas levam mais tempo para codificar.
            </div>
          </div>
        </aside>
      </main>

      <footer className="studio-footer">
        Feito para YouTube Shorts 💖 — 20 bonecas, maquiagem mágica, adesivos, penteados e 6 modos de transformação.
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
                <>
                  <button className="btn big" onClick={() => VideoExporter.download()}>
                    ⬇️ Baixar MP4
                  </button>
                  <button
                    type="button"
                    className="btn soft"
                    onClick={async () => {
                      const pack = generateYoutubeKidsSeo({
                        cfg,
                        cfgB,
                        settings,
                        steps,
                        language: 'pt',
                        chapterMode: 'cenas',
                        importedAudioName: importedName,
                      });
                      const ok = await copyTextSafe(pack.fullPackText);
                      showToast(
                        ok
                          ? '🚀 SEO YouTube Kids copiado!'
                          : '⚠️ Não foi possível copiar automaticamente.'
                      );
                    }}
                  >
                    🚀 Copiar SEO Kids
                  </button>
                </>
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
