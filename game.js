BasicGame.Game = class extends Phaser.Scene {
    constructor (){
        super('Game');
    }
};

Object.assign(BasicGame.Game.prototype, {
    create: function (){
        // A scene's clock only advances while the scene is running, so bring it up to date before
        // the setup code below uses time.now to schedule things (Phaser 2's clock was always current).
        this.time.now = this.game.loop.time;

        // the scene object is reused for every game, so clear anything left over from the last one
        this.bossSpawned = false;
        this.bossDefeated = false;
        this.bossApproachingText = null;
        this.endText = null;
        this.returnText = null;
        this.showReturn = false;
        this.ghostUntil = null;

        this.sea = this.add.tileSprite(0, 0, 1024, 768, 'sea').setOrigin(0, 0);
        this.setupIslands();

        this.setupPlayer();
        this.setupPlayerIcons();
        this.setupEnemies();
        this.setupBullets();
        this.setupExplosions();
        this.setupText();
        this.setupAudio();
        this.setupPowerUpTimer();
        this.setupDebugMode();

        this.cursors = this.input.keyboard.createCursorKeys();
        this.zKey = this.input.keyboard.addKey('Z');
        this.gameOver = false;
    },

    setupIslands: function (){
        this.island1Pool = this.createPool('island1', 5);

        this.nextIsland1At = 0;
        this.nextIsland1Delay = this.getRandomInt(30, 60) * 1000;

        this.island2Pool = this.createPool('island2', 5);

        this.nextIsland2At = 0;
        this.nextIsland2Delay = this.getRandomInt(50, 80) * 1000;
    },

    getRandomInt: function (min, max){
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Object pool helpers. Phaser 4 sprites have no kill/reset/health/damage and groups have
    // no outOfBoundsKill, so these stand in for the Phaser 2 versions.

    // Create a pool of inactive, hidden physics sprites, each given the custom properties
    // (such as reward and dropRate) in `properties`.
    createPool: function (key, quantity, properties){
        var pool = this.physics.add.group({key: key, quantity: quantity});

        pool.getChildren().forEach(function (sprite){
            this.kill(sprite);
            Object.assign(sprite, properties);
        }, this);

        return pool;
    },

    // Bring a pooled sprite back into play at x, y with the given health (default 1).
    // Like Phaser 2's reset(), this also zeroes its velocity.
    spawn: function (sprite, x, y, health){
        sprite.enableBody(true, x, y, true, true);
        sprite.health = (health === undefined) ? 1 : health;
        return sprite;
    },

    // Take a sprite out of play. Like Phaser 2's kill(), its velocity is kept, which the
    // explosions rely on to drift with whatever was destroyed.
    kill: function (sprite){
        sprite.setActive(false).setVisible(false);

        if (sprite.body){
            sprite.body.enable = false;
        }
    },

    damageSprite: function (sprite, amount){
        if (!sprite.active){
            return;
        }

        sprite.health -= amount;

        if (sprite.health <= 0){
            this.kill(sprite);
        }
    },

    // Kill pool members that have moved completely off screen, so they can be reused.
    // Everything spawns at least partly on screen, so new sprites are never culled.
    cullOffscreen: function (pool){
        var width = this.scale.width,
            height = this.scale.height;

        pool.getChildren().forEach(function (sprite){
            if (!sprite.active){
                return;
            }

            var halfWidth = sprite.displayWidth / 2,
                halfHeight = sprite.displayHeight / 2;

            if (sprite.x + halfWidth < 0 || sprite.x - halfWidth > width
                || sprite.y + halfHeight < 0 || sprite.y - halfHeight > height){
                this.kill(sprite);
            }
        }, this);
    },

    killAll: function (pool){
        pool.getChildren().forEach(function (sprite){
            if (sprite.active){
                this.kill(sprite);
            }
        }, this);
    },

    setupDebugMode: function (){
        this.debug_key = this.input.keyboard.addKey('D');
        this.debug_key.on('down', this.toggleDebugMode, this);
    },

    setupPowerUpTimer: function (){
        this.powerup1_timer = null;
        this.powerup1_remaining = 10;

        // the white bar is drawn into a 10x126 area at 22, 453
        this.powerup1_bar = this.add.graphics({x: 22, y: 453});
        this.powerup1_bar_height = 126;

        this.powerup1_bar_container = this.add.image(20, 450, 'powerupbar').setOrigin(0, 0);
        this.powerup1_bar_icon = this.add.image(12, 585, 'powerup1').setOrigin(0, 0);
        this.powerup1_bar_container.setVisible(false);
        this.powerup1_bar_icon.setVisible(false);
    },

    stopPowerUpTimer: function (){
        if (this.powerup1_timer){
            this.powerup1_timer.remove();
            this.powerup1_timer = null;
        }
    },

    toggleDebugMode: function (){
        this.debug_mode = !this.debug_mode;
        this.debugText.setText('Debug mode: ' + this.debug_mode);
    },

    setupAudio: function (){
        this.explosionSFX = this.sound.add('explosion');
        this.playerExplosionSFX = this.sound.add('playerExplosion');
        this.enemyFireSFX = this.sound.add('enemyFire', {volume: 0.5});
        this.playerFireSFX = this.sound.add('playerFire', {volume: 0.5});
        this.powerUpSFX = this.sound.add('powerUp');
        this.bossWarning = this.sound.add('bossWarning', {loop: true});
        this.gameMusic = this.sound.add('gameMusic', {loop: true});
        this.victoryMusic = this.sound.add('victoryMusic');

        this.gameMusic.play();

        this.events.once('shutdown', this.cleanUpAudio, this);
    },

    // Sounds belong to the whole game in Phaser 4, so remove this game's sounds when the scene
    // shuts down, or they would pile up with every new game. Anything still playing, such as the
    // victory music, is allowed to finish first, as it did before.
    cleanUpAudio: function (){
        [
            this.explosionSFX, this.playerExplosionSFX, this.enemyFireSFX, this.playerFireSFX,
            this.powerUpSFX, this.bossWarning, this.gameMusic, this.victoryMusic
        ].forEach(function (sound){
            if (sound.isPlaying && !sound.loop){
                sound.once('complete', function (){
                    sound.destroy();
                });
            } else {
                sound.destroy();
            }
        });
    },

    checkCollisions: function (){
        this.physics.overlap(
            this.bulletPool, this.enemyPool, this.enemyHit, null, this
        );
        this.physics.overlap(
            this.bulletPool, this.shooterPool, this.enemyHit, null, this
        );
        this.physics.overlap(
            this.player, this.enemyPool, this.playerHit, null, this
        );
        this.physics.overlap(
            this.player, this.shooterPool, this.playerHit, null, this
        );
        this.physics.overlap(
            this.player, this.enemyBulletPool, this.playerHit, null, this
        );
        this.physics.overlap(
            this.player, this.powerUpPool, this.playerPowerUp, null, this
        );

        if (this.bossApproaching === false){
            this.physics.overlap(
                this.bulletPool, this.bossPool, this.enemyHit, null, this
            );
            this.physics.overlap(
                this.player, this.bossPool, this.playerHit, null, this
            );
        }
    },

    playerPowerUp: function (player, powerUp){
        this.addToScore(powerUp.reward);
        this.kill(powerUp);
        this.powerUpSFX.play();

        if (this.weaponLevel < 5){
            this.weaponLevel++;
        }

        this.stopPowerUpTimer();

        this.powerup1_remaining = 10;
        this.powerup1_timer = this.time.addEvent({
            delay: 1000,
            loop: true,
            callback: this.updatePowerUp1Counter,
            callbackScope: this
        });

        this.drawPowerUpBar();
    },

    drawPowerUpBar: function (){
        this.powerup1_bar_container.setVisible(this.powerup1_remaining > 0);
        this.powerup1_bar_icon.setVisible(this.powerup1_remaining > 0);

        var bar_height = 12.6 * this.powerup1_remaining,
            y_pos = this.powerup1_bar_height - bar_height;

        this.powerup1_bar.clear();
        this.powerup1_bar.fillStyle(0xffffff);
        this.powerup1_bar.fillRect(0, y_pos, 10, bar_height);
    },

    updatePowerUp1Counter: function (){
        if (this.powerup1_remaining > 0){
            this.powerup1_remaining -= 1;

            this.drawPowerUpBar();

            if (this.powerup1_remaining < 1){
                this.weaponLevel = 0;
                this.stopPowerUpTimer();

                this.powerup1_bar.clear();
                this.powerup1_bar_container.setVisible(false);
                this.powerup1_bar_icon.setVisible(false);
            }
        }


    },

    spawnIslands: function (){
        var island1_pos = Phaser.Math.RND.integerInRange(20, this.scale.width / 2),
            island2_pos = Phaser.Math.RND.integerInRange(20, this.scale.width / 2);

        var island1_width = this.island1Pool.getFirstDead(false).width;

        while (island2_pos > (island1_pos - (island1_width / 2)) && island2_pos < (island1_pos + (island1_width / 2))) {
            island2_pos = Phaser.Math.RND.integerInRange(20, this.scale.width / 2);
        }


        if (this.nextIsland1At < this.time.now && this.island1Pool.countActive(false) > 0){
            this.nextIsland1At = this.time.now + this.nextIsland1Delay;

            var island = this.island1Pool.getFirstDead(false);
            this.spawn(island, Phaser.Math.RND.integerInRange(20, this.scale.width / 2), 0);
            island.body.velocity.y = 10;
        }

        if (this.nextIsland2At < this.time.now && this.island2Pool.countActive(false) > 0){
            this.nextIsland2At = this.time.now + this.nextIsland2Delay;

            var island = this.island2Pool.getFirstDead(false);
            this.spawn(island, Phaser.Math.RND.integerInRange(20, this.scale.width / 2), 0);
            island.body.velocity.y = 10;
        }
    },

    spawnEnemies: function (){
        if (this.bossDefeated){
            return;
        }

        if (this.nextEnemyAt < this.time.now && this.enemyPool.countActive(false) > 0){
            this.nextEnemyAt = this.time.now + this.enemyDelay;

            var enemy = this.enemyPool.getFirstDead(false);
            this.spawn(enemy, Phaser.Math.RND.integerInRange(20, this.scale.width - 20), 0, this.enemyInitialHealth);
            enemy.body.velocity.y = Phaser.Math.RND.integerInRange(30, 60);
            enemy.play('greenEnemy-fly');
        }

        if (this.nextShooterAt < this.time.now && this.shooterPool.countActive(false) > 0){
            this.nextShooterAt = this.time.now + this.shooterDelay;

            var shooter = this.shooterPool.getFirstDead(false);
            this.spawn(shooter, Phaser.Math.RND.integerInRange(20, this.scale.width - 20), 0, this.shooterIntialHealth);

            // destination to fly to
            var target = Phaser.Math.RND.integerInRange(20, this.scale.width - 20);

            // rotate & move to target
            shooter.rotation = this.physics.moveTo(
                shooter,
                target,
                768,
                Phaser.Math.RND.integerInRange(30, 80)
            ) - Math.PI / 2;

            shooter.play('whiteEnemy-fly');

            shooter.nextShotAt = 0;
        }
    },

    processPlayerInput: function (){
        this.player.body.velocity.x = 0;
        this.player.body.velocity.y = 0;

        if (this.cursors.left.isDown){
            this.player.body.velocity.x = -this.player.speed;
        } else if (this.cursors.right.isDown){
            this.player.body.velocity.x = this.player.speed;
        }

        if (this.cursors.up.isDown){
            this.player.body.velocity.y = -this.player.speed;
        } else if (this.cursors.down.isDown){
            this.player.body.velocity.y = this.player.speed;
        }

        var pointer = this.input.activePointer;

        if (pointer.isDown
            && Phaser.Math.Distance.Between(this.player.x, this.player.y, pointer.worldX, pointer.worldY) > 15){
            this.physics.moveTo(this.player, pointer.worldX, pointer.worldY, this.player.speed);
        }

        if (this.zKey.isDown || pointer.isDown){
            if (this.returnText){
                this.quitGame();
            } else {
                this.fire();
            }
        }
    },

    quitGame: function (){
        // changing scene removes everything this scene created
        this.scene.start('MainMenu');
    },

    processDelayedEffects: function (){
        if (this.instructions && this.time.now > this.instExpire){
            this.instructions.destroy();
            this.instructions = null;
        }

        if (this.bossApproachingText && this.time.now > this.bossApproachingTextBlink){
            this.bossApproachingTextBlink = this.time.now + 350;

            // toggle opacity
            if (this.bossApproachingText.alpha == 1){
                this.bossApproachingText.alpha = 0;
            } else {
                this.bossApproachingText.alpha = 1;
            }
        }

        if (this.ghostUntil && this.ghostUntil < this.time.now){
            this.ghostUntil = null;
            this.player.play('player-fly');
        }

        if (this.showReturn && this.time.now > this.showReturn){
            this.returnText = this.add.text(
                this.scale.width / 2, 400,
                'Press Z or tap game \nto go back to main menu',
                {font: '16px "8bit_wondernominal"', color: '#fff', align: 'center'}
            );
            this.returnText.setStroke('#000000', 2);
            this.returnText.setShadow(2, 2, 'rgba(0,0,0,0.5)', 2, true, true);
            BasicGame.centreText(this.returnText, 0);

            this.showReturn = false;
        }

        if (this.bossApproaching && this.boss.y > 80){
            this.bossApproaching = false;
            this.bossWarning.stop();
            this.bossApproachingText.destroy();
            this.bossApproachingText = null;
            //this.boss.health = 500;
            this.boss.nextShotAt = 0;

            this.boss.body.velocity.y = 0;
            this.boss.body.velocity.x = 200;
            this.boss.body.bounce.x = 1;
            this.boss.body.collideWorldBounds = true;
        }
    },

    displayEnd: function (win){
        if (this.endText){
            return;
        }

        if (this.bossApproachingText){
            this.bossApproachingText.destroy();
            this.bossApproachingText = null;
        }

        this.gameOver = true;
        this.gameMusic.stop();

        if (win) {
            this.victoryMusic.play();
        }

        this.stopPowerUpTimer();
        this.powerup1_bar_container.setVisible(false);
        this.powerup1_bar_icon.setVisible(false);
        this.powerup1_bar.clear();

        var msg = win ? 'You win' : 'Game Over';
        this.endText = this.add.text(
            this.scale.width / 2, 320,
            msg,
            {font: '60px "8bit_wondernominal"', color: '#fff'}
        );
        this.endText.setStroke('#000000', 5);
        this.endText.setShadow(5, 5, 'rgba(0,0,0,0.5)', 5, true, true);
        BasicGame.centreText(this.endText, 0);
        this.showReturn = this.time.now + 2000;
    },

    update: function (){
        [
            this.island1Pool, this.island2Pool, this.powerUpPool, this.enemyPool,
            this.shooterPool, this.bossPool, this.enemyBulletPool, this.bulletPool
        ].forEach(this.cullOffscreen, this);

        // Phaser 4 offsets the tile pattern the opposite way to Phaser 2, so this scrolls the sea down the screen
        this.sea.tilePositionY -= 0.2;
        this.spawnIslands();

        this.checkCollisions();
        this.spawnEnemies();
        this.enemyFire();
        this.processPlayerInput();
        this.processDelayedEffects();
    },

    enemyFire: function (){
        if (this.bossDefeated){
            return;
        }

        this.shooterPool.getChildren().forEach(function (shooter){
            // only fire while the player is below, so shots never go back up the screen
            if (shooter.active
                && shooter.y < this.player.y
                && this.time.now > shooter.nextShotAt
                && this.enemyBulletPool.countActive(false) > 0){
                var bullet = this.enemyBulletPool.getFirstDead(false);
                this.spawn(bullet, shooter.x, shooter.y);
                this.physics.moveToObject(bullet, this.player, 150);
                shooter.nextShotAt = this.time.now + this.shooterShotDelay;
                this.enemyFireSFX.play();
            }
        }, this);

        if (this.bossApproaching === false
            && this.boss.active
            && this.boss.nextShotAt < this.time.now
            && this.enemyBulletPool.countActive(false) > 9){

            this.boss.nextShotAt = this.time.now + 1000;
            this.enemyFireSFX.play();

            for (var i = 0; i < 5; i++){
                var leftBullet = this.enemyBulletPool.getFirstDead(false);
                this.spawn(leftBullet, this.boss.x - 10 - i * 10, this.boss.y + 20);

                var rightBullet = this.enemyBulletPool.getFirstDead(false);
                this.spawn(rightBullet, this.boss.x + 10 - i * 10, this.boss.y + 20);

                if (this.boss.health > this.bossInitialHealth / 2){
                    //aim directly at player
                    this.physics.moveToObject(leftBullet, this.player, 150);
                    this.physics.moveToObject(rightBullet, this.player, 150);
                } else {
                    // aim off centre
                    this.physics.moveTo(
                        leftBullet, this.player.x - i * 100, this.player.y, 150
                    );
                    this.physics.moveTo(
                        rightBullet, this.player.x + i * 100, this.player.y, 150
                    );
                }
            }
        }
    },

    setupPlayer: function (){
        this.player = this.physics.add.sprite(400, 650, 'player');
        this.player.play('player-fly');
        this.player.speed = 300;
        this.player.body.collideWorldBounds = true;
        // a 20x20 hitbox centred 5px above the middle of the 64x64 frame
        this.player.body.setSize(20, 20).setOffset(22, 17);
        this.weaponLevel = 0;
    },

    setupPlayerIcons: function (){
        this.powerUpPool = this.createPool('powerup1', 50, {reward: 100});

        this.lives = this.add.group();
        for (var i = 0; i < 3; i++){
            var life = this.lives.create(480 + (30 * i), 30, 'player');
            life.setScale(0.5);
        }
    },

    setupEnemies: function (){
        // TODO set enemy hitbox

        this.enemyPool = this.createPool('greenEnemy', 50, {reward: 100, dropRate: 0.3});
        this.returnToFlyAfterHit(this.enemyPool, 'greenEnemy');

        this.nextEnemyAt = 0;
        this.enemyDelay = 1000;
        this.enemyInitialHealth = 2;

        this.shooterPool = this.createPool('whiteEnemy', 20, {reward: 400, dropRate: 0.1});
        this.returnToFlyAfterHit(this.shooterPool, 'whiteEnemy');

        // start spawning 5 seconds into the game
        this.nextShooterAt = this.time.now + 5000;
        this.shooterDelay = 3000;
        this.shooterShotDelay = 2000;
        this.shooterIntialHealth = 5;

        this.bossPool = this.createPool('boss', 1, {reward: 10000, dropRate: 0});
        this.returnToFlyAfterHit(this.bossPool, 'boss');

        this.boss = this.bossPool.getChildren()[0];
        this.bossApproaching = false;
        this.bossInitialHealth = 100;
    },

    // After the 'hit' flash finishes, go back to the looping 'fly' animation.
    returnToFlyAfterHit: function (pool, texture){
        pool.getChildren().forEach(function (sprite){
            sprite.on('animationcomplete-' + texture + '-hit', function (){
                sprite.play(texture + '-fly');
            });
        });
    },

    setupBullets: function (){
        this.enemyBulletPool = this.createPool('enemyBullet', 100, {reward: 0});

        this.bulletPool = this.createPool('bullet', 200);

        this.nextShotAt = 0;
        this.shotDelay = 100;
    },

    setupExplosions: function (){
        this.explosionPool = this.createExplosionPool(1.5);
        this.smallExplosionPool = this.createExplosionPool(0.5);
    },

    // Explosions go back into their pool once the animation has played (Phaser 2's killOnComplete).
    createExplosionPool: function (scale){
        var pool = this.createPool('explosion', 100);

        pool.getChildren().forEach(function (explosion){
            explosion.setScale(scale);
            explosion.on('animationcomplete-explosion-boom', function (){
                this.kill(explosion);
            }, this);
        }, this);

        return pool;
    },

    setupText: function (){
        this.instructions = this.add.text(
            this.scale.width / 2, 600,
            'Use arrow keys to move, Press Z to fire\n' + 'Tapping or Clicking does both',
            {font: '15px "8bit_wondernominal"', color: '#fff', align: 'center'}
        );
        this.instructions.setStroke('#000000', 2);
        this.instructions.setShadow(2, 2, 'rgba(0,0,0,0.5)', 2, true, true);
        BasicGame.centreText(this.instructions, 1);
        this.instExpire = this.time.now + 10000;

        this.score = 0;
        this.scoreText = this.add.text(
            this.scale.width / 2, 30,
            '' + this.score,
            {font: '15px "8bit_wondernominal"', color: '#fff', align: 'center'}
        );
        this.scoreText.setStroke('#000000', 2);
        this.scoreText.setShadow(2, 2, 'rgba(0,0,0,0.5)', 2, true, true);
        BasicGame.centreText(this.scoreText, 1);

        // Debug Mode
        this.debug_mode = false;
        this.debugText = this.add.text(
            this.scale.width / 2, 60,
            'Debug mode: ' + this.debug_mode,
            {font: '15px "8bit_wondernominal"', color: '#fff', align: 'center'}
        );
        this.debugText.setStroke('#000000', 2);
        this.debugText.setShadow(2, 2, 'rgba(0,0,0,0.5)', 2, true, true);
        BasicGame.centreText(this.debugText, 1);
    },

    explode: function (sprite){
        if (this.explosionPool.countActive(false) === 0){
            return
        }

        var explosion = this.explosionPool.getFirstDead(false);
        this.spawn(explosion, sprite.x, sprite.y);
        explosion.play('explosion-boom');

        explosion.body.velocity.x = sprite.body.velocity.x;
        explosion.body.velocity.y = sprite.body.velocity.y;
    },

    smallExplode: function (sprite){
        if (this.smallExplosionPool.countActive(false) === 0){
            return
        }

        var explosion = this.smallExplosionPool.getFirstDead(false);
        this.spawn(explosion, sprite.x, sprite.y);
        explosion.play('explosion-boom');

        explosion.body.velocity.x = sprite.body.velocity.x;
        explosion.body.velocity.y = sprite.body.velocity.y;
    },

    playerHit: function (player, enemy){
        if (this.ghostUntil && this.ghostUntil > this.time.now){
            return;
        }

        if (this.debug_mode){
            return;
        }

        this.playerExplosionSFX.play();

        this.damageEnemy(enemy, 5);

        var life = this.lives.getFirstAlive();

        if (life){
            life.setActive(false).setVisible(false);
            this.weaponLevel = 0;

            this.powerup1_remaining = 0;
            this.drawPowerUpBar();

            this.ghostUntil = this.time.now + 3000;
            this.player.play('player-ghost');
        } else {
            this.explode(player);
            this.kill(player);
            this.displayEnd(false);
        }
    },

    fire: function (){
        if (!this.player.active || this.nextShotAt > this.time.now){
            return;
        }

        this.nextShotAt = this.time.now + this.shotDelay;
        this.playerFireSFX.play();

        var bullet;

        if (this.weaponLevel === 0){
            if (this.bulletPool.countActive(false) === 0){
                return;
            }

            bullet = this.bulletPool.getFirstDead(false);
            this.spawn(bullet, this.player.x, this.player.y - 20);
            bullet.angle = 0;
            bullet.body.velocity.y = -500;
        } else {
            if (this.bulletPool.countActive(false) < this.weaponLevel * 2){
                return;
            }

            for (var i = 0; i < this.weaponLevel; i++){
                bullet = this.bulletPool.getFirstDead(false);

                // spawn left bullet slightly left off center
                this.spawn(bullet, this.player.x - (10 + i * 6), this.player.y - 20);
                bullet.angle = -5 - i * 10;

                // the left bullets spread from -95 degrees to -135 degrees
                this.physics.velocityFromAngle(
                    -95 - i * 10,
                    500,
                    bullet.body.velocity
                );

                bullet = this.bulletPool.getFirstDead(false);

                // spawn right bullet slightly right off center
                this.spawn(bullet, this.player.x + (10 + i * 6), this.player.y - 20);
                bullet.angle = 5 + i * 10;

                // the right bullets spread from -85 degrees to -45
                this.physics.velocityFromAngle(
                    -85 + i * 10,
                    500,
                    bullet.body.velocity
                );
            }
        }
    },

    enemyHit: function (bullet, enemy){
        bullet.body.velocity.y = enemy.body.velocity.y;
        bullet.body.velocity.x = 0;
        this.kill(bullet);
        this.smallExplode(bullet);
        this.damageEnemy(enemy, 1);
    },

    damageEnemy: function (enemy, damage){
        this.damageSprite(enemy, damage);

        if (enemy.active){
            enemy.play(enemy.texture.key + '-hit');
        } else {
            this.explode(enemy);
            this.explosionSFX.play();
            this.spawnPowerUp(enemy);
            this.addToScore(enemy.reward);

            if (enemy.texture.key === 'boss'){
                // clear the remaining enemies and stop any more spawning or firing
                // (destroying the groups, as before, would break the update loop in Phaser 4)
                this.bossDefeated = true;
                this.killAll(this.enemyPool);
                this.killAll(this.shooterPool);
                this.killAll(this.bossPool);
                this.killAll(this.enemyBulletPool);
                this.bossWarning.stop();
                this.displayEnd(true);
            }
        }
    },

    spawnPowerUp: function (enemy){
        if (this.powerUpPool.countActive(false) === 0 || this.weaponLevel === 5){
            return;
        }

        if (Phaser.Math.RND.frac() < enemy.dropRate){
            var powerUp = this.powerUpPool.getFirstDead(false);
            this.spawn(powerUp, enemy.x, enemy.y);
            powerUp.body.velocity.y = 100;
        }
    },

    addToScore: function (score){
        this.score += score;
        this.scoreText.setText('' + this.score);

        if (this.score >= 2000 && !this.bossSpawned && !this.gameOver){
            this.spawnBoss();
        }
    },

    spawnBoss: function (){
        this.bossSpawned = true;
        this.bossApproaching = true;
        this.spawn(this.boss, this.scale.width / 2, 0, this.bossInitialHealth);
        this.boss.body.velocity.y = 15;
        this.boss.play('boss-fly');
        this.bossWarning.play();


        this.bossApproachingText = this.add.text(
            this.scale.width / 2, 320,
            'Boss Approaching',
            {font: '30px "8bit_wondernominal"', color: '#fff', align: 'center'}
        );
        this.bossApproachingText.setStroke('#000000', 3);
        this.bossApproachingText.setShadow(3, 3, 'rgba(0,0,0,0.5)', 3, true, true);
        BasicGame.centreText(this.bossApproachingText, 1);
        this.bossApproachingTextBlink = this.time.now + 350;
    }
});
