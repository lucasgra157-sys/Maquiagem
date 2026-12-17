import { TAU, ell, rr, starPath, heartPath, mix, rgba, soft, h2 } from './utils';

export const SceneManager = {
  cache: {} as Record<string, HTMLCanvasElement>,
  pal(id: string) {
    switch (id) {
      case 'princesa':
        return {
          wallTop: '#fff0dc',
          wallBot: '#ffe3c2',
          frame: '#ffc94d',
          frame2: '#e8a020',
          glassTop: '#fff8ec',
          glassBot: '#ffeccc',
          counter: '#f7c98a',
          counter2: '#e8a95f',
          bulb: '#fff3c4',
          accent: '#e8a020',
        };
      case 'estudio':
        return {
          wallTop: '#3f2f66',
          wallBot: '#2a4a7a',
          frame: '#5fc4ff',
          frame2: '#8f5fe8',
          glassTop: '#4a3f7a',
          glassBot: '#33549a',
          counter: '#3a2f5f',
          counter2: '#2a2050',
          bulb: '#a0e8ff',
          accent: '#5fc4ff',
        };
      case 'magico':
        return {
          wallTop: '#2a1a4a',
          wallBot: '#4a2a6e',
          frame: '#b98fff',
          frame2: '#8f5fe8',
          glassTop: '#3a2a5e',
          glassBot: '#54348a',
          counter: '#3a2560',
          counter2: '#2a1a4a',
          bulb: '#ffd7f5',
          accent: '#b98fff',
        };
      case 'jardim':
        return {
          wallTop: '#e6f9ef',
          wallBot: '#c6edd9',
          frame: '#8cd9a8',
          frame2: '#4fb884',
          glassTop: '#f2fff8',
          glassBot: '#d9f5e6',
          counter: '#b6e3c6',
          counter2: '#82c79d',
          bulb: '#fff6cc',
          accent: '#4fd8b8',
        };
      case 'passarela':
        return {
          wallTop: '#24132e',
          wallBot: '#4a1b45',
          frame: '#ffc94d',
          frame2: '#ff5fa2',
          glassTop: '#381e47',
          glassBot: '#592356',
          counter: '#361942',
          counter2: '#210c2b',
          bulb: '#fff4d6',
          accent: '#ffc94d',
        };
      case 'rosa':
      default:
        return {
          wallTop: '#ffd9ea',
          wallBot: '#ffc1dc',
          frame: '#ffffff',
          frame2: '#ff8fc7',
          glassTop: '#fff0f7',
          glassBot: '#ffd9ec',
          counter: '#ffb1d4',
          counter2: '#ff8fc7',
          bulb: '#ffe9a0',
          accent: '#ff5fa2',
        };
    }
  },
  staticLayer(id: string) {
    if (this.cache[id]) return this.cache[id];
    const cv = document.createElement('canvas');
    cv.width = 1080;
    cv.height = 1920;
    const c = cv.getContext('2d')!;
    const P = this.pal(id);
    const wg = c.createLinearGradient(0, 0, 0, 1920);
    wg.addColorStop(0, P.wallTop);
    wg.addColorStop(1, P.wallBot);
    c.fillStyle = wg;
    c.fillRect(0, 0, 1080, 1920);

    c.fillStyle =
      id === 'magico' || id === 'estudio' || id === 'passarela'
        ? 'rgba(255,255,255,.06)'
        : 'rgba(255,255,255,.28)';
    for (let yy = 0; yy < 16; yy++)
      for (let xx = 0; xx < 9; xx++) {
        const x = xx * 130 + (yy % 2 ? 65 : 0);
        const y = yy * 120 + 40;
        if (id === 'magico' || id === 'passarela') {
          starPath(c, x, y, 7);
          c.fill();
        } else if (id === 'estudio') {
          c.fillRect(x - 5, y - 5, 10, 10);
        } else if (id === 'jardim') {
          ell(c, x, y, 8, 5);
          c.fill();
        } else {
          heartPath(c, x, y, 9);
          c.fill();
        }
      }

    // espelho
    rr(c, 182, 306, 716, 1330, 330);
    c.fillStyle = P.frame;
    c.fill();
    rr(c, 206, 330, 668, 1282, 310);
    c.fillStyle = P.frame2;
    c.fill();
    const gg = c.createLinearGradient(0, 330, 0, 1612);
    gg.addColorStop(0, P.glassTop);
    gg.addColorStop(1, P.glassBot);
    rr(c, 222, 346, 636, 1250, 296);
    c.fillStyle = gg;
    c.fill();

    if (id === 'princesa') {
      c.strokeStyle = '#ffc94d';
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(430, 318);
      c.quadraticCurveTo(540, 240, 650, 318);
      c.stroke();
      c.fillStyle = '#ffc94d';
      heartPath(c, 540, 258, 26);
      c.fill();
      [
        [0, 1],
        [1080, -1],
      ].forEach(([x0, s]) => {
        const cg = c.createLinearGradient(x0, 0, x0 + s * 220, 0);
        cg.addColorStop(0, '#ff9dc0');
        cg.addColorStop(1, 'rgba(255,157,192,0)');
        c.fillStyle = cg;
        c.beginPath();
        c.moveTo(x0, 0);
        c.quadraticCurveTo(x0 + s * 200, 300, x0 + s * 120, 900);
        c.quadraticCurveTo(x0 + s * 180, 1400, x0 + s * 60, 1920);
        c.lineTo(x0, 1920);
        c.closePath();
        c.fill();
      });
    }
    if (id === 'estudio') {
      c.strokeStyle = 'rgba(95,196,255,.35)';
      c.lineWidth = 4;
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(60 + i * 40, 120);
        c.lineTo(140 + i * 40, 40);
        c.stroke();
        c.beginPath();
        c.moveTo(1020 - i * 40, 120);
        c.lineTo(940 - i * 40, 40);
        c.stroke();
      }
    }
    if (id === 'magico') {
      c.fillStyle = '#fff3c4';
      c.beginPath();
      c.arc(950, 150, 58, 0, TAU);
      c.fill();
      c.fillStyle = P.wallTop;
      c.beginPath();
      c.arc(972, 138, 52, 0, TAU);
      c.fill();
    }
    if (id === 'jardim') {
      // guirlanda de flores e folhas ao redor do topo do espelho
      const flCols = ['#ff8fc7', '#ffc94d', '#b98fff', '#ff5fa2'];
      for (let i = 0; i < 11; i++) {
        const a = Math.PI * (0.08 + (0.84 * i) / 10);
        const fx = 540 + 408 * Math.cos(a);
        const fy = 660 - 380 * Math.sin(a);
        c.fillStyle = '#58c48d';
        ell(c, fx - 18, fy + 10, 20, 10);
        c.fill();
        ell(c, fx + 18, fy + 10, 20, 10);
        c.fill();
        const fc = flCols[i % flCols.length];
        for (let k = 0; k < 5; k++) {
          const ka = (k / 5) * TAU;
          c.fillStyle = fc;
          ell(c, fx + Math.cos(ka) * 14, fy + Math.sin(ka) * 14, 11, 11);
          c.fill();
        }
        c.fillStyle = '#fff3c4';
        ell(c, fx, fy, 8, 8);
        c.fill();
      }
    }
    if (id === 'passarela') {
      // feixes de holofotes no topo
      c.fillStyle = 'rgba(255,201,77,.10)';
      c.beginPath();
      c.moveTo(140, 0);
      c.lineTo(680, 1920);
      c.lineTo(380, 1920);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(940, 0);
      c.lineTo(700, 1920);
      c.lineTo(400, 1920);
      c.closePath();
      c.fill();
    }

    const bottles = ['#ff5fa2', '#ffc94d', '#5fc4ff', '#b98fff', '#4fd8b8', '#ff9d2e'];
    [
      [36, 560],
      [912, 560],
      [36, 830],
      [912, 830],
    ].forEach(([sx, sy], si) => {
      c.fillStyle =
        id === 'estudio' || id === 'magico' || id === 'passarela'
          ? 'rgba(255,255,255,.22)'
          : 'rgba(255,255,255,.75)';
      rr(c, sx, sy + 92, 132, 14, 7);
      c.fill();
      for (let i = 0; i < 3; i++) {
        const bx = sx + 16 + i * 40;
        const colr = bottles[(si * 3 + i) % 6];
        c.fillStyle = colr;
        rr(c, bx, sy + 30 + (i % 2) * 14, 26, 62 - (i % 2) * 14, 8);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.65)';
        rr(c, bx + 4, sy + 22 + (i % 2) * 14, 18, 12, 4);
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.35)';
        rr(c, bx + 4, sy + 40 + (i % 2) * 14, 7, 34, 3);
        c.fill();
      }
    });

    const cg = c.createLinearGradient(0, 1660, 0, 1920);
    cg.addColorStop(0, P.counter);
    cg.addColorStop(1, P.counter2);
    c.fillStyle = cg;
    c.fillRect(0, 1672, 1080, 248);
    c.fillStyle = 'rgba(255,255,255,.4)';
    rr(c, 0, 1660, 1080, 22, 10);
    c.fill();

    c.fillStyle = 'rgba(255,255,255,.8)';
    rr(c, 64, 1596, 74, 72, 12);
    c.fill();
    [
      ['#ff5fa2', 78],
      ['#b98fff', 100],
      ['#5fc4ff', 122],
    ].forEach(([colr, x]) => {
      c.strokeStyle = colr as string;
      c.lineWidth = 8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x as number, 1600);
      c.lineTo((x as number) - 6, 1548);
      c.stroke();
      c.fillStyle = colr as string;
      ell(c, (x as number) - 7, 1542, 10, 14);
      c.fill();
    });
    c.fillStyle = '#ff8fc7';
    rr(c, 936, 1606, 58, 62, 14);
    c.fill();
    c.fillStyle = '#ffc94d';
    rr(c, 952, 1586, 26, 24, 6);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.5)';
    ell(c, 952, 1626, 9, 14);
    c.fill();

    c.strokeStyle = 'rgba(74,35,64,.35)';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 70);
    c.quadraticCurveTo(540, 190, 1080, 56);
    c.stroke();
    this.cache[id] = cv;
    return cv;
  },
  bulbPos() {
    const pts: [number, number][] = [];
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (0.12 + (0.76 * i) / 7);
      pts.push([540 + 400 * Math.cos(a), 660 - 372 * Math.sin(a)]);
    }
    [
      [168, 820],
      [168, 1030],
      [168, 1240],
      [168, 1450],
      [912, 820],
      [912, 1030],
      [912, 1240],
      [912, 1450],
    ].forEach((p) => pts.push(p as [number, number]));
    return pts;
  },
  draw(c: CanvasRenderingContext2D, id: string, t: number, magic: number) {
    c.drawImage(this.staticLayer(id), 0, 0);
    const P = this.pal(id);

    c.save();
    rr(c, 222, 346, 636, 1250, 296);
    c.clip();
    const shx = ((t * 60) % 1600) - 300;
    const sg = c.createLinearGradient(shx, 0, shx + 260, 0);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,255,255,.14)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sg;
    c.save();
    c.rotate(-0.28);
    c.fillRect(-400, 0, 2200, 2400);
    c.restore();
    c.restore();

    this.bulbPos().forEach((p, i) => {
      const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.3);
      soft(c, p[0], p[1], 34, P.bulb, 0.5 * tw);
      c.fillStyle = mix(P.bulb, '#ffffff', tw * 0.6);
      ell(c, p[0], p[1], 13, 13);
      c.fill();
      c.strokeStyle = 'rgba(74,35,64,.25)';
      c.lineWidth = 2.5;
      ell(c, p[0], p[1], 13, 13);
      c.stroke();
    });

    for (let i = 0; i < 9; i++) {
      const f = (i + 0.5) / 9;
      const x = f * 1080;
      const y = 70 + Math.sin(Math.PI * f) * 112 + Math.sin(t * 1.4 + i) * 5;
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.4);
      const colr = ['#ff5fa2', '#ffc94d', '#5fc4ff', '#b98fff', '#4fd8b8'][i % 5];
      c.strokeStyle = 'rgba(74,35,64,.3)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x, y - 14);
      c.lineTo(x, y + 8);
      c.stroke();
      soft(c, x, y + 16, 26, colr, 0.55 * tw * magic);
      c.fillStyle = mix(colr, '#ffffff', tw * 0.5);
      ell(c, x, y + 16, 10, 12);
      c.fill();
    }

    if (id === 'princesa') {
      c.save();
      c.translate(540, 0);
      c.rotate(Math.sin(t * 0.8) * 0.03);
      c.strokeStyle = '#e8a020';
      c.lineWidth = 6;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, 86);
      c.stroke();
      c.beginPath();
      c.moveTo(-96, 110);
      c.quadraticCurveTo(0, 160, 96, 110);
      c.stroke();
      [
        [-96, 110],
        [0, 138],
        [96, 110],
      ].forEach((p) => {
        soft(c, p[0], p[1] + 16, 26, '#fff3c4', 0.7);
        c.fillStyle = '#fff3c4';
        ell(c, p[0], p[1] + 14, 9, 12);
        c.fill();
        c.fillStyle = 'rgba(255,240,200,.85)';
        c.beginPath();
        c.moveTo(p[0], p[1] + 30);
        c.lineTo(p[0] - 7, p[1] + 44);
        c.lineTo(p[0], p[1] + 58);
        c.lineTo(p[0] + 7, p[1] + 44);
        c.closePath();
        c.fill();
      });
      c.restore();
    }
    if (id === 'estudio') {
      const hue = (t * 30) % 360;
      c.save();
      rr(c, 0, 1660, 1080, 14, 7);
      c.fillStyle = `hsla(${hue},90%,65%,.8)`;
      c.fill();
      c.restore();
      soft(c, 540, 980, 560, '#5fc4ff', 0.06 + 0.04 * Math.sin(t * 1.5));
    }
    if (id === 'magico') {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.globalAlpha = 0.1 + 0.05 * Math.sin(t + i * 2);
        const ag = c.createLinearGradient(0, 200 + i * 160, 1080, 420 + i * 160);
        ag.addColorStop(0, '#ff8fc7');
        ag.addColorStop(0.5, '#b98fff');
        ag.addColorStop(1, '#5fc4ff');
        c.fillStyle = ag;
        c.beginPath();
        c.moveTo(0, 260 + i * 170);
        for (let x = 0; x <= 1080; x += 60)
          c.lineTo(x, 260 + i * 170 + Math.sin(x * 0.006 + t * 0.7 + i * 2) * 46);
        c.lineTo(1080, 360 + i * 170);
        for (let x = 1080; x >= 0; x -= 60)
          c.lineTo(x, 360 + i * 170 + Math.sin(x * 0.006 + t * 0.7 + i * 2) * 46);
        c.closePath();
        c.fill();
        c.restore();
      }
      for (let i = 0; i < 26; i++) {
        const x = h2(i, 31) * 1080;
        const y = h2(i, 47) * 500;
        const tw = Math.abs(Math.sin(t * 2 + i * 1.7));
        c.fillStyle = rgba('#ffffff', 0.5 * tw);
        starPath(c, x, y, 3 + tw * 3, 4, 0.4);
        c.fill();
      }
    }
    if (id === 'passarela') {
      // flashes sutis de câmera nas laterais
      for (let i = 0; i < 5; i++) {
        const pulse = Math.pow(Math.max(0, Math.sin(t * 3.1 + i * 1.9)), 12);
        if (pulse > 0.05) {
          const fx = i % 2 ? 960 : 120;
          const fy = 420 + i * 220;
          soft(c, fx, fy, 110, '#ffffff', pulse * 0.7 * magic);
        }
      }
    }

    const n = Math.round(34 * magic);
    for (let i = 0; i < n; i++) {
      const sp = 14 + h2(i, 3) * 30;
      const x = h2(i, 1) * 1080 + Math.sin(t * 0.6 + i) * 24;
      const y = id === 'jardim' ? ((h2(i, 2) * 1920 + t * sp) % 2000) - 40 : 1920 - ((h2(i, 2) * 1920 + t * sp) % 2000);
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.8 + i * 2.3));
      const colr =
        id === 'magico'
          ? '#ffd7f5'
          : id === 'estudio'
            ? '#a0e8ff'
            : id === 'jardim'
              ? '#ff9ec4'
              : '#ffffff';
      c.fillStyle = rgba(colr, 0.4 * tw * magic);
      if (id === 'jardim') {
        ell(c, x, y, 7, 4);
        c.fill();
      } else if (i % 5 === 0) {
        starPath(c, x, y, 5, 4, 0.4);
        c.fill();
      } else {
        ell(c, x, y, 3, 3);
        c.fill();
      }
    }

    soft(c, 540, 140, 700, '#ffffff', 0.1);
    const vg = c.createRadialGradient(540, 900, 600, 540, 960, 1250);
    vg.addColorStop(0, 'rgba(30,10,30,0)');
    vg.addColorStop(1, 'rgba(30,10,30,.22)');
    c.fillStyle = vg;
    c.fillRect(0, 0, 1080, 1920);
  },
};
