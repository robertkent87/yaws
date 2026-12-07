BasicGame.Preloader = class extends Phaser.Scene {
  constructor () {
    super('Preloader');
  }
};

Object.assign(BasicGame.Preloader.prototype, {

  preload: function () {

    //  Show the loading progress bar asset we loaded in boot.js
    this.cameras.main.setBackgroundColor('#2d2d2d');

    this.preloadBar = this.add.sprite(206, 400, 'preloaderBar').setOrigin(0, 0);
    this.add.text(this.scale.width/2, 360, "Loading...", { font: "32px monospace", color: "#fff" }).setOrigin(0.5, 0.5);

    //  Crop the loading bar from 0 to full width as the files below are loaded in.
    this.preloadBar.setCrop(0, 0, 0, this.preloadBar.height);
    this.load.on('progress', function (progress) {
      this.preloadBar.setCrop(0, 0, this.preloadBar.width * progress, this.preloadBar.height);
    }, this);

    //  Here we load the rest of the assets our game needs.
    this.load.image('titlepage', 'assets/titlepage.png');
    this.load.image('sea', 'assets/sea.png');
    this.load.image('island1', 'assets/island1.png');
    this.load.image('island2', 'assets/island2.png');
    this.load.image('bullet', 'assets/bullet_2.png');
    this.load.image('enemyBullet', 'assets/bullet.png');
    this.load.image('powerup1', 'assets/powerup-scatter.png');
    this.load.image('powerupbar', 'assets/powerup-bar.png');
    this.load.spritesheet('greenEnemy', 'assets/enemy.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('whiteEnemy', 'assets/shooting-enemy.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('boss', 'assets/boss.png', { frameWidth: 93, frameHeight: 75 });
    this.load.spritesheet('explosion', 'assets/explosion.png', { frameWidth: 32, frameHeight: 32 });
    this.load.spritesheet('player', 'assets/player.png', { frameWidth: 64, frameHeight: 64 });
    this.load.audio('explosion', ['assets/explosion.mp3']);
    this.load.audio('playerExplosion', ['assets/player-explosion.wav']);
    this.load.audio('enemyFire', ['assets/synthetic_gunshot_2.ogg']);
    this.load.audio('playerFire', ['assets/gun_fire.wav']);
    this.load.audio('powerUp', ['assets/powerup.wav']);
    this.load.audio('bossWarning', ['assets/warning.wav']);
    this.load.audio('gameMusic', ['assets/music_loop.mp3']);
    this.load.audio('victoryMusic', ['assets/victory.mp3']);
    //this.load.audio('titleMusic', ['audio/main_menu.mp3']);
    //  + lots of other required assets here

  },

  create: function () {
    //  Once the load has finished we remove the crop
    this.preloadBar.setCrop();

    this.createAnimations();

    this.scene.start('MainMenu');
  },

  //  Animations are global in Phaser, so they are created once here rather than every time a game starts.
  //  Keys are prefixed with the texture key, e.g. 'greenEnemy-fly'.
  createAnimations: function () {
    var anims = this.anims;

    var add = function (key, texture, frames, frameRate, repeat) {
      anims.create({
        key: key,
        frames: anims.generateFrameNumbers(texture, frames ? { frames: frames } : {}),
        frameRate: frameRate,
        repeat: repeat
      });
    };

    add('player-fly', 'player', [0, 1, 2], 20, -1);
    add('player-ghost', 'player', [3, 0, 3, 1], 20, -1);

    ['greenEnemy', 'whiteEnemy', 'boss'].forEach(function (texture) {
      add(texture + '-fly', texture, [0, 1, 2], 20, -1);
      add(texture + '-hit', texture, [3, 1, 3, 2], 20, 0);
    });

    //  every frame of the explosion sheet, played once
    add('explosion-boom', 'explosion', null, 15, 0);
  }

});
