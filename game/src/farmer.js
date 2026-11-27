// Gobble Dash — the farmer: a chaser with three tempers. He chases the turkey's
// lane after a reaction delay, searches lane by lane while the turkey is hidden,
// and lunges when he gets close, then has to catch his breath.
(function (GD) {
  const C = GD.Config;

  function makeFarmer() {
    const farmer = {
      gap: C.START_GAP,
      lane: 1,
      shownLane: 1,
      mode: 'chase',
      targetLane: 1,
      reactionT: 0,
      lungeT: 0,
      lungeCd: 2.4,
      pantT: 0,
      searchT: 0,
      hiddenT: 0,
      visibleT: 0,
      runPhase: 0,
      reset() {
        farmer.gap = C.START_GAP;
        farmer.lane = 1;
        farmer.shownLane = 1;
        farmer.mode = 'chase';
        farmer.targetLane = 1;
        farmer.reactionT = 0;
        farmer.lungeT = 0;
        farmer.lungeCd = 2.4;
        farmer.pantT = 0;
        farmer.searchT = 0;
        farmer.hiddenT = 0;
        farmer.visibleT = 0;
      },
      speedFor(cruise, stage) {
        let factor = 0.94;
        if (farmer.gap > 430) {
          factor = 1.14;
        }
        if (farmer.gap <= 430 && farmer.gap > 210) {
          factor = 1.0;
        }
        if (farmer.mode === 'search') {
          factor = 0.42;
        }
        if (farmer.mode === 'lunge') {
          factor = 1.52;
        }
        if (farmer.mode === 'pant') {
          factor = 0.55;
        }
        const stageBonus = stage === 1 ? 1.045 : 1;
        const speed = cruise * factor * stageBonus;
        return speed;
      },
      update(dt, view) {
        const events = { caught: false, spotted: false };
        if (view.turkeyHidden) {
          farmer.hiddenT += dt;
          farmer.visibleT = 0;
        }
        if (!view.turkeyHidden) {
          farmer.visibleT += dt;
          farmer.hiddenT = 0;
        }
        if (farmer.mode === 'chase' && farmer.hiddenT > 0.45) {
          farmer.mode = 'search';
          farmer.searchT = 0;
        }
        if (farmer.mode === 'search' && farmer.visibleT > 0.75) {
          farmer.mode = 'chase';
          events.spotted = true;
        }
        if (farmer.mode === 'lunge') {
          farmer.lungeT -= dt;
          if (farmer.lungeT <= 0) {
            farmer.mode = 'pant';
            farmer.pantT = 0.85;
          }
        }
        if (farmer.mode === 'pant') {
          farmer.pantT -= dt;
          if (farmer.pantT <= 0) {
            farmer.mode = 'chase';
            farmer.lungeCd = 2.2;
          }
        }
        if (farmer.mode === 'chase') {
          farmer.lungeCd -= dt;
          if (farmer.gap < 168 && farmer.lungeCd <= 0) {
            farmer.mode = 'lunge';
            farmer.lungeT = 0.62;
          }
        }
        farmer.reactionT -= dt;
        if (farmer.mode === 'chase' && farmer.reactionT <= 0) {
          farmer.targetLane = view.turkeyLane;
          farmer.reactionT = 0.32;
        }
        if (farmer.mode === 'search') {
          farmer.searchT -= dt;
          if (farmer.searchT <= 0) {
            farmer.targetLane = view.searchLane;
            farmer.searchT = 1.05;
          }
        }
        const laneGap = farmer.targetLane - farmer.shownLane;
        const laneStep = Math.sign(laneGap) * Math.min(Math.abs(laneGap), dt * 3.1);
        farmer.shownLane += laneStep;
        farmer.lane = Math.round(farmer.shownLane);
        const farmerSpeed = farmer.speedFor(view.cruise, view.stage);
        farmer.gap += (view.turkeySpeed - farmerSpeed) * dt;
        if (farmer.gap < 24) {
          farmer.gap = 24;
        }
        if (farmer.gap > 940) {
          farmer.gap = 940;
        }
        farmer.runPhase += dt * (6 + farmerSpeed / 38);
        if (farmer.gap <= C.CATCH_GAP && !view.turkeyInvincible) {
          events.caught = true;
        }
        const result = events;
        return result;
      },
      feetY() {
        const lowLane = Math.floor(farmer.shownLane);
        const highLane = Math.min(2, lowLane + 1);
        const frac = farmer.shownLane - lowLane;
        const y = C.LANE_Y[lowLane] + (C.LANE_Y[highLane] - C.LANE_Y[lowLane]) * frac + 42;
        return y;
      },
      draw(ctx) {
        const x = C.TURKEY_HOME_X - farmer.gap;
        const lunging = farmer.mode === 'lunge' ? 1 : 0;
        GD.Art.farmer(ctx, x, farmer.feetY(), { phase: farmer.runPhase, lunge: lunging });
        if (farmer.mode === 'search') {
          GD.Art.exclaim(ctx, x + 6, farmer.feetY() - 196, 0.9, '#7a8c2f');
        }
      },
    };
    const api = farmer;
    return api;
  }

  GD.makeFarmer = makeFarmer;
})(window.GD = window.GD || {});
