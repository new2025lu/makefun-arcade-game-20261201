// Screenshot scenes: fixed, frozen states of the real game, driven by
// ?shot=start|play|surge|over&seed=N. The scenes are built from the same
// classes the game plays with, then frozen, so each screenshot is a true
// render of the game's own code — never a composite or a borrowed image.
import { CONFIG } from './config.js';
import { makeRng, range, pick } from './random.js';
import { Shard, HUE } from './shards.js';

function placeShards(game, rng, count, top, bottom) {
  const shards = [];
  for (let i = 0; i < count; i += 1) {
    const hue = pick(rng, [HUE.AMBER, HUE.TEAL, HUE.AMBER, HUE.TEAL, HUE.GOLD]);
    shards.push(new Shard(
      range(rng, 60, CONFIG.width - 60),
      range(rng, top, bottom),
      hue,
      0,
      0,
      range(rng, -1, 1),
    ));
  }
  game.field.shards = shards;
}

function setScore(game, values) {
  Object.assign(game.score, {
    score: 0, combo: 0, multiplier: 1, lives: 3,
    wave: 1, matches: 0, bestCombo: 0, waveAnnounce: 0,
  }, values);
}

export function applyShot(game, kind, seed) {
  const rng = makeRng(seed || 1);
  game.prism.reset();
  game.field.reset();
  game.score.reset();
  game.particles.reset();
  game.input.clearQueues();

  if (kind === 'start') {
    game.state = 'title';
    placeShards(game, rng, 9, 140, 620);
    game.prism.x = CONFIG.width / 2;
    return;
  }
  if (kind === 'play') {
    game.state = 'playing';
    setScore(game, { score: 1240, combo: 12, multiplier: 3, lives: 3, wave: 3, matches: 24, bestCombo: 15 });
    game.prism.x = 560;
    game.prism.hue = HUE.TEAL;
    game.prism.charge = 5;
    placeShards(game, rng, 14, 120, 640);
    game.particles.burst(560, 640, CONFIG.colors.teal, 12);
    for (const bit of game.particles.bits) bit.age = 0.15;
    return;
  }
  if (kind === 'surge') {
    game.state = 'playing';
    setScore(game, { score: 3860, combo: 22, multiplier: 5, lives: 2, wave: 5, matches: 58, bestCombo: 22 });
    game.prism.x = 760;
    game.prism.hue = HUE.AMBER;
    game.prism.charge = CONFIG.clearEvery;
    placeShards(game, rng, 20, 100, 660);
    game.particles.burst(760, 660, CONFIG.colors.amber, 14);
    for (const bit of game.particles.bits) bit.age = 0.15;
    return;
  }
  // 'over' and anything else: the game-over screen with a final score.
  game.state = 'over';
  setScore(game, { score: 4720, combo: 0, multiplier: 1, lives: 0, wave: 6, matches: 61, bestCombo: 25 });
  game.prism.x = CONFIG.width / 2;
  placeShards(game, rng, 6, 150, 600);
}
