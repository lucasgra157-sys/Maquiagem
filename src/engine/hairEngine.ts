import { TAU, ell, mix, rgba, rr, starPath, h2 } from './utils';
import { ProductLibrary } from './library';
import type { DollRenderState } from './faceEngine';

interface HairColorResolved {
  base: string;
  dark: string;
  light: string;
  rainbow?: boolean;
  cottonCandy?: boolean;
  fire?: boolean;
  ice?: boolean;
  galaxy?: boolean;
  mixK: number;
}

export const HairEngine = {
  colors(st: DollRenderState): HairColorResolved {
    const target = ProductLibrary.hairColors[st.hairColorTarget] || ProductLibrary.hairColors.castanho;
    const ch = ProductLibrary.chars[st.char] || ProductLibrary.chars.mia;
    const nat = ProductLibrary.hairColors[ch.hair] || ProductLibrary.hairColors.castanho;
    const k = st.hairColorMix;
    if (
      (target.rainbow || target.cottonCandy || target.fire || target.ice || target.galaxy) &&
      k > 0.5
    ) {
      return { ...target, mixK: k };
    }
    return {
      base: mix(nat.base, target.base, k),
      dark: mix(nat.dark, target.dark, k),
      light: mix(nat.light, target.light, k),
      rainbow: Boolean(target.rainbow && k > 0.5),
      cottonCandy: Boolean(target.cottonCandy && k > 0.5),
      fire: Boolean(target.fire && k > 0.5),
      ice: Boolean(target.ice && k > 0.5),
      galaxy: Boolean(target.galaxy && k > 0.5),
      mixK: k,
    };
  },
  fillStyle(c: CanvasRenderingContext2D, col: HairColorResolved, y0: number, y1: number) {
    if (col.rainbow) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#ff6fae');
      g.addColorStop(0.28, '#ffc94d');
      g.addColorStop(0.55, '#4fd8b8');
      g.addColorStop(0.78, '#5fc4ff');
      g.addColorStop(1, '#9b5de5');
      return g;
    }
    if (col.cottonCandy) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#ffe0f2');
      g.addColorStop(0.45, '#ff9fd2');
      g.addColorStop(0.78, '#b99cff');
      g.addColorStop(1, '#75b8ff');
      return g;
    }
    if (col.fire) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#a31621');
      g.addColorStop(0.45, '#ff5400');
      g.addColorStop(0.8, '#ffbd00');
      g.addColorStop(1, '#fff275');
      return g;
    }
    if (col.ice) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, '#b8ecff');
      g.addColorStop(1, '#5b9cd6');
      return g;
    }
    if (col.galaxy) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#1c0f3d');
      g.addColorStop(0.45, '#4b2991');
      g.addColorStop(0.8, '#9b5de5');
      g.addColorStop(1, '#3f8fd6');
      return g;
    }
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, col.light);
    g.addColorStop(0.35, col.base);
    g.addColorStop(1, col.dark);
    return g;
  },
  backMass(
    c: CanvasRenderingContext2D,
    _col: HairColorResolved,
    hem: number,
    amp: number,
    sway: number,
    wide?: number
  ) {
    const w = wide || 0;
    c.beginPath();
    c.moveTo(255 - w, 700);
    c.bezierCurveTo(238 - w, 516, 380, 412, 540, 412);
    c.bezierCurveTo(700, 412, 842 + w, 516, 825 + w, 700);
    c.bezierCurveTo(
      858 + w + amp * Math.sin(sway),
      900,
      872 + w + amp * Math.sin(sway + 1.2),
      1100,
      846 + w,
      hem - 60
    );
    const n = 5;
    for (let i = 0; i < n; i++) {
      const x1 = 846 + w - ((i + 0.5) * (592 + 2 * w)) / n;
      const x2 = 846 + w - ((i + 1) * (592 + 2 * w)) / n;
      const dip = hem + (i % 2 ? -26 : 22) + Math.sin(sway + i) * 10;
      c.quadraticCurveTo(x1, dip, x2, hem - 40 + Math.sin(sway * 1.3 + i) * 8);
    }
    c.bezierCurveTo(
      208 - w - amp * Math.sin(sway + 1.2),
      1100,
      222 - w - amp * Math.sin(sway),
      900,
      255 - w,
      700
    );
    c.closePath();
  },
  slimCap(c: CanvasRenderingContext2D) {
    c.beginPath();
    c.moveTo(252, 720);
    c.bezierCurveTo(236, 514, 380, 408, 540, 408);
    c.bezierCurveTo(700, 408, 844, 514, 828, 720);
    c.bezierCurveTo(838, 860, 820, 980, 780, 1040);
    c.quadraticCurveTo(540, 1090, 300, 1040);
    c.bezierCurveTo(260, 980, 242, 860, 252, 720);
    c.closePath();
  },
  strandLines(c: CanvasRenderingContext2D, hem: number, sway: number, n: number) {
    c.strokeStyle = rgba('#000000', 0.14);
    c.lineWidth = 5;
    c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const f = (i + 1) / (n + 1);
      const x0 = 300 + f * 480;
      c.beginPath();
      c.moveTo(x0, 470 + Math.abs(f - 0.5) * 60);
      c.bezierCurveTo(
        x0 + (f - 0.5) * 160,
        760,
        x0 + (f - 0.5) * 230 + Math.sin(sway + i) * 14,
        1050,
        x0 + (f - 0.5) * 260 + Math.sin(sway + i) * 20,
        hem - 50
      );
      c.stroke();
    }
    c.strokeStyle = rgba('#ffffff', 0.3);
    c.lineWidth = 17;
    c.beginPath();
    c.moveTo(340, 560);
    c.quadraticCurveTo(540, 470, 740, 560);
    c.stroke();
  },
  braid(
    c: CanvasRenderingContext2D,
    col: HairColorResolved,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    n: number,
    rx: number,
    beadCol?: string
  ) {
    const dx = (x1 - x0) / n;
    const dy = (y1 - y0) / n;
    for (let i = 0; i < n; i++) {
      const px = x0 + dx * (i + 0.5);
      const py = y0 + dy * (i + 0.5);
      const ang = Math.atan2(dy, dx);
      c.save();
      c.translate(px, py);
      c.rotate(ang);
      c.fillStyle = i % 2 ? col.base : col.light;
      c.strokeStyle = rgba('#000000', 0.16);
      c.lineWidth = 3;
      ell(c, 0, -rx * 0.32, rx * 0.86, rx * 0.62);
      c.fill();
      c.stroke();
      c.fillStyle = i % 2 ? col.light : col.base;
      ell(c, 0, rx * 0.32, rx * 0.86, rx * 0.62);
      c.fill();
      c.stroke();
      c.restore();
    }
    c.fillStyle = col.dark;
    ell(c, x1, y1 + 8, rx * 0.5, rx * 0.7);
    c.fill();
    c.fillStyle = beadCol || '#ffc94d';
    ell(c, x1, y1 - 4, rx * 0.44, rx * 0.3);
    c.fill();
  },
  drawBack(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    const style = st.hairStyle;
    let col = this.colors(st);
    // Estilos temáticos aplicam paleta especial se estiver usando cor padrão/combinando
    if (style === 'cabeloArcoiris') col = { ...ProductLibrary.hairColors.degrade, mixK: 1 };
    if (style === 'cabeloGalaxia') col = { ...ProductLibrary.hairColors.galaxia, mixK: 1 };
    if (style === 'cabeloAlgodaoDoce') col = { ...ProductLibrary.hairColors.algodaoDoce, mixK: 1 };
    if (style === 'cabeloFogo') col = { ...ProductLibrary.hairColors.fogo, mixK: 1 };
    if (style === 'cabeloGelo') col = { ...ProductLibrary.hairColors.gelo, mixK: 1 };

    const sway = Math.sin(t * 1.25) * (0.5 + st.hairSwayBoost) * 14;
    const fill = (y0: number, y1: number) => this.fillStyle(c, col, y0, y1);
    c.save();
    switch (style) {
      case 'natural':
        this.backMass(c, col, 1240, 10, sway * 0.6, 0);
        c.fillStyle = fill(410, 1240);
        c.fill();
        this.strandLines(c, 1240, sway * 0.6, 5);
        break;
      case 'bobChic':
        c.beginPath();
        c.moveTo(250, 710);
        c.bezierCurveTo(234, 514, 380, 408, 540, 408);
        c.bezierCurveTo(700, 408, 846, 514, 830, 710);
        c.bezierCurveTo(852, 870, 826, 1020, 742, 1094);
        c.quadraticCurveTo(540, 1136, 338, 1094);
        c.bezierCurveTo(254, 1020, 228, 870, 250, 710);
        c.closePath();
        c.fillStyle = fill(408, 1130);
        c.fill();
        c.strokeStyle = rgba('#ffffff', 0.34);
        c.lineWidth = 15;
        c.beginPath();
        c.moveTo(340, 560);
        c.quadraticCurveTo(540, 470, 740, 560);
        c.stroke();
        break;
      case 'longoLiso':
      case 'franjaCortina':
      case 'franja':
        this.backMass(c, col, 1490, 6, sway * 0.5, 4);
        c.fillStyle = fill(410, 1490);
        c.fill();
        this.strandLines(c, 1490, sway * 0.5, 6);
        break;
      case 'cabeloArcoiris':
        this.backMass(c, col, 1520, 32, sway, 20);
        c.fillStyle = fill(410, 1520);
        c.fill();
        this.strandLines(c, 1520, sway, 6);
        break;
      case 'cabeloGalaxia':
        this.backMass(c, col, 1500, 28, sway * 0.8, 16);
        c.fillStyle = fill(410, 1500);
        c.fill();
        for (let i = 0; i < 22; i++) {
          const sx = 260 + h2(i, 19) * 560;
          const sy = 480 + h2(i, 29) * 900;
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.8 + i));
          c.fillStyle = rgba('#fff5bd', tw * 0.9);
          starPath(c, sx, sy, 3 + h2(i, 3) * 4, 4, 0.4);
          c.fill();
        }
        break;
      case 'cabeloAlgodaoDoce':
        this.backMass(c, col, 1460, 34, sway, 30);
        c.fillStyle = fill(410, 1460);
        c.fill();
        [
          [260, 960, 64],
          [820, 960, 64],
          [290, 1220, 74],
          [790, 1220, 74],
        ].forEach(([cx, cy, cr]) => {
          c.fillStyle = fill(cy - 100, cy + 100);
          ell(c, cx, cy, cr, cr * 0.9);
          c.fill();
        });
        this.strandLines(c, 1460, sway, 5);
        break;
      case 'cabeloFogo':
        this.backMass(c, col, 1520, 48, sway * 1.2, 22);
        c.fillStyle = fill(410, 1520);
        c.fill();
        // pontas flamejantes
        for (let i = 0; i < 6; i++) {
          const fx = 280 + i * 104;
          c.fillStyle = '#ffbd00';
          c.beginPath();
          c.moveTo(fx - 34, 1440);
          c.quadraticCurveTo(fx + Math.sin(t * 4 + i) * 18, 1570, fx + 34, 1440);
          c.closePath();
          c.fill();
        }
        this.strandLines(c, 1520, sway * 1.2, 6);
        break;
      case 'cabeloGelo':
        this.backMass(c, col, 1480, 16, sway * 0.6, 12);
        c.fillStyle = fill(410, 1480);
        c.fill();
        for (let i = 0; i < 16; i++) {
          const sx = 280 + h2(i, 41) * 520;
          const sy = 500 + h2(i, 43) * 860;
          c.fillStyle = rgba('#ffffff', 0.85);
          starPath(c, sx, sy, 6, 6, 0.35);
          c.fill();
        }
        this.strandLines(c, 1480, sway * 0.6, 5);
        break;
      case 'cabeloFlores':
        this.backMass(c, col, 1480, 32, sway * 0.9, 14);
        c.fillStyle = fill(410, 1480);
        c.fill();
        this.strandLines(c, 1480, sway * 0.9, 6);
        [
          [290, 920, '#ff8fc7'],
          [790, 940, '#ffc94d'],
          [270, 1180, '#b98fff'],
          [810, 1200, '#ff5fa2'],
        ].forEach(([fx, fy, fc]) => {
          for (let k = 0; k < 5; k++) {
            const a = (k / 5) * TAU;
            c.fillStyle = fc as string;
            ell(c, (fx as number) + Math.cos(a) * 18, (fy as number) + Math.sin(a) * 18, 13, 13);
            c.fill();
          }
          c.fillStyle = '#fff3c4';
          ell(c, fx as number, fy as number, 9, 9);
          c.fill();
        });
        break;
      case 'cabeloEstrelas':
        this.backMass(c, col, 1500, 30, sway, 16);
        c.fillStyle = fill(410, 1500);
        c.fill();
        this.strandLines(c, 1500, sway, 6);
        for (let i = 0; i < 14; i++) {
          const sx = 270 + h2(i, 71) * 540;
          const sy = 500 + h2(i, 73) * 860;
          c.fillStyle = '#ffc94d';
          starPath(c, sx, sy, 9, 5, 0.45);
          c.fill();
        }
        break;
      case 'moicanoFofo': {
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        // puffs fofos centrais em moicano
        [
          [540, 366, 94, 86],
          [490, 424, 72, 68],
          [590, 424, 72, 68],
          [540, 294, 76, 72],
        ].forEach(([px, py, rx, ry], i) => {
          c.fillStyle = i % 2 ? col.light : col.base;
          ell(c, px, py, rx, ry);
          c.fill();
        });
        break;
      }
      case 'trancinhasColoridas': {
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        const beads = ['#ff5fa2', '#ffc94d', '#5fc4ff', '#4fd8b8', '#b98fff', '#ff9d2e'];
        [
          [264, 820, 232, 1390, 0],
          [316, 860, 286, 1430, 1],
          [368, 920, 344, 1410, 2],
          [712, 920, 736, 1410, 3],
          [764, 860, 794, 1430, 4],
          [816, 820, 848, 1390, 5],
        ].forEach(([x0, y0, x1, y1, bi]) => {
          this.braid(c, col, x0, y0, x1 + sway * 0.4, y1, 8, 22, beads[bi]);
        });
        break;
      }
      case 'ondasSereia':
        this.backMass(c, col, 1560, 56, sway * 1.1, 34);
        c.fillStyle = fill(410, 1560);
        c.fill();
        this.strandLines(c, 1560, sway * 1.1, 7);
        c.strokeStyle = rgba('#ffffff', 0.42);
        c.lineWidth = 11;
        for (let i = 0; i < 3; i++) {
          const yy = 860 + i * 210;
          c.beginPath();
          c.moveTo(240, yy);
          c.quadraticCurveTo(280, yy + 70, 250, yy + 140);
          c.stroke();
          c.beginPath();
          c.moveTo(840, yy);
          c.quadraticCurveTo(800, yy + 70, 830, yy + 140);
          c.stroke();
        }
        break;
      case 'cachos':
        this.backMass(c, col, 1460, 30, sway, 52);
        c.fillStyle = fill(410, 1460);
        c.fill();
        [
          [212, 880],
          [196, 1080],
          [224, 1270],
          [868, 880],
          [884, 1080],
          [856, 1270],
          [300, 1440],
          [450, 1478],
          [630, 1478],
          [780, 1440],
        ].forEach((p, i) => {
          ell(c, p[0] + Math.sin(sway + i) * 6, p[1], 58, 54);
          c.fill();
        });
        c.strokeStyle = rgba('#ffffff', 0.3);
        c.lineWidth = 16;
        c.beginPath();
        c.moveTo(340, 560);
        c.quadraticCurveTo(540, 470, 740, 560);
        c.stroke();
        break;
      case 'afroPuff': {
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        const puffFill = fill(220, 540);
        c.fillStyle = puffFill;
        ell(c, 540, 344, 168, 136);
        c.fill();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU;
          c.fillStyle = i % 2 ? col.base : col.dark;
          ell(c, 540 + Math.cos(a) * 144, 344 + Math.sin(a) * 112, 44, 42);
          c.fill();
        }
        c.fillStyle = puffFill;
        ell(c, 540, 344, 132, 104);
        c.fill();
        c.fillStyle = '#ffc94d';
        rr(c, 448, 446, 184, 22, 11);
        c.fill();
        break;
      }
      case 'rabo':
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        c.beginPath();
        c.moveTo(672, 470);
        c.bezierCurveTo(880, 520, 908 + sway * 1.6, 820, 838 + sway * 2, 1160);
        c.bezierCurveTo(806 + sway * 2, 1360, 760 + sway * 2.4, 1480, 700 + sway * 2.6, 1530);
        c.bezierCurveTo(668, 1360, 700, 1100, 694, 860);
        c.bezierCurveTo(688, 650, 660, 540, 626, 502);
        c.closePath();
        c.fillStyle = fill(440, 1530);
        c.fill();
        c.fillStyle = '#ffc94d';
        ell(c, 668, 492, 26, 20);
        c.fill();
        break;
      case 'coque':
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        c.fillStyle = fill(300, 500);
        ell(c, 540, 392, 96, 90);
        c.fill();
        c.fillStyle = '#ff8fc7';
        ell(c, 540, 472, 52, 16);
        c.fill();
        break;
      case 'coqueLaco':
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        c.fillStyle = fill(300, 480);
        c.beginPath();
        c.moveTo(540, 412);
        c.bezierCurveTo(400, 300, 380, 470, 520, 444);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(540, 412);
        c.bezierCurveTo(680, 300, 700, 470, 560, 444);
        c.closePath();
        c.fill();
        c.fillStyle = col.dark;
        rr(c, 514, 396, 52, 54, 20);
        c.fill();
        break;
      case 'doisCoques':
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        [
          [368, 436],
          [712, 436],
        ].forEach((p) => {
          c.fillStyle = fill(340, 520);
          ell(c, p[0], p[1], 76, 72);
          c.fill();
          c.fillStyle = '#ffc94d';
          ell(c, p[0], p[1] + 66, 34, 12);
          c.fill();
        });
        break;
      case 'trancaLateral':
      case 'trancaUnica':
        this.backMass(c, col, 1180, 10, sway * 0.5, 0);
        c.fillStyle = fill(410, 1180);
        c.fill();
        this.braid(c, col, 660, 1000, 610 + sway, 1500, 8, 46);
        this.strandLines(c, 1180, sway * 0.5, 4);
        break;
      case 'trancaCoroa':
        this.backMass(c, col, 1390, 26, sway * 0.7, 10);
        c.fillStyle = fill(410, 1390);
        c.fill();
        this.strandLines(c, 1390, sway * 0.7, 5);
        break;
      case 'mariaChiquinhas':
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        [
          [300, 640, -1],
          [780, 640, 1],
        ].forEach(([px, py, s]) => {
          c.beginPath();
          c.moveTo(px, py);
          c.bezierCurveTo(px + s * 120, py + 90, px + s * 140 + sway * s, py + 420, px + s * 70 + sway * 1.6 * s, py + 720);
          c.bezierCurveTo(px + s * 30, py + 760, px - s * 30, py + 740, px - s * 44, py + 680);
          c.bezierCurveTo(px - s * 20, py + 420, px - s * 30, py + 180, px - s * 40, py + 40);
          c.closePath();
          c.fillStyle = fill(py, py + 760);
          c.fill();
          c.fillStyle = '#ff5fa2';
          ell(c, px, py + 16, 26, 20);
          c.fill();
        });
        break;
      case 'ondasFesta':
      default:
        this.backMass(c, col, 1520, 58, sway * 1.2, 26);
        c.fillStyle = fill(410, 1520);
        c.fill();
        this.strandLines(c, 1520, sway * 1.2, 7);
        break;
    }
    c.restore();
  },
  drawFront(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    const style = st.hairStyle;
    let col = this.colors(st);
    if (style === 'cabeloArcoiris') col = { ...ProductLibrary.hairColors.degrade, mixK: 1 };
    if (style === 'cabeloGalaxia') col = { ...ProductLibrary.hairColors.galaxia, mixK: 1 };
    if (style === 'cabeloAlgodaoDoce') col = { ...ProductLibrary.hairColors.algodaoDoce, mixK: 1 };
    if (style === 'cabeloFogo') col = { ...ProductLibrary.hairColors.fogo, mixK: 1 };
    if (style === 'cabeloGelo') col = { ...ProductLibrary.hairColors.gelo, mixK: 1 };

    const sway = Math.sin(t * 1.25 + 1) * 6 * (0.5 + st.hairSwayBoost);
    const fill = this.fillStyle(c, col, 430, 1160);
    const updo = ['coque', 'coqueLaco', 'doisCoques', 'rabo', 'afroPuff', 'moicanoFofo'].includes(style);
    c.save();
    c.beginPath();
    c.moveTo(256, 724);
    c.bezierCurveTo(266, 548, 382, 462, 540, 460);
    c.bezierCurveTo(698, 462, 814, 548, 824, 724);
    if (style === 'franja') {
      c.lineTo(806, 690);
      for (let i = 0; i < 6; i++) {
        const x = 806 - ((i + 1) * 548) / 6;
        c.quadraticCurveTo(x + 548 / 12, 706, x, 688);
      }
      c.lineTo(256, 724);
    } else if (style === 'franjaCortina') {
      c.bezierCurveTo(806, 760, 760, 780, 708, 740);
      c.quadraticCurveTo(620, 660, 540, 570);
      c.quadraticCurveTo(460, 660, 372, 740);
      c.bezierCurveTo(320, 780, 274, 760, 256, 724);
    } else {
      c.bezierCurveTo(788, 652, 748, 634, 700, 686);
      c.bezierCurveTo(664, 616, 606, 614, 560, 682);
      c.bezierCurveTo(520, 614, 462, 616, 420, 686);
      c.bezierCurveTo(380, 634, 318, 652, 256, 724);
    }
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = rgba('#ffffff', 0.35);
    c.lineWidth = 11;
    c.beginPath();
    c.moveTo(360, 540);
    c.quadraticCurveTo(540, 478, 720, 540);
    c.stroke();

    if (style === 'trancaCoroa') {
      this.braid(c, col, 304, 622, 540, 514, 6, 22);
      this.braid(c, col, 540, 514, 776, 622, 6, 22);
    }

    if (style === 'cabeloFlores') {
      [
        [370, 520, '#ff8fc7'],
        [450, 488, '#ffc94d'],
        [630, 488, '#b98fff'],
        [710, 520, '#58d6a3'],
      ].forEach(([fx, fy, fc]) => {
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * TAU;
          c.fillStyle = fc as string;
          ell(c, (fx as number) + Math.cos(a) * 12, (fy as number) + Math.sin(a) * 12, 9, 9);
          c.fill();
        }
        c.fillStyle = '#fff3c4';
        ell(c, fx as number, fy as number, 6, 6);
        c.fill();
      });
    }

    if (style === 'cabeloEstrelas') {
      [
        [380, 520],
        [480, 486],
        [600, 486],
        [700, 520],
      ].forEach(([sx, sy]) => {
        c.fillStyle = '#ffc94d';
        starPath(c, sx, sy, 12, 5, 0.45);
        c.fill();
      });
    }

    if (style === 'afroPuff' || style === 'moicanoFofo') {
      c.strokeStyle = col.dark;
      c.lineWidth = 5;
      c.lineCap = 'round';
      [
        [340, 660, -1],
        [400, 628, -1],
        [680, 628, 1],
        [740, 660, 1],
      ].forEach(([bx, by, s]) => {
        c.beginPath();
        c.moveTo(bx, by);
        c.quadraticCurveTo(bx + s * 16, by + 18, bx + s * 6, by + 26);
        c.stroke();
      });
    } else {
      const lockLen =
        style === 'bobChic' ? 1050 : updo ? 940 : style === 'natural' ? 1120 : 1170;
      [
        [256, -1],
        [824, 1],
      ].forEach(([px, s]) => {
        c.beginPath();
        c.moveTo(px, 690);
        c.bezierCurveTo(
          px - 26 * s,
          800,
          px - 20 * s + sway * s,
          980,
          px + 6 * s + sway * 1.4 * s,
          lockLen
        );
        c.quadraticCurveTo(px + 22 * s, lockLen + 34, px + 40 * s, lockLen - 16);
        c.bezierCurveTo(px + 34 * s, 980, px + 34 * s, 820, px + 58 * s, 736);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      });
    }
    c.restore();
  },
};
