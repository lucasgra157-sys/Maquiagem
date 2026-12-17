import { TAU, ell, mix, rgba, rr } from './utils';
import { ProductLibrary } from './library';
import type { DollRenderState } from './faceEngine';

interface HairColorResolved {
  base: string;
  dark: string;
  light: string;
  rainbow?: boolean;
  cottonCandy?: boolean;
  mixK: number;
}

export const HairEngine = {
  colors(st: DollRenderState): HairColorResolved {
    const target = ProductLibrary.hairColors[st.hairColorTarget] || ProductLibrary.hairColors.castanho;
    const ch = ProductLibrary.chars[st.char] || ProductLibrary.chars.mia;
    const nat = ProductLibrary.hairColors[ch.hair] || ProductLibrary.hairColors.castanho;
    const k = st.hairColorMix;
    if ((target.rainbow || target.cottonCandy) && k > 0.5) return { ...target, mixK: k };
    return {
      base: mix(nat.base, target.base, k),
      dark: mix(nat.dark, target.dark, k),
      light: mix(nat.light, target.light, k),
      rainbow: Boolean(target.rainbow && k > 0.5),
      cottonCandy: Boolean(target.cottonCandy && k > 0.5),
      mixK: k,
    };
  },
  fillStyle(c: CanvasRenderingContext2D, col: HairColorResolved, y0: number, y1: number) {
    if (col.rainbow) {
      const g = c.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#ff8fc0');
      g.addColorStop(0.4, '#b98fff');
      g.addColorStop(0.75, '#5fc4ff');
      g.addColorStop(1, '#4fd8b8');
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
    rx: number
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
    c.fillStyle = '#ffc94d';
    ell(c, x1, y1 - 4, rx * 0.42, rx * 0.28);
    c.fill();
  },
  drawBack(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    const style = st.hairStyle;
    const col = this.colors(st);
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
        c.strokeStyle = rgba('#000000', 0.14);
        c.lineWidth = 4.5;
        c.beginPath();
        c.moveTo(310, 740);
        c.quadraticCurveTo(290, 960, 360, 1085);
        c.stroke();
        c.beginPath();
        c.moveTo(770, 740);
        c.quadraticCurveTo(790, 960, 720, 1085);
        c.stroke();
        c.strokeStyle = rgba('#ffffff', 0.34);
        c.lineWidth = 15;
        c.beginPath();
        c.moveTo(340, 560);
        c.quadraticCurveTo(540, 470, 740, 560);
        c.stroke();
        break;
      case 'longoLiso':
      case 'franjaCortina':
        this.backMass(c, col, 1500, 6, sway * 0.5, 6);
        c.fillStyle = fill(410, 1500);
        c.fill();
        this.strandLines(c, 1500, sway * 0.5, 6);
        break;
      case 'longoOndulado':
        this.backMass(c, col, 1480, 42, sway, 16);
        c.fillStyle = fill(410, 1480);
        c.fill();
        this.strandLines(c, 1480, sway, 6);
        break;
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
      case 'ondasSuaves':
        this.backMass(c, col, 1430, 24, sway * 0.8, 8);
        c.fillStyle = fill(410, 1430);
        c.fill();
        this.strandLines(c, 1430, sway * 0.8, 6);
        break;
      case 'cachos': {
        this.backMass(c, col, 1460, 30, sway, 52);
        c.fillStyle = fill(410, 1460);
        c.fill();
        c.fillStyle = fill(410, 1460);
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
        c.strokeStyle = rgba('#000000', 0.15);
        c.lineWidth = 5;
        [
          [250, 1000],
          [830, 1000],
          [380, 1350],
          [700, 1350],
        ].forEach((p) => {
          c.beginPath();
          for (let a = 0; a < TAU * 1.8; a += 0.3) {
            const r = 6 + a * 5;
            c.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r);
          }
          c.stroke();
        });
        c.strokeStyle = rgba('#ffffff', 0.3);
        c.lineWidth = 16;
        c.beginPath();
        c.moveTo(340, 560);
        c.quadraticCurveTo(540, 470, 740, 560);
        c.stroke();
        break;
      }
      case 'afroPuff': {
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        // puffs altos volumosos com textura cacheada
        const puffFill = fill(220, 540);
        c.fillStyle = puffFill;
        ell(c, 540, 344, 168, 136);
        c.fill();
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU;
          const px = 540 + Math.cos(a) * 144;
          const py = 344 + Math.sin(a) * 112;
          c.fillStyle = i % 2 ? col.base : col.dark;
          ell(c, px, py, 44, 42);
          c.fill();
        }
        c.fillStyle = puffFill;
        ell(c, 540, 344, 132, 104);
        c.fill();
        // faixa dourada na base do puff
        c.fillStyle = '#ffc94d';
        rr(c, 448, 446, 184, 22, 11);
        c.fill();
        c.strokeStyle = rgba('#ffffff', 0.25);
        c.lineWidth = 12;
        c.beginPath();
        c.moveTo(370, 540);
        c.quadraticCurveTo(540, 472, 710, 540);
        c.stroke();
        break;
      }
      case 'franja':
        this.backMass(c, col, 1490, 6, sway * 0.5, 4);
        c.fillStyle = fill(410, 1490);
        c.fill();
        this.strandLines(c, 1490, sway * 0.5, 6);
        break;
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
        c.strokeStyle = rgba('#000000', 0.14);
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(700, 520);
        c.bezierCurveTo(830 + sway, 800, 790 + sway * 2, 1150, 720 + sway * 2.4, 1440);
        c.stroke();
        c.fillStyle = '#ffc94d';
        ell(c, 668, 492, 26, 20);
        c.fill();
        c.strokeStyle = rgba('#ffffff', 0.3);
        c.lineWidth = 14;
        c.beginPath();
        c.moveTo(340, 560);
        c.quadraticCurveTo(540, 470, 740, 560);
        c.stroke();
        break;
      case 'coque':
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        c.fillStyle = fill(300, 500);
        ell(c, 540, 392, 96, 90);
        c.fill();
        c.strokeStyle = rgba('#000000', 0.16);
        c.lineWidth = 5;
        c.beginPath();
        for (let a = 0; a < TAU * 1.6; a += 0.3) {
          const r = 10 + a * 11;
          c.lineTo(540 + Math.cos(a) * r, 392 + Math.sin(a) * r * 0.9);
        }
        c.stroke();
        c.fillStyle = '#ff8fc7';
        ell(c, 540, 472, 52, 16);
        c.fill();
        c.strokeStyle = rgba('#ffffff', 0.3);
        c.lineWidth = 13;
        c.beginPath();
        c.moveTo(350, 555);
        c.quadraticCurveTo(540, 468, 730, 555);
        c.stroke();
        break;
      case 'coqueLaco': {
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        const bf = fill(300, 480);
        c.fillStyle = bf;
        c.strokeStyle = rgba('#000000', 0.16);
        c.lineWidth = 4;
        // orelhas do laço de cabelo
        c.beginPath();
        c.moveTo(540, 412);
        c.bezierCurveTo(400, 300, 380, 470, 520, 444);
        c.closePath();
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(540, 412);
        c.bezierCurveTo(680, 300, 700, 470, 560, 444);
        c.closePath();
        c.fill();
        c.stroke();
        // nó central
        c.fillStyle = col.dark;
        rr(c, 514, 396, 52, 54, 20);
        c.fill();
        c.strokeStyle = rgba('#ffffff', 0.32);
        c.lineWidth = 13;
        c.beginPath();
        c.moveTo(350, 555);
        c.quadraticCurveTo(540, 468, 730, 555);
        c.stroke();
        break;
      }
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
          c.strokeStyle = rgba('#000000', 0.16);
          c.lineWidth = 4.5;
          c.beginPath();
          for (let a = 0; a < TAU * 1.5; a += 0.35) {
            const r = 8 + a * 8;
            c.lineTo(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.9);
          }
          c.stroke();
          c.fillStyle = '#ffc94d';
          ell(c, p[0], p[1] + 66, 34, 12);
          c.fill();
        });
        c.strokeStyle = rgba('#ffffff', 0.3);
        c.lineWidth = 13;
        c.beginPath();
        c.moveTo(360, 560);
        c.quadraticCurveTo(540, 478, 720, 560);
        c.stroke();
        break;
      case 'trancasLaterais':
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        this.braid(c, col, 286, 900, 306 + sway * 0.5, 1420, 7, 36);
        this.braid(c, col, 794, 900, 774 - sway * 0.5, 1420, 7, 36);
        c.strokeStyle = rgba('#ffffff', 0.3);
        c.lineWidth = 13;
        c.beginPath();
        c.moveTo(350, 555);
        c.quadraticCurveTo(540, 468, 730, 555);
        c.stroke();
        break;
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
        c.strokeStyle = rgba('#ffffff', 0.3);
        c.lineWidth = 13;
        c.beginPath();
        c.moveTo(350, 555);
        c.quadraticCurveTo(540, 468, 730, 555);
        c.stroke();
        break;
      case 'coqueTrancas':
        this.slimCap(c);
        c.fillStyle = fill(408, 1090);
        c.fill();
        c.fillStyle = fill(300, 500);
        ell(c, 540, 392, 92, 86);
        c.fill();
        this.braid(c, col, 462, 432, 618, 432, 5, 22);
        this.braid(c, col, 296, 860, 310, 1160, 5, 22);
        this.braid(c, col, 784, 860, 770, 1160, 5, 22);
        c.fillStyle = '#ffc94d';
        ell(c, 540, 470, 50, 14);
        c.fill();
        c.strokeStyle = rgba('#ffffff', 0.3);
        c.lineWidth = 13;
        c.beginPath();
        c.moveTo(350, 555);
        c.quadraticCurveTo(540, 468, 730, 555);
        c.stroke();
        break;
      case 'meioPreso':
        this.backMass(c, col, 1450, 34, sway, 10);
        c.fillStyle = fill(410, 1450);
        c.fill();
        c.fillStyle = fill(360, 500);
        ell(c, 540, 428, 60, 56);
        c.fill();
        c.fillStyle = '#ff8fc7';
        ell(c, 540, 478, 34, 11);
        c.fill();
        this.strandLines(c, 1450, sway, 6);
        break;
      case 'ondasFesta':
        this.backMass(c, col, 1520, 58, sway * 1.2, 26);
        c.fillStyle = fill(410, 1520);
        c.fill();
        this.strandLines(c, 1520, sway * 1.2, 7);
        c.strokeStyle = rgba('#ffffff', 0.4);
        c.lineWidth = 10;
        c.beginPath();
        c.moveTo(280, 860);
        c.bezierCurveTo(340, 980, 260, 1120, 330, 1280);
        c.stroke();
        c.beginPath();
        c.moveTo(800, 860);
        c.bezierCurveTo(740, 980, 820, 1120, 750, 1280);
        c.stroke();
        break;
    }
    c.restore();
  },
  drawFront(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    const style = st.hairStyle;
    const col = this.colors(st);
    const sway = Math.sin(t * 1.25 + 1) * 6 * (0.5 + st.hairSwayBoost);
    const fill = this.fillStyle(c, col, 430, 1160);
    const updo = ['coque', 'coqueLaco', 'doisCoques', 'coqueTrancas', 'rabo', 'afroPuff'].includes(style);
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
      // Franja cortina aberta ao meio emoldurando as maçãs do rosto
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
    c.strokeStyle = rgba('#000000', 0.12);
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(540, 470);
    c.quadraticCurveTo(500, 560, 470, 650);
    c.stroke();
    c.beginPath();
    c.moveTo(600, 480);
    c.quadraticCurveTo(640, 560, 660, 640);
    c.stroke();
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

    if (style === 'afroPuff') {
      // baby hairs suaves na testa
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
