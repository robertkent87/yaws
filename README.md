# YAWS — Untitled WW2 Shmup Game

A small vertical-scrolling shoot 'em up with a WW2 theme, built with [Phaser 4](https://phaser.io) (v4.2.1) and its Arcade physics. You fly over an endless sea, shoot down waves of enemy planes, collect power-ups to widen your spread shot, and face a boss.

The project started from the template in [HTML5 Shoot 'em Up in an Afternoon](https://leanpub.com/html5shootemupinanafternoon) by Bryan Bibat, and has been extended since.

## Gameplay

| Action            | Keyboard   | Mouse / touch                 |
| ----------------- | ---------- | ----------------------------- |
| Move              | Arrow keys | Hold the pointer; the plane follows it |
| Fire              | `Z`        | Hold the pointer (fires while moving)  |
| Start / return to menu | `Z`   | Tap or click                  |
| Toggle debug mode | `D`        | n/a                           |

- **Lives:** you start with 3 spare lives, shown top right. When you're hit you lose a life and your weapon upgrades, then blink for 3 seconds of invulnerability.
- **Enemies:**
  - *Green planes* fly straight down. 2 HP, worth 100 points, 30% chance to drop a power-up.
  - *White shooters* start appearing after 5 seconds. They fly diagonally and fire at you every 2 seconds. 5 HP, worth 400 points, 10% drop chance.
- **Power-ups:** each pickup raises your weapon level by one (up to 5) and adds 100 points. Each level adds a pair of angled bullets to your spread. The bar on the left shows the 10-second timer, which resets with every pickup. When it runs out, your weapon goes back to a single shot.
- **Boss:** appears when your score reaches 2,000. A "Boss Approaching" warning plays while it moves into position. Once in place it moves from side to side, firing volleys of 10 bullets every second. Destroy it (worth 10,000 points) to win.
- **Debug mode:** pressing `D` makes you invincible. The current state is shown under the score.

## Running the game

The game is plain static HTML and JavaScript. There is no build step and nothing to install. It does need to be **served over HTTP**, because:

- Phaser loads images and audio with XHR, which browsers block on `file://` URLs.
- Bootstrap is loaded from a protocol-relative CDN URL (`//cdnjs...`), which won't resolve from `file://`.

Any static web server works. Pick one:

**Laragon / Apache / Nginx:** put the folder in your web root (for example `C:\laragon\www\games\yaws`) and open the matching URL, such as `http://localhost/games/yaws/`.

**Python:**

```sh
cd yaws
python -m http.server 8000
# open http://localhost:8000
```

**Node:**

```sh
cd yaws
npx http-server -p 8000
# open http://localhost:8000
```

The game renders at 576×768. On desktop it's centred horizontally. On mobile it scales to fit (between 480×260 and 1024×768).

## Project structure

```
yaws/
├── index.html                    Entry page: loads Phaser, the scene scripts and the CSS
├── app.js                        Creates the Phaser.Game from a config (576×768, Arcade physics, scenes)
├── boot.js                       Boot scene: defines the BasicGame namespace and a text helper, sets mobile scaling,
│                                 waits for the web font, loads the loading bar
├── preloader.js                  Preloader scene: shows a progress bar, loads every image, spritesheet and sound,
│                                 and creates the animations
├── mainMenu.js                   MainMenu scene: title screen, waits for Z or a tap
├── game.js                       Game scene: all gameplay (player, enemies, bullets, power-ups, boss, HUD, audio)
├── phaser.min.js                 Phaser v4.2.1, a vendored copy
├── TESTING.md                    Manual test checklist
├── css/
│   ├── style.css                 Page styles and the @font-face for the 8-bit font
│   └── 8-bit_wonder-webfont.*    "8-Bit Wonder" web font (eot/svg/ttf/woff), used for all in-game text
├── assets/                       Sprites, spritesheets, music and sound effects
├── favicon.ico
└── LICENSE                       MIT
```

### Scene flow

The game uses Phaser's scene manager. Each scene is a `Phaser.Scene` subclass defined on the global `BasicGame` object, with its methods added to the class's prototype by `Object.assign`:

```
Boot ──► Preloader ──► MainMenu ──► Game
                          ▲           │
                          └───────────┘  (after win or game over, press Z / tap)
```

The scripts must load in the order given in `index.html`, because `boot.js` creates the `BasicGame` namespace that the later scripts extend.

### How `game.js` is organised

`BasicGame.Game` follows the usual Phaser scene lifecycle:

- **`create()`** resets the state left over from the previous game (the scene object is reused), then calls a series of `setup*` methods: `setupIslands`, `setupPlayer`, `setupPlayerIcons` (power-ups and lives), `setupEnemies` (green enemies, shooters and the boss), `setupBullets`, `setupExplosions`, `setupText` (instructions, score and debug label), `setupAudio`, `setupPowerUpTimer` and `setupDebugMode`.
- **`update()`** runs every frame. It removes pooled sprites that have left the screen, scrolls the sea, then calls `spawnIslands`, `checkCollisions`, `spawnEnemies`, `enemyFire`, `processPlayerInput` and `processDelayedEffects` (timers, blinking text, the boss arriving, the return-to-menu prompt).

Every entity (enemies, bullets, explosions, power-ups, islands) uses **object pools**: Arcade physics groups filled up front by `createPool()` and reused with `getFirstDead(false)` and `spawn()`. Phaser 4 sprites have no kill, reset or health of their own, so `game.js` has small helpers for them: `spawn()`, `kill()`, `damageSprite()`, and `cullOffscreen()`, which frees sprites that leave the screen. Nothing is created during play.

Most tuning values are set in the `setup*` methods. Look there to change difficulty:

| Setting | Where | Default |
| --- | --- | --- |
| Player speed | `setupPlayer` | `300` |
| Player fire rate | `setupBullets` → `shotDelay` | `100` ms |
| Enemy spawn interval | `setupEnemies` → `enemyDelay` | `1000` ms |
| Shooter spawn interval / fire rate | `setupEnemies` → `shooterDelay`, `shooterShotDelay` | `3000` / `2000` ms |
| Boss health | `setupEnemies` → `bossInitialHealth` | `100` |
| Score that triggers the boss | `addToScore` | `2000` |
| Power-up duration | `setupPowerUpTimer` / `playerPowerUp` | `10` s |

### Assets

`preloader.js` loads assets under keys (for example `greenEnemy`, `boss`, `playerFire`), and `game.js` refers to them by those keys. Spritesheet frame sizes are set there too: player 64×64, enemies and explosions 32×32, boss 93×75. Animations are global in Phaser 4, so `preloader.js` also creates them all once, keyed by texture and name (for example `greenEnemy-fly`, `player-ghost`, `explosion-boom`).

Several files in `assets/` are not loaded yet: `bomb.png`, `bomb-blast.png`, `destroyer.png`, `sub.png`, `enemy-bullet.png`, `powerup1.png`, `powerup2.png`, `explosion.wav`, `enemy-fire.wav` and `player-fire.wav`. They are probably meant for planned features.

## Development notes

- **No tooling:** edit the JS files and reload the browser. The `.idea/` folder holds JetBrains (PhpStorm/WebStorm) project settings.
- **Phaser version:** the game uses the Phaser **4** API (scenes, the Arcade physics plugin, global animations). `phaser.min.js` is the standard build from Phaser's `dist/` folder; to update it, replace the file with a newer 4.x build and work through [TESTING.md](TESTING.md).
- **Testing:** there are no automated tests. [TESTING.md](TESTING.md) lists the behaviour to check by hand after changes.
- **Hitboxes:** set `arcade.debug` to `true` in `app.js` to draw every physics body and its velocity.

### Planned features

Upcoming features and known issues are tracked in [TODO.md](TODO.md).

## License

[MIT](LICENSE). Copyright (c) 2014 Bryan Bibat (original template).
