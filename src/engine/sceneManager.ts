import { TAU, ell, rr, starPath, heartPath, mix, rgba, soft, h2 } from './utils';

export const SceneManager = {
  cache: {} as Record<string, HTMLCanvasElement>,
  pal(id: string) {
    switch (id) {
      case 'castelo':
        return {
          wallTop: '#f8e8ff',
          wallBot: '#e3c6ff',
          frame: '#ffc94d',
          frame2: '#d98c16',
          glassTop: '#fff9ec',
          glassBot: '#ffe6c7',
          counter: '#e9c088',
          counter2: '#c9934c',
          bulb: '#fff3c4',
        };
      case 'fundoDoMar':
        return {
          wallTop: '#166d96',
          wallBot: '#093452',
          frame: '#7ef5e3',
          frame2: '#2eb5a8',
          glassTop: '#2498b8',
          glassBot: '#0d4e73',
          counter: '#176d85',
          counter2: '#0d3f59',
          bulb: '#b8fff3',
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
        };
      case 'espaco':
        return {
          wallTop: '#0d0724',
          wallBot: '#291554',
          frame: '#b98fff',
          frame2: '#5fc4ff',
          glassTop: '#1b0f3d',
          glassBot: '#381e70',
          counter: '#24144f',
          counter2: '#130930',
          bulb: '#a8f0ff',
        };
      case 'natal':
        return {
          wallTop: '#1c4230',
          wallBot: '#0e241b',
          frame: '#ffc94d',
          frame2: '#d62839',
          glassTop: '#275740',
          glassBot: '#153325',
          counter: '#7d1e2b',
          counter2: '#4d0f18',
          bulb: '#ffe89e',
        };
      case 'festaDoCha':
        return {
          wallTop: '#fff3f0',
          wallBot: '#ffd6e6',
          frame: '#a8e6cf',
          frame2: '#ff8fc7',
          glassTop: '#fff9fb',
          glassBot: '#ffe6f0',
          counter: '#ffd9c2',
          counter2: '#ffb8a8',
          bulb: '#fff3c4',
        };
      case 'praia':
        return {
          wallTop: '#8ae2ff',
          wallBot: '#46b8e8',
          frame: '#ffd166',
          frame2: '#f79d42',
          glassTop: '#b5f0ff',
          glassBot: '#69d2f5',
          counter: '#f7d694',
          counter2: '#e3b364',
          bulb: '#fff7cc',
        };
      case 'arcoiris':
        return {
          wallTop: '#ffd9f0',
          wallBot: '#cde8ff',
          frame: '#ffffff',
          frame2: '#b98fff',
          glassTop: '#fff6fc',
          glassBot: '#e3f4ff',
          counter: '#ffc9e3',
          counter2: '#b9a6ff',
          bulb: '#fff6bd',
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

    // Padrão sutil de fundo
    const darkBg = ['fundoDoMar', 'espaco', 'natal', 'passarela'].includes(id);
    c.fillStyle = darkBg ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.28)';
    for (let yy = 0; yy < 16; yy++)
      for (let xx = 0; xx < 9; xx++) {
        const x = xx * 130 + (yy % 2 ? 65 : 0);
        const y = yy * 120 + 40;
        if (id === 'espaco' || id === 'passarela' || id === 'natal') {
          starPath(c, x, y, 7);
          c.fill();
        } else if (id === 'fundoDoMar') {
          ell(c, x, y, 7, 7);
          c.fill();
        } else if (id === 'jardim' || id === 'praia') {
          ell(c, x, y, 8, 5);
          c.fill();
        } else {
          heartPath(c, x, y, 9);
          c.fill();
        }
      }

    // Elementos específicos de cada cenário atrás do espelho
    if (id === 'arcoiris') {
      const rCols = ['#ff5fa2', '#ff9d2e', '#ffc94d', '#4fd8b8', '#5fc4ff', '#9b5de5'];
      rCols.forEach((rc, i) => {
        c.strokeStyle = rgba(rc, 0.52);
        c.lineWidth = 34;
        c.beginPath();
        c.arc(540, 720, 520 - i * 32, Math.PI, TAU);
        c.stroke();
      });
    }
    if (id === 'praia') {
      // horizonte do mar + sol dourado
      c.fillStyle = '#2ec4b6';
      c.fillRect(0, 1180, 1080, 500);
      c.fillStyle = '#ffe066';
      ell(c, 900, 220, 90, 90);
      c.fill();
    }
    if (id === 'espaco') {
      // planeta com anel
      c.fillStyle = '#ff8fc7';
      ell(c, 160, 240, 68, 68);
      c.fill();
      c.strokeStyle = '#ffc94d';
      c.lineWidth = 10;
      c.beginPath();
      c.ellipse(160, 240, 116, 26, -0.3, 0, TAU);
      c.stroke();
      c.fillStyle = '#5fc4ff';
      ell(c, 920, 320, 44, 44);
      c.fill();
    }

    // Moldura do espelho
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

    if (id === 'castelo') {
      c.strokeStyle = '#ffc94d';
      c.lineWidth = 12;
      c.beginPath();
      c.moveTo(390, 318);
      c.lineTo(440, 230);
      c.lineTo(490, 286);
      c.lineTo(540, 210);
      c.lineTo(590, 286);
      c.lineTo(640, 230);
      c.lineTo(690, 318);
      c.stroke();
      c.fillStyle = '#ff8fc7';
      heartPath(c, 540, 262, 22);
      c.fill();
    }
    if (id === 'jardim') {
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
    if (id === 'natal') {
      // pinheiro estilizado lateral e guirlanda festiva
      c.fillStyle = '#1e6b43';
      [
        [100, 1180, 110],
        [100, 1300, 130],
        [100, 1440, 150],
      ].forEach(([tx, ty, tw]) => {
        c.beginPath();
        c.moveTo(tx, ty - 140);
        c.lineTo(tx - tw, ty);
        c.lineTo(tx + tw, ty);
        c.closePath();
        c.fill();
      });
      c.fillStyle = '#ffc94d';
      starPath(c, 100, 1030, 26);
      c.fill();
      [
        [70, 1220, '#ff4d6d'],
        [120, 1280, '#ffc94d'],
        [60, 1360, '#5fc4ff'],
        [130, 1410, '#ff4d6d'],
      ].forEach(([bx, by, bc]) => {
        c.fillStyle = bc as string;
        ell(c, bx as number, by as number, 14, 14);
        c.fill();
      });
    }
    if (id === 'festaDoCha') {
      // bandeirolas coloridas no topo
      const bCols = ['#ff8fc7', '#a8e6cf', '#ffc94d', '#b98fff'];
      for (let i = 0; i < 10; i++) {
        const x = 40 + i * 106;
        c.fillStyle = bCols[i % bCols.length];
        c.beginPath();
        c.moveTo(x, 82);
        c.lineTo(x + 84, 82);
        c.lineTo(x + 42, 160);
        c.closePath();
        c.fill();
      }
    }
    if (id === 'fundoDoMar') {
      // corais nas laterais
      [
        [72, 1660, '#ff6fae'],
        [130, 1670, '#ff9d2e'],
        [980, 1660, '#ff6fae'],
        [930, 1670, '#b98fff'],
      ].forEach(([cx, cy, col]) => {
        c.strokeStyle = col as string;
        c.lineWidth = 22;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(cx as number, cy as number);
        c.lineTo(cx as number, (cy as number) - 180);
        c.stroke();
        c.beginPath();
        c.moveTo(cx as number, (cy as number) - 90);
        c.lineTo((cx as number) - 36, (cy as number) - 150);
        c.stroke();
      });
    }
    if (id === 'passarela') {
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

    // Bancada e frascos
    const cg = c.createLinearGradient(0, 1660, 0, 1920);
    cg.addColorStop(0, P.counter);
    cg.addColorStop(1, P.counter2);
    c.fillStyle = cg;
    c.fillRect(0, 1672, 1080, 248);
    c.fillStyle = 'rgba(255,255,255,.4)';
    rr(c, 0, 1660, 1080, 22, 10);
    c.fill();

    c.strokeStyle = 'rgba(74,35,64,.3)';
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

    this.bulbPos().forEach((p, i) => {
      const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + i * 1.3);
      soft(c, p[0], p[1], 34, P.bulb, 0.5 * tw);
      c.fillStyle = mix(P.bulb, '#ffffff', tw * 0.6);
      ell(c, p[0], p[1], 13, 13);
      c.fill();
    });

    for (let i = 0; i < 9; i++) {
      const f = (i + 0.5) / 9;
      const x = f * 1080;
      const y = 70 + Math.sin(Math.PI * f) * 112 + Math.sin(t * 1.4 + i) * 5;
      const tw = 0.5 + 0.5 * Math.sin(t * 3 + i * 2.4);
      const colr = ['#ff5fa2', '#ffc94d', '#5fc4ff', '#b98fff', '#4fd8b8'][i % 5];
      soft(c, x, y + 16, 26, colr, 0.55 * tw * magic);
      c.fillStyle = mix(colr, '#ffffff', tw * 0.5);
      ell(c, x, y + 16, 10, 12);
      c.fill();
    }

    if (id === 'passarela') {
      for (let i = 0; i < 5; i++) {
        const pulse = Math.pow(Math.max(0, Math.sin(t * 3.1 + i * 1.9)), 12);
        if (pulse > 0.05) {
          soft(c, i % 2 ? 960 : 120, 420 + i * 220, 110, '#ffffff', pulse * 0.7 * magic);
        }
      }
    }

    const n = Math.round(34 * magic);
    for (let i = 0; i < n; i++) {
      const sp = 14 + h2(i, 3) * 30;
      const x = h2(i, 1) * 1080 + Math.sin(t * 0.6 + i) * 24;
      const falling = id === 'jardim' || id === 'natal';
      const y = falling
        ? ((h2(i, 2) * 1920 + t * sp) % 2000) - 40
        : 1920 - ((h2(i, 2) * 1920 + t * sp) % 2000);
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.8 + i * 2.3));
      const colr =
        id === 'espaco'
          ? '#a0e8ff'
          : id === 'fundoDoMar'
            ? '#b8fff3'
            : id === 'jardim'
              ? '#ff9ec4'
              : '#ffffff';
      c.fillStyle = rgba(colr, 0.45 * tw * magic);
      if (id === 'fundoDoMar') {
        c.strokeStyle = rgba('#ffffff', 0.45 * tw);
        c.lineWidth = 2;
        ell(c, x, y, 8 + h2(i, 4) * 10, 8 + h2(i, 4) * 10);
        c.stroke();
      } else if (id === 'jardim') {
        ell(c, x, y, 7, 4);
        c.fill();
      } else if (i % 5 === 0) {
        starPath(c, x, y, 5, 4, 0.4);
        c.fill();
      } else {
        ell(c, x, y, 3.5, 3.5);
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
