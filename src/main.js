import Phaser from "phaser";
import BootScene from "./scenes/BootScene.js";
import "./style.css";

window.game = new Phaser.Game({
  type: Phaser.AUTO,
  width: 540,
  height: 960,
  parent: "game",
  backgroundColor: "#102a43",
  pixelArt: true,
  render: {
    roundPixels: true,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 1400 },
    },
  },
  input: {
    activePointers: 3,
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  plugins: {
    scene: [
      { key: "SpinePlugin", plugin: window.SpinePlugin, mapping: "spine" },
    ],
  },
  scene: [BootScene],
});
