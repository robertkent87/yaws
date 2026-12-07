BasicGame.MainMenu = class extends Phaser.Scene {
    constructor () {
        super('MainMenu');
    }
};

Object.assign(BasicGame.MainMenu.prototype, {
    create: function () {

        //  We've already preloaded our assets, so let's kick right into the Main Menu itself.
        //  Here all we're doing is adding a picture and some text
        //  Naturally I expect you to do something significantly better :)

        this.add.image(0, 0, 'titlepage').setOrigin(0, 0);

        this.loadingText = this.add.text(this.scale.width/2, 520, "Press Z or tap game to start", {
            font: "18px '8bit_wondernominal'",
            color: "#fff"
        });

        this.loadingText.setStroke('#000000', 2);
        BasicGame.centreText(this.loadingText, 0.5);

        //  Start only on a fresh press, so a key or pointer still held from the end of the last game
        //  doesn't start a new one straight away. Key repeats (from holding Z) are ignored.
        this.input.keyboard.on('keydown-Z', function (event) {
            if (!event.repeat) {
                this.startGame();
            }
        }, this);

        this.input.on('pointerdown', this.startGame, this);

    },

    startGame: function () {

        //  And start the actual game
        this.scene.start('Game');

    }

});
