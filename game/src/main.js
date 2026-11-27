// Gobble Dash — main: the game loop and the rules of the chase. It wires the
// turkey, the farmer and the world together, judges every collision (fences are
// jumped, mud is waded, ovens are timed, knives are ducked, corn is eaten), and
// decides the two endings: caught, or free as a bird.
(function (GD) {
  const C = GD.Config;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const rng = GD.makeRng((Date.now() % 2000000000) + 7);
  const input = GD.Input.attach(canvas);

  const game = {
    mode: 'title',
    t: 0,
    score: 0,
    cornCount: 0,
    best: 0,
    runTime: 0,
    bannerT: 0,
    flashT: 0,
    searchLane: 1,
    searchPickT: 0,
    prevMeters: 0,
    world: GD.makeWorld(rng),
    turkey: GD.makeTurkey(),
    farmer: GD.makeFarmer(),
  };
  window.GD.Game = game;

  function meters() {
    const value = game.world.scrollX / C.PX_PER_METER;
    return value;
  }

  function turkeyWorldX() {
    const value = game.world.scrollX + C.TURKEY_HOME_X;
    return value;
  }

  function coverOverlap() {
    const x = turkeyWorldX();
    const found = game.world.covers.find((cover) => cover.lane === game.turkey.lane && Math.abs(cover.x - x) < 66);
    const result = found || null;
    return result;
  }

  function startRun() {
    game.world.reset();
    game.turkey.reset();
    game.farmer.reset();
    game.score = 0;
    game.cornCount = 0;
    game.runTime = 0;
    game.bannerT = 0;
    game.flashT = 0;
    game.prevMeters = 0;
    game.mode = 'play';
    GD.Audio.unlock();
    GD.Audio.startMusic();
  }

  function endRun(won) {
    game.mode = won ? 'won' : 'lost';
    game.best = Math.max(game.best, Math.floor(game.score));
    GD.Audio.stopMusic();
    if (won) {
      GD.Audio.dash();
      GD.Audio.peck(true);
    }
    if (!won) {
      GD.Audio.squawk();
      GD.Audio.thud();
    }
  }

  function caughtByFarmer() {
    const left = game.turkey.loseFeather();
    game.flashT = 1;
    game.farmer.gap = 330;
    game.farmer.mode = 'chase';
    game.farmer.lungeCd = 2.6;
    if (left <= 0) {
      endRun(false);
    }
  }

  function collide() {
    const turkey = game.turkey;
    const x = turkeyWorldX();
    for (const ob of game.world.obstacles) {
      if (!ob.hitDone && ob.lane === turkey.lane && Math.abs(ob.x - x) < 46) {
        if (ob.kind === 'fence' && turkey.jumpY < 52) {
          ob.hitDone = turkey.stumble('hit');
        }
        if (ob.kind === 'mud' && turkey.jumpY < 10) {
          ob.hitDone = turkey.stumble('mud');
        }
        if (ob.kind === 'pitchfork' && turkey.jumpY < 42) {
          ob.hitDone = turkey.stumble('hit');
        }
        if (ob.kind === 'oven' && (ob.flame || 0) > 0.45 && turkey.jumpY < 66) {
          ob.hitDone = turkey.stumble('oven');
        }
        if (ob.kind === 'knife' && turkey.crouchAmt < 0.55 && turkey.jumpY < 118) {
          ob.hitDone = turkey.stumble('hit');
        }
      }
    }
    for (const corn of game.world.corns) {
      if (!corn.taken && corn.lane === turkey.lane && Math.abs(corn.x - x) < 42 && Math.abs(turkey.jumpY - 26) < 82) {
        corn.taken = true;
        game.cornCount += 1;
        game.score += corn.golden ? C.GOLDEN_SCORE : C.CORN_SCORE;
        GD.Audio.peck(corn.golden);
        if (corn.golden) {
          game.turkey.dashT = C.DASH_SECONDS;
          GD.Audio.dash();
        }
      }
    }
  }

  function updatePlay(dt) {
    game.runTime += dt;
    game.searchPickT -= dt;
    if (game.searchPickT <= 0) {
      game.searchLane = rng.int(0, 2);
      game.searchPickT = 1.05;
    }
    const turkey = game.turkey;
    const turkeySpeed = turkey.update(dt, input, meters());
    game.world.update(dt, turkeySpeed, game.t);
    const cover = coverOverlap();
    turkey.hidden = Boolean(cover) && turkey.crouchAmt > 0.6 && !turkey.airborne;
    const events = game.farmer.update(dt, {
      turkeyLane: turkey.lane,
      turkeyHidden: turkey.hidden,
      turkeySpeed,
      cruise: turkey.cruiseAt(meters()),
      stage: game.world.stage,
      turkeyInvincible: turkey.invincibleT > 0,
      searchLane: game.searchLane,
    });
    if (events.spotted) {
      GD.Audio.spot();
      game.flashT = Math.max(game.flashT, 0.35);
    }
    collide();
    if (events.caught && game.mode === 'play') {
      caughtByFarmer();
    }
    const nowMeters = meters();
    game.score += (nowMeters - game.prevMeters) * C.METER_SCORE;
    game.prevMeters = nowMeters;
    if (game.world.stage === 1 && !game.world.bannerShown[1]) {
      game.world.bannerShown[1] = true;
      game.bannerT = 2.6;
      GD.Audio.spot();
    }
    if (game.bannerT > 0) {
      game.bannerT -= dt;
    }
    if (game.flashT > 0) {
      game.flashT -= dt * 1.3;
    }
    if (nowMeters >= C.RUN_METERS && game.mode === 'play') {
      game.score += game.turkey.feathers * 100;
      endRun(true);
    }
  }

  function update(dt) {
    game.t += dt;
    if (input.pressed('KeyM')) {
      const muted = GD.Audio.toggleMute();
      game.muted = muted;
    }
    if (game.mode === 'title') {
      game.turkey.runPhase += dt * 9;
      game.farmer.runPhase += dt * 8.2;
      if (input.buttonClicked('start') || input.pressed('Enter', 'Space')) {
        startRun();
      }
    }
    if (game.mode === 'play') {
      if (input.pressed('KeyP')) {
        game.mode = 'paused';
      }
      if (game.mode === 'play') {
        updatePlay(dt);
      }
    }
    if (game.mode === 'paused') {
      if (input.pressed('KeyP', 'Enter')) {
        game.mode = 'play';
      }
    }
    if (game.mode === 'won' || game.mode === 'lost') {
      game.turkey.runPhase += dt * 2.4;
      if (input.buttonClicked('restart') || input.pressed('Enter')) {
        startRun();
      }
    }
    input.endFrame();
  }

  function redrawCoverOnTop(lane) {
    const cover = coverOverlap();
    if (cover && game.turkey.hidden && cover.lane === lane) {
      const x = cover.x - game.world.scrollX;
      const feetY = C.LANE_Y[lane] + 42;
      if (cover.kind === 'hay') {
        GD.Art.hayBale(ctx, x, feetY);
      }
      if (cover.kind === 'crate') {
        GD.Art.crate(ctx, x, feetY);
      }
      if (cover.kind === 'table') {
        GD.Art.table(ctx, x, feetY);
      }
    }
  }

  function render() {
    const inRun = game.mode === 'play' || game.mode === 'paused';
    const stage = game.mode === 'title' ? 0 : GD.stageAt(meters());
    GD.Art.backdrop(ctx, stage, game.world.scrollX, game.t);
    const fenceScreenX = C.RUN_METERS * C.PX_PER_METER - game.world.scrollX;
    if (fenceScreenX > -120 && fenceScreenX < C.VIEW_W + 120 && game.mode !== 'title') {
      GD.Art.freedomFence(ctx, fenceScreenX);
    }
    for (let lane = 0; lane < 3; lane += 1) {
      game.world.drawLane(ctx, lane, game.world.scrollX, game.t);
      if (Math.round(game.farmer.shownLane) === lane) {
        game.farmer.draw(ctx);
      }
      if (Math.round(game.turkey.shownLane) === lane) {
        game.turkey.draw(ctx);
        redrawCoverOnTop(lane);
      }
    }
    if (game.mode === 'title') {
      GD.Hud.drawTitle(ctx, { best: game.best });
    }
    if (inRun || game.mode === 'won' || game.mode === 'lost') {
      GD.Hud.drawHud(ctx, {
        score: game.score,
        cornCount: game.cornCount,
        meters: meters(),
        feathers: game.turkey.feathers,
        gap: game.farmer.gap,
        stage,
        muted: Boolean(game.muted),
        hidden: game.turkey.hidden,
        t: game.t,
        mode: game.mode,
      });
    }
    if (game.bannerT > 0 && inRun) {
      GD.Hud.drawStageBanner(ctx, { bannerT: game.bannerT });
    }
    if (game.flashT > 0) {
      GD.Hud.drawCaughtFlash(ctx, { flashT: game.flashT });
    }
    if (game.mode === 'won' || game.mode === 'lost') {
      GD.Hud.drawEnd(ctx, {
        won: game.mode === 'won',
        score: game.score,
        meters: meters(),
        cornCount: game.cornCount,
        feathers: game.turkey.feathers,
      });
    }
    if (game.mode === 'paused') {
      GD.Hud.drawPaused(ctx);
    }
  }

  const shotName = GD.Shots.name();
  if (shotName) {
    const applied = GD.Shots.apply(game, shotName);
    game.t = 2.35;
    let frames = 0;
    const renderShot = () => {
      render();
      frames += 1;
      if (frames > 4) {
        window.__shotReady = true;
      }
      if (frames <= 4) {
        requestAnimationFrame(renderShot);
      }
    };
    if (applied) {
      requestAnimationFrame(renderShot);
    }
  }
  if (!shotName) {
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      update(dt);
      render();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})(window.GD = window.GD || {});
