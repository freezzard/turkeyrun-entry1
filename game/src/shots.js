// Gobble Dash — shots: deterministic scenes for the maker's screenshots. With
// ?shot=<name> in the address, the game stages one frozen, seeded scene (title,
// farm chase, kitchen chase, escaped, caught) instead of playing, so every
// screenshot is a real render of the game's own code, identical on every take.
(function (GD) {
  const C = GD.Config;

  function placeCornRow(world, atX, lane, count, goldenLast) {
    for (let i = 0; i < count; i += 1) {
      world.corns.push({ x: atX + i * 44, lane, golden: goldenLast && i === count - 1, taken: false, phase: i * 0.7 });
    }
  }

  const scenes = {
    title(game) {
      game.mode = 'title';
      game.world.scrollX = 1500;
      const base = game.world.scrollX;
      game.world.covers.push({ kind: 'hay', lane: 2, x: base + 830 });
      placeCornRow(game.world, base + 620, 0, 4, false);
      game.turkey.runPhase = 1.4;
      game.farmer.runPhase = 3.2;
      game.farmer.gap = 430;
    },
    farm(game) {
      game.mode = 'play';
      game.score = 320;
      game.cornCount = 12;
      game.world.scrollX = 1710;
      const base = game.world.scrollX;
      game.world.obstacles.push({ kind: 'fence', lane: 1, x: base + 330, hitDone: false });
      game.world.obstacles.push({ kind: 'pitchfork', lane: 2, x: base + 700, hitDone: false });
      game.world.obstacles.push({ kind: 'mud', lane: 0, x: base + 880, hitDone: false });
      game.world.covers.push({ kind: 'hay', lane: 1, x: base + 120 });
      placeCornRow(game.world, base + 520, 0, 4, true);
      const turkey = game.turkey;
      turkey.lane = 1;
      turkey.shownLane = 1;
      turkey.airborne = true;
      turkey.jumpY = 96;
      turkey.runPhase = 2.3;
      const farmer = game.farmer;
      farmer.gap = 208;
      farmer.shownLane = 1;
      farmer.mode = 'lunge';
      farmer.runPhase = 4.4;
    },
    kitchen(game) {
      game.mode = 'play';
      game.world.stage = 1;
      game.score = 780;
      game.cornCount = 23;
      game.world.scrollX = 5760;
      const base = game.world.scrollX;
      game.world.obstacles.push({ kind: 'oven', lane: 1, x: base + 356, hitDone: false, flamePhase: 0, flame: 1 });
      game.world.obstacles.push({ kind: 'knife', lane: 0, x: base + 760, hitDone: false, knifeVx: -560 });
      game.world.obstacles.push({ kind: 'oven', lane: 2, x: base + 900, hitDone: false, flamePhase: 1.4, flame: 0 });
      game.world.covers.push({ kind: 'crate', lane: 2, x: base + 150 });
      placeCornRow(game.world, base + 560, 2, 4, false);
      const turkey = game.turkey;
      turkey.lane = 1;
      turkey.shownLane = 1;
      turkey.airborne = true;
      turkey.jumpY = 128;
      turkey.feathers = 2;
      turkey.runPhase = 5.1;
      const farmer = game.farmer;
      farmer.gap = 152;
      farmer.shownLane = 1;
      farmer.mode = 'chase';
      farmer.runPhase = 1.9;
    },
    escaped(game) {
      game.mode = 'won';
      game.score = 2140;
      game.cornCount = 41;
      game.world.scrollX = 8100;
      game.turkey.feathers = 2;
      game.turkey.runPhase = 0.8;
      game.farmer.gap = 700;
      game.farmer.shownLane = 0;
    },
    caught(game) {
      game.mode = 'lost';
      game.score = 1150;
      game.cornCount = 19;
      game.world.scrollX = 4608;
      game.turkey.feathers = 0;
      game.farmer.gap = 40;
      game.farmer.shownLane = 1;
      game.farmer.mode = 'lunge';
      game.farmer.runPhase = 2.6;
    },
  };

  GD.Shots = {
    name() {
      const params = new URLSearchParams(window.location.search);
      const value = params.get('shot') || '';
      return value;
    },
    apply(game, name) {
      const scene = scenes[name];
      if (!scene) {
        const applied = false;
        return applied;
      }
      game.world.reset();
      game.turkey.reset();
      game.farmer.reset();
      scene(game);
      const applied = true;
      return applied;
    },
  };
})(window.GD = window.GD || {});
