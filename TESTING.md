# Manual test checklist

The game has no automated tests. Work through this list after any change that could affect gameplay, especially library upgrades. Serve the game over HTTP (see the README) and keep the browser console open: there should be no errors or warnings at any point.

## Loading and main menu

- [ ] A "Loading..." message and loading bar appear, and the bar fills as assets load.
- [ ] The title page fills the 576×768 game area, top-left aligned.
- [ ] "Press Z or tap game to start" is centred near the bottom, in the 8-bit font, with a black outline.
- [ ] Pressing Z, or clicking/tapping the game, starts a game.

## Start of a game

- [ ] The sea scrolls slowly down the screen.
- [ ] The player plane appears near the bottom, with its propeller animating.
- [ ] Three small player icons (lives) show in the top-right corner.
- [ ] The score (0) is centred at the top, and "Debug mode: false" is shown below it.
- [ ] Instructions ("Use arrow keys to move, Press Z to fire / Tapping or Clicking does both") show near the bottom and disappear after 10 seconds.
- [ ] Game music starts and loops.

## Controls

- [ ] The arrow keys move the player in 8 directions at a steady speed, and the player stops when the keys are released.
- [ ] The player can't leave the screen.
- [ ] Holding Z fires continuously (about 10 shots a second), with a gunshot sound on each shot.
- [ ] Holding the mouse button or a touch moves the player towards the pointer and fires at the same time. The player stops when within about 15 px of the pointer.
- [ ] D toggles debug mode, and the text updates to "Debug mode: true" or "false". In debug mode the player can't be hurt.

## Weapons and power-ups

- [ ] Weapon level 0: a single bullet fires straight up from the nose.
- [ ] Enemies sometimes drop a power-up icon (green enemies about 30% of the time, shooters about 10%), which drifts down the screen.
- [ ] Collecting one plays a sound, adds 100 points and raises the weapon level by 1, up to a maximum of 5.
- [ ] Each weapon level adds a pair of bullets that fan out to the left and right: at level 5 the shots spread from about 45° to 135°, and each bullet is tilted to match its direction.
- [ ] Power-ups stop dropping once the weapon is at level 5.
- [ ] A vertical bar with the power-up icon appears on the left. It starts full and drops one step per second over 10 seconds. Collecting another power-up refills it.
- [ ] When the bar runs out, it and its icon disappear and the weapon drops back to level 0.

## Enemies

- [ ] Green enemies spawn at the top about once a second, fly straight down at varying speeds, and animate.
- [ ] Shooting enemies (white) start spawning about 5 seconds in, every 3 seconds. Each flies at an angle towards a random point at the bottom, rotated to face the way it's moving.
- [ ] Shooters fire at the player about every 2 seconds, but only while the player is below them, never back up the screen.
- [ ] A bullet hitting an enemy disappears with a small explosion, and the enemy flashes.
- [ ] Green enemies take 2 hits, and shooters take 5.
- [ ] A destroyed enemy shows a large explosion and plays an explosion sound. Its points are added: 100 for green enemies, 400 for shooters.
- [ ] Enemies and bullets that leave the screen disappear and get reused, so new ones keep spawning for the whole game.
- [ ] Islands occasionally drift slowly down the screen, under the planes.

## Getting hit

- [ ] An enemy, a shooter, an enemy bullet or the boss touching the player plays the player explosion sound and removes one life icon (from the left).
- [ ] The thing that hit the player takes 5 damage, which destroys normal enemies.
- [ ] After a hit, the weapon drops to level 0, the power-up bar disappears, and the player flashes (ghost mode) for 3 seconds, during which further hits are ignored.
- [ ] Being hit with no life icons left destroys the player with a large explosion, and "Game Over" appears.

## Boss

- [ ] When the score reaches 2000, a warning sound loops and "Boss Approaching" blinks in the centre.
- [ ] The boss enters slowly from the top centre. Bullets pass through it and it can't hurt the player while it's still entering.
- [ ] Once it's about 80 px down, the warning stops, the text disappears, and the boss moves side to side, bouncing off the screen edges.
- [ ] Above half health (more than 50 of 100), it fires 10 bullets at once about every second, aimed straight at the player.
- [ ] At half health and below, it fires 10 bullets that spread out across the screen around the player.
- [ ] Destroying the boss gives 10,000 points, shows a large explosion, clears all enemies and enemy bullets, stops enemies from spawning, stops the game music, plays the victory music and shows "You win".

## End of game

- [ ] "You win" or "Game Over" is large and centred, with an outline and a shadow.
- [ ] The power-up bar is removed.
- [ ] About 2 seconds later, "Press Z or tap game to go back to main menu" appears below it.
- [ ] Pressing Z or clicking returns to the main menu.

## Playing again

- [ ] Starting another game from the menu resets everything: 3 lives, score 0, weapon level 0, debug mode off, instructions shown again, and the boss only after 2000 points again.
- [ ] Music from the last game doesn't overlap or pile up after several games.
- [ ] Nothing left over from the last game (text, explosions, enemies) is still on screen.
- [ ] After 3 or more games in a row, the console is still free of errors and performance is the same.

## Known quirks (current behaviour, not bugs to fix during an upgrade)

- Holding Z through the end of a game goes back to the menu and starts a new game straight away, because the menu also checks whether Z is held.
