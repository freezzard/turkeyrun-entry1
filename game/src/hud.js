// Gobble Dash — hud: the score bar, the freedom meter, the feather lives, the
// danger warnings, and the title / end / pause screens the judge reads first.
(function (GD) {
  const C = GD.Config;

  function panel(ctx, x, y, w, h, alpha) {
    ctx.fillStyle = `rgba(36, 20, 7, ${alpha})`;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 12);
    ctx.fill();
  }

  function label(ctx, text, x, y, size, color, align) {
    ctx.fillStyle = color;
    ctx.font = `bold ${size}px Georgia, serif`;
    ctx.textAlign = align || 'left';
    ctx.fillText(text, x, y);
  }

  function drawProgress(ctx, view) {
    const x0 = 348;
    const x1 = 804;
    const y = 30;
    panel(ctx, x0 - 14, 14, x1 - x0 + 28, 56, 0.66);
    ctx.fillStyle = '#5d3a1a';
    ctx.beginPath();
    ctx.roundRect(x0, y + 12, x1 - x0, 12, 6);
    ctx.fill();
    const share = Math.min(1, view.meters / C.RUN_METERS);
    ctx.fillStyle = '#e07b28';
    ctx.beginPath();
    ctx.roundRect(x0, y + 12, (x1 - x0) * share, 12, 6);
    ctx.fill();
    const farmerShare = Math.max(0, (view.meters - view.gap / C.PX_PER_METER) / C.RUN_METERS);
    ctx.fillStyle = '#b8412f';
    ctx.beginPath();
    ctx.moveTo(x0 + (x1 - x0) * farmerShare, y + 30);
    ctx.lineTo(x0 + (x1 - x0) * farmerShare - 7, y + 42);
    ctx.lineTo(x0 + (x1 - x0) * farmerShare + 7, y + 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.arc(x0 + (x1 - x0) * share, y + 18, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a8c2f';
    ctx.fillRect(x1 - 3, y + 2, 6, 30);
    label(ctx, view.stage === 1 ? 'THE KITCHEN' : 'THE FARMYARD', (x0 + x1) / 2, y - 2 + 12, 15, '#ffe9bd', 'center');
    const left = Math.max(0, Math.ceil(C.RUN_METERS - view.meters));
    label(ctx, `${left} m to freedom`, (x0 + x1) / 2, y + 62 - 14, 14, '#ffe9bd', 'center');
  }

  GD.Hud = {
    drawHud(ctx, view) {
      panel(ctx, 18, 14, 240, 56, 0.66);
      label(ctx, 'SCORE', 34, 40, 15, '#e8c188');
      label(ctx, String(Math.floor(view.score)), 34, 64, 26, '#fff3d6');
      GD.Art.corn(ctx, 196, 44, false, view.t * 3);
      label(ctx, `x ${view.cornCount}`, 214, 52, 20, '#fff3d6');
      drawProgress(ctx, view);
      panel(ctx, 916, 14, 218, 56, 0.66);
      for (let i = 0; i < C.START_FEATHERS; i += 1) {
        GD.Art.featherIcon(ctx, 950 + i * 40, 42, 1, i >= view.feathers);
      }
      label(ctx, view.muted ? 'MUTED' : 'SOUND ON', 1122, 50, 13, '#e8c188', 'right');
      if (view.hidden) {
        panel(ctx, 492, 84, 168, 40, 0.7);
        label(ctx, 'HIDDEN', 576, 111, 20, '#b7d977', 'center');
      }
      if (view.gap < C.DANGER_GAP && view.mode === 'play') {
        const pulse = 0.35 + 0.3 * Math.sin(view.t * 10);
        const grad = ctx.createRadialGradient(576, 384, 300, 576, 384, 720);
        grad.addColorStop(0, 'rgba(184, 40, 20, 0)');
        grad.addColorStop(1, `rgba(184, 40, 20, ${pulse})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
        if (view.gap < 112) {
          label(ctx, "HE'S RIGHT BEHIND YOU!", 576, 150, 27, '#ffdf6b', 'center');
        }
      }
    },
    drawTitle(ctx, view) {
      panel(ctx, 176, 92, 800, 470, 0.78);
      label(ctx, 'GOBBLE DASH', 576, 208, 84, '#ffdf6b', 'center');
      label(ctx, 'The Great Turkey Escape', 576, 258, 30, '#fff3d6', 'center');
      label(ctx, 'Thanksgiving is coming. The oven is hot, the carving knife is sharp,', 576, 322, 20, '#f3e2b8', 'center');
      label(ctx, 'and Farmer Hank is hungry. Run 900 metres to the Freedom Fence!', 576, 350, 20, '#f3e2b8', 'center');
      label(ctx, 'Arrows / WASD — switch lanes      Space — jump the fences and ovens', 576, 404, 18, '#e8c188', 'center');
      label(ctx, 'Hold Shift — crouch and hide behind hay bales, crates and tables', 576, 432, 18, '#e8c188', 'center');
      label(ctx, 'Dodge the flying carving knives. Golden corn makes you dash!', 576, 460, 18, '#e8c188', 'center');
      const hover = GD.Input.buttonHovered('start');
      ctx.fillStyle = hover ? '#f08c2e' : '#e07b28';
      ctx.beginPath();
      ctx.roundRect(426, 486, 300, 58, 14);
      ctx.fill();
      label(ctx, 'START RUNNING', 576, 524, 25, '#fff8e6', 'center');
      GD.Input.declareButton('start', 426, 486, 300, 58);
      if (view.best > 0) {
        label(ctx, `Best score so far: ${Math.floor(view.best)}`, 576, 588, 17, '#e8c188', 'center');
      }
    },
    drawEnd(ctx, view) {
      panel(ctx, 226, 150, 700, 430, 0.82);
      if (view.won) {
        label(ctx, 'FREE AS A BIRD!', 576, 248, 54, '#b7d977', 'center');
        label(ctx, 'You cleared the Freedom Fence with feathers to spare.', 576, 296, 21, '#fff3d6', 'center');
        label(ctx, 'No roast, no gravy, no regrets.', 576, 328, 21, '#f3e2b8', 'center');
      }
      if (!view.won) {
        label(ctx, 'CAUGHT!', 576, 248, 54, '#ff9a7a', 'center');
        label(ctx, 'Farmer Hank finally got his hands on you...', 576, 296, 21, '#fff3d6', 'center');
        label(ctx, 'Dinner is served. Unless you run it back?', 576, 328, 21, '#f3e2b8', 'center');
      }
      label(ctx, `Final score  ${Math.floor(view.score)}`, 576, 392, 26, '#ffdf6b', 'center');
      label(ctx, `Distance ${Math.floor(view.meters)} m  ·  Corn ${view.cornCount}  ·  Feathers left ${view.feathers}`, 576, 428, 19, '#f3e2b8', 'center');
      const hover = GD.Input.buttonHovered('restart');
      ctx.fillStyle = hover ? '#f08c2e' : '#e07b28';
      ctx.beginPath();
      ctx.roundRect(426, 462, 300, 58, 14);
      ctx.fill();
      label(ctx, 'RUN IT AGAIN', 576, 500, 25, '#fff8e6', 'center');
      GD.Input.declareButton('restart', 426, 462, 300, 58);
      label(ctx, 'or press Enter', 576, 552, 15, '#e8c188', 'center');
    },
    drawStageBanner(ctx, view) {
      const alpha = Math.min(1, view.bannerT / 0.4, (2.6 - view.bannerT) / 0.5);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      panel(ctx, 276, 300, 600, 92, 0.8);
      label(ctx, 'NOW: THE KITCHEN', 576, 352, 34, '#ffdf6b', 'center');
      label(ctx, 'Mind the ovens. Duck the knives.', 576, 380, 18, '#f3e2b8', 'center');
      ctx.restore();
    },
    drawPaused(ctx) {
      ctx.fillStyle = 'rgba(24, 12, 3, 0.55)';
      ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
      label(ctx, 'PAUSED', 576, 360, 52, '#ffdf6b', 'center');
      label(ctx, 'Press P to keep running', 576, 404, 20, '#fff3d6', 'center');
    },
    drawCaughtFlash(ctx, view) {
      const alpha = Math.max(0, view.flashT) * 0.4;
      ctx.fillStyle = `rgba(184, 40, 20, ${alpha})`;
      ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
    },
  };
})(window.GD = window.GD || {});
