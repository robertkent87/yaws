window.onload = function () {

    //  Create the Phaser game and inject it into the gameContainer div.
    //  The scenes are defined on the global BasicGame object by the other scripts; the first one in the list starts automatically.
    var game = new Phaser.Game({
        type: Phaser.AUTO,
        width: 576,
        height: 768,
        parent: 'gameContainer',
        backgroundColor: '#000000',
        physics: {
            default: 'arcade',
            arcade: {
                //  Set to true to draw physics bodies (hitboxes) and velocities
                debug: false
            }
        },
        input: {
            //  Unless you specifically know your game needs to support multi-touch I would recommend keeping this at 1
            activePointers: 1
        },
        scale: {
            autoCenter: Phaser.Scale.CENTER_HORIZONTALLY
        },
        scene: [
            BasicGame.Boot,
            BasicGame.Preloader,
            BasicGame.MainMenu,
            BasicGame.Game
        ]
    });

};
