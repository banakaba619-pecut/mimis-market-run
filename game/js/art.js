// Mimi's Market Run — original procedural art: Mimi the orange tabby with
// her teal collar, nine market foes, stall awnings and card icons, all
// drawn with canvas paths. Flat silhouettes, thick outlines, daylight.
'use strict';
MMR.Art = (function makeArt() {
  const INK = '#3a2410';
  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function ellipse(g, x, y, rx, ry, fill, stroke) {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = 3; g.strokeStyle = stroke; g.stroke(); }
  }
  function tri(g, x1, y1, x2, y2, x3, y3, fill, stroke) {
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.lineWidth = 3; g.strokeStyle = stroke; g.stroke(); }
  }
  function eye(g, x, y, r, angry) {
    ellipse(g, x, y, r, r * 1.15, '#fff', INK);
    ellipse(g, x + r * 0.25, y, r * 0.45, r * 0.6, INK);
    if (angry) {
      g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath();
      g.moveTo(x - r * 1.2, y - r * 1.5); g.lineTo(x + r * 1.1, y - r * 0.7); g.stroke();
    }
  }
  function shadow(g, x, y, rx) { ellipse(g, x, y, rx, rx * 0.24, 'rgba(70,38,8,0.38)'); ellipse(g, x, y, rx * 0.62, rx * 0.15, 'rgba(70,38,8,0.30)'); }

  // Mimi: orange tabby, teal collar with bell, striped tail up. In combat
  // she fights in an attack pose: leaned in, one paw raised mid-swipe.
  function drawMimi(g, x, y, s, t, hurtFlash, pose) {
    const attack = pose === 'attack';
    const bob = attack ? Math.sin(t * 5) * 2.6 : Math.sin(t * 2.4) * 2.2;
    shadow(g, x, y + 58 * s, 52 * s);
    g.save(); g.translate(x + (attack ? 7 * s : 0), y + bob); g.scale(s, s);
    if (attack) g.rotate(0.07);
    const fur = hurtFlash ? '#ff9d8a' : '#f59a3c', dark = '#d97716', cream = '#fff1d6';
    // tail
    g.strokeStyle = fur; g.lineWidth = 15; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-34, 44);
    g.quadraticCurveTo(-66, 30 + Math.sin(t * 3) * 5, -58, -18 + Math.sin(t * 3) * 6); g.stroke();
    g.strokeStyle = dark; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-62, 2); g.lineTo(-50, 6); g.stroke();
    g.beginPath(); g.moveTo(-60, -14); g.lineTo(-48, -10); g.stroke();
    // body + belly + paws
    ellipse(g, 0, 26, 40, 36, fur, INK);
    ellipse(g, 4, 34, 24, 26, cream);
    ellipse(g, -20, 58, 15, 8, fur, INK);
    ellipse(g, 24, 58, 15, 8, fur, INK);
    if (attack) {
      // front paw raised toward the foe, claws out, swipe arcs behind it
      const sway = Math.sin(t * 5) * 4;
      g.strokeStyle = fur; g.lineWidth = 15; g.lineCap = 'round';
      g.beginPath(); g.moveTo(26, 34);
      g.quadraticCurveTo(52, 22 + sway, 62, -2 + sway); g.stroke();
      ellipse(g, 64, -6 + sway, 13, 11, fur, INK);
      g.strokeStyle = '#fff7e6'; g.lineWidth = 3.4;
      for (const dy of [-12, -5, 2]) {
        g.beginPath(); g.moveTo(74, dy + sway);
        g.quadraticCurveTo(84, dy + 2 + sway, 86, dy + 8 + sway); g.stroke();
      }
      g.strokeStyle = 'rgba(255,247,230,0.85)'; g.lineWidth = 4;
      for (const r of [30, 42]) {
        g.beginPath(); g.arc(38, 6 + sway, r, -0.9, 0.25); g.stroke();
      }
    }
    g.strokeStyle = dark; g.lineWidth = 5;
    for (const sx of [-30, -36, 34]) {
      g.beginPath(); g.moveTo(sx, 12); g.lineTo(sx + (sx < 0 ? -4 : 4), 26); g.stroke();
    }
    // head, ears, stripes
    tri(g, -34, -34, -40, -66, -12, -48, fur, INK);
    tri(g, 34, -34, 40, -66, 12, -48, fur, INK);
    tri(g, -31, -42, -34, -58, -18, -47, '#ffb3a0');
    tri(g, 31, -42, 34, -58, 18, -47, '#ffb3a0');
    ellipse(g, 0, -26, 38, 34, fur, INK);
    g.strokeStyle = dark; g.lineWidth = 4.4;
    for (const sx of [-13, 0, 13]) {
      g.beginPath(); g.moveTo(sx, -58); g.lineTo(sx, -44); g.stroke();
    }
    ellipse(g, 0, -12, 19, 13, cream);
    eye(g, -15, -32, 6.4, attack); eye(g, 15, -32, 6.4, attack);
    tri(g, -4, -20, 4, -20, 0, -14, '#e2607a', INK);
    g.strokeStyle = INK; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(-5, -8, -11, -11); g.stroke();
    g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(5, -8, 11, -11); g.stroke();
    g.lineWidth = 1.8; g.strokeStyle = 'rgba(58,36,16,0.65)';
    for (const sgn of [-1, 1]) for (let i = 0; i < 3; i++) {
      g.beginPath(); g.moveTo(sgn * 20, -18 + i * 5);
      g.lineTo(sgn * 44, -22 + i * 7); g.stroke();
    }
    // teal collar + bell
    g.strokeStyle = '#0e9594'; g.lineWidth = 9;
    g.beginPath(); g.arc(0, -2, 27, 0.25, Math.PI - 0.25); g.stroke();
    ellipse(g, 0, 24, 7, 7, '#ffd23f', INK);
    g.restore();
  }

  function person(g, skin, shirt, pants, hat) {
    ellipse(g, -16, 56, 11, 7, pants, INK); ellipse(g, 16, 56, 11, 7, pants, INK);
    rr(g, -24, 6, 48, 48, 12); g.fillStyle = shirt; g.fill();
    g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = skin; g.lineWidth = 11; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-24, 16); g.lineTo(-40, 40); g.stroke();
    g.beginPath(); g.moveTo(24, 16); g.lineTo(40, 34); g.stroke();
    ellipse(g, 0, -22, 24, 25, skin, INK);
    if (hat) hat();
  }
  function drawEnemy(g, kind, x, y, s, t, flash) {
    const bob = Math.sin(t * 2.8 + x * 0.01) * 2.4;
    shadow(g, x, y + 60 * s, 48 * s);
    g.save(); g.translate(x, y + bob); g.scale(s, s);
    if (flash) g.globalAlpha = 0.75;
    if (kind === 'rat') {
      g.strokeStyle = '#e8a0a8'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(38, 42); g.quadraticCurveTo(74, 52, 84, 22); g.stroke();
      ellipse(g, 4, 28, 44, 30, '#9a8fa8', INK);
      ellipse(g, -30, 2, 26, 22, '#a89bb8', INK);
      ellipse(g, -18, -22, 12, 12, '#9a8fa8', INK); ellipse(g, -18, -22, 6, 6, '#ffb3c0');
      eye(g, -38, -4, 5.4, true);
      tri(g, -56, 8, -44, 4, -46, 16, '#fff', INK);
      ellipse(g, -52, 4, 5, 4, '#e2607a');
      ellipse(g, -16, 56, 13, 7, '#8a7f9c', INK); ellipse(g, 28, 56, 13, 7, '#8a7f9c', INK);
    } else if (kind === 'chicken') {
      ellipse(g, 2, 26, 38, 34, '#fff7ea', INK);
      g.strokeStyle = '#e8cfa0'; g.lineWidth = 5;
      g.beginPath(); g.arc(6, 28, 20, 0.4, 2.4); g.stroke();
      ellipse(g, -24, -16, 20, 19, '#fff7ea', INK);
      ellipse(g, -30, -38, 7, 9, '#e63946', INK);
      ellipse(g, -18, -40, 7, 10, '#e63946', INK);
      ellipse(g, -7, -36, 6, 8, '#e63946', INK);
      tri(g, -46, -14, -30, -20, -30, -6, '#ffb703', INK);
      eye(g, -28, -20, 5, true);
      g.strokeStyle = '#ffb703'; g.lineWidth = 4;
      for (const lx of [-12, 16]) {
        g.beginPath(); g.moveTo(lx, 56); g.lineTo(lx, 66); g.stroke();
        g.beginPath(); g.moveTo(lx - 7, 68); g.lineTo(lx + 8, 68); g.stroke();
      }
      tri(g, 34, 2, 58, -20, 46, 20, '#f3e2c2', INK);
    } else if (kind === 'crow') {
      ellipse(g, 4, 24, 38, 30, '#33415c', INK);
      ellipse(g, -26, -8, 21, 19, '#3d4e6e', INK);
      tri(g, -62, -2, -38, -14, -38, 6, '#ffb703', INK);
      eye(g, -32, -12, 5.2, true);
      tri(g, 30, 8, 66, 34, 34, 38, '#26334d', INK);
      ellipse(g, 8, 22, 22, 15, '#46587a');
      ellipse(g, -34, 22, 8, 8, '#ffd23f', INK);
      g.strokeStyle = '#ffb703'; g.lineWidth = 4;
      for (const lx of [-8, 18]) {
        g.beginPath(); g.moveTo(lx, 50); g.lineTo(lx, 64); g.stroke();
      }
    } else if (kind === 'goat') {
      ellipse(g, 8, 26, 44, 31, '#efe6d8', INK);
      ellipse(g, -34, -2, 22, 26, '#f7efe0', INK);
      g.strokeStyle = '#b08968'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.arc(-24, -30, 14, Math.PI * 0.9, Math.PI * 1.9); g.stroke();
      g.beginPath(); g.arc(-44, -26, 11, Math.PI * 0.9, Math.PI * 1.9); g.stroke();
      eye(g, -42, -8, 5.2, true);
      ellipse(g, -52, 12, 7, 5, '#d8bfa8');
      tri(g, -40, 20, -28, 20, -34, 38, '#e2d4c0', INK);
      g.fillStyle = '#d8c8ae';
      for (const lx of [-22, 34]) { rr(g, lx - 6, 46, 12, 20, 4); g.fill(); }
    } else if (kind === 'tout') {
      person(g, '#c68642', '#ffcf3f', '#3d5a80', () => {
        rr(g, -26, -52, 52, 13, 6); g.fillStyle = '#e63946'; g.fill();
        g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
        rr(g, -34, -42, 68, 7, 3); g.fillStyle = '#c1121f'; g.fill();
      });
      eye(g, -9, -24, 4.6, true); eye(g, 9, -24, 4.6, true);
      g.strokeStyle = INK; g.lineWidth = 3;
      g.beginPath(); g.arc(0, -6, 8, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      rr(g, 30, 22, 30, 20, 4); g.fillStyle = '#fff'; g.fill(); g.stroke();
      g.fillStyle = '#e63946'; g.font = 'bold 15px sans-serif';
      g.textAlign = 'center'; g.fillText('PARK', 45, 37);
    } else if (kind === 'guard') {
      person(g, '#8d5524', '#2a6f5e', '#264653', () => {
        rr(g, -25, -52, 50, 14, 6); g.fillStyle = '#1d4e42'; g.fill();
        g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
        ellipse(g, 0, -45, 6, 6, '#ffd23f', INK);
      });
      eye(g, -9, -24, 4.6, true); eye(g, 9, -24, 4.6, true);
      rr(g, -13, -13, 26, 7, 3); g.fillStyle = INK; g.fill();
      g.strokeStyle = '#7f5539'; g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(38, 30); g.lineTo(56, 2); g.stroke();
      ellipse(g, 0, 22, 7, 7, '#ffd23f', INK);
    } else if (kind === 'imp') {
      ellipse(g, 0, 28, 34, 32, '#e63946', INK);
      ellipse(g, 0, 38, 19, 20, '#ffb3a0');
      tri(g, -26, -18, -38, -48, -8, -30, '#c1121f', INK);
      tri(g, 26, -18, 38, -48, 8, -30, '#c1121f', INK);
      ellipse(g, 0, -14, 30, 27, '#ef476f', INK);
      eye(g, -12, -18, 6, true); eye(g, 12, -18, 6, true);
      g.strokeStyle = INK; g.lineWidth = 3;
      g.beginPath(); g.arc(0, -4, 12, 0.15, Math.PI - 0.15); g.stroke();
      tri(g, -9, 2, -3, 2, -6, 11, '#fff', INK);
      tri(g, 3, 2, 9, 2, 6, 11, '#fff', INK);
      g.strokeStyle = '#2d9d4e'; g.lineWidth = 6; g.lineCap = 'round';
      g.beginPath(); g.moveTo(0, -40); g.quadraticCurveTo(8, -54, 18, -52); g.stroke();
      ellipse(g, -16, 58, 12, 7, '#c1121f', INK); ellipse(g, 16, 58, 12, 7, '#c1121f', INK);
    } else if (kind === 'auntie') {
      person(g, '#e0ac69', '#9b5de5', '#5a189a', () => {
        ellipse(g, 0, -44, 17, 14, '#4a3728', INK);
        ellipse(g, 14, -52, 9, 9, '#4a3728', INK);
        ellipse(g, -16, -34, 6, 6, '#ffd23f', INK);
      });
      eye(g, -9, -24, 4.6, true); eye(g, 9, -24, 4.6, true);
      g.strokeStyle = '#c1121f'; g.lineWidth = 3.4;
      g.beginPath(); g.arc(0, -8, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      g.strokeStyle = '#9aa5b1'; g.lineWidth = 5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(38, 30); g.lineTo(52, -6); g.stroke();
      ellipse(g, 54, -12, 10, 12, '#c3ccd6', INK);
      rr(g, -58, 18, 26, 34, 4); g.fillStyle = '#f1fa8c'; g.fill();
      g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#c1121f'; g.font = 'bold 16px sans-serif'; g.textAlign = 'center';
      g.fillText('-50%', -45, 40);
    } else { // boss: Pak Boss Stall, awning hat and money apron
      person(g, '#a9713d', '#c1121f', '#3a2a1a', () => {
        for (let i = 0; i < 5; i++) {
          g.fillStyle = i % 2 ? '#fff3d6' : '#e63946';
          rr(g, -52 + i * 21, -66, 21, 22, 3); g.fill();
          g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke();
        }
        rr(g, -56, -46, 112, 8, 4); g.fillStyle = '#8d0801'; g.fill();
      });
      eye(g, -10, -24, 5, true); eye(g, 10, -24, 5, true);
      rr(g, -15, -13, 30, 8, 4); g.fillStyle = INK; g.fill();
      rr(g, -20, 12, 40, 40, 8); g.fillStyle = '#f4e1c1'; g.fill();
      g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      ellipse(g, 0, 30, 11, 11, '#ffd23f', INK);
      g.fillStyle = '#8a5a00'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center';
      g.fillText('$', 0, 36);
      g.strokeStyle = '#7f5539'; g.lineWidth = 9; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-40, 34); g.lineTo(-58, 6); g.stroke();
      ellipse(g, -60, 0, 13, 13, '#ffd23f', INK);
    }
    g.restore();
  }

  // Small flat icons for cards / relics / potions, centred on (x,y).
  function drawIcon(g, icon, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.lineWidth = 3; g.strokeStyle = INK; g.lineCap = 'round';
    if (icon === 'chili' || icon === 'burst') {
      g.beginPath(); g.moveTo(-4, -16);
      g.quadraticCurveTo(22, -6, 12, 18); g.quadraticCurveTo(6, 30, -8, 26);
      g.quadraticCurveTo(8, 12, -4, -16); g.closePath();
      g.fillStyle = icon === 'burst' ? '#ff5400' : '#e63946'; g.fill(); g.stroke();
      g.strokeStyle = '#2d9d4e'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-4, -16); g.quadraticCurveTo(2, -28, 14, -28); g.stroke();
      if (icon === 'burst') {
        g.strokeStyle = '#ffb703'; g.lineWidth = 4;
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + 0.4;
          g.beginPath();
          g.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
          g.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); g.stroke();
        }
      }
    } else if (icon === 'paw') {
      ellipse(g, 0, 10, 15, 12, '#f59a3c', INK);
      for (const [tx, ty] of [[-18, -6], [-6, -14], [7, -14], [18, -6]]) {
        ellipse(g, tx, ty, 6.4, 8, '#f59a3c', INK);
      }
    } else if (icon === 'claw') {
      g.strokeStyle = '#5a4a3a'; g.lineWidth = 5;
      for (const dx of [-14, 0, 14]) {
        g.beginPath(); g.moveTo(dx - 6, -20);
        g.quadraticCurveTo(dx + 8, 0, dx - 2, 22); g.stroke();
      }
    } else if (icon === 'fish') {
      ellipse(g, -4, 0, 22, 13, '#4cc9f0', INK);
      tri(g, 14, 0, 30, -14, 30, 14, '#4361ee', INK);
      ellipse(g, -14, -3, 3.6, 3.6, INK);
      g.strokeStyle = '#4361ee'; g.lineWidth = 3.4;
      g.beginPath(); g.arc(-2, 0, 9, -1, 1); g.stroke();
    } else if (icon === 'basket') {
      g.beginPath(); g.moveTo(-24, -6); g.lineTo(24, -6); g.lineTo(17, 22); g.lineTo(-17, 22);
      g.closePath(); g.fillStyle = '#d9a05b'; g.fill(); g.stroke();
      g.strokeStyle = '#a9713d'; g.lineWidth = 3.4;
      for (const yy of [3, 12]) { g.beginPath(); g.moveTo(-21, yy); g.lineTo(21, yy); g.stroke(); }
      g.beginPath(); g.arc(0, -6, 19, Math.PI, 0); g.stroke();
      ellipse(g, -8, -14, 8, 8, '#e63946', INK); ellipse(g, 9, -15, 8, 8, '#ffb703', INK);
    } else if (icon === 'crate') {
      rr(g, -22, -18, 44, 40, 4); g.fillStyle = '#c68b4e'; g.fill(); g.stroke();
      g.strokeStyle = '#8a5a2b'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(-22, -18); g.lineTo(22, 22); g.stroke();
      g.beginPath(); g.moveTo(22, -18); g.lineTo(-22, 22); g.stroke();
    } else if (icon === 'umbrella') {
      g.beginPath(); g.arc(0, 2, 27, Math.PI, 0); g.closePath();
      g.fillStyle = '#0e9594'; g.fill(); g.stroke();
      g.fillStyle = '#ffd23f';
      g.beginPath(); g.moveTo(0, -25); g.arc(0, 2, 27, -Math.PI / 2, -Math.PI / 6);
      g.lineTo(0, 2); g.closePath(); g.fill();
      g.strokeStyle = '#7f5539'; g.lineWidth = 4.4;
      g.beginPath(); g.moveTo(0, 2); g.lineTo(0, 22);
      g.quadraticCurveTo(0, 30, 9, 28); g.stroke();
    } else if (icon === 'coin') {
      ellipse(g, 0, 0, 19, 19, '#ffd23f', INK);
      ellipse(g, 0, 0, 13, 13, null, '#d9a400');
      g.fillStyle = '#8a5a00'; g.font = 'bold 19px sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', 0, 1);
    } else if (icon === 'hop') {
      g.strokeStyle = '#0e9594'; g.lineWidth = 6;
      for (const dy of [-13, 3]) {
        g.beginPath(); g.moveTo(-16, dy + 12); g.lineTo(0, dy - 6); g.lineTo(16, dy + 12); g.stroke();
      }
      ellipse(g, 0, 24, 15, 4.6, 'rgba(58,36,16,0.3)');
    } else if (icon === 'tail') {
      g.strokeStyle = '#f59a3c'; g.lineWidth = 13;
      g.beginPath(); g.moveTo(-20, 20); g.quadraticCurveTo(16, 22, 14, -18); g.stroke();
      g.strokeStyle = '#d97716'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(8, -2); g.lineTo(20, 2); g.stroke();
      g.beginPath(); g.moveTo(11, -14); g.lineTo(22, -11); g.stroke();
    } else if (icon === 'bell') {
      g.beginPath(); g.arc(0, -2, 17, Math.PI, 0); g.lineTo(19, 14); g.lineTo(-19, 14);
      g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.stroke();
      ellipse(g, 0, 20, 6, 6, '#d9a400', INK);
      ellipse(g, 0, -22, 5, 5, '#d9a400', INK);
    } else if (icon === 'mortar') {
      g.beginPath(); g.moveTo(-24, -4); g.quadraticCurveTo(-20, 22, 0, 22);
      g.quadraticCurveTo(20, 22, 24, -4); g.closePath();
      g.fillStyle = '#8d99ae'; g.fill(); g.stroke();
      rr(g, -26, -12, 52, 9, 4); g.fillStyle = '#6c7a89'; g.fill(); g.stroke();
      g.strokeStyle = '#5a4a3a'; g.lineWidth = 8;
      g.beginPath(); g.moveTo(6, -8); g.lineTo(24, -28); g.stroke();
      ellipse(g, -8, -14, 7, 5, '#e63946');
    } else if (icon === 'skewer') {
      g.strokeStyle = '#a9713d'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(-22, 24); g.lineTo(24, -24); g.stroke();
      for (let i = 0; i < 4; i++) {
        const px = -11 + i * 9, py = 11 - i * 9;
        rr(g, px - 8, py - 8, 16, 16, 5);
        g.fillStyle = i % 2 ? '#e76f51' : '#f4a261'; g.fill(); g.stroke();
      }
    } else if (icon === 'leaf') {
      g.beginPath(); g.moveTo(-18, 20);
      g.quadraticCurveTo(-20, -16, 20, -20); g.quadraticCurveTo(20, 16, -18, 20);
      g.closePath(); g.fillStyle = '#57cc5e'; g.fill(); g.stroke();
      g.strokeStyle = '#2d7a35'; g.lineWidth = 3.4;
      g.beginPath(); g.moveTo(-16, 18); g.quadraticCurveTo(0, 0, 18, -18); g.stroke();
    } else if (icon === 'jar') {
      rr(g, -15, -14, 30, 38, 7); g.fillStyle = '#ef476f'; g.fill(); g.stroke();
      rr(g, -17, -24, 34, 11, 4); g.fillStyle = '#ffd23f'; g.fill(); g.stroke();
      ellipse(g, 0, 4, 8, 10, '#fff1d6');
    } else if (icon === 'moon') {
      g.beginPath(); g.arc(0, 0, 21, 0.7, Math.PI * 2 - 0.7);
      g.quadraticCurveTo(6, 0, 15, -17); g.closePath();
      g.fillStyle = '#ffd23f'; g.fill(); g.stroke();
    } else if (icon === 'apron') {
      g.beginPath(); g.moveTo(-10, -24); g.lineTo(10, -24); g.lineTo(20, 24); g.lineTo(-20, 24);
      g.closePath(); g.fillStyle = '#4cc9f0'; g.fill(); g.stroke();
      rr(g, -11, 4, 22, 15, 4); g.fillStyle = '#caf0f8'; g.fill(); g.stroke();
    } else if (icon === 'scale') {
      g.strokeStyle = '#8a5a00'; g.lineWidth = 4.4;
      g.beginPath(); g.moveTo(0, -24); g.lineTo(0, 18); g.stroke();
      g.beginPath(); g.moveTo(-24, -18); g.lineTo(24, -18); g.stroke();
      for (const sx of [-24, 24]) {
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(sx, -18); g.lineTo(sx - 11, 2); g.stroke();
        g.beginPath(); g.moveTo(sx, -18); g.lineTo(sx + 11, 2); g.stroke();
        g.beginPath(); g.arc(sx, 2, 12, 0, Math.PI); g.closePath();
        g.fillStyle = '#ffd23f'; g.fill(); g.stroke();
      }
      rr(g, -13, 18, 26, 7, 3); g.fillStyle = '#8a5a00'; g.fill();
    } else {
      ellipse(g, 0, 0, 16, 16, '#ffd23f', INK);
    }
    g.restore();
  }

  function chiliPip(g, x, y, s, on) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.moveTo(-3, -13);
    g.quadraticCurveTo(17, -5, 9, 14); g.quadraticCurveTo(4, 23, -7, 20);
    g.quadraticCurveTo(6, 9, -3, -13); g.closePath();
    g.fillStyle = on ? '#e63946' : '#d9c69c'; g.fill();
    g.lineWidth = 2.4; g.strokeStyle = on ? '#8d0801' : '#a98f5f'; g.stroke();
    g.strokeStyle = on ? '#2d9d4e' : '#b9c4a8'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-3, -13); g.quadraticCurveTo(2, -22, 11, -22); g.stroke();
    g.restore();
  }

  // One striped stall awning with crates, for backgrounds and the map.
  function stall(g, x, y, w, h, c1, c2) {
    g.fillStyle = '#a9713d';
    g.fillRect(x + 6, y + h * 0.34, 7, h * 0.66);
    g.fillRect(x + w - 13, y + h * 0.34, 7, h * 0.66);
    const stripes = 6;
    for (let i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 ? c2 : c1;
      const sx = x + (w / stripes) * i;
      g.beginPath();
      g.moveTo(sx, y + h * 0.34); g.lineTo(sx + w / stripes, y + h * 0.34);
      g.lineTo(sx + w / stripes - 5, y); g.lineTo(sx + 5, y);
      g.closePath(); g.fill();
      g.beginPath(); g.arc(sx + w / stripes / 2, y + h * 0.34, w / stripes / 2, 0, Math.PI);
      g.fill();
    }
    g.fillStyle = '#8a5a2b';
    g.fillRect(x + 2, y + h * 0.72, w - 4, h * 0.1);
    const goods = ['#e63946', '#ffb703', '#57cc5e', '#f4845f', '#9b5de5'];
    for (let i = 0; i < 5; i++) {
      ellipse(g, x + w * (0.14 + i * 0.18), y + h * 0.66, w * 0.07, h * 0.09, goods[i], INK);
    }
  }

  // Background shopper silhouette: head, shoulders, shopping bag. Drawn
  // washed-out by the caller so the crowd never fights the fighters.
  function shopper(g, x, y, s, color, flip) {
    g.save(); g.translate(x, y); g.scale((flip ? -1 : 1) * s, s);
    g.fillStyle = color;
    ellipse(g, 0, -52, 13, 14, color);
    g.beginPath(); g.arc(0, -58, 15, Math.PI, 0); g.fill(); // hat brim
    g.beginPath();
    g.moveTo(-17, 26); g.quadraticCurveTo(-19, -26, -9, -38);
    g.lineTo(9, -38); g.quadraticCurveTo(19, -26, 17, 26);
    g.closePath(); g.fill();
    rr(g, 16, -6, 17, 24, 3); g.fill(); // shopping bag
    g.strokeStyle = color; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(12, -24); g.lineTo(22, -8); g.stroke();
    g.restore();
  }

  return { rr, ellipse, tri, shadow, drawMimi, drawEnemy, drawIcon, chiliPip, stall, shopper, INK };
})();
