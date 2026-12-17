import { GEO, facePath, ell, rr, soft, starPath, mix, rgba, h2 } from './utils';
import { ProductLibrary, MakeoverConfig } from './library';
import { HairEngine } from './hairEngine';

export interface DollRenderState {
  char: string;
  skinTone: string;
  intensity: number;
  open: number;
  smile: number;
  browLift: number;
  mouthOpen: number;
  headTilt: number;
  headNod: number;
  glow: number;
  hydrated: number;
  maskOn: number;
  maskPeel: number;
  cucumber: number;
  foam: number;
  primer: number;
  foundation: number;
  concealer: number;
  powder: number;
  baseHighlight: number;
  shadowL: number;
  shadowR: number;
  shadowColor: string;
  shadowFinish: string;
  liner: number;
  linerStyle: string;
  pencil: number;
  mascara: number;
  lashes: number;
  eyeGlitter: number;
  innerCorner: number;
  blush: number;
  blushColor: string;
  contour: number;
  bronzer: number;
  faceHighlight: number;
  lipAmt: number;
  lipColor: string;
  lipFinish: string;
  gloss: number;
  glossGlitter: number;
  lipLiner: number;
  tint: number;
  hairStyle: string;
  hairPrev: string | null;
  hairMorph: number;
  hairColorTarget: string;
  hairColorMix: number;
  hairSwayBoost: number;
  accessories: { id: string; p: number }[];
  accMap: Record<string, number>;
  outfit: string;
  outfitPrev: string | null;
  outfitMorph: number;
  pose: number;
  celebrate: number;
  zoomExtra: number;
  activeStep: TimelineStep | null;
  stepP: number;
  workW: number;
  sceneIdx: number;
}

export interface TimelineStep {
  scene: number;
  id: string;
  label: string;
  start: number;
  dur: number;
  tool: string | null;
  sfx?: string;
  eyeClose?: boolean;
  cat?: string;
  palette?: boolean;
  accId?: string;
}

export const BlushEngine = {
  draw(c: CanvasRenderingContext2D, st: DollRenderState) {
    const I = st.intensity;
    const bc = (ProductLibrary.blushColors[st.blushColor] || ProductLibrary.blushColors.rosa).c;
    if (st.blush > 0) {
      const r = GEO.cheekR_ * (0.7 + st.blush * 0.5);
      soft(c, GEO.cheekL.x, GEO.cheekL.y, r, bc, st.blush * 0.55 * I);
      soft(c, GEO.cheekR.x, GEO.cheekR.y, r, bc, st.blush * 0.55 * I);
      c.fillStyle = rgba('#ffffff', st.blush * 0.28 * I);
      ell(c, GEO.cheekL.x - 12, GEO.cheekL.y - 14, 7, 5);
      c.fill();
      ell(c, GEO.cheekR.x - 12, GEO.cheekR.y - 14, 7, 5);
      c.fill();
    }
    if (st.contour > 0) {
      soft(c, 340, 952, 52, '#b57a52', st.contour * 0.26 * I);
      soft(c, 740, 952, 52, '#b57a52', st.contour * 0.26 * I);
      soft(c, 300, 760, 44, '#b57a52', st.contour * 0.16 * I);
      soft(c, 780, 760, 44, '#b57a52', st.contour * 0.16 * I);
    }
    if (st.bronzer > 0) {
      soft(c, 380, 640, 80, '#d99a55', st.bronzer * 0.22 * I);
      soft(c, 700, 640, 80, '#d99a55', st.bronzer * 0.22 * I);
      soft(c, 540, 1020, 50, '#d99a55', st.bronzer * 0.15 * I);
    }
    if (st.faceHighlight > 0) {
      soft(c, 386, 862, 34, '#fff6dd', st.faceHighlight * 0.6 * I);
      soft(c, 694, 862, 34, '#fff6dd', st.faceHighlight * 0.6 * I);
      soft(c, 540, 928, 20, '#fff6dd', st.faceHighlight * 0.5 * I);
      soft(c, 540, 1008, 24, '#fff6dd', st.faceHighlight * 0.35 * I);
    }
  },
};

export const MakeupEngine = {
  drawBase(c: CanvasRenderingContext2D, st: DollRenderState) {
    const I = st.intensity;
    if (st.foundation > 0) {
      c.fillStyle = rgba('#ffe9da', st.foundation * 0.14 * I);
      facePath(c);
      c.fill();
    }
    if (st.concealer > 0) {
      soft(c, GEO.eyeL.x, GEO.eyeL.y + 42, 44, '#ffe9da', st.concealer * 0.4 * I);
      soft(c, GEO.eyeR.x, GEO.eyeR.y + 42, 44, '#ffe9da', st.concealer * 0.4 * I);
      soft(c, 540, 1000, 36, '#ffe9da', st.concealer * 0.3 * I);
    }
    if (st.powder > 0) {
      soft(c, 540, 760, 250, '#fff4ec', st.powder * 0.15 * I);
    }
    if (st.baseHighlight > 0) {
      soft(c, 382, 864, 40, '#fff8e8', st.baseHighlight * 0.5 * I);
      soft(c, 698, 864, 40, '#fff8e8', st.baseHighlight * 0.5 * I);
      soft(c, 540, 640, 52, '#fff8e8', st.baseHighlight * 0.35 * I);
    }
  },
  drawOverlays(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    if (st.maskOn > 0.02) {
      c.save();
      const peel = st.maskPeel;
      c.translate(peel * 160, peel * 260);
      c.rotate(peel * 0.5);
      c.globalAlpha = st.maskOn * (1 - peel);
      facePath(c);
      c.fillStyle = 'rgba(250,252,255,.88)';
      c.fill();
      c.strokeStyle = 'rgba(190,205,230,.6)';
      c.lineWidth = 3;
      facePath(c);
      c.stroke();
      c.globalCompositeOperation = 'destination-out';
      ell(c, GEO.eyeL.x, GEO.eyeL.y, 66, 34);
      c.fill();
      ell(c, GEO.eyeR.x, GEO.eyeR.y, 66, 34);
      c.fill();
      ell(c, 540, 948, 58, 30);
      c.fill();
      ell(c, 540, 884, 16, 12);
      c.fill();
      c.restore();
      c.save();
      c.globalAlpha = st.maskOn * (1 - peel);
      c.strokeStyle = 'rgba(160,180,215,.5)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(400, 760);
      c.quadraticCurveTo(540, 780, 680, 760);
      c.stroke();
      c.restore();
    }
    if (st.cucumber > 0.02) {
      [
        [GEO.eyeL.x, GEO.eyeL.y],
        [GEO.eyeR.x, GEO.eyeR.y],
      ].forEach(([x, y]) => {
        c.save();
        c.globalAlpha = st.cucumber;
        c.fillStyle = '#bfe6a0';
        ell(c, x, y, 64, 58);
        c.fill();
        c.fillStyle = '#e2f5c8';
        ell(c, x, y, 52, 47);
        c.fill();
        c.strokeStyle = rgba('#8fbf6a', 0.8);
        c.lineWidth = 3;
        ell(c, x, y, 64, 58);
        c.stroke();
        c.fillStyle = rgba('#a8cf82', 0.8);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ell(c, x + Math.cos(a) * 30, y + Math.sin(a) * 26, 7, 4);
          c.fill();
        }
        c.restore();
      });
    }
    if (st.foam > 0.02) {
      c.save();
      facePath(c);
      c.clip();
      for (let i = 0; i < 16; i++) {
        const hx = h2(i, 7);
        const hy = h2(i, 13);
        const x = 330 + hx * 420 + Math.sin(t * 2 + i) * 10;
        const y = 620 + hy * 400 + Math.cos(t * 1.6 + i) * 8;
        const r = 8 + h2(i, 3) * 16;
        c.fillStyle = rgba('#ffffff', st.foam * (0.5 + h2(i, 5) * 0.4));
        ell(c, x, y, r, r);
        c.fill();
        c.fillStyle = rgba('#dceeff', st.foam * 0.4);
        ell(c, x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.3);
        c.fill();
      }
      c.restore();
    }
  },
};

export const EyeshadowEngine = {
  bandPath(c: CanvasRenderingContext2D, ex: number, ey: number, o: number) {
    const hw = GEO.eyeHW;
    const up = GEO.eyeUp * Math.max(o, 0.3);
    const topY = ey - up - 30;
    const botY = ey + 4;
    c.beginPath();
    c.moveTo(ex - hw - 6, botY);
    c.bezierCurveTo(ex - hw * 0.55, ey - up - 4, ex + hw * 0.5, ey - up - 4, ex + hw + 10, botY - 4);
    c.lineTo(ex + hw + 16, topY + 16);
    c.bezierCurveTo(ex + hw * 0.4, topY - 16, ex - hw * 0.5, topY - 12, ex - hw - 12, topY + 22);
    c.closePath();
  },
  draw(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    const I = st.intensity;
    const sc = ProductLibrary.shadowColors[st.shadowColor] || ProductLibrary.shadowColors.rosa;
    (
      [
        [GEO.eyeL.x, st.shadowL, -1],
        [GEO.eyeR.x, st.shadowR, 1],
      ] as const
    ).forEach(([ex, prog, side]) => {
      if (prog <= 0.01) return;
      const ey = GEO.eyeL.y;
      const o = st.open;
      c.save();
      this.bandPath(c, ex, ey, o);
      c.clip();
      c.beginPath();
      const wpx = (GEO.eyeHW * 2 + 40) * prog;
      if (side < 0) c.rect(ex + GEO.eyeHW + 20 - wpx, ey - 140, wpx, 180);
      else c.rect(ex - GEO.eyeHW - 20, ey - 140, wpx, 180);
      c.clip();
      const up = GEO.eyeUp * Math.max(o, 0.3);
      let grad: CanvasGradient;
      if (sc.rainbow || st.shadowFinish === 'degrade') {
        grad = c.createLinearGradient(ex - GEO.eyeHW, 0, ex + GEO.eyeHW, 0);
        grad.addColorStop(0, rgba('#ff6fae', 0.85 * I));
        grad.addColorStop(0.35, rgba('#b98fff', 0.8 * I));
        grad.addColorStop(0.7, rgba('#5fc4ff', 0.8 * I));
        grad.addColorStop(1, rgba('#4fd8b8', 0.75 * I));
      } else {
        grad = c.createLinearGradient(0, ey + 6, 0, ey - up - 34);
        let a1 = 0.8;
        let a2 = 0;
        if (st.shadowFinish === 'matte') {
          a1 = 0.72;
          a2 = 0.06;
        }
        grad.addColorStop(0, rgba(sc.c, a1 * I));
        grad.addColorStop(0.7, rgba(sc.c, 0.4 * I));
        grad.addColorStop(1, rgba(sc.c, a2));
      }
      c.fillStyle = grad;
      c.fillRect(ex - 100, ey - 140, 200, 180);
      if (st.shadowFinish === 'metalico') {
        const mg = c.createLinearGradient(ex - 60, ey - up - 20, ex + 60, ey);
        mg.addColorStop(0, rgba('#ffffff', 0));
        mg.addColorStop(0.5, rgba('#ffffff', 0.5 * I * prog));
        mg.addColorStop(1, rgba('#ffffff', 0));
        c.fillStyle = mg;
        c.fillRect(ex - 100, ey - 140, 200, 180);
      }
      if (st.shadowFinish === 'cintilante' || st.shadowFinish === 'glitter') {
        const n = st.shadowFinish === 'glitter' ? 26 : 12;
        for (let i = 0; i < n; i++) {
          const px = ex - GEO.eyeHW + h2(i, side * 3) * GEO.eyeHW * 2;
          const py = ey - up - 18 + h2(i, 9) * up;
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i * 1.7));
          c.fillStyle = rgba('#ffffff', 0.85 * tw * I * prog);
          starPath(c, px, py, st.shadowFinish === 'glitter' ? 3.4 : 2.2, 4, 0.4);
          c.fill();
        }
      }
      c.restore();
    });
  },
  drawLinerEtc(
    c: CanvasRenderingContext2D,
    st: DollRenderState,
    ex: number,
    ey: number,
    o: number,
    side: number,
    t: number
  ) {
    const I = st.intensity;
    const hw = GEO.eyeHW;
    const up = GEO.eyeUp * o;
    const prog = st.liner;
    if (prog > 0.01 && o > 0.1) {
      const style = st.linerStyle;
      const colr = style === 'colorido' ? '#8f5fe8' : style === 'asaAnjo' ? '#4ea8ff' : '#1c0f1c';
      c.strokeStyle = rgba(colr, 0.92 * I);
      c.lineCap = 'round';
      c.lineWidth = style === 'grafico' ? 9 : style === 'natural' ? 4 : 6;
      const steps = 26;
      const upto = Math.floor(steps * prog);
      c.beginPath();
      for (let i = 0; i <= upto; i++) {
        const f = i / steps;
        const px = ex - hw + hw * 2 * f;
        const py = ey + 6 - (up + 6) * Math.sin(Math.PI * Math.min(f * 1.05, 1)) + 2;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.stroke();
      if (prog > 0.82) {
        const k = Math.min(1, (prog - 0.82) / 0.18);
        if (style === 'gatinho' || style === 'grafico' || style === 'duplo' || style === 'strass') {
          c.beginPath();
          c.moveTo(ex + hw - 4, ey);
          c.quadraticCurveTo(ex + hw + 16 * k, ey - 6, ex + hw + 26 * k, ey - 18 * k);
          c.lineWidth = style === 'grafico' ? 9 : 6;
          c.stroke();
          if (style === 'duplo') {
            c.beginPath();
            c.moveTo(ex + hw * 0.2, ey - up - 12);
            c.quadraticCurveTo(ex + hw * 0.8, ey - up - 16, ex + hw + 20 * k, ey - 26 * k);
            c.lineWidth = 3.5;
            c.stroke();
          }
          if (style === 'strass') {
            [
              [ex + hw + 24 * k, ey - 18 * k, 4.5],
              [ex + hw + 10 * k, ey - 8 * k, 3.5],
              [ex + hw * 0.55, ey - up - 6, 3.5],
            ].forEach(([sx, sy, sr]) => {
              c.fillStyle = rgba('#ffffff', k * 0.95 * I);
              starPath(c, sx, sy, sr * 1.4, 4, 0.45);
              c.fill();
            });
          }
        } else if (style === 'asaAnjo') {
          // Asa dupla estilo fada/anjo
          c.beginPath();
          c.moveTo(ex + hw - 2, ey);
          c.quadraticCurveTo(ex + hw + 20 * k, ey - 8, ex + hw + 34 * k, ey - 24 * k);
          c.lineWidth = 5.5;
          c.stroke();
          c.beginPath();
          c.moveTo(ex + hw - 2, ey + 6);
          c.quadraticCurveTo(ex + hw + 16 * k, ey + 2, ex + hw + 26 * k, ey - 8 * k);
          c.lineWidth = 4;
          c.stroke();
        }
      }
    }
    if (st.pencil > 0.01) {
      c.strokeStyle = rgba('#4a2f3f', st.pencil * 0.55 * I);
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(ex - hw * 0.7, ey + GEO.eyeDn * Math.max(o, 0.2) + 4);
      c.quadraticCurveTo(
        ex,
        ey + GEO.eyeDn * Math.max(o, 0.2) + 10,
        ex + hw * 0.75,
        ey + GEO.eyeDn * Math.max(o, 0.2) + 2
      );
      c.stroke();
    }
    if (st.innerCorner > 0.01) {
      c.fillStyle = rgba('#fff3c4', st.innerCorner * 0.95 * I);
      starPath(c, ex - side * (hw - 2), ey + 4, 7 + st.innerCorner * 3, 4, 0.42);
      c.fill();
      soft(c, ex - side * (hw - 2), ey + 4, 16, '#ffe9a0', st.innerCorner * 0.6 * I);
    }
    if (st.eyeGlitter > 0.01) {
      for (let i = 0; i < 10; i++) {
        const px = ex - hw * 0.8 + h2(i, side * 11) * hw * 1.7;
        const py = ey - GEO.eyeUp * Math.max(o, 0.3) - 6 + h2(i, 4) * 26;
        const tw = 0.5 + 0.5 * Math.sin(t * 4.2 + h2(i, 2) * Math.PI * 2);
        c.fillStyle = rgba(i % 2 ? '#ffd7ef' : '#ffffff', st.eyeGlitter * 0.9 * I * (0.45 + 0.55 * tw));
        starPath(c, px, py, 3.2, 4, 0.4);
        c.fill();
      }
    }
  },
};

export const LipstickEngine = {
  lipPath(c: CanvasRenderingContext2D, st: DollRenderState) {
    const m = GEO.mouth;
    const s = st.smile;
    const open = st.mouthOpen;
    const cy = m.y - 10 * s;
    const hw = m.hw;
    c.beginPath();
    c.moveTo(m.x - hw, cy);
    c.bezierCurveTo(m.x - hw * 0.6, cy - 13, m.x - 22, cy - 15, m.x - 13, cy - 9);
    c.quadraticCurveTo(m.x, cy - 3, m.x + 13, cy - 9);
    c.bezierCurveTo(m.x + 22, cy - 15, m.x + hw * 0.6, cy - 13, m.x + hw, cy);
    c.bezierCurveTo(m.x + hw * 0.62, cy + 24 + open * 26, m.x - hw * 0.62, cy + 24 + open * 26, m.x - hw, cy);
    c.closePath();
    return cy;
  },
  draw(c: CanvasRenderingContext2D, st: DollRenderState) {
    const I = st.intensity;
    const m = GEO.mouth;
    const lc = (ProductLibrary.lipColors[st.lipColor] || ProductLibrary.lipColors.rosa).c;
    const cy = this.lipPath(c, st);
    const ng = c.createLinearGradient(0, cy - 16, 0, cy + 26);
    ng.addColorStop(0, '#e89a92');
    ng.addColorStop(1, '#d97f7d');
    c.fillStyle = ng;
    c.fill();
    if (st.mouthOpen > 0.05) {
      c.save();
      this.lipPath(c, st);
      c.clip();
      c.fillStyle = '#8f3a4a';
      ell(c, m.x, cy + 12, m.hw * 0.62, 12 + st.mouthOpen * 14);
      c.fill();
      c.fillStyle = '#ffffff';
      rr(c, m.x - 26, cy + 1, 52, 7, 4);
      c.fill();
      c.fillStyle = '#e8798a';
      ell(c, m.x, cy + 20 + st.mouthOpen * 8, 20, 7);
      c.fill();
      c.restore();
    }
    if (st.lipAmt > 0.01) {
      c.save();
      this.lipPath(c, st);
      c.clip();
      const wpx = m.hw * 2 * st.lipAmt;
      c.beginPath();
      c.rect(m.x - m.hw, cy - 30, wpx, 80);
      c.clip();
      let alpha = 0.92;
      if (st.lipFinish === 'translucido') alpha = 0.5;
      if (st.lipFinish === 'matte') alpha = 0.95;
      const lg = c.createLinearGradient(0, cy - 16, 0, cy + 26);
      lg.addColorStop(0, mix(lc, '#ffffff', st.lipFinish === 'matte' ? 0.02 : 0.14));
      lg.addColorStop(1, mix(lc, '#000000', 0.14));
      c.fillStyle = lg;
      c.globalAlpha = alpha * I;
      c.fillRect(m.x - m.hw, cy - 30, m.hw * 2, 80);
      c.globalAlpha = 1;
      if (st.lipFinish === 'glitter') {
        for (let i = 0; i < 14; i++) {
          const px = m.x - m.hw + 8 + h2(i, 21) * (m.hw * 2 - 16);
          const py = cy - 8 + h2(i, 5) * 26;
          c.fillStyle = rgba('#ffffff', 0.8 * I);
          starPath(c, px, py, 2.4, 4, 0.4);
          c.fill();
        }
      }
      c.restore();
    }
    if (st.lipLiner > 0.01) {
      c.save();
      this.lipPath(c, st);
      c.strokeStyle = mix(lc, '#3a0f1c', 0.35);
      c.globalAlpha = st.lipLiner * 0.8 * I;
      c.lineWidth = 3.5;
      c.stroke();
      c.restore();
    }
    const shine = Math.max(
      st.gloss,
      st.lipFinish === 'brilhante' ? st.lipAmt * 0.8 : 0,
      st.lipFinish === 'cremoso' ? st.lipAmt * 0.35 : 0
    );
    if (shine > 0.02) {
      c.save();
      this.lipPath(c, st);
      c.clip();
      c.fillStyle = rgba('#ffffff', shine * 0.65 * I);
      ell(c, m.x - 12, cy + 13, 16, 5.5);
      c.fill();
      c.fillStyle = rgba('#ffffff', shine * 0.4 * I);
      ell(c, m.x + 20, cy - 7, 8, 3);
      c.fill();
      if (st.glossGlitter > 0) {
        for (let i = 0; i < 12; i++) {
          const px = m.x - m.hw + 6 + h2(i, 31) * (m.hw * 2 - 12);
          const py = cy - 10 + h2(i, 8) * 30;
          c.fillStyle = rgba(i % 2 ? '#ffd7ef' : '#ffffff', st.glossGlitter * 0.85 * I);
          starPath(c, px, py, 2.6, 4, 0.4);
          c.fill();
        }
      }
      c.restore();
    }
    if (st.tint > 0.01) {
      c.save();
      this.lipPath(c, st);
      c.clip();
      soft(c, m.x, cy + 6, 34, lc, st.tint * 0.5 * I);
      c.restore();
    }
    if (st.smile > 0.5) {
      c.strokeStyle = rgba('#c96a5a', (st.smile - 0.5) * 0.7);
      c.lineWidth = 3.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(m.x - m.hw - 8, cy - 2);
      c.quadraticCurveTo(m.x - m.hw - 13, cy + 4, m.x - m.hw - 7, cy + 8);
      c.stroke();
      c.beginPath();
      c.moveTo(m.x + m.hw + 8, cy - 2);
      c.quadraticCurveTo(m.x + m.hw + 13, cy + 4, m.x + m.hw + 7, cy + 8);
      c.stroke();
    }
  },
};

export const FaceEngine = {
  skinColors(st: DollRenderState) {
    const ch = ProductLibrary.chars[st.char] || ProductLibrary.chars.mia;
    let base = ch.skin.base;
    if (st.skinTone === 'rosado') base = mix(base, '#ff9db0', 0.12);
    if (st.skinTone === 'dourado') base = mix(base, '#ffb85c', 0.12);
    if (st.skinTone === 'iluminado') base = mix(base, '#fff0f7', 0.12);
    const hyd = st.hydrated * 0.5;
    return { base, light: mix(ch.skin.light, '#ffffff', hyd * 0.4), shade: ch.skin.shade };
  },
  drawHead(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    const col = this.skinColors(st);
    const ch = ProductLibrary.chars[st.char] || ProductLibrary.chars.mia;
    // orelhas
    c.fillStyle = col.base;
    ell(c, GEO.earL.x, GEO.earL.y, 26, 38);
    c.fill();
    ell(c, GEO.earR.x, GEO.earR.y, 26, 38);
    c.fill();
    c.fillStyle = rgba('#c96a5a', 0.25);
    ell(c, GEO.earL.x + 4, GEO.earL.y, 12, 20);
    c.fill();
    ell(c, GEO.earR.x - 4, GEO.earR.y, 12, 20);
    c.fill();
    // rosto
    facePath(c);
    const g = c.createRadialGradient(540, 720, 80, 540, 830, 430);
    g.addColorStop(0, col.light);
    g.addColorStop(0.62, col.base);
    g.addColorStop(1, col.shade);
    c.fillStyle = g;
    c.fill();
    c.save();
    facePath(c);
    c.clip();
    soft(c, 540, 600, 240, '#ffffff', 0.16 + st.glow * 0.14);
    soft(c, 540, 1040, 190, col.shade, 0.22);
    soft(c, 268, 820, 120, col.shade, 0.16);
    soft(c, 812, 820, 120, col.shade, 0.16);
    if (st.glow > 0) {
      soft(c, 470, 700, 150, '#ffffff', st.glow * 0.22);
      soft(c, 620, 760, 120, '#ffffff', st.glow * 0.16);
      c.fillStyle = rgba('#ffffff', st.glow * 0.5);
      ell(c, 462, 678, 10, 16);
      c.fill();
      ell(c, 648, 742, 7, 11);
      c.fill();
    }
    BlushEngine.draw(c, st);
    MakeupEngine.drawBase(c, st);
    if (ch.freckles) {
      c.fillStyle = rgba('#b5764a', 0.34);
      [
        [398, 872],
        [372, 886],
        [420, 890],
        [682, 872],
        [708, 886],
        [660, 890],
        [520, 868],
        [560, 868],
      ].forEach((p) => {
        ell(c, p[0], p[1], 3.2, 3.2);
        c.fill();
      });
    }
    if (ch.beautyMark) {
      c.fillStyle = rgba('#5c3324', 0.72);
      ell(c, 650, 876, 3.6, 3.6);
      c.fill();
    }
    c.restore();
    this.drawBrows(c, st);
    EyeshadowEngine.draw(c, st, t);
    this.drawEyes(c, st, t);
    this.drawNose(c, st);
    LipstickEngine.draw(c, st);
    MakeupEngine.drawOverlays(c, st, t);
  },
  drawBrows(c: CanvasRenderingContext2D, st: DollRenderState) {
    const hairC = HairEngine.colors(st).dark;
    const lift = st.browLift * 10;
    [
      [GEO.eyeL.x, -1],
      [GEO.eyeR.x, 1],
    ].forEach(([ex, side]) => {
      c.save();
      c.translate(ex, 716 - lift);
      c.scale(side, 1);
      c.beginPath();
      c.moveTo(-56, 12);
      c.quadraticCurveTo(-8, -14, 50, 2);
      c.quadraticCurveTo(-6, -4, -52, 18);
      c.closePath();
      c.fillStyle = hairC;
      c.globalAlpha = 0.85;
      c.fill();
      c.restore();
    });
  },
  eyeAperture(c: CanvasRenderingContext2D, ex: number, ey: number, o: number) {
    const up = GEO.eyeUp * o;
    const dn = GEO.eyeDn * o;
    const hw = GEO.eyeHW;
    c.beginPath();
    c.moveTo(ex - hw, ey + 6);
    c.bezierCurveTo(ex - hw * 0.55, ey - up, ex + hw * 0.5, ey - up, ex + hw, ey + 2);
    c.bezierCurveTo(ex + hw * 0.55, ey + dn, ex - hw * 0.5, ey + dn, ex - hw, ey + 6);
    c.closePath();
  },
  drawEyes(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    const ch = ProductLibrary.chars[st.char] || ProductLibrary.chars.mia;
    const o = st.open;
    [
      [GEO.eyeL.x, -1],
      [GEO.eyeR.x, 1],
    ].forEach(([ex, side]) => {
      const ey = GEO.eyeL.y;
      if (o > 0.12) {
        c.save();
        this.eyeAperture(c, ex, ey, o);
        c.clip();
        c.fillStyle = '#ffffff';
        c.fillRect(ex - 70, ey - 70, 140, 130);
        soft(c, ex, ey - 30 * o, 60, '#d8c8d8', 0.35);
        const iy = ey + 2 + Math.sin(t * 0.7) * 1.5;
        const ig = c.createRadialGradient(ex, iy + 10, 4, ex, iy, GEO.irisR);
        ig.addColorStop(0, ch.eye.light);
        ig.addColorStop(0.55, ch.eye.mid);
        ig.addColorStop(1, ch.eye.dark);
        c.fillStyle = ig;
        ell(c, ex, iy, GEO.irisR, GEO.irisR);
        c.fill();
        c.strokeStyle = rgba(ch.eye.dark, 0.9);
        c.lineWidth = 4;
        ell(c, ex, iy, GEO.irisR - 1, GEO.irisR - 1);
        c.stroke();
        c.fillStyle = rgba(ch.eye.light, 0.75);
        ell(c, ex, iy + 16, 26, 14);
        c.fill();
        c.fillStyle = '#1c0f18';
        ell(c, ex, iy, 19, 19);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.96)';
        ell(c, ex - 15, iy - 16, 13, 13);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.8)';
        ell(c, ex + 13, iy + 14, 6.5, 6.5);
        c.fill();
        if (st.eyeGlitter > 0) {
          c.fillStyle = rgba('#ffffff', st.eyeGlitter * 0.9);
          starPath(c, ex + 18, iy - 8, 6, 4, 0.4);
          c.fill();
        }
        c.restore();
      }
      const up = GEO.eyeUp * o;
      const hw = GEO.eyeHW;
      c.strokeStyle = '#241522';
      c.lineCap = 'round';
      c.lineWidth = 9 + st.mascara * 4;
      c.beginPath();
      if (o > 0.12) {
        c.moveTo(ex - hw, ey + 6);
        c.bezierCurveTo(ex - hw * 0.55, ey - up, ex + hw * 0.5, ey - up, ex + hw, ey + 2);
      } else {
        c.moveTo(ex - hw, ey + 2);
        c.quadraticCurveTo(ex, ey + 16, ex + hw, ey + 2);
      }
      c.stroke();
      const lashLen = 16 + st.mascara * 16 + st.lashes * 12;
      const nL = 3 + Math.round(st.lashes * 3);
      c.lineWidth = 4.5 + st.mascara * 1.5;
      for (let i = 0; i < nL; i++) {
        const f = i / (nL - 1);
        const bx = ex + side * (hw * (0.45 + 0.55 * f));
        const by =
          o > 0.12
            ? ey - up * (1 - Math.pow(0.45 + 0.55 * f, 1.6)) + 2
            : ey + 2 + 8 * (1 - Math.abs(0.5 - f));
        const ang = side * (-0.5 - f * 0.55) + (o > 0.12 ? 0 : 0.5);
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(
          bx + Math.cos(ang) * lashLen * 0.6 * side,
          by - lashLen * 0.7,
          bx + Math.cos(ang) * lashLen * side,
          by - lashLen * (o > 0.12 ? 0.9 : 0.35)
        );
        c.stroke();
      }
      if (st.lashes > 0.3) {
        c.lineWidth = 3.5;
        for (let i = 0; i < 4; i++) {
          const bx = ex + side * (hw * (0.2 + 0.25 * i));
          const by = o > 0.12 ? ey - up * (1 - Math.pow(0.2 + 0.25 * i, 1.6)) : ey + 6;
          c.beginPath();
          c.moveTo(bx, by);
          c.quadraticCurveTo(bx + side * 8, by - lashLen * 1.15, bx + side * 14, by - lashLen * 1.35);
          c.stroke();
        }
        c.fillStyle = rgba('#ff8fc7', st.lashes);
        ell(c, ex + side * (hw + 4), ey - 8, 4.5, 4.5);
        c.fill();
      }
      c.strokeStyle = rgba('#3a2436', 0.5 + st.mascara * 0.3);
      c.lineWidth = 3.5;
      c.beginPath();
      if (o > 0.12) {
        c.moveTo(ex - hw * 0.7, ey + GEO.eyeDn * o * 0.8);
        c.quadraticCurveTo(ex, ey + GEO.eyeDn * o + 6, ex + hw * 0.8, ey + GEO.eyeDn * o * 0.6);
      } else {
        c.moveTo(ex - hw * 0.6, ey + 10);
        c.quadraticCurveTo(ex, ey + 20, ex + hw * 0.6, ey + 10);
      }
      c.stroke();
      EyeshadowEngine.drawLinerEtc(c, st, ex, ey, o, side, t);
    });
  },
  drawNose(c: CanvasRenderingContext2D, st: DollRenderState) {
    const col = this.skinColors(st);
    c.strokeStyle = rgba(col.shade, 0.85);
    c.lineWidth = 4.5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(532, 878);
    c.quadraticCurveTo(540, 890, 548, 880);
    c.stroke();
    soft(c, 540, 872, 14, '#ffffff', 0.3 + st.faceHighlight * 0.4);
  },
};
