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

## Known issues

- [ ] Boss only uses one firing pattern: `enemyFire()` aims straight at the player while `boss.health > 250`, but `bossInitialHealth` is `100`, so only the spread pattern is ever used.
- [ ] Remove leftover `console.log` calls in `mainMenu.js` (game width) and `enemyFire()` in `game.js` (boss health on every volley).
