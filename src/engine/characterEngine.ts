import { ell, rr, starPath, heartPath, rgba, h2 } from './utils';
import { AccessoryLibrary } from './library';
import { FaceEngine, DollRenderState } from './faceEngine';
import { HairEngine } from './hairEngine';

export const CharacterEngine = {
  drawNeckAndTorso(
    c: CanvasRenderingContext2D,
    col: { base: string; light: string; shade: string }
  ) {
    // Silhueta contínua: pescoço -> trapézio -> ombros -> tronco superior
    const sg = c.createLinearGradient(0, 1012, 0, 1420);
    sg.addColorStop(0, col.shade);
    sg.addColorStop(0.18, col.base);
    sg.addColorStop(0.55, col.light);
    sg.addColorStop(1, col.base);

    c.save();
    c.fillStyle = sg;
    c.beginPath();
    c.moveTo(494, 1012);
    // lado direito do pescoço e ombro
    c.lineTo(586, 1012);
    c.bezierCurveTo(582, 1064, 582, 1096, 594, 1122);
    c.bezierCurveTo(610, 1152, 650, 1160, 684, 1172);
    c.bezierCurveTo(706, 1180, 712, 1206, 696, 1236);
    c.lineTo(662, 1266);
    c.bezierCurveTo(646, 1300, 634, 1326, 626, 1344);
    c.lineTo(642, 1468);
    c.lineTo(438, 1468);
    c.lineTo(454, 1344);
    c.bezierCurveTo(446, 1326, 434, 1300, 418, 1266);
    c.lineTo(384, 1236);
    c.bezierCurveTo(368, 1206, 374, 1180, 396, 1172);
    c.bezierCurveTo(430, 1160, 470, 1152, 486, 1122);
    c.bezierCurveTo(498, 1096, 498, 1064, 494, 1012);
    c.closePath();
    c.fill();

    // Sombra suave sob o queixo (encaixe cabeça-pescoço)
    c.fillStyle = rgba(col.shade, 0.5);
    ell(c, 540, 1046, 48, 21);
    c.fill();

    // Sombreamento sutil nas laterais do pescoço e clavícula
    c.strokeStyle = rgba(col.shade, 0.32);
    c.lineWidth = 4;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(466, 1156);
    c.quadraticCurveTo(506, 1170, 526, 1164);
    c.stroke();
    c.beginPath();
    c.moveTo(614, 1156);
    c.quadraticCurveTo(574, 1170, 554, 1164);
    c.stroke();

    // Brilho sutil na clavícula e ombros
    c.fillStyle = rgba('#ffffff', 0.18);
    ell(c, 482, 1154, 24, 6);
    c.fill();
    ell(c, 598, 1154, 24, 6);
    c.fill();
    c.restore();
  },

  drawBody(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    const col = FaceEngine.skinColors(st);
    const outfit = st.outfit;
    const prev = st.outfitPrev;
    const morph = st.outfitMorph;
    const pose = st.pose;

    // 1. Pescoço + ombros + tronco superior contínuo
    this.drawNeckAndTorso(c, col);

    // 2. Braços (atrás das mangas dos looks, mas ligados suavemente nos ombros)
    c.save();
    c.strokeStyle = col.base;
    c.lineCap = 'round';
    c.lineWidth = 42;
    // braço esquerdo
    c.beginPath();
    c.moveTo(404, 1190);
    c.quadraticCurveTo(368, 1310, 392, 1428);
    c.stroke();
    c.fillStyle = col.base;
    ell(c, 392, 1436, 27, 27);
    c.fill();

    // braço direito (anima no aceno final)
    c.save();
    c.translate(676, 1190);
    c.rotate(-pose * 1.85);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(40, 120, 16, 238);
    c.stroke();
    c.fillStyle = col.base;
    ell(c, 16, 244, 27, 27);
    c.fill();
    if (pose > 0.5) {
      c.strokeStyle = col.base;
      c.lineWidth = 13;
      c.beginPath();
      c.moveTo(8, 228);
      c.lineTo(-2, 196);
      c.stroke();
      c.beginPath();
      c.moveTo(24, 228);
      c.lineTo(32, 196);
      c.stroke();
    }
    c.restore();
    c.restore();

    // 3. Roupas (com transição suave)
    if (morph < 1 && prev) this.drawOutfit(c, prev, st, t, 1 - morph);
    this.drawOutfit(c, outfit, st, t, morph < 1 ? morph : 1);

    // 4. Pulseira acompanha o punho direito na rotação
    const pulP = st.accMap.pulseira || 0;
    if (pulP > 0.05) {
      c.save();
      c.globalAlpha *= Math.min(1, pulP * 2);
      c.translate(676, 1190);
      c.rotate(-pose * 1.85);
      // volta para as coordenadas originais do punho (688, 1408) -> relativo a (676, 1190) é (12, 218)
      c.translate(-676, -1190);
      AccessoryLibrary.draw(c, 'pulseira', t, 1);
      c.restore();
    }
  },

  drawOutfit(c: CanvasRenderingContext2D, id: string, st: DollRenderState, t: number, alpha: number) {
    c.save();
    c.globalAlpha *= alpha;
    const pose = st.pose;
    const sparkle = (x: number, y: number, w: number, h: number, n: number, seed: number) => {
      for (let i = 0; i < n; i++) {
        const px = x + h2(i, seed) * w;
        const py = y + h2(i, seed + 3) * h;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.4 + i * 1.9));
        c.fillStyle = rgba('#ffffff', 0.55 * tw);
        starPath(c, px, py, 3.4, 4, 0.4);
        c.fill();
      }
    };
    const bodice = (fill: string | CanvasGradient, hemW: number, hemY: number, neckDrop = 52) => {
      c.beginPath();
      c.moveTo(402, 1164);
      c.quadraticCurveTo(540, 1164 + neckDrop, 678, 1164);
      c.bezierCurveTo(664, 1260, 636, 1300, 624, 1332);
      c.lineTo(540 + hemW, hemY);
      c.quadraticCurveTo(540, hemY + 34, 540 - hemW, hemY);
      c.lineTo(456, 1332);
      c.bezierCurveTo(444, 1300, 416, 1260, 402, 1164);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    };
    const drawSleevePair = (
      colr: string | CanvasGradient,
      len: number,
      width: number
    ) => {
      c.strokeStyle = colr;
      c.lineCap = 'round';
      c.lineWidth = width;
      // manga esquerda
      c.beginPath();
      c.moveTo(404, 1188);
      c.quadraticCurveTo(378, 1188 + len * 0.5, 384, 1188 + len);
      c.stroke();
      // manga direita acompanha o braço
      c.save();
      c.translate(676, 1190);
      c.rotate(-pose * 1.85);
      c.beginPath();
      c.moveTo(0, -2);
      c.quadraticCurveTo(26, len * 0.5, 22, len);
      c.stroke();
      c.restore();
    };

    switch (id) {
      case 'robe': {
        const g = c.createLinearGradient(0, 1160, 0, 1520);
        g.addColorStop(0, '#e6d4ff');
        g.addColorStop(1, '#c9aef2');
        drawSleevePair('#d9c2fa', 138, 48);
        bodice(g, 190, 1500, 74);
        // gola V do roupão
        c.strokeStyle = '#ffffff';
        c.lineWidth = 10;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(468, 1166);
        c.lineTo(540, 1268);
        c.lineTo(612, 1166);
        c.stroke();
        c.fillStyle = '#b98fff';
        rr(c, 452, 1318, 176, 20, 10);
        c.fill();
        break;
      }
      case 'festa': {
        const g = c.createLinearGradient(0, 1160, 0, 1680);
        g.addColorStop(0, '#ff8fc7');
        g.addColorStop(0.6, '#ff5fa2');
        g.addColorStop(1, '#e83e8c');
        bodice(g, 236, 1650);
        sparkle(330, 1240, 420, 380, 26, 41);
        c.fillStyle = '#ffc94d';
        rr(c, 452, 1316, 176, 22, 11);
        c.fill();
        c.fillStyle = '#e83e8c';
        heartPath(c, 540, 1316, 14);
        c.fill();
        break;
      }
      case 'fashion': {
        bodice('#ffffff', 150, 1360);
        c.fillStyle = '#ff5fa2';
        starPath(c, 540, 1262, 30);
        c.fill();
        for (let i = 0; i < 3; i++) {
          c.fillStyle = rgba('#b98fff', 0.4 + i * 0.12);
          c.beginPath();
          c.moveTo(456 - i * 8, 1340 + i * 10);
          c.quadraticCurveTo(540, 1380 + i * 10, 624 + i * 8, 1340 + i * 10);
          c.lineTo(668 + i * 22, 1540 + i * 22);
          c.quadraticCurveTo(540, 1580 + i * 24, 412 - i * 22, 1540 + i * 22);
          c.closePath();
          c.fill();
        }
        sparkle(400, 1360, 280, 190, 14, 55);
        break;
      }
      case 'jaqueta': {
        bodice('#ff8fc7', 160, 1380);
        const g = c.createLinearGradient(0, 1160, 0, 1420);
        g.addColorStop(0, '#6fa8e8');
        g.addColorStop(1, '#3f6fc4');
        drawSleevePair(g, 196, 48);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(402, 1162);
        c.quadraticCurveTo(470, 1200, 486, 1210);
        c.lineTo(470, 1420);
        c.lineTo(392, 1400);
        c.bezierCurveTo(392, 1300, 398, 1220, 402, 1162);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(678, 1162);
        c.quadraticCurveTo(610, 1200, 594, 1210);
        c.lineTo(610, 1420);
        c.lineTo(688, 1400);
        c.bezierCurveTo(688, 1300, 682, 1220, 678, 1162);
        c.closePath();
        c.fill();
        c.fillStyle = '#3a5f9e';
        c.beginPath();
        c.moveTo(456, 1348);
        c.lineTo(624, 1348);
        c.lineTo(660, 1540);
        c.quadraticCurveTo(540, 1572, 420, 1540);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.5)';
        c.lineWidth = 3;
        c.setLineDash([8, 7]);
        c.beginPath();
        c.moveTo(470, 1370);
        c.lineTo(452, 1520);
        c.stroke();
        c.setLineDash([]);
        c.fillStyle = '#ffc94d';
        ell(c, 496, 1224, 7, 7);
        c.fill();
        ell(c, 584, 1224, 7, 7);
        c.fill();
        break;
      }
      case 'princesa': {
        const g = c.createLinearGradient(0, 1140, 0, 1780);
        g.addColorStop(0, '#ffb1d4');
        g.addColorStop(0.5, '#e8a6f0');
        g.addColorStop(1, '#9fb8f7');
        c.beginPath();
        c.moveTo(402, 1162);
        c.quadraticCurveTo(540, 1214, 678, 1162);
        c.bezierCurveTo(660, 1280, 640, 1310, 628, 1336);
        c.bezierCurveTo(760, 1440, 838, 1600, 842, 1742);
        for (let i = 0; i < 6; i++) {
          const x1 = 842 - ((i + 0.5) * 564) / 6;
          const x2 = 842 - ((i + 1) * 564) / 6;
          c.quadraticCurveTo(x1, 1790 + (i % 2 ? 10 : -6), x2, 1742);
        }
        c.bezierCurveTo(242, 1600, 320, 1440, 452, 1336);
        c.bezierCurveTo(440, 1310, 420, 1280, 402, 1162);
        c.closePath();
        c.fillStyle = g;
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.30)';
        c.beginPath();
        c.moveTo(430, 1420);
        c.quadraticCurveTo(540, 1470, 650, 1420);
        c.lineTo(700, 1560);
        c.quadraticCurveTo(540, 1620, 380, 1560);
        c.closePath();
        c.fill();
        c.fillStyle = 'rgba(255,255,255,.22)';
        c.beginPath();
        c.moveTo(380, 1580);
        c.quadraticCurveTo(540, 1640, 700, 1580);
        c.lineTo(760, 1720);
        c.quadraticCurveTo(540, 1786, 320, 1720);
        c.closePath();
        c.fill();
        c.fillStyle = '#ffb1d4';
        ell(c, 404, 1184, 46, 34);
        c.fill();
        ell(c, 676, 1184, 46, 34);
        c.fill();
        c.fillStyle = '#ffc94d';
        heartPath(c, 540, 1230, 18);
        c.fill();
        sparkle(320, 1360, 440, 380, 34, 77);
        break;
      }
      case 'sereia': {
        const g = c.createLinearGradient(0, 1160, 0, 1760);
        g.addColorStop(0, '#5fc4ff');
        g.addColorStop(0.45, '#4fd8b8');
        g.addColorStop(1, '#8f5fe8');
        // corpete em concha
        c.fillStyle = '#b98fff';
        ell(c, 488, 1224, 52, 42);
        c.fill();
        ell(c, 592, 1224, 52, 42);
        c.fill();
        // saia sereia ajustada com cauda aberta embaixo
        c.beginPath();
        c.moveTo(454, 1250);
        c.quadraticCurveTo(540, 1272, 626, 1250);
        c.bezierCurveTo(646, 1360, 628, 1480, 616, 1580);
        c.bezierCurveTo(660, 1650, 760, 1700, 810, 1756);
        c.quadraticCurveTo(660, 1780, 540, 1732);
        c.quadraticCurveTo(420, 1780, 270, 1756);
        c.bezierCurveTo(320, 1700, 420, 1650, 464, 1580);
        c.bezierCurveTo(452, 1480, 434, 1360, 454, 1250);
        c.closePath();
        c.fillStyle = g;
        c.fill();
        // escamas iridiscentes
        c.strokeStyle = 'rgba(255,255,255,.35)';
        c.lineWidth = 3;
        for (let row = 0; row < 5; row++) {
          const yy = 1320 + row * 48;
          for (let colI = -2; colI <= 2; colI++) {
            c.beginPath();
            c.arc(540 + colI * 34 + (row % 2 ? 17 : 0), yy, 18, 0, Math.PI);
            c.stroke();
          }
        }
        c.fillStyle = '#ffc94d';
        starPath(c, 540, 1246, 15);
        c.fill();
        sparkle(360, 1320, 360, 400, 28, 19);
        break;
      }
      case 'ballet': {
        // alças delicadas
        c.strokeStyle = '#ff9dc7';
        c.lineWidth = 14;
        c.beginPath();
        c.moveTo(466, 1164);
        c.lineTo(476, 1218);
        c.stroke();
        c.beginPath();
        c.moveTo(614, 1164);
        c.lineTo(604, 1218);
        c.stroke();
        bodice('#ffb1d4', 120, 1340, 54);
        // tutu em camadas
        [
          ['rgba(255,230,242,.88)', 1340, 210, 1510],
          ['rgba(255,177,212,.85)', 1330, 236, 1480],
          ['rgba(255,245,250,.92)', 1320, 258, 1450],
        ].forEach(([colr, y0, w, y1]) => {
          c.fillStyle = colr as string;
          c.beginPath();
          c.moveTo(454, y0 as number);
          c.quadraticCurveTo(540, (y0 as number) + 28, 626, y0 as number);
          c.lineTo(540 + (w as number), y1 as number);
          for (let i = 0; i < 7; i++) {
            const x1 = 540 + (w as number) - ((i + 0.5) * 2 * (w as number)) / 7;
            const x2 = 540 + (w as number) - ((i + 1) * 2 * (w as number)) / 7;
            c.quadraticCurveTo(x1, (y1 as number) + 18, x2, y1 as number);
          }
          c.closePath();
          c.fill();
        });
        c.fillStyle = '#ff5fa2';
        rr(c, 452, 1312, 176, 18, 9);
        c.fill();
        heartPath(c, 540, 1308, 12);
        c.fill();
        break;
      }
      case 'gala': {
        const g = c.createLinearGradient(0, 1160, 0, 1760);
        g.addColorStop(0, '#2a1a5e');
        g.addColorStop(0.5, '#5f3ba8');
        g.addColorStop(1, '#1c1240');
        c.beginPath();
        c.moveTo(404, 1178);
        c.quadraticCurveTo(540, 1228, 676, 1178);
        c.bezierCurveTo(656, 1280, 636, 1316, 626, 1340);
        c.bezierCurveTo(730, 1470, 780, 1620, 796, 1756);
        c.quadraticCurveTo(540, 1796, 284, 1756);
        c.bezierCurveTo(300, 1620, 350, 1470, 454, 1340);
        c.bezierCurveTo(444, 1316, 424, 1280, 404, 1178);
        c.closePath();
        c.fillStyle = g;
        c.fill();
        // brilho dourado estelar
        for (let i = 0; i < 24; i++) {
          const sx = 330 + h2(i, 61) * 420;
          const sy = 1230 + h2(i, 67) * 490;
          c.fillStyle = rgba('#ffc94d', 0.45 + 0.5 * Math.abs(Math.sin(t * 2.5 + i)));
          starPath(c, sx, sy, 3 + h2(i, 71) * 5, 4, 0.4);
          c.fill();
        }
        c.fillStyle = '#ffc94d';
        rr(c, 452, 1318, 176, 16, 8);
        c.fill();
        break;
      }
      case 'kawaii': {
        // blusa branca com gola marinheiro pastel e saia plissada
        drawSleevePair('#ffffff', 110, 44);
        bodice('#ffffff', 142, 1340, 48);
        c.fillStyle = '#ff8fc7';
        c.beginPath();
        c.moveTo(448, 1166);
        c.lineTo(540, 1236);
        c.lineTo(632, 1166);
        c.lineTo(604, 1166);
        c.lineTo(540, 1212);
        c.lineTo(476, 1166);
        c.closePath();
        c.fill();
        // lacinho escolar
        c.fillStyle = '#ff2e88';
        c.beginPath();
        c.moveTo(540, 1226);
        c.lineTo(506, 1206);
        c.lineTo(506, 1246);
        c.closePath();
        c.fill();
        c.beginPath();
        c.moveTo(540, 1226);
        c.lineTo(574, 1206);
        c.lineTo(574, 1246);
        c.closePath();
        c.fill();
        ell(c, 540, 1226, 9, 9);
        c.fill();
        // saia plissada lavanda
        c.fillStyle = '#b98fff';
        c.beginPath();
        c.moveTo(454, 1328);
        c.lineTo(626, 1328);
        c.lineTo(696, 1528);
        c.quadraticCurveTo(540, 1564, 384, 1528);
        c.closePath();
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.55)';
        c.lineWidth = 4;
        for (let i = -3; i <= 3; i++) {
          c.beginPath();
          c.moveTo(540 + i * 24, 1332);
          c.lineTo(540 + i * 40, 1536);
          c.stroke();
        }
        break;
      }
      case 'fada': {
        const g = c.createLinearGradient(0, 1160, 0, 1660);
        g.addColorStop(0, '#a8f0d8');
        g.addColorStop(0.5, '#58d6a3');
        g.addColorStop(1, '#ff8fc7');
        bodice(g, 190, 1500, 56);
        // pétalas na saia
        const cols = ['#7fe3c8', '#ff8fc7', '#b98fff', '#58d6a3', '#ffb1d4'];
        for (let i = 0; i < 5; i++) {
          const px = 410 + i * 65;
          c.fillStyle = cols[i];
          c.beginPath();
          c.moveTo(px - 42, 1330);
          c.quadraticCurveTo(px, 1620 + (i % 2 ? 36 : 0), px + 42, 1330);
          c.closePath();
          c.fill();
        }
        c.fillStyle = '#ffc94d';
        starPath(c, 540, 1244, 15);
        c.fill();
        sparkle(360, 1280, 360, 320, 22, 33);
        break;
      }
      case 'casual': {
        bodice('#7fe3c8', 150, 1370);
        c.fillStyle = '#5f8fd6';
        c.beginPath();
        c.moveTo(462, 1300);
        c.lineTo(618, 1300);
        c.lineTo(662, 1544);
        c.quadraticCurveTo(540, 1578, 418, 1544);
        c.closePath();
        c.fill();
        c.strokeStyle = '#5f8fd6';
        c.lineWidth = 14;
        c.beginPath();
        c.moveTo(478, 1304);
        c.lineTo(466, 1172);
        c.stroke();
        c.beginPath();
        c.moveTo(602, 1304);
        c.lineTo(614, 1172);
        c.stroke();
        c.fillStyle = '#4a76b8';
        rr(c, 506, 1360, 68, 54, 12);
        c.fill();
        c.fillStyle = '#ffc94d';
        ell(c, 480, 1310, 7, 7);
        c.fill();
        ell(c, 600, 1310, 7, 7);
        c.fill();
        break;
      }
      case 'colorida': {
        bodice('#ffc94d', 140, 1340);
        const tiers: [string, number, number, number][] = [
          ['#ff5fa2', 1340, 1440, 180],
          ['#ff9d2e', 1430, 1530, 220],
          ['#4fd8b8', 1520, 1620, 258],
          ['#8f5fe8', 1610, 1706, 292],
        ];
        tiers.forEach(([colr, y0, y1, w]) => {
          c.fillStyle = colr;
          c.beginPath();
          c.moveTo(540 - w * 0.8, y0);
          c.quadraticCurveTo(540, y0 + 36, 540 + w * 0.8, y0);
          c.lineTo(540 + w, y1);
          for (let i = 0; i < 5; i++) {
            const x1 = 540 + w - ((i + 0.5) * 2 * w) / 5;
            const x2 = 540 + w - ((i + 1) * 2 * w) / 5;
            c.quadraticCurveTo(x1, y1 + 26, x2, y1);
          }
          c.closePath();
          c.fill();
        });
        sparkle(340, 1340, 400, 340, 18, 91);
        break;
      }
    }
    c.restore();
  },

  draw(c: CanvasRenderingContext2D, st: DollRenderState, t: number) {
    // Asas de fada atrás do cabelo e corpo
    const wingAcc = st.accessories.find((a) => a.id === 'asaFada');
    if (wingAcc && wingAcc.p > 0.02) {
      const s = Math.min(1, wingAcc.p * 1.6);
      c.save();
      c.translate(540, 1230);
      c.scale(s, s);
      c.translate(-540, -1230);
      AccessoryLibrary.draw(c, 'asaFada', t, wingAcc.p);
      c.restore();
    }

    // Cabelo de trás
    const morph = st.hairMorph;
    if (morph < 1 && st.hairPrev) {
      c.save();
      c.globalAlpha = 1 - morph;
      HairEngine.drawBack(c, { ...st, hairStyle: st.hairPrev }, t);
      c.restore();
    }
    c.save();
    c.globalAlpha = morph < 1 ? morph : 1;
    HairEngine.drawBack(c, st, t);
    c.restore();

    // Pescoço, ombros, tronco, braços, roupa e pulseira
    this.drawBody(c, st, t);

    // Cabeça com movimento suave ancorado no pivô do pescoço
    c.save();
    c.translate(540, 1044);
    c.rotate(st.headTilt);
    c.translate(-540, -1044);
    c.translate(0, st.headNod);
    FaceEngine.drawHead(c, st, t);
    c.save();
    c.globalAlpha = morph < 1 ? morph : 1;
    HairEngine.drawFront(c, st, t);
    c.restore();
    if (morph < 1 && st.hairPrev) {
      c.save();
      c.globalAlpha = (1 - morph) * 0.9;
      HairEngine.drawFront(c, { ...st, hairStyle: st.hairPrev }, t);
      c.restore();
    }

    // Acessórios na cabeça/rosto
    for (const a of st.accessories) {
      if (['colar', 'pulseira', 'gargantilha', 'asaFada'].includes(a.id)) continue;
      const an = AccessoryLibrary.anchor(a.id);
      const p = a.p;
      if (p <= 0.01) continue;
      const fly = 1 - Math.pow(1 - Math.min(1, p / 0.6), 3);
      c.save();
      c.translate(an.x + (1 - fly) * 560, an.y - (1 - fly) * 180);
      c.rotate((1 - fly) * 2.4);
      c.translate(-an.x, -an.y);
      AccessoryLibrary.draw(c, a.id, t, Math.min(1, p * 2));
      c.restore();
      if (p > 0.55 && p < 0.95) {
        const k = (p - 0.55) / 0.4;
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2;
          const rr_ = 20 + k * 70;
          c.fillStyle = rgba('#ffffff', (1 - k) * 0.9);
          starPath(c, an.x + Math.cos(ang) * rr_, an.y + Math.sin(ang) * rr_, 5 * (1 - k) + 2, 4, 0.4);
          c.fill();
        }
      }
    }
    c.restore();

    // Acessórios no pescoço/colo (alinhados ao tronco)
    for (const a of st.accessories) {
      if (!['colar', 'gargantilha'].includes(a.id)) continue;
      const p = a.p;
      if (p <= 0.01) continue;
      const an = AccessoryLibrary.anchor(a.id);
      const fly = 1 - Math.pow(1 - Math.min(1, p / 0.6), 3);
      c.save();
      c.translate(an.x + (1 - fly) * 520, an.y - (1 - fly) * 120);
      c.rotate((1 - fly) * 2);
      c.translate(-an.x, -an.y);
      AccessoryLibrary.draw(c, a.id, t, Math.min(1, p * 2));
      c.restore();
      if (p > 0.55 && p < 0.95) {
        const k = (p - 0.55) / 0.4;
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          c.fillStyle = rgba('#fff3c4', (1 - k) * 0.9);
          starPath(c, an.x + Math.cos(ang) * (16 + k * 56), an.y + Math.sin(ang) * (16 + k * 56), 4, 4, 0.4);
          c.fill();
        }
      }
    }
  },
};
