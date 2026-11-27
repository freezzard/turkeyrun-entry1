// Gobble Dash — the turkey: lane switches, a jump arc, a crouch that becomes
// hiding behind cover, stumbles, a pepper dash from golden corn, and feathers
// for lives.
(function (GD) {
  const C = GD.Config;

  function makeTurkey() {
    const turkey = {
      lane: 1,
      shownLane: 1,
      jumpY: 0,
      jumpV: 0,
      airborne: false,
      crouchAmt: 0,
      feathers: C.START_FEATHERS,
      invincibleT: 0,
      stumbleT: 0,
      dashT: 0,
      hidden: false,
      runPhase: 0,
      speed: 0,
      reset() {
        turkey.lane = 1;
        turkey.shownLane = 1;
        turkey.jumpY = 0;
        turkey.jumpV = 0;
        turkey.airborne = false;
        turkey.crouchAmt = 0;
        turkey.feathers = C.START_FEATHERS;
        turkey.invincibleT = 0;
        turkey.stumbleT = 0;
        turkey.dashT = 0;
        turkey.hidden = false;
        turkey.speed = 0;
      },
      feetY() {
        const lowLane = Math.floor(turkey.shownLane);
        const highLane = Math.min(2, lowLane + 1);
        const frac = turkey.shownLane - lowLane;
        const y = C.LANE_Y[lowLane] + (C.LANE_Y[highLane] - C.LANE_Y[lowLane]) * frac + 42;
        return y;
      },
      cruiseAt(meters) {
        const share = Math.min(1, meters / C.RUN_METERS);
        const cruise = C.CRUISE_START + (C.CRUISE_END - C.CRUISE_START) * share;
        return cruise;
      },
      update(dt, input, meters) {
        if (input.pressed('ArrowUp', 'KeyW')) {
          if (turkey.lane > 0) {
            turkey.lane -= 1;
            GD.Audio.gobble();
          }
        }
        if (input.pressed('ArrowDown', 'KeyS')) {
          if (turkey.lane < 2) {
            turkey.lane += 1;
            GD.Audio.gobble();
          }
        }
        const laneGap = turkey.lane - turkey.shownLane;
        const laneStep = Math.sign(laneGap) * Math.min(Math.abs(laneGap), dt / C.LANE_SWITCH_SECONDS);
        turkey.shownLane += laneStep;
        if (input.pressed('Space', 'ArrowRight', 'KeyD') && !turkey.airborne) {
          turkey.airborne = true;
          turkey.jumpV = C.JUMP_VELOCITY;
          GD.Audio.jump();
        }
        if (turkey.airborne) {
          turkey.jumpY += turkey.jumpV * dt;
          turkey.jumpV -= C.GRAVITY * dt;
          if (turkey.jumpY <= 0) {
            turkey.jumpY = 0;
            turkey.airborne = false;
            turkey.jumpV = 0;
          }
        }
        const crouchHeld = input.down('ShiftLeft', 'ShiftRight', 'KeyC');
        const crouchTarget = crouchHeld && !turkey.airborne ? 1 : 0;
        const crouchRate = dt / 0.13;
        if (turkey.crouchAmt < crouchTarget) {
          turkey.crouchAmt = Math.min(crouchTarget, turkey.crouchAmt + crouchRate);
        }
        if (turkey.crouchAmt > crouchTarget) {
          turkey.crouchAmt = Math.max(crouchTarget, turkey.crouchAmt - crouchRate);
        }
        if (turkey.invincibleT > 0) {
          turkey.invincibleT -= dt;
        }
        if (turkey.stumbleT > 0) {
          turkey.stumbleT -= dt;
        }
        if (turkey.dashT > 0) {
          turkey.dashT -= dt;
        }
        let speed = turkey.cruiseAt(meters);
        if (turkey.stumbleT > 0) {
          speed = C.STUMBLE_SPEED;
        }
        if (turkey.dashT > 0) {
          speed = C.DASH_SPEED;
        }
        if (turkey.crouchAmt > 0.5) {
          speed *= 0.82;
        }
        turkey.speed = speed;
        turkey.runPhase += dt * (7 + speed / 34);
        const result = speed;
        return result;
      },
      stumble(audioKind) {
        if (turkey.invincibleT > 0) {
          const ignored = false;
          return ignored;
        }
        turkey.stumbleT = C.STUMBLE_SECONDS;
        turkey.invincibleT = 1.1;
        if (audioKind === 'mud') {
          GD.Audio.splash();
        }
        if (audioKind === 'oven') {
          GD.Audio.sizzle();
          GD.Audio.squawk();
        }
        if (audioKind === 'hit') {
          GD.Audio.thud();
          GD.Audio.squawk();
        }
        const applied = true;
        return applied;
      },
      loseFeather() {
        turkey.feathers -= 1;
        turkey.invincibleT = C.INVINCIBLE_SECONDS;
        turkey.stumbleT = 0.4;
        GD.Audio.squawk();
        const left = turkey.feathers;
        return left;
      },
      draw(ctx) {
        const blinkOff = turkey.invincibleT > 0 && Math.floor(turkey.invincibleT * 9) % 2 === 0;
        const alpha = blinkOff ? 0.35 : 1;
        GD.Art.turkey(ctx, C.TURKEY_HOME_X, turkey.feetY(), {
          phase: turkey.runPhase,
          air: turkey.jumpY,
          crouch: turkey.crouchAmt,
          alpha,
        });
      },
    };
    const api = turkey;
    return api;
  }

  GD.makeTurkey = makeTurkey;
})(window.GD = window.GD || {});
