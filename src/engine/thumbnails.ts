import { MakeoverConfig, AccessoryLibrary } from './library';
import { TimelineEngine } from './timelineAndRender';
import { ToolRenderer } from './toolsAndFx';
import { HairEngine } from './hairEngine';
import { FaceEngine, MakeupEngine } from './faceEngine';
import { CharacterEngine } from './characterEngine';
import { SceneManager } from './sceneManager';

export function drawToolThumb(cv: HTMLCanvasElement, toolId: string, col?: string) {
  const c = cv.getContext('2d');
  if (!c) return;
  const s = cv.width;
  c.clearRect(0, 0, s, s);
  c.save();
  c.translate(s / 2, s * 0.46);
  c.scale(s / 260, s / 260);
  ToolRenderer.draw(c, toolId, 0.6, 1, col);
  c.restore();
}

export function drawCharThumb(cv: HTMLCanvasElement, cfg: MakeoverConfig, charId: string) {
  const c = cv.getContext('2d');
  if (!c) return;
  const s = cv.width;
  const subCfg = { ...cfg, char: charId };
  const st = TimelineEngine.computeState(subCfg, TimelineEngine.build(subCfg, 90), 89.9, { intensity: 1 });
  st.hairStyle = 'natural';
  st.hairColorMix = 0;
  st.accessories = [];
  st.accMap = {};
  st.open = 1;
  st.smile = 0.7;
  st.headTilt = 0;
  st.headNod = 0;
  c.clearRect(0, 0, s, s);
  c.save();
  c.translate(s / 2, s * 0.58);
  c.scale(s / 860, s / 860);
  c.translate(-540, -760);
  HairEngine.drawBack(c, st, 0.6);
  FaceEngine.drawTraitBack(c, st);
  CharacterEngine.drawNeckAndTorso(c, FaceEngine.skinColors(st));
  FaceEngine.drawHead(c, st, 0.6);
  HairEngine.drawFront(c, st, 0.6);
  FaceEngine.drawTraitFront(c, st, 0.6);
  c.restore();
}

export function drawHairThumb(cv: HTMLCanvasElement, cfg: MakeoverConfig, styleId: string) {
  const c = cv.getContext('2d');
  if (!c) return;
  const s = cv.width;
  const steps = TimelineEngine.build(cfg, 90);
  const st = TimelineEngine.computeState(cfg, steps, 89.9, { intensity: 1 });
  st.hairStyle = styleId;
  st.hairMorph = 1;
  st.hairPrev = null;
  st.hairColorMix = 1;
  st.accessories = [];
  st.accMap = {};
  st.headTilt = 0;
  st.headNod = 0;
  st.open = 1;
  st.smile = 0.6;
  c.clearRect(0, 0, s, s);
  c.save();
  c.translate(s / 2, s * 0.52);
  c.scale(s / 1380, s / 1380);
  c.translate(-540, -930);
  HairEngine.drawBack(c, st, 0.6);
  FaceEngine.drawTraitBack(c, st);
  CharacterEngine.drawNeckAndTorso(c, FaceEngine.skinColors(st));
  FaceEngine.drawHead(c, st, 0.6);
  HairEngine.drawFront(c, st, 0.6);
  FaceEngine.drawTraitFront(c, st, 0.6);
  c.restore();
}

export function drawOutfitThumb(cv: HTMLCanvasElement, cfg: MakeoverConfig, outfitId: string) {
  const c = cv.getContext('2d');
  if (!c) return;
  const s = cv.width;
  const steps = TimelineEngine.build(cfg, 90);
  const st = TimelineEngine.computeState(cfg, steps, 89.9, { intensity: 1 });
  st.headTilt = 0;
  st.headNod = 0;
  st.pose = 0;
  c.clearRect(0, 0, s, s);
  c.save();
  c.translate(s / 2, s * 0.52);
  c.scale(s / 900, s / 900);
  c.translate(-540, -1420);
  CharacterEngine.drawBody(c, { ...st, outfit: outfitId, outfitMorph: 1, outfitPrev: null, accMap: {} }, 0.6);
  c.restore();
}

export function drawSceneThumb(cv: HTMLCanvasElement, sceneId: string) {
  const c = cv.getContext('2d');
  if (!c) return;
  const s = cv.width;
  c.clearRect(0, 0, s, s);
  c.save();
  c.scale(s / 1080, s / 1920);
  SceneManager.draw(c, sceneId, 0.8, 1);
  c.restore();
}

export function drawStickerThumb(cv: HTMLCanvasElement, stickerId: string) {
  const c = cv.getContext('2d');
  if (!c) return;
  const s = cv.width;
  c.clearRect(0, 0, s, s);
  if (stickerId === 'nenhum') {
    c.strokeStyle = '#c48aa8';
    c.lineWidth = Math.max(3, s * 0.06);
    c.beginPath();
    c.arc(s / 2, s / 2, s * 0.28, 0, Math.PI * 2);
    c.moveTo(s * 0.3, s * 0.7);
    c.lineTo(s * 0.7, s * 0.3);
    c.stroke();
    return;
  }
  const dummyState = {
    faceSticker: stickerId,
    faceStickerP: 1,
  } as Parameters<typeof MakeupEngine.drawFaceSticker>[1];
  c.save();
  c.translate(s / 2, s / 2);
  c.scale(s / 52, s / 52);
  c.translate(-352, -868);
  MakeupEngine.drawFaceSticker(c, dummyState, 0.6);
  c.restore();
}

export function drawAccThumb(cv: HTMLCanvasElement, accId: string) {
  const c = cv.getContext('2d');
  if (!c) return;
  const s = cv.width;
  const an = AccessoryLibrary.anchor(accId);
  c.clearRect(0, 0, s, s);
  c.save();
  const span =
    accId === 'colarPerolas'
      ? 260
      : accId === 'oculos'
        ? 500
        : accId === 'borboletas'
          ? 560
          : accId === 'lacoGigante'
            ? 420
            : accId === 'bolsa'
              ? 220
              : accId === 'sapatosCristal'
                ? 300
                : accId === 'brincos'
                  ? 680
                  : accId === 'fonesGatinho'
                    ? 680
                    : accId === 'asaFada'
                      ? 760
                      : accId === 'pedrinhas'
                        ? 460
                        : 320;
  c.translate(s / 2, s / 2);
  c.scale(s / span, s / span);
  c.translate(-an.x, -an.y);
  AccessoryLibrary.draw(c, accId, 0.6, 1);
  c.restore();
}
