import { TAU, clamp, ell, rr, starPath, heartPath, rgba, fract, h2 } from './utils';

export const ToolRenderer = {
  draw(c: CanvasRenderingContext2D, id: string, _t: number, p: number, col?: string | null) {
    c.save();
    c.lineCap = 'round';
    const handle = (colr: string, len: number) => {
      c.fillStyle = colr;
      rr(c, -11, 10, 22, len, 10);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      rr(c, -7, 16, 6, len - 16, 3);
      c.fill();
    };
    const ferrule = () => {
      c.fillStyle = '#e8c96a';
      rr(c, -14, -16, 28, 28, 6);
      c.fill();
    };
    const bristles = (colr: string, w: number, h: number) => {
      c.fillStyle = colr;
      c.beginPath();
      c.moveTo(-w, 0);
      c.quadraticCurveTo(-w * 0.9, -h, 0, -h - 8);
      c.quadraticCurveTo(w * 0.9, -h, w, 0);
      c.closePath();
      c.fill();
    };

    switch (id) {
      case 'bottleFoam':
        c.fillStyle = '#ff8fc7';
        rr(c, -34, -10, 68, 110, 18);
        c.fill();
        c.fillStyle = '#ffffff';
        rr(c, -24, 10, 48, 58, 10);
        c.fill();
        c.fillStyle = '#ff5fa2';
        rr(c, -16, -42, 32, 34, 8);
        c.fill();
        c.fillStyle = '#e83e8c';
        rr(c, -30, -52, 44, 14, 6);
        c.fill();
        c.fillStyle = '#ff5fa2';
        heartPath(c, 0, 32, 12);
        c.fill();
        break;
      case 'soapBar':
        c.fillStyle = '#a8e6d8';
        rr(c, -44, -16, 88, 52, 22);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.6)';
        rr(c, -32, -8, 34, 14, 7);
        c.fill();
        c.fillStyle = '#4fd8b8';
        starPath(c, 10, 14, 10);
        c.fill();
        break;
      case 'cottonPad':
        c.fillStyle = '#ffffff';
        ell(c, 0, 10, 52, 40);
        c.fill();
        c.strokeStyle = '#e8d8e8';
        c.lineWidth = 3;
        ell(c, 0, 10, 52, 40);
        c.stroke();
        c.fillStyle = '#5fc4ff';
        rr(c, -20, 44, 40, 54, 10);
        c.fill();
        break;
      case 'maskBrush':
        bristles('#bfe0f7', 26, 42);
        ferrule();
        handle('#5fc4ff', 96);
        break;
      case 'creamJar':
        c.fillStyle = '#ffffff';
        rr(c, -40, -6, 80, 66, 16);
        c.fill();
        c.fillStyle = '#ff8fc7';
        rr(c, -44, -26, 88, 26, 10);
        c.fill();
        c.fillStyle = '#ffd9ea';
        ell(c, 0, -2, 30, 10);
        c.fill();
        c.fillStyle = '#ff5fa2';
        heartPath(c, 0, 26, 11);
        c.fill();
        break;
      case 'dropper':
        c.fillStyle = '#b98fff';
        rr(c, -16, -6, 32, 74, 10);
        c.fill();
        c.fillStyle = '#8f5fe8';
        rr(c, -12, -40, 24, 36, 8);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.5)';
        rr(c, -9, 4, 7, 50, 3);
        c.fill();
        c.fillStyle = '#d8c2ff';
        ell(c, 0, -52, 7, 10);
        c.fill();
        break;
      case 'cucumberSlice':
        c.fillStyle = '#bfe6a0';
        ell(c, 0, 6, 50, 46);
        c.fill();
        c.fillStyle = '#e2f5c8';
        ell(c, 0, 6, 40, 36);
        c.fill();
        c.strokeStyle = '#8fbf6a';
        c.lineWidth = 3;
        ell(c, 0, 6, 50, 46);
        c.stroke();
        break;
      case 'mistBottle':
        c.fillStyle = '#8fd0f5';
        rr(c, -28, -4, 56, 100, 14);
        c.fill();
        c.fillStyle = '#5fc4ff';
        rr(c, -14, -40, 28, 38, 7);
        c.fill();
        c.fillStyle = '#3f8fd6';
        rr(c, -24, -48, 34, 12, 5);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)';
        rr(c, -18, 12, 12, 60, 6);
        c.fill();
        break;
      case 'primerTube':
        c.fillStyle = '#ffd9ea';
        rr(c, -24, -16, 48, 96, 14);
        c.fill();
        c.fillStyle = '#ff5fa2';
        rr(c, -14, -36, 28, 22, 6);
        c.fill();
        c.fillStyle = '#e83e8c';
        starPath(c, 0, 30, 12);
        c.fill();
        break;
      case 'foundationBottle':
        c.fillStyle = '#f7cfa8';
        rr(c, -30, -8, 60, 104, 14);
        c.fill();
        c.fillStyle = '#e8a020';
        rr(c, -14, -42, 28, 36, 7);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.5)';
        rr(c, -20, 8, 12, 66, 6);
        c.fill();
        break;
      case 'concealerWand':
        c.fillStyle = '#ffd9c2';
        rr(c, -12, -4, 24, 86, 9);
        c.fill();
        c.fillStyle = '#e83e8c';
        rr(c, -14, 64, 28, 34, 8);
        c.fill();
        c.fillStyle = '#f2b98d';
        ell(c, 0, -12, 10, 16);
        c.fill();
        break;
      case 'compactPuff':
        c.fillStyle = '#ff8fc7';
        ell(c, 0, 34, 52, 26);
        c.fill();
        c.fillStyle = '#ffc94d';
        ell(c, 0, 6, 54, 22);
        c.fill();
        c.fillStyle = '#fff0e0';
        ell(c, 0, -4, 44, 16);
        c.fill();
        c.fillStyle = '#ffffff';
        ell(c, 0, -26, 34, 20);
        c.fill();
        c.fillStyle = '#ffd9ea';
        rr(c, -16, -32, 32, 10, 5);
        c.fill();
        break;
      case 'powderBrush':
        bristles('#f7e0d0', 34, 52);
        ferrule();
        handle('#ff8fc7', 100);
        break;
      case 'highlightBrush':
        bristles('#fff0c4', 18, 34);
        ferrule();
        handle('#ffc94d', 88);
        break;
      case 'brushEsfumar':
      case 'pincelEsfumar':
        bristles(col || '#f7d0e0', 24, 40);
        ferrule();
        handle('#b98fff', 96);
        break;
      case 'brushPrecisao':
      case 'pincelPrecisao':
        bristles(col || '#f7d0e0', 13, 28);
        ferrule();
        handle('#8f5fe8', 92);
        break;
      case 'glitterWand':
      case 'aplicadorGlitter':
        c.fillStyle = col || '#ffd7ef';
        ell(c, 0, -14, 13, 20);
        c.fill();
        for (let i = 0; i < 5; i++) {
          c.fillStyle = 'rgba(255,255,255,.9)';
          starPath(c, -8 + h2(i, 4) * 16, -26 + h2(i, 8) * 18, 2.6, 4, 0.4);
          c.fill();
        }
        ferrule();
        handle('#ff5fa2', 90);
        break;
      case 'linerPen':
        c.fillStyle = '#1c0f1c';
        c.beginPath();
        c.moveTo(0, -26);
        c.lineTo(-7, 6);
        c.lineTo(7, 6);
        c.closePath();
        c.fill();
        c.fillStyle = '#2a1a2e';
        rr(c, -9, 6, 18, 100, 8);
        c.fill();
        c.fillStyle = '#ff5fa2';
        rr(c, -9, 40, 18, 14, 4);
        c.fill();
        break;
      case 'pencil':
        c.fillStyle = '#4a2f3f';
        c.beginPath();
        c.moveTo(0, -22);
        c.lineTo(-8, 8);
        c.lineTo(8, 8);
        c.closePath();
        c.fill();
        c.fillStyle = '#8f5fe8';
        rr(c, -9, 8, 18, 96, 7);
        c.fill();
        break;
      case 'mascaraWand':
        c.fillStyle = '#2a1a2e';
        rr(c, -7, 10, 14, 96, 7);
        c.fill();
        c.fillStyle = '#1c0f1c';
        rr(c, -5, -44, 10, 54, 5);
        c.fill();
        c.strokeStyle = '#1c0f1c';
        c.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
          const y = -40 + i * 6.5;
          c.beginPath();
          c.moveTo(-12, y);
          c.lineTo(12, y);
          c.stroke();
        }
        break;
      case 'lashTweezer':
        c.strokeStyle = '#e8c96a';
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(-12, -30);
        c.lineTo(-4, 40);
        c.lineTo(-10, 100);
        c.stroke();
        c.beginPath();
        c.moveTo(12, -30);
        c.lineTo(4, 40);
        c.lineTo(10, 100);
        c.stroke();
        c.strokeStyle = '#1c0f1c';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(-22, -38);
        c.quadraticCurveTo(0, -52, 22, -38);
        c.stroke();
        break;
      case 'cornerBrush':
        bristles('#fff3c4', 9, 20);
        ferrule();
        handle('#ffc94d', 80);
        break;
      case 'blushBrush':
        bristles(col || '#ffb1c8', 38, 56);
        ferrule();
        handle('#ff5fa2', 104);
        break;
      case 'contourBrush':
        c.save();
        c.rotate(0.3);
        bristles(col || '#d8a878', 26, 44);
        ferrule();
        handle('#b5764a', 96);
        c.restore();
        break;
      case 'fanBrush':
        c.save();
        c.globalAlpha = 0.9;
        for (let i = -3; i <= 3; i++) {
          c.save();
          c.rotate(i * 0.16);
          bristles('#fff0d8', 7, 52);
          c.restore();
        }
        c.restore();
        ferrule();
        handle('#ffc94d', 96);
        break;
      case 'lipstickTube': {
        const lc = col || '#ff5f9e';
        c.fillStyle = '#ffc94d';
        rr(c, -20, 26, 40, 84, 9);
        c.fill();
        c.fillStyle = '#e8a020';
        rr(c, -22, 20, 44, 14, 5);
        c.fill();
        const ext = clamp(p * 3, 0, 1);
        c.fillStyle = lc;
        c.beginPath();
        c.moveTo(-15, 22);
        c.lineTo(-15, 22 - 38 * ext);
        c.quadraticCurveTo(-2, 2 - 44 * ext, 15, 16 - 30 * ext);
        c.lineTo(15, 22);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.4)';
        rr(c, -11, 26 - 30 * ext, 6, 26 * ext + 6, 3);
        c.fill();
        c.fillStyle = 'rgba(255,201,77,.9)';
        rr(c, 30, 60 - 70 * clamp(p * 2.4, 0, 1), 36, 64, 9);
        c.fill();
        break;
      }
      case 'glossWand':
        c.fillStyle = '#ffd9ea';
        rr(c, -10, 10, 20, 92, 8);
        c.fill();
        c.fillStyle = '#ff8fc7';
        rr(c, -12, 78, 24, 30, 8);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.85)';
        ell(c, 0, -8, 10, 18);
        c.fill();
        break;
      case 'tintWand':
        c.fillStyle = col || '#ff6f61';
        ell(c, 0, -10, 11, 16);
        c.fill();
        c.fillStyle = '#2a1a2e';
        rr(c, -6, 6, 12, 92, 6);
        c.fill();
        break;
      case 'lipPencil':
        c.fillStyle = col || '#c9485f';
        c.beginPath();
        c.moveTo(0, -20);
        c.lineTo(-7, 8);
        c.lineTo(7, 8);
        c.closePath();
        c.fill();
        c.fillStyle = '#3a2436';
        rr(c, -8, 8, 16, 92, 7);
        c.fill();
        break;
      case 'comb':
      case 'pente':
        c.fillStyle = '#b98fff';
        rr(c, -46, -10, 92, 22, 9);
        c.fill();
        for (let i = 0; i < 9; i++) {
          c.fillStyle = '#b98fff';
          rr(c, -44 + i * 10.5, 10, 6, 44, 3);
          c.fill();
        }
        break;
      case 'hairBrush':
      case 'escova':
        c.fillStyle = '#ff5fa2';
        ell(c, 0, 0, 34, 46);
        c.fill();
        c.strokeStyle = '#ffd9ea';
        c.lineWidth = 3.5;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          c.beginPath();
          c.moveTo(Math.cos(a) * 14, -4 + Math.sin(a) * 20);
          c.lineTo(Math.cos(a) * 30, -4 + Math.sin(a) * 40);
          c.stroke();
        }
        c.fillStyle = '#e83e8c';
        rr(c, -9, 42, 18, 72, 9);
        c.fill();
        break;
      case 'dryer':
      case 'secador':
        c.fillStyle = '#8f5fe8';
        rr(c, -46, -30, 92, 62, 26);
        c.fill();
        c.fillStyle = '#6f45b0';
        rr(c, -64, -20, 26, 42, 9);
        c.fill();
        c.fillStyle = '#8f5fe8';
        rr(c, -6, 26, 26, 74, 10);
        c.fill();
        c.fillStyle = '#ffd7ef';
        ell(c, 28, 0, 16, 18);
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.6)';
        c.lineWidth = 4;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.moveTo(66, -12 + i * 12);
          c.quadraticCurveTo(96, -16 + i * 12, 120, -10 + i * 12);
          c.stroke();
        }
        break;
      case 'straightener':
      case 'chapinha':
        c.save();
        c.rotate(0.2);
        c.fillStyle = '#5fc4ff';
        rr(c, -12, -56, 24, 80, 10);
        c.fill();
        c.fillStyle = '#3f8fd6';
        c.save();
        c.rotate(-0.24);
        rr(c, -12, -56, 24, 80, 10);
        c.fill();
        c.restore();
        c.fillStyle = '#2a5f9e';
        rr(c, -14, 20, 28, 84, 10);
        c.fill();
        c.restore();
        break;
      case 'curler':
      case 'babyliss':
        c.fillStyle = '#ffc94d';
        rr(c, -11, -64, 22, 88, 10);
        c.fill();
        c.strokeStyle = '#e8a020';
        c.lineWidth = 5;
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.moveTo(-11, -56 + i * 14);
          c.lineTo(11, -50 + i * 14);
          c.stroke();
        }
        c.fillStyle = '#ff5fa2';
        rr(c, -13, 24, 26, 80, 10);
        c.fill();
        break;
      case 'sprayCan':
      case 'spray':
        c.fillStyle = '#ff8fc7';
        rr(c, -26, -14, 52, 104, 14);
        c.fill();
        c.fillStyle = '#e83e8c';
        rr(c, -18, -40, 36, 28, 8);
        c.fill();
        c.fillStyle = '#ffffff';
        starPath(c, 0, 36, 14);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.5)';
        rr(c, -18, 4, 10, 70, 5);
        c.fill();
        break;
      case 'magicWand':
        c.fillStyle = '#ffc94d';
        starPath(c, 0, -30, 26);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.8)';
        starPath(c, -6, -36, 8);
        c.fill();
        c.fillStyle = '#b98fff';
        rr(c, -6, -6, 12, 110, 6);
        c.fill();
        c.fillStyle = '#8f5fe8';
        rr(c, -6, 30, 12, 12, 4);
        c.fill();
        break;
      case 'palette': {
        c.fillStyle = '#ffffff';
        rr(c, -120, -80, 240, 160, 20);
        c.fill();
        c.strokeStyle = '#ff8fc7';
        c.lineWidth = 6;
        rr(c, -120, -80, 240, 160, 20);
        c.stroke();
        const pans = [
          '#ff6fae',
          '#9b5de5',
          '#4ea8ff',
          '#c79bff',
          '#f5b83d',
          '#cfd8e6',
          '#58d6a3',
          '#ffb27a',
          '#a9744f',
          '#ff2e88',
        ];
        pans.forEach((colr, i) => {
          const px = -88 + (i % 5) * 44;
          const py = -46 + Math.floor(i / 5) * 56;
          c.fillStyle = colr;
          ell(c, px, py, 17, 17);
          c.fill();
          c.fillStyle = 'rgba(255,255,255,.35)';
          ell(c, px - 5, py - 5, 6, 6);
          c.fill();
        });
        c.fillStyle = '#ff5fa2';
        heartPath(c, 0, 66, 10);
        c.fill();
        break;
      }
    }
    c.restore();
  },
};

export const FX = {
  burst(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    age: number,
    seed: number,
    n: number,
    color?: string
  ) {
    if (age < 0 || age > 0.7) return;
    const k = age / 0.7;
    for (let i = 0; i < n; i++) {
      const a = h2(seed, i) * TAU;
      const sp = 60 + h2(seed, i + 9) * 160;
      const px = x + Math.cos(a) * sp * k;
      const py = y + Math.sin(a) * sp * k - 40 * k;
      c.fillStyle = rgba(color || '#ffffff', (1 - k) * 0.95);
      starPath(c, px, py, (1 - k) * 9 + 2, 4, 0.42);
      c.fill();
    }
  },
  mist(c: CanvasRenderingContext2D, x: number, y: number, dir: number, age: number, seed: number) {
    if (age < 0) return;
    for (let i = 0; i < 14; i++) {
      const life = fract(age * 1.6 + h2(seed, i));
      const a = dir + (h2(seed, i + 3) - 0.5) * 0.7;
      const d = life * 260;
      c.fillStyle = rgba('#cfe8ff', (1 - life) * 0.5);
      ell(c, x + Math.cos(a) * d, y + Math.sin(a) * d, 6 + life * 16, 6 + life * 16);
      c.fill();
    }
  },
  hearts(c: CanvasRenderingContext2D, t: number, age: number, magic: number) {
    if (age < 0) return;
    const n = Math.round(22 * magic);
    for (let i = 0; i < n; i++) {
      const life = fract(age * 0.28 + h2(i, 13));
      const x = 140 + h2(i, 1) * 800 + Math.sin(t * 2 + i) * 30;
      const y = 1850 - life * 1500;
      const s = 12 + h2(i, 7) * 22;
      c.fillStyle = rgba(['#ff5fa2', '#ff8fc7', '#b98fff', '#ffc94d'][i % 4], (1 - life) * 0.8);
      heartPath(c, x, y, s);
      c.fill();
    }
  },
  confetti(c: CanvasRenderingContext2D, age: number, magic: number) {
    if (age < 0 || age > 3) return;
    const n = Math.round(36 * magic);
    for (let i = 0; i < n; i++) {
      const x = h2(i, 21) * 1080;
      const y = -60 + fract(age * 0.35 + h2(i, 5)) * 2100;
      const rot = age * 3 + i;
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.fillStyle = ['#ff5fa2', '#ffc94d', '#5fc4ff', '#b98fff', '#4fd8b8', '#ff9d2e'][i % 6];
      c.fillRect(-7, -4, 14, 8);
      c.restore();
    }
  },
};
