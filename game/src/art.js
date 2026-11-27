// Gobble Dash — art: every sprite and backdrop is drawn procedurally on the
// canvas (no image files): the turkey, the farmer, the farmyard and the kitchen,
// in one warm autumn palette.
(function (GD) {
  const C = GD.Config;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }

  function drawSun(ctx, x, y) {
    const glow = ctx.createRadialGradient(x, y, 8, x, y, 120);
    glow.addColorStop(0, 'rgba(255, 236, 170, 0.95)');
    glow.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 120, y - 120, 240, 240);
    ctx.fillStyle = '#ffdf6b';
    circle(ctx, x, y, 40);
    ctx.fill();
  }

  function drawCloud(ctx, x, y, s) {
    ctx.fillStyle = 'rgba(255, 248, 230, 0.9)';
    circle(ctx, x, y, 22 * s);
    ctx.fill();
    circle(ctx, x + 24 * s, y + 4 * s, 16 * s);
    ctx.fill();
    circle(ctx, x - 25 * s, y + 5 * s, 15 * s);
    ctx.fill();
  }

  function drawBarn(ctx, x, groundY) {
    ctx.fillStyle = C.BARN_RED;
    ctx.fillRect(x, groundY - 150, 190, 150);
    ctx.fillStyle = '#7e241b';
    ctx.beginPath();
    ctx.moveTo(x - 14, groundY - 150);
    ctx.lineTo(x + 95, groundY - 218);
    ctx.lineTo(x + 204, groundY - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d1a12';
    ctx.fillRect(x + 66, groundY - 96, 58, 96);
    ctx.strokeStyle = C.CREAM;
    ctx.lineWidth = 5;
    ctx.strokeRect(x + 66, groundY - 96, 58, 96);
    ctx.beginPath();
    ctx.moveTo(x + 66, groundY - 96);
    ctx.lineTo(x + 124, groundY);
    ctx.moveTo(x + 124, groundY - 96);
    ctx.lineTo(x + 66, groundY);
    ctx.stroke();
    ctx.fillStyle = C.CREAM;
    circle(ctx, x + 95, groundY - 178, 15);
    ctx.fill();
    ctx.fillStyle = '#8d99a6';
    ctx.fillRect(x + 236, groundY - 176, 44, 176);
    ctx.fillStyle = '#6e7987';
    ctx.beginPath();
    ctx.ellipse(x + 258, groundY - 176, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawAutumnTree(ctx, x, groundY, s, hueShift) {
    ctx.fillStyle = '#6b4226';
    ctx.fillRect(x - 7 * s, groundY - 92 * s, 14 * s, 92 * s);
    const blobs = ['#d2691e', '#e07b28', '#c7512f', '#e8a13a'];
    const tone = blobs[hueShift % blobs.length];
    ctx.fillStyle = tone;
    circle(ctx, x, groundY - 128 * s, 40 * s);
    ctx.fill();
    circle(ctx, x - 30 * s, groundY - 104 * s, 27 * s);
    ctx.fill();
    circle(ctx, x + 30 * s, groundY - 106 * s, 28 * s);
    ctx.fill();
  }

  function drawFarmBackdrop(ctx, scrollX, t) {
    const sky = ctx.createLinearGradient(0, 0, 0, 430);
    sky.addColorStop(0, C.SKY_TOP);
    sky.addColorStop(1, C.SKY_LOW);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, C.VIEW_W, 430);
    drawSun(ctx, 986, 92);
    const cloudDrift = (scrollX * 0.12 + t * 6) % 1400;
    drawCloud(ctx, 240 - cloudDrift + 700, 84, 1.1);
    drawCloud(ctx, 760 - cloudDrift, 140, 0.8);
    drawCloud(ctx, 1180 - cloudDrift + 300, 62, 0.95);
    const barnX = 620 - (scrollX * 0.35) % 2600;
    drawBarn(ctx, barnX, 428);
    drawBarn(ctx, barnX + 1500, 428);
    for (let i = 0; i < 6; i += 1) {
      const treeX = ((i * 430 - scrollX * 0.55) % 1500 + 1500) % 1500 - 160;
      drawAutumnTree(ctx, treeX, 430, 0.9 + (i % 3) * 0.14, i);
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(0, 428, C.VIEW_W, 340);
    ctx.fillStyle = '#7c4f24';
    ctx.fillRect(0, 428, C.VIEW_W, 10);
    GD.Art.drawLaneBands(ctx, '#96662f', '#835627');
    const fenceOffset = scrollX % 92;
    ctx.fillStyle = '#a9804f';
    for (let x = -fenceOffset; x < C.VIEW_W + 92; x += 92) {
      ctx.fillRect(x, 402, 9, 34);
    }
    ctx.fillRect(0, 410, C.VIEW_W, 6);
  }

  function drawKitchenBackdrop(ctx, scrollX, t) {
    ctx.fillStyle = '#e8d3ac';
    ctx.fillRect(0, 0, C.VIEW_W, 430);
    ctx.fillStyle = '#dfc294';
    for (let y = 0; y < 428; y += 54) {
      ctx.fillRect(0, y, C.VIEW_W, 3);
    }
    const windowX = 830 - (scrollX * 0.2) % 1900;
    ctx.fillStyle = '#bfe3ef';
    rr(ctx, windowX, 56, 190, 150, 8);
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 8;
    rr(ctx, windowX, 56, 190, 150, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(windowX + 95, 56);
    ctx.lineTo(windowX + 95, 206);
    ctx.stroke();
    ctx.fillStyle = '#f4a259';
    circle(ctx, windowX + 48, 96, 20);
    ctx.fill();
    ctx.fillStyle = '#5d7a3a';
    ctx.fillRect(windowX, 178, 190, 28);
    for (let i = 0; i < 5; i += 1) {
      const panX = ((i * 300 - scrollX * 0.45) % 1500 + 1500) % 1500 - 120;
      ctx.strokeStyle = '#6b4a2a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(panX, 30);
      ctx.lineTo(panX, 62);
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? '#9aa5ad' : '#7d8891';
      circle(ctx, panX, 88, 25 - (i % 3) * 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      circle(ctx, panX - 7, 80, 8);
      ctx.fill();
    }
    ctx.fillStyle = '#caa06a';
    ctx.fillRect(0, 396, C.VIEW_W, 34);
    ctx.fillStyle = '#b78d52';
    ctx.fillRect(0, 424, C.VIEW_W, 6);
    ctx.fillStyle = '#e9e2d0';
    ctx.fillRect(0, 430, C.VIEW_W, 338);
    const tile = 64;
    const off = Math.floor(scrollX) % tile;
    ctx.fillStyle = '#cdb894';
    for (let y = 430; y < C.VIEW_H; y += tile) {
      for (let x = -off; x < C.VIEW_W + tile; x += tile) {
        const dark = ((x + off) / tile + y / tile) % 2 === 0;
        if (dark) {
          ctx.fillRect(x, y, tile, tile);
        }
      }
    }
    GD.Art.drawLaneBands(ctx, 'rgba(120, 84, 40, 0.20)', 'rgba(120, 84, 40, 0.34)');
  }

  GD.Art = {
    drawLaneBands(ctx, light, dark) {
      C.LANE_Y.forEach((laneY, index) => {
        ctx.fillStyle = index % 2 === 0 ? light : dark;
        ctx.fillRect(0, laneY - 44, C.VIEW_W, 96);
      });
      ctx.fillStyle = 'rgba(58, 31, 13, 0.25)';
      C.LANE_Y.forEach((laneY) => {
        ctx.fillRect(0, laneY + 40, C.VIEW_W, 3);
      });
    },
    backdrop(ctx, stage, scrollX, t) {
      if (stage === 1) {
        drawKitchenBackdrop(ctx, scrollX, t);
      }
      if (stage === 0) {
        drawFarmBackdrop(ctx, scrollX, t);
      }
    },
    hayBale(ctx, x, feetY) {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(x, feetY - 30, 56, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b9832e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(x, feetY - 30, 40, 21, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, feetY - 30, 22, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#e8bc62';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i += 1) {
        ctx.beginPath();
        ctx.moveTo(x + i * 18, feetY - 56);
        ctx.lineTo(x + i * 22, feetY - 66);
        ctx.stroke();
      }
    },
    crate(ctx, x, feetY) {
      ctx.fillStyle = '#a9743a';
      ctx.fillRect(x - 48, feetY - 66, 96, 66);
      ctx.strokeStyle = '#7c4f24';
      ctx.lineWidth = 5;
      ctx.strokeRect(x - 48, feetY - 66, 96, 66);
      ctx.beginPath();
      ctx.moveTo(x - 48, feetY - 66);
      ctx.lineTo(x + 48, feetY);
      ctx.moveTo(x + 48, feetY - 66);
      ctx.lineTo(x - 48, feetY);
      ctx.stroke();
    },
    fenceHurdle(ctx, x, feetY) {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 44, feetY - 12, 88, 10);
      ctx.fillRect(x - 44, feetY - 44, 88, 10);
      ctx.fillRect(x - 38, feetY - 62, 11, 62);
      ctx.fillRect(x + 27, feetY - 62, 11, 62);
      ctx.fillStyle = '#6e4520';
      ctx.fillRect(x - 44, feetY - 44, 88, 4);
    },
    mudPuddle(ctx, x, feetY) {
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.ellipse(x, feetY - 2, 62, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#77512a';
      ctx.beginPath();
      ctx.ellipse(x - 14, feetY - 4, 30, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    },
    pitchfork(ctx, x, feetY) {
      ctx.strokeStyle = '#7c4f24';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x - 16, feetY);
      ctx.lineTo(x + 10, feetY - 74);
      ctx.stroke();
      ctx.strokeStyle = '#aeb6bc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 10, feetY - 74);
      ctx.lineTo(x + 26, feetY - 96);
      ctx.moveTo(x + 10, feetY - 74);
      ctx.lineTo(x + 12, feetY - 100);
      ctx.moveTo(x + 10, feetY - 74);
      ctx.lineTo(x - 2, feetY - 94);
      ctx.stroke();
    },
    oven(ctx, x, feetY, flame) {
      ctx.fillStyle = '#4c4f55';
      rr(ctx, x - 56, feetY - 118, 112, 118, 8);
      ctx.fill();
      ctx.fillStyle = '#33363b';
      rr(ctx, x - 42, feetY - 96, 84, 62, 6);
      ctx.fill();
      if (flame > 0.05) {
        const flicker = 0.82 + 0.18 * Math.sin(feetY + x);
        ctx.fillStyle = '#e8641c';
        ctx.beginPath();
        ctx.ellipse(x, feetY - 62, 32 * flame * flicker, 27 * flame, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f7b733';
        ctx.beginPath();
        ctx.ellipse(x, feetY - 58, 18 * flame * flicker, 16 * flame, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#22242a';
      ctx.fillRect(x - 56, feetY - 118, 112, 14);
      ctx.fillStyle = '#c8ccd0';
      circle(ctx, x - 30, feetY - 111, 5);
      ctx.fill();
      circle(ctx, x + 30, feetY - 111, 5);
      ctx.fill();
      ctx.fillStyle = '#8f959c';
      ctx.fillRect(x - 14, feetY - 140, 28, 24);
    },
    knife(ctx, x, y, angle) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = '#d7dde2';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(52, -7);
      ctx.lineTo(58, 0);
      ctx.lineTo(52, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6b4226';
      rr(ctx, -26, -6, 27, 12, 5);
      ctx.fill();
      ctx.restore();
    },
    table(ctx, x, feetY) {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 72, feetY - 58, 144, 12);
      ctx.fillRect(x - 64, feetY - 46, 10, 46);
      ctx.fillRect(x + 54, feetY - 46, 10, 46);
      ctx.fillStyle = '#e8e2d0';
      ctx.fillRect(x - 72, feetY - 66, 144, 9);
      ctx.fillStyle = C.PUMPKIN;
      circle(ctx, x - 30, feetY - 76, 13);
      ctx.fill();
      ctx.fillStyle = '#b8541f';
      circle(ctx, x + 26, feetY - 74, 10);
      ctx.fill();
    },
    corn(ctx, x, y, golden, phase) {
      const bob = Math.sin(phase) * 4;
      ctx.save();
      ctx.translate(x, y + bob);
      ctx.rotate(0.5);
      ctx.fillStyle = golden ? '#ffd94d' : '#f2b63c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 10, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = golden ? '#d9a41c' : '#c78d24';
      ctx.lineWidth = 1.6;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(i * 6, -16);
        ctx.lineTo(i * 6, 16);
        ctx.stroke();
      }
      ctx.fillStyle = '#7a8c2f';
      ctx.beginPath();
      ctx.ellipse(-8, 14, 6, 12, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(8, 14, 6, 12, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
    freedomFence(ctx, x) {
      ctx.fillStyle = '#7a4a21';
      for (let i = 0; i < 5; i += 1) {
        ctx.fillRect(x + i * 26 - 52, 330, 12, 380);
      }
      ctx.fillStyle = '#96662f';
      ctx.fillRect(x - 66, 372, 150, 14);
      ctx.fillRect(x - 66, 470, 150, 14);
      ctx.fillStyle = '#fdf6dd';
      rr(ctx, x - 58, 268, 116, 52, 8);
      ctx.fill();
      ctx.fillStyle = C.INK;
      ctx.font = 'bold 25px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('FREEDOM', x, 303);
    },
    pumpkinPatch(ctx, x, feetY) {
      ctx.fillStyle = C.PUMPKIN;
      circle(ctx, x, feetY - 14, 20);
      ctx.fill();
      ctx.fillStyle = '#c96a1e';
      circle(ctx, x + 30, feetY - 10, 14);
      ctx.fill();
      ctx.fillStyle = '#5d7a3a';
      ctx.fillRect(x - 3, feetY - 36, 6, 9);
    },
    featherIcon(ctx, x, y, s, dim) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.5);
      ctx.globalAlpha = dim ? 0.25 : 1;
      ctx.fillStyle = '#8a5a2b';
      ctx.beginPath();
      ctx.ellipse(0, 0, 8 * s, 17 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e07b28';
      ctx.beginPath();
      ctx.ellipse(0, -3 * s, 5 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 16 * s);
      ctx.lineTo(0, -15 * s);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    },
    exclaim(ctx, x, y, scale, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = '#fff8e6';
      circle(ctx, 0, 0, 17);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      circle(ctx, 0, 0, 17);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = 'bold 26px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, 10);
      ctx.restore();
    },
  };
})(window.GD = window.GD || {});

// Gobble Dash — art, the characters: the turkey and the farmer, drawn in parts so
// the run cycle, the crouch and the lunge all read at a glance.
(function (GD) {
  const Art = GD.Art;

  function fanFeather(ctx, angle, length, width, fill) {
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(0, -length / 2, width, length / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3e2b8';
    ctx.beginPath();
    ctx.ellipse(0, -length + 7, width * 0.72, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  Art.turkey = function (ctx, x, feetY, o) {
    const air = o.air || 0;
    const crouch = o.crouch || 0;
    const bodyY = feetY - 46 - air + crouch * 17;
    ctx.save();
    if (o.alpha !== undefined) {
      ctx.globalAlpha = o.alpha;
    }
    ctx.fillStyle = 'rgba(58, 31, 13, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x, feetY + 6, 52, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x - 34, bodyY + 4);
    const fanTilt = -0.5 + crouch * 0.35;
    const fanColors = ['#6e4520', '#8a5a2b', '#5d3a1a', '#96662f', '#6e4520', '#7c4f24'];
    for (let i = 0; i < 6; i += 1) {
      const angle = fanTilt + (i - 2.5) * 0.24;
      fanFeather(ctx, angle, 62 - Math.abs(i - 2.5) * 5, 10, fanColors[i]);
    }
    ctx.restore();
    const legSwing = Math.sin(o.phase) * 15;
    ctx.strokeStyle = '#e07b28';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const hipY = bodyY + 26;
    if (air > 3) {
      ctx.beginPath();
      ctx.moveTo(x - 6, hipY);
      ctx.lineTo(x - 20, hipY + 22);
      ctx.moveTo(x + 10, hipY);
      ctx.lineTo(x - 2, hipY + 24);
      ctx.stroke();
    }
    if (air <= 3) {
      ctx.beginPath();
      ctx.moveTo(x - 6, hipY);
      ctx.lineTo(x - 6 + legSwing, feetY - 2);
      ctx.moveTo(x + 10, hipY);
      ctx.lineTo(x + 10 - legSwing, feetY - 2);
      ctx.stroke();
    }
    const bodyGrad = ctx.createLinearGradient(x - 46, bodyY - 30, x + 46, bodyY + 30);
    bodyGrad.addColorStop(0, '#8a5a2b');
    bodyGrad.addColorStop(0.55, '#6e4520');
    bodyGrad.addColorStop(1, '#54331a');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(x, bodyY, 47, 31 - crouch * 6, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(64, 110, 110, 0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x - 2, bodyY - 4, 38, 22, -0.08, 0.25, Math.PI - 0.4);
    ctx.stroke();
    ctx.fillStyle = '#7c4f24';
    ctx.beginPath();
    ctx.ellipse(x - 6, bodyY + 2, 26, 17, 0.35 + Math.sin(o.phase) * 0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#54331a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x - 14 + i * 9, bodyY + 2, 8, 0.3, Math.PI - 0.6);
      ctx.stroke();
    }
    const neckBaseX = x + 36;
    const neckBaseY = bodyY - 14;
    const headX = neckBaseX + 13 - crouch * 7;
    const headY = neckBaseY - 24 + crouch * 10;
    ctx.strokeStyle = '#7d94a8';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(neckBaseX, neckBaseY);
    ctx.quadraticCurveTo(neckBaseX + 10, neckBaseY - 12, headX, headY + 6);
    ctx.stroke();
    ctx.fillStyle = '#8fa9bd';
    ctx.beginPath();
    ctx.arc(headX, headY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d23b2e';
    ctx.beginPath();
    ctx.ellipse(headX + 3, headY + 9, 5, 9, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(headX + 10, headY + 3, 3.4, 7, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2b63c';
    ctx.beginPath();
    ctx.moveTo(headX + 11, headY - 2);
    ctx.lineTo(headX + 25, headY + 2);
    ctx.lineTo(headX + 11, headY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 4, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241407';
    ctx.beginPath();
    ctx.arc(headX + 5.4, headY - 4, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  Art.farmer = function (ctx, x, feetY, o) {
    const lunge = o.lunge || 0;
    const swing = Math.sin(o.phase);
    ctx.save();
    ctx.fillStyle = 'rgba(58, 31, 13, 0.3)';
    ctx.beginPath();
    ctx.ellipse(x, feetY + 6, 46, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    const hipY = feetY - 58;
    ctx.strokeStyle = '#33549e';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 4, hipY);
    ctx.lineTo(x - 6 + swing * 17, feetY - 4);
    ctx.moveTo(x + 6, hipY);
    ctx.lineTo(x + 8 - swing * 17, feetY - 4);
    ctx.stroke();
    ctx.fillStyle = '#4a2f1a';
    ctx.fillRect(x - 15 + swing * 17, feetY - 9, 17, 8);
    ctx.fillRect(x - 1 - swing * 17, feetY - 9, 17, 8);
    ctx.fillStyle = '#33549e';
    ctx.beginPath();
    ctx.ellipse(x, hipY - 16, 25, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3f63b8';
    ctx.fillRect(x - 24, hipY - 44, 48, 16);
    ctx.fillStyle = '#b8412f';
    ctx.fillRect(x - 25, hipY - 62, 50, 20);
    ctx.strokeStyle = '#8e2f21';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 25, hipY - 52);
    ctx.lineTo(x + 25, hipY - 52);
    ctx.stroke();
    ctx.strokeStyle = '#b8412f';
    ctx.lineWidth = 10;
    const backArmY = hipY - 48 + swing * 8;
    ctx.beginPath();
    ctx.moveTo(x - 16, hipY - 54);
    ctx.lineTo(x - 30, backArmY + 22);
    ctx.stroke();
    const knifeArmReach = 26 + lunge * 20;
    const knifeArmY = hipY - 58 - lunge * 14 - swing * 5;
    ctx.beginPath();
    ctx.moveTo(x + 16, hipY - 54);
    ctx.lineTo(x + knifeArmReach, knifeArmY + 16);
    ctx.stroke();
    Art.knife(ctx, x + knifeArmReach + 16, knifeArmY + 14, -0.5 - lunge * 0.4);
    const headY = hipY - 84;
    ctx.fillStyle = '#eebd8f';
    ctx.beginPath();
    ctx.arc(x + 2, headY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eebd8f';
    ctx.beginPath();
    ctx.ellipse(x + 19, headY + 3, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241407';
    ctx.beginPath();
    ctx.arc(x + 9, headY - 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#241407';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 3, headY - 10);
    ctx.lineTo(x + 14, headY - 9);
    ctx.stroke();
    ctx.beginPath();
    if (lunge > 0.4) {
      ctx.arc(x + 11, headY + 9, 4.6, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (lunge <= 0.4) {
      ctx.moveTo(x + 5, headY + 10);
      ctx.lineTo(x + 15, headY + 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#e8c95a';
    ctx.beginPath();
    ctx.ellipse(x + 1, headY - 13, 27, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 1, headY - 19, 14, 9, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b8412f';
    ctx.fillRect(x - 12, headY - 16, 26, 5);
    ctx.restore();
  };
})(window.GD = window.GD || {});
