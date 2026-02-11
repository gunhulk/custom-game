import React, { useEffect, useRef } from "react";
import Phaser from "phaser";
import levels from "./levels/levels.json";

const Game = ({ playerName = "Alex", recipientName = "Friend", endingMessage = "Hope you enjoy!" }) => {
  const gameRef = useRef(null);

  useEffect(() => {
    let player;
    let cursors;
    let platforms;
    let storyText;
    let currentStoryIndex = 0;
    let currentLevel = 0;

    const config = {
      type: Phaser.AUTO,
      width: 480,
      height: 270,
      parent: gameRef.current,
      pixelArt: true,
      physics: {
        default: "arcade",
        arcade: { gravity: { y: 800 }, debug: false },
      },
      scene: {
        preload: preload,
        create: create,
        update: update,
      },
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    };

    const game = new Phaser.Game(config);

    function preload() {
      // Create a 1x1 white pixel texture for player and platforms
      this.textures.generate("pixel", { data: ["1"], pixelWidth: 1 });
    }

    function create() {
      platforms = this.physics.add.staticGroup();

      // Load first level
      loadLevel.call(this, currentLevel);

      // Story text
      storyText = this.add.text(10, 10, "", {
        font: "16px Arial",
        fill: "#ffffff",
        wordWrap: { width: 460 },
      });
      storyText.setScrollFactor(0);

      // Input
      cursors = this.input.keyboard.createCursorKeys();

      // Camera follow
      this.cameras.main.startFollow(player, true, 0.1, 0.1);
    }

    function loadLevel(levelIndex) {
      const level = levels[levelIndex];

      // Clear old platforms
      platforms.clear(true, true);

      // Set background color
      this.cameras.main.setBackgroundColor(level.backgroundColor);

      // Add platforms using 1x1 pixel texture
      level.platforms.forEach(p => {
        const plat = this.physics.add.staticImage(p.x, p.y, "pixel")
          .setOrigin(0.5, 0.5)
          .setDisplaySize(p.width, p.height)
          .setTint(level.platformColor);
        platforms.add(plat);
      });

      // Player
      if (!player) {
        player = this.physics.add.image(50, 200, "pixel")
          .setDisplaySize(32, 32)
          .setTint(level.playerColor)
          .setBounce(0.2)
          .setCollideWorldBounds(true);
      } else {
        player.setPosition(50, 200);
        player.setVelocity(0);
        player.setTint(level.playerColor);
      }

      // Reset story index
      currentStoryIndex = 0;
      if (storyText) storyText.setText("");

      // Add collisions
      this.physics.add.collider(player, platforms);
    }

    function update() {
      const level = levels[currentLevel];

      // Player movement
      player.body.setVelocityX(0);
      if (cursors.left.isDown) player.body.setVelocityX(-200);
      else if (cursors.right.isDown) player.body.setVelocityX(200);
      if (cursors.up.isDown && player.body.blocked.down) player.body.setVelocityY(-400);

      // Story triggers
      const storyPoint = level.storyPoints[currentStoryIndex];
      if (
        storyPoint &&
        Phaser.Math.Distance.Between(player.x, player.y, storyPoint.x, storyPoint.y) < 20
      ) {
        storyText.setText(
          storyPoint.text
            .replace("{{PLAYER_NAME}}", playerName)
            .replace("{{RECIPIENT_NAME}}", recipientName)
        );
        currentStoryIndex++;
      }

      // Level end
      if (player.x >= level.endX) {
        currentLevel++;
        if (currentLevel < levels.length) {
          loadLevel.call(this, currentLevel);
        } else {
          storyText.setText(`🎉 Congratulations, ${recipientName}! 🎉\n${endingMessage}`);
          player.body.setVelocityX(0);
        }
      }
    }

    return () => game.destroy(true);
  }, [playerName, recipientName, endingMessage]);

  return <div ref={gameRef} style={{ width: "100%", height: "100vh" }} />;
};

export default Game;
