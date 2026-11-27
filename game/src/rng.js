// Gobble Dash — a tiny seeded random generator, so staged screenshot scenes and
// practice runs can be reproduced exactly while live play reseeds from the clock.
(function (GD) {
  function makeRng(seed) {
    let state = seed >>> 0;
    if (state === 0) {
      state = 2654435761;
    }
    const rng = {
      next() {
        state = (state + 0x6D2B79F5) >>> 0;
        let mixed = state;
        mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
        mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
        const value = ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
        return value;
      },
      range(low, high) {
        const value = low + rng.next() * (high - low);
        return value;
      },
      int(low, high) {
        const value = Math.floor(rng.range(low, high + 1));
        return value;
      },
      pick(list) {
        const value = list[Math.floor(rng.next() * list.length)];
        return value;
      },
      chance(probability) {
        const value = rng.next() < probability;
        return value;
      },
    };
    const api = rng;
    return api;
  }
  GD.makeRng = makeRng;
})(window.GD = window.GD || {});
