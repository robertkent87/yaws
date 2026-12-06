# To-do

## Upcoming features

- [ ] Better font
- [ ] Boss health bar
- [ ] Repair powerup
- [ ] Better animations/tweens
- [ ] Leaderboard
- [ ] Burst shots
- [ ] Music
- [ ] Enemies shouldn't shoot backward
- [ ] Bigger bullets/bigger sprites
- [ ] Super ability
- [ ] More varied weapon pickups (currently the only power-up widens the spread shot):
  - [ ] Bullets fired in a spiral or helix pattern.
  - [ ] Bullets that orbit the player.
- [ ] Shield power-up: surrounds the player for a short time and blocks damage from all bullets.
- [ ] Expand the controls (currently arrow keys to move and Z to fire, or hold the mouse/touch to move and fire):
  - [ ] Controller (gamepad) support.
- [ ] Level progress and boss pacing:
  - [ ] The boss appears too early: it currently spawns as soon as the score reaches 2000 (see `game.js`).
  - [ ] Show a progress bar at the side of the play area that fills as you move through the level.
  - [ ] Spawn a mini boss at one-third and at two-thirds of the way through, and the final boss when the bar is full.
- [ ] Upgrade Phaser from the vendored v2.0.6 to the latest release. Moving to Phaser 3 or later is a rewrite rather than a drop-in swap: states become scenes, groups and pools work differently, and the loader and scale manager APIs have changed.

## Known issues

- [ ] Boss only uses one firing pattern: `enemyFire()` aims straight at the player while `boss.health > 250`, but `bossInitialHealth` is `100`, so only the spread pattern is ever used.
- [ ] Remove leftover `console.log` calls in `mainMenu.js` (game width) and `enemyFire()` in `game.js` (boss health on every volley).
