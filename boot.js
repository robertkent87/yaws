var BasicGame = {};

//  Text helpers shared by the scenes.

//  Centre a text object horizontally on its x position, keeping the offset a whole number of pixels so the text stays sharp.
BasicGame.centreText = function (text, originY) {
  text.setOrigin(Math.round(text.width * 0.5) / text.width, originY);
  return text;
};

BasicGame.Boot = class extends Phaser.Scene {
  constructor () {
    super('Boot');
  }
};

Object.assign(BasicGame.Boot.prototype, {

  preload: function () {

    //  Here we load the assets required for our preloader (in this case a loading bar)
    this.load.image('preloaderBar', 'assets/preloader-bar.png');

  },

  create: function () {

    //  Keep sounds playing when the browser window loses focus.
    //  (The game loop itself stops while the tab is hidden, as browsers pause animation frames.)
    this.sound.pauseOnBlur = false;

    if (this.sys.game.device.os.desktop) {
      //  If you have any desktop specific settings, they can go in here
      //  (horizontal centring is set in the game config in app.js)
    } else {
      //  On mobile, make the game container fill the screen and scale the game to fit inside it,
      //  never larger than its real size (576x768)
      var scale = this.scale;
      scale.parent.classList.add('fit-screen');
      scale.scaleMode = Phaser.Scale.FIT;
      scale.displaySize.setAspectMode(Phaser.Scale.FIT);
      scale.displaySize.setMax(576, 768);
      scale.refresh();
    }

    //  Wait for the 8-bit web font so the first text drawn doesn't fall back to a default font,
    //  then start the real preloader going
    var startPreloader = function () {
      this.scene.start('Preloader');
    }.bind(this);

    if (document.fonts && document.fonts.load) {
      document.fonts.load('15px "8bit_wondernominal"').then(startPreloader, startPreloader);
    } else {
      startPreloader();
    }

  }

});
