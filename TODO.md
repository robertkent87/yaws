# To-do

## Upcoming features

- [x] Upgrade Phaser from the vendored v2.0.6 to the latest release (now v4.2.1). Moving to Phaser 3 or later is a rewrite rather than a drop-in swap: states become scenes, groups and pools work differently, and the loader and scale manager APIs have changed.
  - Do this before the larger features below (progress bar and mini bosses, new weapons, shield, boss health bar, gamepad support). They depend heavily on Phaser's graphics, physics and input APIs, so building them on v2.0.6 would mean building them twice.
  - Fix the known issues and "Enemies shouldn't shoot backward" first: they are quick game-logic fixes that carry over, and they leave the current game as a correct reference to test the rewrite against.
- [ ] Better font
- [ ] Boss health bar
- [ ] Repair powerup
- [ ] Better animations/tweens
- [ ] Aircraft shadows
- [ ] Leaderboard
- [ ] Burst shots
- [ ] Music
- [x] Enemies shouldn't shoot backward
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

## Known issues

- [x] Boss only uses one firing pattern: `enemyFire()` aims straight at the player while `boss.health > 250`, but `bossInitialHealth` is `100`, so only the spread pattern is ever used.
- [x] Mobile layout: `index.html` has no viewport meta tag, so phones lay the page out about 980 px wide and the game isn't scaled to the screen. Phaser 2's `forceLandscape` setting was dropped in the Phaser 4 upgrade (Phaser 4 has no equivalent, and the game is portrait anyway).
- [ ] Holding Z (or the pointer) through the end of a game goes back to the menu and starts a new game straight away, because the menu also checks whether Z is held. Starting should need a fresh press.
- [x] Remove the "Upcoming features" list from the index page and keep it only in this to-do list. `index.html` still shows an old hard-coded copy that is out of date, and loads Bootstrap from a CDN only to style it.
- [x] Remove leftover `console.log` calls in `mainMenu.js` (game width) and `enemyFire()` in `game.js` (boss health on every volley).
