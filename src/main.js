import Phaser from "phaser";
import BootScene from "./scenes/BootScene.js";
import "./style.css";

// Resolución responsive con escala uniforme:
// El mundo del juego se diseña a 540 px de ancho (unidad de diseño).
// Se usa modo FIT para que Phaser escale todo uniformemente al tamaño
// del dispositivo, manteniendo proporciones idénticas en cualquier pantalla.
// El alto del mundo se adapta al aspect ratio real del dispositivo.
const BASE_WIDTH = 540;
const MIN_HEIGHT = 800;
const MAX_HEIGHT = 1400;

function computeGameHeight() {
  const ratio = window.innerHeight / window.innerWidth;
  const raw = Math.round(BASE_WIDTH * ratio);
  return Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, raw));
}

const config = {
  type: Phaser.AUTO,
  width: BASE_WIDTH,
  height: computeGameHeight(),
  parent: "game",
  backgroundColor: "#102a43",
  // pixelArt en false: mantiene el anti-aliasing activo para bordes suaves
  pixelArt: false,
  render: {
    roundPixels: true,
    // Suaviza bordes de sprites y texto (anti-aliasing)
    antialias: true,
    antialiasGL: true,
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
    // FIT escala el mundo de 540xH para que quepa en la pantalla,
    // manteniendo la proporción. Todo (menú, título, personajes, HUD)
    // se ve del mismo tamaño relativo en cualquier dispositivo.
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: BASE_WIDTH,
    height: computeGameHeight(),
  },
  plugins: {
    scene: [
      { key: "SpinePlugin", plugin: window.SpinePlugin, mapping: "spine" },
    ],
  },
  scene: [BootScene],
};

const game = new Phaser.Game(config);

// Al rotar o redimensionar, ajustar el alto del mundo al nuevo aspect ratio
// y reiniciar la escena para que todo se recalcule con las medidas nuevas.
let resizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    const newHeight = computeGameHeight();
    if (newHeight !== game.scale.gameSize.height) {
      game.scale.setGameSize(BASE_WIDTH, newHeight);
      const boot = game.scene.getScene("BootScene");
      if (boot && boot.scene.isActive()) {
        boot.scene.restart(boot.lastData ?? undefined);
      }
    }
  }, 250);
});

window.game = game;
