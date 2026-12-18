import { TAU, clamp, lerp, sm, eoC, eiC, eoB, ell, rr, h2, rgba, starPath } from './utils';
import {
  ProductLibrary,
  AccessoryLibrary,
  SCENES_META,
  RandomGenerator,
  MakeoverConfig,
  StudioSettings,
} from './library';
import type { DollRenderState, TimelineStep } from './faceEngine';
import { SceneManager } from './sceneManager';
import { CharacterEngine } from './characterEngine';
import { ToolRenderer, FX } from './toolsAndFx';

export const TimelineEngine = {
  build(cfg: MakeoverConfig, dur: number): TimelineStep[] {
    const S = dur / 90;
    const steps: TimelineStep[] = [];
    const add = (
      scene: number,
      id: string,
      label: string,
      start: number,
      len: number,
      opt: Partial<TimelineStep>
    ) => {
      steps.push({ scene, id, label, start: start * S, dur: len * S, tool: null, ...opt });
    };
    add(0, 'intro', 'Bem-vinda ao Salão Mágico!', 0, 7, { tool: null, sfx: 'magic' });

    const skList = cfg.skincare.length ? cfg.skincare : ['espuma'];
    const skSpan = 10 / skList.length;
    skList.forEach((id, i) => {
      const pr = ProductLibrary.skincare.find((x) => x.id === id) || ProductLibrary.skincare[0];
      add(1, pr.id, pr.name, 7 + i * skSpan, skSpan, {
        tool: pr.tool,
        sfx: pr.sfx,
        eyeClose: ['espuma', 'sabonete', 'micelar', 'pepino', 'mascaraFacial'].includes(pr.id),
        cat: 'skincare',
      });
    });

    const bList = cfg.base.length ? cfg.base : ['primer'];
    const bSpan = 10 / bList.length;
    bList.forEach((id, i) => {
      const pr = ProductLibrary.base.find((x) => x.id === id) || ProductLibrary.base[0];
      add(2, pr.id, pr.name, 17 + i * bSpan, bSpan, { tool: pr.tool, sfx: pr.sfx, cat: 'base' });
    });

    const sc = ProductLibrary.shadowColors[cfg.shadow.color] || ProductLibrary.shadowColors.rosa;
    const sf = ProductLibrary.shadowFinishes[cfg.shadow.finish] || 'Cintilante';
    add(3, 'sombra', `Sombra ${sc.name} • ${sf}`, 27, 6, {
      tool: cfg.shadow.tool,
      sfx: 'swish',
      eyeClose: true,
      cat: 'olhos',
      palette: true,
    });
    const lt = ProductLibrary.linerTypes[cfg.liner.type] || 'Delineador';
    const ls = ProductLibrary.linerStyles[cfg.liner.style] || 'Gatinho';
    add(3, cfg.liner.type, `${lt} • ${ls}`, 33, 3, {
      tool: cfg.liner.type === 'delineador' ? 'linerPen' : 'pencil',
      sfx: 'slide',
      eyeClose: true,
      cat: 'olhos',
    });
    add(3, cfg.lashes, ProductLibrary.lashTypes[cfg.lashes] || 'Cílios de Boneca', 36, 3, {
      tool: cfg.lashes === 'naturais' || cfg.lashes === 'rimos' ? 'mascaraWand' : 'lashTweezer',
      sfx: 'swish',
      eyeClose: true,
      cat: 'olhos',
    });
    add(3, cfg.eyeFinal, ProductLibrary.eyeFinals[cfg.eyeFinal] || 'Glitter nos Olhos', 39, 3, {
      tool: cfg.eyeFinal === 'glitterOlhos' ? 'glitterWand' : 'cornerBrush',
      sfx: 'bell',
      eyeClose: cfg.eyeFinal === 'glitterOlhos',
      cat: 'olhos',
    });

    const bl = ProductLibrary.blushColors[cfg.blush] || ProductLibrary.blushColors.rosa;
    const hasSticker = Boolean(cfg.faceSticker && cfg.faceSticker !== 'nenhum');
    add(4, 'blush', bl.name, 42, 4.5, { tool: 'blushBrush', sfx: 'swish', cat: 'blush' });
    add(4, cfg.cheekExtra, ProductLibrary.cheekExtras[cfg.cheekExtra] || 'Contorno', 46.5, 2.2, {
      tool: 'contourBrush',
      sfx: 'swish',
      cat: 'blush',
    });
    if (cfg.faceHighlight) {
      add(4, 'iluminadorFacial', 'Iluminador Facial', 48.7, hasSticker ? 1.6 : 3.3, {
        tool: 'fanBrush',
        sfx: 'bell',
        cat: 'blush',
      });
    }
    if (hasSticker) {
      const stk = ProductLibrary.faceStickers.find((x) => x.id === cfg.faceSticker);
      const startAt = cfg.faceHighlight ? 50.3 : 48.7;
      add(4, 'adesivoRosto', `Adesivo: ${stk?.name || 'Estrela'}`, startAt, 52 - startAt, {
        tool: 'cornerBrush',
        sfx: 'bell',
        cat: 'blush',
      });
    }

    const lc = ProductLibrary.lipColors[cfg.lip.color] || ProductLibrary.lipColors.vermelho;
    const lf = ProductLibrary.lipFinishes[cfg.lip.finish] || 'Cremoso';
    add(5, 'batom', `${lc.name} • ${lf}`, 52, 5, {
      tool: 'lipstickTube',
      sfx: 'pop',
      cat: 'labios',
    });
    add(5, cfg.lipFinal, ProductLibrary.lipFinals[cfg.lipFinal] || 'Gloss Transparente', 57, 3, {
      tool:
        cfg.lipFinal === 'lapisLabial'
          ? 'lipPencil'
          : cfg.lipFinal === 'lipTint'
            ? 'tintWand'
            : 'glossWand',
      sfx: 'slide',
      cat: 'labios',
    });

    add(6, 'escovar', ProductLibrary.hairTools[cfg.hair.tool] || 'Escova', 60, 4, {
      tool: cfg.hair.tool,
      sfx: cfg.hair.tool === 'secador' ? 'dryer' : 'comb',
      cat: 'cabelo',
    });
    const hs = ProductLibrary.hairStyles.find((x) => x.id === cfg.hair.style) || ProductLibrary.hairStyles[1];
    add(6, 'penteado', 'Penteado: ' + hs.name, 64, 7, {
      tool: 'magicWand',
      sfx: 'magic',
      cat: 'cabelo',
    });
    add(6, 'sprayFinal', 'Spray Fixador', 71, 4, { tool: 'sprayCan', sfx: 'spray', cat: 'cabelo' });

    const accN = cfg.accessories.length;
    if (accN > 0) {
      const aSpan = 8 / accN;
      cfg.accessories.forEach((id, i) => {
        const it = AccessoryLibrary.items.find((x) => x.id === id);
        if (it) {
          add(7, id, it.name, 75 + i * aSpan, aSpan, {
            tool: 'accessory',
            accId: id,
            sfx: 'chime',
            cat: 'acessorios',
          });
        }
      });
    } else {
      add(7, 'brilhoExtra', 'Brilhos Mágicos', 75, 8, {
        tool: 'magicWand',
        sfx: 'magic',
        cat: 'acessorios',
      });
    }
    add(8, 'revelacao', 'Look Completo!', 83, 7, {
      tool: 'magicWand',
      sfx: 'fanfare',
      cat: 'revelacao',
    });
    return steps;
  },

  sceneAt(t: number, dur: number) {
    const u = (t / dur) * 90;
    for (let i = SCENES_META.length - 1; i >= 0; i--) if (u >= SCENES_META[i].t0) return i;
    return 0;
  },

  computeState(
    cfg: MakeoverConfig,
    steps: TimelineStep[],
    t: number,
    settings: Pick<StudioSettings, 'intensity'>
  ): DollRenderState {
    const dur = steps.length ? steps[steps.length - 1].start + steps[steps.length - 1].dur : 90;
    const st: DollRenderState = {
      char: cfg.char,
      skinTone: cfg.skin,
      frecklesMode: cfg.freckles || 'auto',
      dimplesMode: cfg.dimples || 'auto',
      intensity: settings.intensity,
      open: 1,
      smile: 0.35,
      browLift: 0,
      browStyle: cfg.browStyle || 'natural',
      mouthOpen: 0,
      headTilt: Math.sin(t * 0.6) * 0.025,
      headNod: Math.sin(t * 0.9) * 3,
      glow: 0,
      hydrated: 0,
      maskOn: 0,
      maskPeel: 0,
      cucumber: 0,
      foam: 0,
      primer: 0,
      foundation: 0,
      concealer: 0,
      powder: 0,
      baseHighlight: 0,
      shadowL: 0,
      shadowR: 0,
      shadowColor: cfg.shadow.color,
      shadowFinish: cfg.shadow.finish,
      liner: 0,
      linerStyle: cfg.liner.style,
      pencil: 0,
      mascara: 0,
      lashes: 0,
      lashType: cfg.lashes || 'boneca',
      eyeGlitter: 0,
      innerCorner: 0,
      blush: 0,
      blushColor: cfg.blush,
      contour: 0,
      bronzer: 0,
      faceHighlight: 0,
      faceSticker: cfg.faceSticker || 'nenhum',
      faceStickerP: 0,
      lipAmt: 0,
      lipColor: cfg.lip.color,
      lipFinish: cfg.lip.finish,
      gloss: 0,
      glossGlitter: 0,
      lipLiner: 0,
      tint: 0,
      hairStyle: 'natural',
      hairPrev: null,
      hairMorph: 1,
      hairColorTarget: cfg.hair.color,
      hairColorMix: 0,
      hairSwayBoost: 0,
      accessories: cfg.accessories.map((id) => ({ id, p: 0 })),
      accMap: {},
      outfit: 'robe',
      outfitPrev: null,
      outfitMorph: 1,
      pose: 0,
      celebrate: 0,
      zoomExtra: 0,
      activeStep: null,
      stepP: 0,
      workW: 0,
      sceneIdx: 0,
    };

    let active: TimelineStep | null = null;
    for (const s of steps) {
      if (t < s.start) break;
      const p = clamp((t - s.start) / s.dur, 0, 1);
      if (t < s.start + s.dur) active = s;
      const w = clamp((p - 0.18) / 0.68, 0, 1);
      switch (s.id) {
        case 'intro':
          break;
        case 'espuma':
        case 'sabonete':
          st.foam = Math.max(st.foam, sm(p, 0.15, 0.4) * (1 - sm(p, 0.75, 0.95)));
          st.glow = Math.max(st.glow, p * 0.3);
          break;
        case 'micelar':
          st.glow = Math.max(st.glow, p * 0.45);
          st.hydrated = Math.max(st.hydrated, p * 0.3);
          break;
        case 'mascaraFacial':
          st.maskOn = Math.max(st.maskOn, sm(p, 0.15, 0.4));
          st.maskPeel = Math.max(st.maskPeel, sm(p, 0.72, 0.92));
          st.glow = Math.max(st.glow, sm(p, 0.8, 1) * 0.7);
          break;
        case 'hidratante':
          st.hydrated = Math.max(st.hydrated, w);
          st.glow = Math.max(st.glow, 0.3 + w * 0.4);
          break;
        case 'serum':
          st.hydrated = Math.max(st.hydrated, w);
          st.glow = Math.max(st.glow, 0.35 + w * 0.45);
          break;
        case 'pepino':
          st.cucumber = Math.max(st.cucumber, sm(p, 0.15, 0.35) * (1 - sm(p, 0.8, 0.95)));
          st.glow = Math.max(st.glow, sm(p, 0.8, 1) * 0.6);
          break;
        case 'mist':
          st.glow = Math.max(st.glow, 0.4 + w * 0.4);
          st.hydrated = Math.max(st.hydrated, 0.4 + w * 0.5);
          break;
        case 'primer':
          st.primer = w;
          break;
        case 'baseLiquida':
          st.foundation = w;
          break;
        case 'corretivo':
          st.concealer = w;
          break;
        case 'poCompacto':
        case 'poTranslucido':
          st.powder = Math.max(st.powder, w);
          break;
        case 'iluminadorBase':
          st.baseHighlight = w;
          break;
        case 'sombra':
          st.shadowL = clamp((w - 0.1) / 0.42, 0, 1);
          st.shadowR = clamp((w - 0.52) / 0.42, 0, 1);
          break;
        case 'delineador':
          st.liner = w;
          break;
        case 'lapis':
          st.pencil = w;
          st.liner = Math.max(st.liner, w * 0.5);
          break;
        case 'naturais':
        case 'rimos':
          st.mascara = w;
          st.lashes = w * 0.45;
          break;
        case 'boneca':
        case 'coloridos':
        case 'strass':
        case 'posticos':
          st.lashes = w;
          st.mascara = Math.max(st.mascara, 0.55);
          break;
        case 'glitterOlhos':
          st.eyeGlitter = w;
          break;
        case 'cantoInterno':
          st.innerCorner = w;
          break;
        case 'blush':
          st.blush = w;
          break;
        case 'contorno':
          st.contour = w;
          break;
        case 'bronzer':
          st.bronzer = w;
          break;
        case 'iluminadorFacial':
          st.faceHighlight = w;
          break;
        case 'adesivoRosto':
          st.faceStickerP = w;
          break;
        case 'batom':
          st.lipAmt = w;
          break;
        case 'gloss':
          st.gloss = w;
          break;
        case 'glossGlitter':
          st.gloss = w;
          st.glossGlitter = w;
          break;
        case 'lipTint':
          st.tint = w;
          break;
        case 'lapisLabial':
          st.lipLiner = w;
          break;
        case 'escovar':
          st.hairSwayBoost = Math.max(st.hairSwayBoost, Math.sin(p * Math.PI) * 1.4);
          break;
        case 'penteado':
          st.hairPrev = 'natural';
          st.hairStyle = cfg.hair.style;
          st.hairMorph = sm(p, 0.25, 0.8);
          st.hairColorMix = sm(p, 0.3, 0.85);
          st.hairSwayBoost = Math.max(st.hairSwayBoost, Math.sin(p * Math.PI));
          break;
        case 'sprayFinal':
          st.hairStyle = cfg.hair.style;
          st.hairColorMix = 1;
          st.hairMorph = 1;
          break;
        case 'revelacao':
          st.outfitPrev = 'robe';
          st.outfit = cfg.outfit;
          st.outfitMorph = sm(p, 0.05, 0.35);
          st.pose = sm(p, 0.35, 0.6);
          st.celebrate = p;
          st.zoomExtra = sm(p, 0.1, 0.7) * 0.14;
          st.smile = 1;
          st.mouthOpen = sm(p, 0.4, 0.6) * 0.6;
          st.browLift = Math.sin(p * Math.PI) * 0.6;
          break;
        default:
          if (s.cat === 'acessorios' && s.accId) {
            const a = st.accessories.find((x) => x.id === s.accId);
            if (a) a.p = Math.max(a.p, p);
          }
      }
      if (s.cat === 'cabelo' && s.id !== 'escovar') {
        st.hairStyle = cfg.hair.style;
      }
      if (t >= s.start + s.dur) {
        if (s.id === 'mascaraFacial') {
          st.maskOn = 0;
          st.maskPeel = 1;
        }
        if (s.id === 'pepino') st.cucumber = 0;
        if (s.id === 'espuma' || s.id === 'sabonete') st.foam = 0;
        if (s.id === 'adesivoRosto') st.faceStickerP = 1;
        if (s.id === 'penteado') {
          st.hairMorph = 1;
          st.hairColorMix = 1;
          st.hairPrev = null;
        }
        if (s.id === 'revelacao') {
          st.outfitMorph = 1;
          st.outfitPrev = null;
        }
        if (s.cat === 'acessorios' && s.accId) {
          const a = st.accessories.find((x) => x.id === s.accId);
          if (a) a.p = 1;
        }
      }
    }
    if (t >= dur) {
      st.hairStyle = cfg.hair.style;
      st.hairColorMix = 1;
      st.hairMorph = 1;
      st.hairPrev = null;
      st.outfit = cfg.outfit;
      st.outfitMorph = 1;
      st.outfitPrev = null;
      st.faceStickerP = cfg.faceSticker && cfg.faceSticker !== 'nenhum' ? 1 : 0;
      st.pose = 1;
      st.smile = 1;
      st.mouthOpen = 0.4;
      st.accessories.forEach((a) => (a.p = 1));
    }
    st.accessories.forEach((a) => {
      st.accMap[a.id] = a.p;
    });
    st.sceneIdx = this.sceneAt(t, dur);
    st.activeStep = active;

    let closeAmt = 0;
    if (active) {
      const p = clamp((t - active.start) / active.dur, 0, 1);
      st.stepP = p;
      st.workW = clamp((p - 0.18) / 0.68, 0, 1);
      if (active.eyeClose) closeAmt = sm(p, 0, 0.1) * (1 - sm(p, 0.9, 1));
      if (active.cat === 'skincare' && p > 0.85) st.smile = Math.max(st.smile, 0.8);
      if (active.id === 'penteado' && p > 0.8) {
        st.browLift = 1;
        st.mouthOpen = Math.max(st.mouthOpen, 0.4 * (1 - sm(p, 0.92, 1)));
      }
      if (active.cat === 'olhos' && !active.eyeClose && p > 0.85) st.smile = Math.max(st.smile, 0.9);
      if (active.id === 'batom' && p > 0.8) st.smile = Math.max(st.smile, 0.95);
      if (active.id === 'revelacao') st.headTilt = Math.sin(t * 1.3) * 0.06;
      if (active.cat === 'blush' || active.cat === 'skincare') st.headTilt += Math.sin(t * 0.8) * 0.015;
    }

    const cyc = 3.4;
    const ph = t % cyc;
    const hh = h2(Math.floor(t / cyc), 5);
    const bt = 0.5 + hh * 2.3;
    const bd = 0.22;
    let blink = 1;
    if (ph > bt && ph < bt + bd) blink = Math.abs(Math.cos(((ph - bt) / bd) * Math.PI));
    if (hh > 0.8 && ph > bt + 0.4 && ph < bt + 0.4 + bd)
      blink = Math.min(blink, Math.abs(Math.cos(((ph - bt - 0.4) / bd) * Math.PI)));
    st.open = clamp(blink * (1 - closeAmt * 0.97), 0.04, 1);
    if (st.celebrate > 0 && st.celebrate < 1) st.open = Math.max(st.open, 0.5 + 0.5 * Math.sin(t * 2));
    return st;
  },
};

export interface TargetPoint {
  x: number;
  y: number;
  r: number;
  spray?: boolean;
  pan?: boolean;
  lip?: boolean;
  hair?: boolean;
  magic?: boolean;
}

export function toolTargets(step: TimelineStep): TargetPoint[] {
  const E = {
    eyeL: { x: 424, y: 806 },
    eyeR: { x: 656, y: 806 },
    cheekL: { x: 372, y: 900 },
    cheekR: { x: 708, y: 900 },
  };
  switch (step.id) {
    case 'espuma':
    case 'sabonete':
    case 'micelar':
    case 'hidratante':
    case 'serum':
      return [
        { x: 400, y: 760, r: 70 },
        { x: 680, y: 760, r: 70 },
        { x: 540, y: 660, r: 60 },
      ];
    case 'mascaraFacial':
      return [
        { x: 420, y: 780, r: 80 },
        { x: 660, y: 780, r: 80 },
      ];
    case 'pepino':
      return [
        { x: E.eyeL.x, y: E.eyeL.y, r: 30 },
        { x: E.eyeR.x, y: E.eyeR.y, r: 30 },
      ];
    case 'mist':
      return [{ x: 540, y: 820, r: 60, spray: true }];
    case 'primer':
    case 'baseLiquida':
      return [
        { x: 540, y: 660, r: 60 },
        { x: 400, y: 850, r: 60 },
        { x: 680, y: 850, r: 60 },
        { x: 540, y: 990, r: 40 },
      ];
    case 'corretivo':
      return [
        { x: E.eyeL.x, y: E.eyeL.y + 44, r: 36 },
        { x: E.eyeR.x, y: E.eyeR.y + 44, r: 36 },
      ];
    case 'poCompacto':
    case 'poTranslucido':
      return [
        { x: 540, y: 700, r: 80 },
        { x: 420, y: 880, r: 70 },
        { x: 660, y: 880, r: 70 },
      ];
    case 'iluminadorBase':
      return [
        { x: 386, y: 862, r: 24 },
        { x: 694, y: 862, r: 24 },
        { x: 540, y: 640, r: 26 },
      ];
    case 'sombra':
      return [
        { x: 270, y: 1310, r: 10, pan: true },
        { x: E.eyeL.x, y: E.eyeL.y - 30, r: 44 },
        { x: E.eyeR.x, y: E.eyeR.y - 30, r: 44 },
      ];
    case 'delineador':
    case 'lapis':
      return [
        { x: E.eyeL.x, y: E.eyeL.y - 16, r: 50 },
        { x: E.eyeR.x, y: E.eyeR.y - 16, r: 50 },
      ];
    case 'naturais':
    case 'rimos':
      return [
        { x: E.eyeL.x + 30, y: E.eyeL.y - 40, r: 26 },
        { x: E.eyeR.x + 30, y: E.eyeR.y - 40, r: 26 },
      ];
    case 'boneca':
    case 'coloridos':
    case 'strass':
    case 'posticos':
      return [
        { x: E.eyeL.x, y: E.eyeL.y - 46, r: 30 },
        { x: E.eyeR.x, y: E.eyeR.y - 46, r: 30 },
      ];
    case 'glitterOlhos':
      return [
        { x: E.eyeL.x, y: E.eyeL.y - 44, r: 40 },
        { x: E.eyeR.x, y: E.eyeR.y - 44, r: 40 },
      ];
    case 'cantoInterno':
      return [
        { x: E.eyeL.x + 52, y: E.eyeL.y, r: 12 },
        { x: E.eyeR.x - 52, y: E.eyeR.y, r: 12 },
      ];
    case 'blush':
      return [
        { x: E.cheekL.x, y: E.cheekL.y, r: 46 },
        { x: E.cheekR.x, y: E.cheekR.y, r: 46 },
      ];
    case 'adesivoRosto':
      return [
        { x: 352, y: 868, r: 20 },
        { x: 728, y: 868, r: 20 },
      ];
    case 'contorno':
    case 'bronzer':
      return [
        { x: 346, y: 944, r: 40 },
        { x: 734, y: 944, r: 40 },
      ];
    case 'iluminadorFacial':
      return [
        { x: 386, y: 858, r: 30 },
        { x: 694, y: 858, r: 30 },
        { x: 540, y: 928, r: 14 },
      ];
    case 'batom':
      return [{ x: 540, y: 942, r: 44, lip: true }];
    case 'gloss':
    case 'glossGlitter':
    case 'lipTint':
    case 'lapisLabial':
      return [{ x: 540, y: 948, r: 40, lip: true }];
    case 'escovar':
      return [
        { x: 300, y: 900, r: 60, hair: true },
        { x: 780, y: 900, r: 60, hair: true },
        { x: 300, y: 1150, r: 60, hair: true },
        { x: 780, y: 1150, r: 60, hair: true },
      ];
    case 'penteado':
      return [{ x: 540, y: 520, r: 80, magic: true }];
    case 'sprayFinal':
      return [{ x: 540, y: 600, r: 80, spray: true }];
    case 'revelacao':
      return [{ x: 540, y: 760, r: 200, magic: true }];
    case 'brilhoExtra':
      return [{ x: 540, y: 600, r: 120, magic: true }];
    default:
      return [{ x: 540, y: 760, r: 60 }];
  }
}

export function toolPose(step: TimelineStep, p: number) {
  if (!step.tool || step.tool === 'accessory') return null;
  const targets = toolTargets(step);
  const enter = sm(p, 0, 0.18);
  const exit = sm(p, 0.86, 1);
  let tx: number;
  let ty: number;
  let rot = -0.35;
  const w = clamp((p - 0.18) / 0.68, 0, 1);
  const n = targets.length;
  const seg = Math.min(Math.floor(w * n), n - 1);
  const local = clamp(w * n - seg, 0, 1);
  const tg = targets[seg];
  const prev = seg > 0 ? targets[seg - 1] : { x: tg.x + 240, y: tg.y + 160 };
  const move = sm(local, 0, 0.22);
  tx = lerp(prev.x, tg.x, move);
  ty = lerp(prev.y, tg.y, move);
  const lw = clamp((local - 0.22) / 0.78, 0, 1);
  if (tg.pan) {
    tx = tg.x;
    ty = tg.y - 20;
    rot = -0.2;
  } else if (tg.spray) {
    tx = tg.x + 250 + Math.sin(lw * TAU * 2) * 30;
    ty = tg.y + 120 + Math.cos(lw * TAU * 2) * 20;
    rot = -1.1;
  } else if (tg.lip) {
    tx = tg.x - 40 + 80 * Math.sin(lw * Math.PI * 2 - Math.PI / 2) * 0.5 + 40 * lw;
    ty = tg.y + Math.sin(lw * TAU * 2) * 8;
    rot = -0.5;
  } else if (tg.hair) {
    tx = tg.x + Math.sin(lw * TAU) * 24;
    ty = tg.y - 60 + 120 * lw;
    rot = 0.15;
  } else if (tg.magic) {
    const a = lw * TAU * 1.5;
    tx = tg.x + Math.cos(a) * tg.r;
    ty = tg.y + Math.sin(a) * tg.r * 0.6;
    rot = a * 0.3;
  } else if (step.id === 'naturais' || step.id === 'rimos') {
    tx = tg.x + Math.sin(lw * TAU * 3) * 14;
    ty = tg.y - 16 + Math.sin(lw * TAU * 6) * 18;
    rot = 0;
  } else if (step.id === 'delineador' || step.id === 'lapis') {
    tx = tg.x - 44 + 88 * lw;
    ty = tg.y - 8 - Math.sin(lw * Math.PI) * 26;
    rot = -0.7;
  } else if (step.id === 'sombra') {
    tx = tg.x + Math.sin(lw * TAU * 2.5) * 36;
    ty = tg.y + Math.cos(lw * TAU * 2.5) * 10;
    rot = -0.45;
  } else {
    const a = lw * TAU * 2.2;
    tx = tg.x + Math.cos(a) * tg.r * 0.55;
    ty = tg.y + Math.sin(a) * tg.r * 0.45;
    rot = -0.4 + Math.sin(a) * 0.15;
  }
  const startX = 1320;
  const startY = ty + 240;
  tx = lerp(startX, tx, eoC(enter));
  ty = lerp(startY, ty, eoC(enter));
  tx = lerp(tx, -260, eiC(exit));
  ty = lerp(ty, ty - 200, eiC(exit));
  const sc = 0.6 + 0.4 * eoB(enter);
  return { x: tx, y: ty, rot, sc, w, tg, enter, exit };
}

function drawCurtains(c: CanvasRenderingContext2D, openFrac: number) {
  const f = clamp(openFrac, 0, 1);
  if (f >= 0.98) {
    // subtle corner theatre drapes framing top
    [-1, 1].forEach((dir) => {
      c.save();
      c.translate(dir < 0 ? 0 : 1080, 0);
      c.scale(dir, 1);
      const cg = c.createLinearGradient(0, 0, 140, 420);
      cg.addColorStop(0, '#c2185b');
      cg.addColorStop(1, '#ff5fa2');
      c.fillStyle = cg;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(140, 0);
      c.quadraticCurveTo(96, 190, 0, 420);
      c.closePath();
      c.fill();
      c.restore();
    });
    return;
  }
  const panelW = lerp(560, 0, eoC(f));
  [-1, 1].forEach((dir) => {
    c.save();
    c.translate(dir < 0 ? 0 : 1080, 0);
    c.scale(dir, 1);
    const cg = c.createLinearGradient(0, 0, panelW, 0);
    cg.addColorStop(0, '#880e4f');
    cg.addColorStop(0.55, '#d81b60');
    cg.addColorStop(0.85, '#ff5fa2');
    cg.addColorStop(1, '#ad1457');
    c.fillStyle = cg;
    c.fillRect(0, 0, panelW, 1920);
    // vertical velvet pleats
    c.fillStyle = 'rgba(40,0,25,.24)';
    for (let x = 34; x < panelW - 20; x += 68) {
      c.fillRect(x, 0, 18, 1920);
    }
    // gold trim edge
    c.fillStyle = '#ffc94d';
    c.fillRect(Math.max(0, panelW - 14), 0, 14, 1920);
    c.restore();
  });
}

function drawRunwayStage(c: CanvasRenderingContext2D, t: number, magic: number) {
  // Glowing catwalk floor
  c.save();
  const rg = c.createLinearGradient(0, 1480, 0, 1920);
  rg.addColorStop(0, '#ff8fc7');
  rg.addColorStop(0.35, '#e83e8c');
  rg.addColorStop(1, '#581349');
  c.fillStyle = rg;
  c.beginPath();
  c.moveTo(280, 1480);
  c.lineTo(800, 1480);
  c.lineTo(1060, 1920);
  c.lineTo(20, 1920);
  c.closePath();
  c.fill();
  c.strokeStyle = '#ffe066';
  c.lineWidth = 8;
  c.stroke();

  // Sweeping spotlight beams
  [-1, 1].forEach((dir, i) => {
    const sweep = Math.sin(t * 2 + i * 1.4) * 140;
    const lg = c.createLinearGradient(540 + dir * 320, 0, 540 + sweep, 1700);
    lg.addColorStop(0, 'rgba(255,245,190,.35)');
    lg.addColorStop(1, 'rgba(255,245,190,0)');
    c.fillStyle = lg;
    c.beginPath();
    c.moveTo(540 + dir * 340, 0);
    c.lineTo(540 + dir * 240, 0);
    c.lineTo(540 + sweep + 210, 1750);
    c.lineTo(540 + sweep - 210, 1750);
    c.closePath();
    c.fill();
  });

  // Runway bulb dots along catwalk sides
  for (let i = 0; i < 8; i++) {
    const f = i / 7;
    const y = lerp(1500, 1890, f);
    const lx = lerp(286, 40, f);
    const rx = lerp(794, 1040, f);
    const pulse = 0.55 + 0.45 * Math.sin(t * 7 - i * 0.8);
    c.fillStyle = rgba('#fff6cc', pulse);
    ell(c, lx, y, 8 + f * 5, 8 + f * 5);
    c.fill();
    ell(c, rx, y, 8 + f * 5, 8 + f * 5);
    c.fill();
  }

  // Camera flashes
  const flash = Math.max(0, Math.sin(t * 9.5) - 0.72) * 3.5;
  if (flash > 0) {
    for (let i = 0; i < Math.round(4 * magic); i++) {
      const fx = 120 + h2(i, Math.floor(t * 5)) * 840;
      const fy = 1520 + h2(i + 9, Math.floor(t * 5)) * 320;
      c.fillStyle = rgba('#ffffff', flash * 0.7);
      starPath(c, fx, fy, 16, 4, 0.35);
      c.fill();
    }
  }
  c.restore();
}

export const AnimationEngine = {
  render(
    c: CanvasRenderingContext2D,
    t: number,
    cfg: MakeoverConfig,
    settings: StudioSettings,
    steps: TimelineStep[],
    extra?: { cfgB?: MakeoverConfig }
  ) {
    const dur = steps.length ? steps[steps.length - 1].start + steps[steps.length - 1].dur : 90;
    const mode = settings.mode || 'transformacao';

    // MODO 5: ANTES E DEPOIS EM TELA DIVIDIDA
    if (mode === 'antesDepois') {
      const splitX = clamp(settings.splitRatio ?? 0.5, 0.12, 0.88) * 1080;
      const stBefore = TimelineEngine.computeState(cfg, steps, 0.05, settings);
      const stAfter = TimelineEngine.computeState(cfg, steps, dur, settings);
      c.save();
      c.clearRect(0, 0, 1080, 1920);
      SceneManager.draw(c, cfg.scene, t, settings.magic);

      // Left half: Antes
      c.save();
      c.beginPath();
      c.rect(0, 0, splitX, 1920);
      c.clip();
      CharacterEngine.draw(c, stBefore, t);
      c.restore();

      // Right half: Depois
      c.save();
      c.beginPath();
      c.rect(splitX, 0, 1080 - splitX, 1920);
      c.clip();
      CharacterEngine.draw(c, stAfter, t);
      FX.hearts(c, t, t + 1, settings.magic * 0.65);
      c.restore();

      // Divider line & drag handle visual
      c.strokeStyle = '#ffffff';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(splitX, 120);
      c.lineTo(splitX, 1820);
      c.stroke();
      c.fillStyle = '#ff5fa2';
      c.strokeStyle = '#ffffff';
      c.lineWidth = 5;
      ell(c, splitX, 940, 34, 34);
      c.fill();
      c.stroke();
      c.fillStyle = '#ffffff';
      c.font = '800 26px "Baloo 2", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('◀▶', splitX, 941);

      if (settings.hud) {
        c.font = '800 38px "Baloo 2", sans-serif';
        const drawTag = (tx: number, label: string, bg: string) => {
          c.fillStyle = bg;
          rr(c, tx - 110, 128, 220, 66, 33);
          c.fill();
          c.strokeStyle = '#ffffff';
          c.lineWidth = 3;
          c.stroke();
          c.fillStyle = '#ffffff';
          c.fillText(label, tx, 162);
        };
        drawTag(210, '✨ ANTES', 'rgba(90,50,90,.78)');
        drawTag(870, '💖 DEPOIS', 'rgba(232,62,140,.88)');
      }
      c.restore();
      return;
    }

    // MODO 4: BATALHA DE LOOKS (DUAS BONECAS, SEM PEDIR VOTO)
    if (mode === 'batalha') {
      const cfgB = extra?.cfgB || RandomGenerator.applyTheme(ProductLibrary.themes[1]);
      const stepsB = TimelineEngine.build(cfgB, dur);
      const stA = TimelineEngine.computeState(cfg, steps, t, settings);
      const stB = TimelineEngine.computeState(cfgB, stepsB, t, settings);
      const chA = ProductLibrary.chars[cfg.char] || ProductLibrary.chars.mia;
      const chB = ProductLibrary.chars[cfgB.char] || ProductLibrary.chars.luna;

      c.save();
      c.clearRect(0, 0, 1080, 1920);
      SceneManager.draw(c, cfg.scene, t, settings.magic);

      // Soft spotlight podiums for A and B
      c.fillStyle = 'rgba(255,255,255,.22)';
      ell(c, 285, 1480, 210, 44);
      c.fill();
      ell(c, 795, 1480, 210, 44);
      c.fill();

      // Boneca A (esquerda)
      c.save();
      c.translate(285, 960);
      c.scale(0.56, 0.56);
      c.translate(-540, -960);
      CharacterEngine.draw(c, stA, t);
      c.restore();

      // Boneca B (direita)
      c.save();
      c.translate(795, 960);
      c.scale(0.56, 0.56);
      c.translate(-540, -960);
      CharacterEngine.draw(c, stB, t + 0.6);
      c.restore();

      if (stA.celebrate > 0 || stB.celebrate > 0) {
        FX.confetti(c, t, settings.magic * 0.7);
      }

      if (settings.hud) {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '800 54px "Baloo 2", sans-serif';
        c.fillStyle = 'rgba(42,16,42,.66)';
        rr(c, 150, 96, 780, 90, 45);
        c.fill();
        c.strokeStyle = 'rgba(255,201,77,.85)';
        c.lineWidth = 4;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillText('👯 Batalha de Looks • A × B', 540, 142);

        const drawLabel = (x: number, title: string, themeName: string, col: string) => {
          c.fillStyle = 'rgba(255,255,255,.88)';
          rr(c, x - 190, 1560, 380, 110, 28);
          c.fill();
          c.strokeStyle = col;
          c.lineWidth = 4;
          c.stroke();
          c.font = '800 38px "Baloo 2", sans-serif';
          c.fillStyle = '#4a2340';
          c.fillText(title, x, 1598);
          c.font = '700 26px "Baloo 2", sans-serif';
          c.fillStyle = '#754a68';
          c.fillText(themeName, x, 1640);
        };
        drawLabel(285, `Look A · ${chA.name}`, cfg.theme || 'Estilo A', '#ff5fa2');
        drawLabel(795, `Look B · ${chB.name}`, cfgB.theme || 'Estilo B', '#8f5fe8');
      }
      c.restore();
      return;
    }

    // MODO 6: DESFILE FINAL COM PASSARELA E CONFETE
    if (mode === 'desfile') {
      const stWalk = TimelineEngine.computeState(cfg, steps, dur, settings);
      const walkBounce = Math.abs(Math.sin(t * 4.2)) * 18;
      const walkSway = Math.sin(t * 2.1) * 18;
      stWalk.headTilt = Math.sin(t * 2.1) * 0.055;
      stWalk.pose = 1;
      stWalk.smile = 1;

      c.save();
      c.clearRect(0, 0, 1080, 1920);
      SceneManager.draw(c, cfg.scene, t, settings.magic);
      drawRunwayStage(c, t, settings.magic);

      c.save();
      c.translate(540 + walkSway, 920 - walkBounce);
      c.scale(settings.zoom * 0.96, settings.zoom * 0.96);
      c.translate(-540, -940);
      CharacterEngine.draw(c, stWalk, t);
      c.restore();

      FX.confetti(c, t + 1.5, Math.max(1, settings.magic * 1.2));
      FX.hearts(c, t, t + 2, settings.magic);

      if (settings.hud) {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '800 72px "Baloo 2", sans-serif';
        c.shadowColor = 'rgba(232,62,140,.65)';
        c.shadowBlur = 22;
        c.fillStyle = '#ffffff';
        c.fillText('👠 Desfile Final ✨', 540, 180);
        c.shadowBlur = 0;
        c.font = '700 40px "Baloo 2", sans-serif';
        c.fillStyle = '#ffe9a0';
        const ch = ProductLibrary.chars[cfg.char] || ProductLibrary.chars.mia;
        c.fillText(`${ch.name} • ${cfg.theme || 'Passarela VIP'}`, 540, 250);
      }
      c.restore();
      return;
    }

    // MODOS 1, 2, 3: TRANSFORMAÇÃO COMPLETA (COM CORTINA), LOOK SURPRESA E DESAFIO DA COR
    const st = TimelineEngine.computeState(cfg, steps, t, settings);
    c.save();
    c.clearRect(0, 0, 1080, 1920);
    let zoom = settings.zoom * (1 + 0.004 * Math.sin(t * 0.8)) + st.zoomExtra;
    if (st.sceneIdx === 0) {
      const p = clamp(t / ((7 * dur) / 90), 0, 1);
      zoom *= lerp(1.07, 1, eoC(p));
    }
    c.translate(540, 940);
    c.scale(zoom, zoom);
    c.translate(-540, -940);

    SceneManager.draw(c, cfg.scene, t, settings.magic);
    CharacterEngine.draw(c, st, t);

    const step = st.activeStep;
    if (step && step.palette) {
      const pp = st.stepP;
      const al = sm(pp, 0.04, 0.14) * (1 - sm(pp, 0.9, 1));
      c.save();
      c.globalAlpha = al;
      c.translate(270, 1330);
      c.rotate(-0.08);
      c.scale(0.9, 0.9);
      ToolRenderer.draw(c, 'palette', t, pp);
      c.restore();
    }

    const pose = step ? toolPose(step, st.stepP) : null;
    if (pose && step && step.tool && step.tool !== 'accessory') {
      let colr: string | null = null;
      if (step.id === 'sombra') colr = (ProductLibrary.shadowColors[cfg.shadow.color] || ProductLibrary.shadowColors.rosa).c;
      if (step.id === 'batom' || step.id === 'lapisLabial' || step.id === 'lipTint')
        colr = (ProductLibrary.lipColors[cfg.lip.color] || ProductLibrary.lipColors.vermelho).c;
      if (step.id === 'blush') colr = (ProductLibrary.blushColors[cfg.blush] || ProductLibrary.blushColors.rosa).c;
      c.save();
      c.translate(pose.x, pose.y);
      c.rotate(pose.rot);
      c.scale(pose.sc * 1.25, pose.sc * 1.25);
      c.shadowColor = 'rgba(40,10,40,.3)';
      c.shadowBlur = 18;
      c.shadowOffsetY = 8;
      ToolRenderer.draw(c, step.tool, t, st.stepP, colr);
      c.restore();

      const w = pose.w;
      if (w > 0 && w < 1 && pose.enter >= 1 && pose.exit <= 0) {
        if (step.sfx === 'mist' || step.id === 'sprayFinal' || step.id === 'mist') {
          FX.mist(c, pose.x - 40, pose.y - 40, Math.PI * 0.86, t - step.start, Math.floor(step.start * 10));
        }
        if (
          step.id === 'glitterOlhos' ||
          (step.id === 'sombra' && cfg.shadow.finish === 'glitter') ||
          step.id === 'penteado' ||
          step.id === 'revelacao'
        ) {
          const n = Math.round(6 * settings.magic);
          for (let i = 0; i < n; i++) {
            const a = h2(i, Math.floor(t * 8)) * TAU;
            const d = h2(i, 3) * 60;
            c.fillStyle = rgba(i % 2 ? '#ffd7ef' : '#ffffff', 0.8 * (1 - h2(i, 9)));
            const r = 3 + h2(i, 5) * 4;
            c.beginPath();
            for (let k = 0; k < 8; k++) {
              const rad = k % 2 === 0 ? r : r * 0.4;
              const ang = -Math.PI / 2 + (k * Math.PI) / 4;
              c.lineTo(pose.x + Math.cos(a) * d + Math.cos(ang) * rad, pose.y + Math.sin(a) * d + Math.sin(ang) * rad);
            }
            c.closePath();
            c.fill();
          }
        }
        if (step.id === 'escovar' && cfg.hair.tool === 'secador') {
          c.strokeStyle = 'rgba(255,255,255,.4)';
          c.lineWidth = 4;
          for (let i = 0; i < 4; i++) {
            c.beginPath();
            c.moveTo(pose.x - 60, pose.y - 20 + i * 16);
            c.quadraticCurveTo(pose.x - 140, pose.y - 30 + i * 20, pose.x - 210, pose.y - 16 + i * 22);
            c.stroke();
          }
        }
      }
    }

    for (const s of steps) {
      const end = s.start + s.dur;
      const age = t - end;
      if (age >= 0 && age < 0.7 && s.id !== 'intro' && s.id !== 'revelacao') {
        const tgs = toolTargets(s);
        const last = tgs[tgs.length - 1];
        FX.burst(c, last.x, last.y, age, Math.floor(s.start * 10), Math.round(9 * settings.magic), '#fff3c4');
      }
    }

    if (st.celebrate > 0) {
      const rev = steps[steps.length - 1];
      FX.hearts(c, t, t - rev.start, settings.magic);
      if (st.celebrate > 0.5) FX.confetti(c, t - (rev.start + rev.dur * 0.5), settings.magic);
    }
    c.restore();

    // Cortina animada no modo Transformação Completa
    if (mode === 'transformacao') {
      const u = (t / dur) * 90;
      let openFrac = 1;
      if (u < 2.2) {
        openFrac = sm(u, 0.25, 2.2);
      } else if (u >= 81.5 && u <= 85.4) {
        if (u < 83.1) openFrac = 1 - sm(u, 81.5, 83.0);
        else openFrac = sm(u, 83.2, 85.2);
      }
      drawCurtains(c, openFrac);
    }

    if (settings.hud) this.drawHUD(c, st, steps, t, dur, cfg);
  },

  drawHUD(
    c: CanvasRenderingContext2D,
    st: DollRenderState,
    steps: TimelineStep[],
    t: number,
    dur: number,
    cfg: MakeoverConfig
  ) {
    const meta = SCENES_META[st.sceneIdx];
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (st.sceneIdx > 0) {
      const label = meta.icon + '  ' + meta.name;
      c.font = '700 42px "Baloo 2", sans-serif';
      const tw = c.measureText(label).width + 76;
      c.fillStyle = 'rgba(255,255,255,.82)';
      rr(c, 540 - tw / 2, 72, tw, 76, 38);
      c.fill();
      c.strokeStyle = 'rgba(232,62,140,.5)';
      c.lineWidth = 3;
      rr(c, 540 - tw / 2, 72, tw, 76, 38);
      c.stroke();
      c.fillStyle = '#4a2340';
      c.fillText(label, 540, 112);
    }
    const introEnd = (7 * dur) / 90;
    if (t < introEnd) {
      const p = t / introEnd;
      const al = sm(p, 0, 0.12) * (1 - sm(p, 0.82, 1));
      const pop = eoB(clamp(p / 0.2, 0, 1));
      c.save();
      c.globalAlpha = al;
      c.translate(540, 320);
      c.scale(pop, pop);
      c.font = '800 96px "Baloo 2", sans-serif';
      c.shadowColor = 'rgba(232,62,140,.55)';
      c.shadowBlur = 26;
      const tg = c.createLinearGradient(-330, 0, 330, 0);
      tg.addColorStop(0, '#ff5fa2');
      tg.addColorStop(0.5, '#e83e8c');
      tg.addColorStop(1, '#8f5fe8');
      c.fillStyle = '#ffffff';
      c.fillText('✨ Salão Mágico ✨', 0, 4);
      c.fillStyle = tg;
      c.fillText('✨ Salão Mágico ✨', 0, 0);
      c.shadowBlur = 0;
      c.font = '700 46px "Baloo 2", sans-serif';
      c.fillStyle = '#ffffff';
      const ch = ProductLibrary.chars[cfg.char] || ProductLibrary.chars.mia;
      c.fillText('com ' + ch.name + '  •  ' + (cfg.theme || 'Transformação'), 0, 86);
      c.restore();
    }
    const step = st.activeStep;
    if (step && step.id !== 'intro' && step.id !== 'revelacao') {
      const al = sm(st.stepP, 0, 0.1) * (1 - sm(st.stepP, 0.92, 1));
      c.globalAlpha = al;
      c.font = '700 40px "Baloo 2", sans-serif';
      const label = step.label;
      const tw = Math.min(c.measureText(label).width + 110, 940);
      c.fillStyle = 'rgba(42,16,42,.62)';
      rr(c, 540 - tw / 2, 1712, tw, 74, 37);
      c.fill();
      let dot = '#ffc94d';
      if (step.cat === 'olhos') dot = (ProductLibrary.shadowColors[cfg.shadow.color] || ProductLibrary.shadowColors.rosa).c;
      if (step.cat === 'blush') dot = (ProductLibrary.blushColors[cfg.blush] || ProductLibrary.blushColors.rosa).c;
      if (step.cat === 'labios') dot = (ProductLibrary.lipColors[cfg.lip.color] || ProductLibrary.lipColors.vermelho).c;
      c.fillStyle = dot;
      ell(c, 540 - tw / 2 + 42, 1749, 14, 14);
      c.fill();
      c.fillStyle = '#ffffff';
      c.fillText(label, 540 + 18, 1750);
      c.fillStyle = 'rgba(255,255,255,.3)';
      rr(c, 380, 1806, 320, 10, 5);
      c.fill();
      c.fillStyle = '#ffc94d';
      rr(c, 380, 1806, 320 * st.stepP, 10, 5);
      c.fill();
      c.globalAlpha = 1;
    }
    const rev = steps[steps.length - 1];
    if (t > rev.start + rev.dur * 0.45) {
      const p = clamp((t - (rev.start + rev.dur * 0.45)) / (rev.dur * 0.3), 0, 1);
      const al = sm(p, 0, 0.4);
      c.save();
      c.globalAlpha = al;
      c.translate(540, 260);
      c.scale(eoB(p), eoB(p));
      c.font = '800 88px "Baloo 2", sans-serif';
      c.shadowColor = 'rgba(232,62,140,.6)';
      c.shadowBlur = 24;
      c.fillStyle = '#ffffff';
      c.fillText('💖 Look Completo! 💖', 0, 0);
      c.shadowBlur = 0;
      c.font = '700 48px "Baloo 2", sans-serif';
      c.fillStyle = '#ffe9a0';
      c.fillText(cfg.theme || 'Transformação Mágica', 0, 78);
      c.restore();
    }
    c.restore();
  },
};
