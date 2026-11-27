// Gobble Dash — world: the scrolling farmyard and kitchen. It spawns every
// obstacle, hazard, hiding place and corn cob ahead of the turkey, advances the
// ovens' flame cycle and the flying knives, and draws each lane's props.
(function (GD) {
  const C = GD.Config;

  function stageAt(meters) {
    const stage = meters >= C.STAGE_SPLIT_METERS ? 1 : 0;
    return stage;
  }

  function makeWorld(rng) {
    const world = {
      rng,
      scrollX: 0,
      obstacles: [],
      corns: [],
      covers: [],
      nextSpawnX: 900,
      stage: 0,
      bannerShown: [true, false],
      reset() {
        world.scrollX = 0;
        world.obstacles.length = 0;
        world.corns.length = 0;
        world.covers.length = 0;
        world.nextSpawnX = 900;
        world.stage = 0;
        world.bannerShown = [true, false];
      },
      spawnOne(atX) {
        const r = world.rng;
        const stage = stageAt(atX / C.PX_PER_METER);
        const lane = r.int(0, 2);
        const roll = r.next();
        if (roll < 0.16) {
          const coverKind = stage === 0 ? 'hay' : r.pick(['crate', 'table']);
          world.covers.push({ kind: coverKind, lane, x: atX });
          const after = atX + r.range(190, 300);
          return after;
        }
        if (roll < 0.30) {
          const count = r.int(3, 5);
          const golden = r.chance(0.14);
          for (let i = 0; i < count; i += 1) {
            world.corns.push({ x: atX + i * 44, lane, golden: golden && i === count - 1, taken: false, phase: r.range(0, 6) });
          }
          const after = atX + count * 44 + r.range(120, 220);
          return after;
        }
        if (stage === 0) {
          const kind = r.pick(['fence', 'fence', 'mud', 'pitchfork']);
          world.obstacles.push({ kind, lane, x: atX, hitDone: false });
          const after = atX + r.range(250, 400);
          return after;
        }
        const kind = r.pick(['oven', 'oven', 'knife', 'pitchfork']);
        const obstacle = { kind, lane, x: atX, hitDone: false, flamePhase: r.range(0, 2.6), knifeVx: 0 };
        if (kind === 'knife') {
          obstacle.knifeVx = -560;
          obstacle.x = atX + 500;
        }
        world.obstacles.push(obstacle);
        const after = atX + r.range(265, 410);
        return after;
      },
      update(dt, turkeySpeed, t) {
        world.scrollX += turkeySpeed * dt;
        const meters = world.scrollX / C.PX_PER_METER;
        world.stage = stageAt(meters);
        const horizon = world.scrollX + C.VIEW_W + 760;
        let guard = 0;
        while (world.nextSpawnX < horizon && guard < 24) {
          world.nextSpawnX = world.spawnOne(world.nextSpawnX);
          guard += 1;
        }
        const behind = world.scrollX - 340;
        world.obstacles = world.obstacles.filter((ob) => ob.x > behind);
        world.covers = world.covers.filter((cover) => cover.x > behind);
        world.corns = world.corns.filter((corn) => corn.x > behind && !corn.taken);
        for (const ob of world.obstacles) {
          if (ob.kind === 'knife') {
            ob.x += ob.knifeVx * dt;
          }
          if (ob.kind === 'oven') {
            const cycle = (t + ob.flamePhase) % 2.6;
            ob.flame = cycle < 1.35 ? Math.min(1, cycle / 0.22) : Math.max(0, 1 - (cycle - 1.35) / 0.3);
          }
        }
      },
      drawLane(ctx, lane, camX, t) {
        for (const cover of world.covers) {
          if (cover.lane === lane) {
            const x = cover.x - camX;
            const feetY = C.LANE_Y[lane];
            if (cover.kind === 'hay') {
              GD.Art.hayBale(ctx, x, feetY + 42);
            }
            if (cover.kind === 'crate') {
              GD.Art.crate(ctx, x, feetY + 42);
            }
            if (cover.kind === 'table') {
              GD.Art.table(ctx, x, feetY + 42);
            }
          }
        }
        for (const ob of world.obstacles) {
          if (ob.lane === lane) {
            const x = ob.x - camX;
            const feetY = C.LANE_Y[lane] + 42;
            if (ob.kind === 'fence') {
              GD.Art.fenceHurdle(ctx, x, feetY);
            }
            if (ob.kind === 'mud') {
              GD.Art.mudPuddle(ctx, x, feetY);
            }
            if (ob.kind === 'pitchfork') {
              GD.Art.pitchfork(ctx, x, feetY);
            }
            if (ob.kind === 'oven') {
              GD.Art.oven(ctx, x, feetY, ob.flame || 0);
            }
            if (ob.kind === 'knife') {
              GD.Art.knife(ctx, x, C.LANE_Y[lane] - 56, Math.sin(t * 9 + ob.x) * 0.4);
            }
          }
        }
        for (const corn of world.corns) {
          if (corn.lane === lane && !corn.taken) {
            GD.Art.corn(ctx, corn.x - camX, C.LANE_Y[lane] - 16, corn.golden, t * 3 + corn.phase);
          }
        }
      },
    };
    const api = world;
    return api;
  }

  GD.makeWorld = makeWorld;
  GD.stageAt = stageAt;
})(window.GD = window.GD || {});
