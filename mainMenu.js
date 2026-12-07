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

        this.zKey = this.input.keyboard.addKey('Z');

    },

    update: function () {

        if (this.zKey.isDown || this.input.activePointer.isDown) {
            this.startGame();
        }
        //  Do some nice funky main menu effect here

    },

    startGame: function () {

        //  And start the actual game
        this.scene.start('Game');

    }

});
