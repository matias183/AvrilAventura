import Phaser from "phaser";
import jellyPlatform1 from "../../Img/Plataformas/jellyplat (1).png";
import jellyPlatform2 from "../../Img/Plataformas/jellyplat (2).png";
import jellyPlatform3 from "../../Img/Plataformas/jellyplat (3).png";
import jellyPlatform4 from "../../Img/Plataformas/jellyplat (4).png";
import victoryHeart from "../../Img/Victory/corazon-transparente.png";
import oceanBackground from "../../Img/Misc/gen-pixel-art-vertical-background no usar hasta que te diga.png";
import skyBackground from "../../Img/Misc/TINY OCEAN FREE/Sky.png";
import cityBackgroundFar from "../../Img/Misc/BeachRoutePixelArt/PixelArtBackgroundParallax2D_03.png";
import cityBackgroundNear from "../../Img/Misc/BeachRoutePixelArt/PixelArtBackgroundParallax2D_04.png";
import shorebreakFoam from "../../Img/Misc/shorebreak-v1.0/Shorebreak/sheets/foam.png";
import shorebreakWash from "../../Img/Misc/shorebreak-v1.0/Shorebreak/sheets/wash.png";
import shorebreakWetSand from "../../Img/Misc/shorebreak-v1.0/Shorebreak/sheets/wet-sand.png";
import shorebreakBase from "../../Img/Misc/shorebreak-v1.0/Shorebreak/example/base.png";
import menuMusic from "../../Img/Musica/menu-juego-convertido.mp3";
import victoryMusic from "../../Img/Musica/final-convertido.mp3";
import jumpSound from "../../Img/Musica/salto-convertido.mp3";
import surfaceSound from "../../Img/Musica/salida-agua-convertido.mp3";

const OCEAN_CREATURE_SHEET_ASSETS = Object.entries(
  import.meta.glob("../../Img/Misc/*Sprite Sheet*.png", {
    eager: true,
    import: "default",
    query: "?url",
  }),
)
  .sort(([pathA], [pathB]) => pathA.localeCompare(pathB))
  .map(([path, url], index) => ({
    key: `ocean-creature-sheet-${index}`,
    url,
  }));
const OCEAN_CREATURE_IMAGE_ASSETS = Object.entries(
  import.meta.glob("../../Img/Misc/Animales/*.png", {
    eager: true,
    import: "default",
    query: "?url",
  }),
)
  .sort(([pathA], [pathB]) => pathA.localeCompare(pathB))
  .map(([path, url], index) => ({
    key: `ocean-creature-image-${index}`,
    path,
    url,
  }));
const VICTORY_TURTLE_ASSET = OCEAN_CREATURE_IMAGE_ASSETS.find(({ path }) =>
  path.endsWith("/animal-06.png"),
);
if (!VICTORY_TURTLE_ASSET) {
  throw new Error("No se encontró el sprite de la tortuga de victoria.");
}
const OCEAN_CREATURE_SPAWN_SPACING = 280;
const OCEAN_CREATURE_MAX_ACTIVE = 50;
const VICTORY_TRANSITION_START = 1900;

const PLATFORM_IMAGE_SIZE = 109;
const PLATFORM_VISUAL_OFFSET_Y = 25;
const PLATFORM_HITBOX_WIDTH = 60;
const PLATFORM_HITBOX_HEIGHT = 10;
const CREATURE_FRAME_SIZE = 32;
const SHOREBREAK_TILE_SIZE = 32;
const SHOREBREAK_FRAME_COUNT = 32;
const SHOREBREAK_LAYOUT_COLUMNS = 11;
const SHOREBREAK_LAYOUT_ROWS = 6;
const SHOREBREAK_START_FRAME = 7;
const CITY_BACKGROUND_WIDTH = 1920;
const CITY_BACKGROUND_HEIGHT = 1080;
const SHOREBREAK_TILE_ROWS = {
  straightSouth: 0,
  outerSouthEast: 4,
  outerSouthWest: 5,
  innerNorthWest: 8,
  innerNorthEast: 9,
};
const SHOREBREAK_LAYERS = [
  { key: "shorebreak-wet-sand", image: shorebreakWetSand },
  { key: "shorebreak-wash", image: shorebreakWash },
  { key: "shorebreak-foam", image: shorebreakFoam },
];
const SHOREBREAK_LAYOUT = [
  { column: 2, row: 1, type: "outerSouthEast" },
  { column: 3, row: 1, type: "straightSouth" },
  { column: 4, row: 1, type: "straightSouth" },
  { column: 5, row: 1, type: "outerSouthWest" },
  { column: 0, row: 2, type: "straightSouth" },
  { column: 1, row: 2, type: "straightSouth" },
  { column: 2, row: 2, type: "innerNorthWest" },
  { column: 5, row: 2, type: "innerNorthEast" },
  { column: 6, row: 2, type: "straightSouth" },
  { column: 7, row: 2, type: "outerSouthWest" },
  { column: 9, row: 2, type: "outerSouthEast" },
  { column: 10, row: 2, type: "straightSouth" },
  { column: 7, row: 3, type: "innerNorthEast" },
  { column: 8, row: 3, type: "straightSouth" },
  { column: 9, row: 3, type: "innerNorthWest" },
];
const PLATFORM_IMAGES = [
  jellyPlatform1,
  jellyPlatform2,
  jellyPlatform3,
  jellyPlatform4,
];

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    this.load.image("victory-heart", victoryHeart);
    this.load.image("ocean-background", oceanBackground);
    this.load.image("sky-background", skyBackground);
    this.load.image("victory-city-far", cityBackgroundFar);
    this.load.image("victory-city-near", cityBackgroundNear);
    this.load.image("victory-shore-base", shorebreakBase);
    SHOREBREAK_LAYERS.forEach(({ key, image }) => {
      this.load.spritesheet(key, image, {
        frameWidth: SHOREBREAK_TILE_SIZE,
        frameHeight: SHOREBREAK_TILE_SIZE,
      });
    });
    this.load.spine(
      "avril2-spine",
      "SpineAvril2/skeleton.json",
      ["SpineAvril2/avril2.atlas"],
      true,
    );
    this.load.spine(
      "rubio-spine",
      "SpineRubio/skeleton.json",
      ["SpineRubio/rubio.atlas"],
      true,
    );
    PLATFORM_IMAGES.forEach((image, index) => {
      this.load.image(`platform-${index + 1}`, image);
    });
    OCEAN_CREATURE_IMAGE_ASSETS.forEach(({ key, url }) => {
      this.load.image(key, url);
    });
    OCEAN_CREATURE_SHEET_ASSETS.forEach(({ key, url }) => {
      this.load.spritesheet(key, url, {
        frameWidth: CREATURE_FRAME_SIZE,
        frameHeight: CREATURE_FRAME_SIZE,
      });
    });
    this.load.audio("menu-music", menuMusic);
    this.load.audio("victory-music", victoryMusic);
    this.load.audio("jump-sound", jumpSound);
    this.load.audio("surface-sound", surfaceSound);
  }

  init(data) {
    this.selectedMode = data ? data.mode : null;
    this.lastData = data;
  }

  create() {
    // Volúmenes persistentes (0 a 1), guardados entre sesiones
    this.musicVolume = this.loadVolume("avril-music-volume", 0.5);
    this.sfxVolume = this.loadVolume("avril-sfx-volume", 1);

    if (!this.selectedMode) {
      this.showVictorySky(-20);
      this.showModeMenu();
      this.playMusic("victory-music");
      return;
    }

    this.startGame(this.selectedMode);
  }

  loadVolume(key, fallback) {
    const stored = window.localStorage.getItem(key);
    const value = stored === null ? fallback : Number(stored);
    return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : fallback;
  }

  saveVolume(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch {
      // localStorage puede no estar disponible; ignorar
    }
  }

  // Reproduce la pista indicada en loop. Si ya suena la misma, no hace nada.
  playMusic(key) {
    if (this.currentMusicKey === key) {
      if (this.currentMusic) {
        this.currentMusic.setVolume(0.5 * this.musicVolume);
      }
      return;
    }
    this.currentMusicKey = key;
    this.sound.stopAll();
    this.currentMusic = this.sound.add(key, {
      loop: true,
      volume: 0.5 * this.musicVolume,
    });
    this.currentMusic.play();
  }

  showModeMenu() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.createMenuBubbles(width, height);

    // El título se escala para que nunca desborde el ancho disponible
    const titleFontSize = Math.min(44, Math.floor((width * 0.88) / 9.8));

    // Título con sombra y balanceo suave
    const title = this.add
      .text(width / 2, height * 0.26, "La Aventura de Avril", {
        color: "#eafcff",
        fontFamily: "Arial, sans-serif",
        fontSize: `${titleFontSize}px`,
        fontStyle: "bold",
        stroke: "#0a3550",
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(5);
    this.tweens.add({
      targets: title,
      y: height * 0.26 - 10,
      duration: 1800,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });

    // Destellos alrededor del título
    this.createTitleSparkles(width, height * 0.26);

    this.add
      .text(width / 2, height * 0.35, "Elegí un modo de juego", {
        color: "#9fd8e8",
        fontFamily: "Arial, sans-serif",
        fontSize: "20px",
      })
      .setOrigin(0.5)
      .setDepth(5);

    this.addModeButton(
      width / 2,
      height * 0.5,
      "Aventura",
      "Llegá a los 2000 m",
      () => this.scene.restart({ mode: "adventure" }),
      width,
    );
    this.addModeButton(
      width / 2,
      height * 0.66,
      "Infinito",
      "Subí todo lo que puedas",
      () => this.scene.restart({ mode: "endless" }),
      width,
    );

    // Peces decorativos nadando de a un lado a otro
    this.createMenuFish(width, height);

    // Engranaje de ajustes (arriba a la derecha)
    this.createSettingsButton(width, height);
  }

  // Engranaje para abrir el panel de ajustes de volumen
  createSettingsButton(width, height) {
    const x = width - 44;
    const y = 44;

    const gear = this.add.graphics().setDepth(10);
    gear.fillStyle(0x0e3a5c, 0.92);
    gear.fillCircle(0, 0, 26);
    gear.lineStyle(3, 0x55d6be, 0.9);
    gear.strokeCircle(0, 0, 26);
    // Dientes del engranaje
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      gear.fillStyle(0x55d6be, 0.9);
      gear.fillRect(
        Math.cos(angle) * 24 - 4,
        Math.sin(angle) * 24 - 4,
        8,
        8,
      );
    }
    // Centro
    gear.fillStyle(0x1d5f8a, 1);
    gear.fillCircle(0, 0, 10);
    gear.setPosition(x, y);

    const hitArea = this.add
      .rectangle(x, y, 64, 64, 0xffffff, 0)
      .setDepth(11)
      .setInteractive({ useHandCursor: true });

    this.tweens.add({
      targets: gear,
      angle: 360,
      duration: 12000,
      repeat: -1,
    });

    hitArea.on("pointerdown", () => this.showSettingsPanel());
  }

  // Panel de ajustes con sliders de volumen de música y efectos
  showSettingsPanel() {
    if (this.settingsPanel) return;

    const width = this.scale.width;
    const height = this.scale.height;
    const panelWidth = Math.min(340, width * 0.9);
    const panelHeight = 300;
    const panelX = width / 2;
    const panelY = height / 2;

    const container = this.add.container(0, 0).setDepth(100);
    this.settingsPanel = container;

    // Fondo oscurecido (cierra al tocar fuera)
    const overlay = this.add
      .rectangle(width / 2, height / 2, width, height, 0x071a2b, 0.7)
      .setInteractive();
    overlay.on("pointerdown", () => this.hideSettingsPanel());
    container.add(overlay);

    // Panel
    const panel = this.add
      .rectangle(panelX, panelY, panelWidth, panelHeight, 0x0e3a5c, 0.97)
      .setStrokeStyle(3, 0x55d6be, 0.9);
    panel.setInteractive(); // bloquea clics a través del panel
    container.add(panel);

    container.add(
      this.add
        .text(panelX, panelY - panelHeight / 2 + 36, "Ajustes", {
          color: "#eafcff",
          fontFamily: "Arial, sans-serif",
          fontSize: "28px",
          fontStyle: "bold",
          stroke: "#0a3550",
          strokeThickness: 5,
        })
        .setOrigin(0.5),
    );

    const sliderWidth = panelWidth - 80;

    const musicLabel = this.add
      .text(panelX - sliderWidth / 2, panelY - 60, "Música", {
        color: "#9fd8e8",
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);
    container.add(musicLabel);
    container.add(
      this.createVolumeSlider(
        panelX,
        panelY - 25,
        sliderWidth,
        this.musicVolume,
        (value) => {
          this.musicVolume = value;
          this.saveVolume("avril-music-volume", value);
          if (this.currentMusic) {
            this.currentMusic.setVolume(0.5 * value);
          }
        },
      ),
    );

    const sfxLabel = this.add
      .text(panelX - sliderWidth / 2, panelY + 30, "Efectos", {
        color: "#9fd8e8",
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
      })
      .setOrigin(0, 0.5);
    container.add(sfxLabel);
    container.add(
      this.createVolumeSlider(
        panelX,
        panelY + 65,
        sliderWidth,
        this.sfxVolume,
        (value) => {
          this.sfxVolume = value;
          this.saveVolume("avril-sfx-volume", value);
        },
      ),
    );

    // Botón cerrar
    const closeBtn = this.add
      .rectangle(panelX, panelY + panelHeight / 2 - 40, 140, 48, 0x55d6be, 1)
      .setStrokeStyle(2, 0x0a3550, 0.8)
      .setInteractive({ useHandCursor: true });
    container.add(closeBtn);
    container.add(
      this.add
        .text(panelX, panelY + panelHeight / 2 - 40, "Cerrar", {
          color: "#071a2b",
          fontFamily: "Arial, sans-serif",
          fontSize: "18px",
          fontStyle: "bold",
        })
        .setOrigin(0.5),
    );
    closeBtn.on("pointerdown", () => this.hideSettingsPanel());
  }

  // Slider de volumen simple: barra + círculo arrastrable
  createVolumeSlider(centerX, centerY, sliderWidth, initialValue, onChange) {
    const slider = this.add.container(centerX, centerY);
    const trackHeight = 14;
    const knobRadius = 16;

    // Pista de fondo (barra redondeada simulada con dos capas)
    const track = this.add
      .rectangle(0, 0, sliderWidth, trackHeight, 0x1d5f8a, 1)
      .setStrokeStyle(2, 0x0a3550, 0.6);
    const trackInner = this.add.rectangle(0, 0, sliderWidth - 4, trackHeight - 4, 0x1d5f8a, 1);

    // Relleno verde (se estira según el valor)
    const fill = this.add.rectangle(0, 0, 0.01, trackHeight - 4, 0x55d6be, 1);

    // Perilla (círculo con borde)
    const knob = this.add.circle(0, 0, knobRadius, 0xeafcff, 1);
    knob.setStrokeStyle(3, 0x55d6be, 1);

    slider.add([track, trackInner, fill, knob]);

    const updateVisual = (value) => {
      const fillWidth = Math.max(0.01, value * sliderWidth);
      // El relleno crece desde la izquierda: origen a la izquierda
      fill.setOrigin(0, 0.5);
      fill.x = -sliderWidth / 2;
      fill.width = fillWidth;
      knob.x = -sliderWidth / 2 + value * sliderWidth;
    };
    updateVisual(initialValue);

    // Zona de toque más ancha que la barra para facilitar el arrastre
    const hitZone = this.add
      .rectangle(0, 0, sliderWidth + 40, 56, 0xffffff, 0)
      .setInteractive({ draggable: true, useHandCursor: true });
    slider.add(hitZone);

    const setFromPointer = (pointerX) => {
      const localX = pointerX - centerX;
      const value = Math.min(1, Math.max(0, (localX + sliderWidth / 2) / sliderWidth));
      updateVisual(value);
      onChange(value);
    };

    hitZone.on("pointerdown", (pointer) => setFromPointer(pointer.x));
    hitZone.on("pointermove", (pointer) => {
      if (pointer.isDown) setFromPointer(pointer.x);
    });

    return slider;
  }

  hideSettingsPanel() {
    if (this.settingsPanel) {
      this.settingsPanel.destroy();
      this.settingsPanel = null;
    }
  }

  // Burbujas que suben suavemente por toda la pantalla
  createMenuBubbles(width, height) {
    if (!this.textures.exists("menu-bubble")) {
      const g = this.add.graphics();
      g.fillStyle(0xbfeef7, 0.35);
      g.fillCircle(16, 16, 14);
      g.fillStyle(0xffffff, 0.5);
      g.fillCircle(11, 11, 5);
      g.generateTexture("menu-bubble", 32, 32);
      g.destroy();
    }

    for (let i = 0; i < 14; i++) {
      const bubble = this.add
        .image(Phaser.Math.Between(20, width - 20), height + Phaser.Math.Between(0, 200), "menu-bubble")
        .setScale(Phaser.Math.FloatBetween(0.3, 1.1))
        .setAlpha(Phaser.Math.FloatBetween(0.25, 0.6))
        .setDepth(1);

      this.tweens.add({
        targets: bubble,
        y: -40,
        x: bubble.x + Phaser.Math.Between(-50, 50),
        duration: Phaser.Math.Between(6000, 12000),
        repeat: -1,
        ease: "Sine.easeInOut",
        onRepeat: () => {
          bubble.y = height + 40;
          bubble.x = Phaser.Math.Between(20, width - 20);
        },
      });
    }
  }

  // Pequeños destellos que parpadean cerca del título
  createTitleSparkles(width, titleY) {
    if (!this.textures.exists("menu-sparkle")) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.9);
      g.fillCircle(4, 4, 3);
      g.generateTexture("menu-sparkle", 8, 8);
      g.destroy();
    }

    for (let i = 0; i < 8; i++) {
      const sparkle = this.add
        .image(
          width / 2 + Phaser.Math.Between(-160, 160),
          titleY + Phaser.Math.Between(-40, 40),
          "menu-sparkle",
        )
        .setScale(0)
        .setDepth(6);

      this.tweens.add({
        targets: sparkle,
        scale: Phaser.Math.FloatBetween(0.6, 1.4),
        alpha: { from: 1, to: 0 },
        duration: Phaser.Math.Between(700, 1400),
        repeat: -1,
        repeatDelay: Phaser.Math.Between(400, 1600),
        onRepeat: () => {
          sparkle.x = width / 2 + Phaser.Math.Between(-160, 160);
          sparkle.y = titleY + Phaser.Math.Between(-40, 40);
          sparkle.setScale(0);
          sparkle.setAlpha(1);
        },
      });
    }
  }

  // Peces que nadan lentamente cruzando la pantalla
  createMenuFish(width, height) {
    const fishAssets = OCEAN_CREATURE_IMAGE_ASSETS.slice(0, 3);
    if (fishAssets.length === 0) {
      return;
    }
    const shoreBase = this.textures
      .get("victory-shore-base")
      .getSourceImage();
    const shoreScale = width / shoreBase.width;
    const waterTop = height * 0.5 + shoreBase.height * shoreScale * 0.6;
    const fishMinY = waterTop + 70;
    const fishMaxY = height - 100;
    const getFishY = () => Phaser.Math.Between(fishMinY, fishMaxY);

    fishAssets.forEach(({ key, path }, index) => {
      if (!this.textures.exists(key)) {
        return;
      }
      const fromLeft = index % 2 === 0;
      const movingRight = fromLeft;
      const facesRight = path.endsWith("animal-02.png");
      const fish = this.add
        .image(fromLeft ? -60 : width + 60, getFishY(), key)
        .setScale(0.5)
        .setAlpha(0.85)
        .setFlipX(facesRight !== movingRight)
        .setDepth(2);

      this.tweens.add({
        targets: fish,
        x: fromLeft ? width + 60 : -60,
        y: fish.y + Phaser.Math.Between(-20, 20),
        duration: Phaser.Math.Between(14000, 22000),
        repeat: -1,
        ease: "Sine.easeInOut",
        onRepeat: () => {
          fish.x = fromLeft ? -60 : width + 60;
          fish.y = getFishY();
        },
      });
    });
  }

  addModeButton(x, y, title, subtitle, onClick, screenWidth = this.scale.width) {
    // El botón se adapta al ancho de la pantalla (máx. 330 px de diseño)
    const buttonWidth = Math.min(330, Math.floor(screenWidth * 0.86));
    const buttonHeight = 112;

    // Resplandor detrás del botón
    const glow = this.add
      .ellipse(x, y + 6, buttonWidth + 20, buttonHeight + 8, 0x55d6be, 0.18)
      .setDepth(3);

    // Fondo del botón con gradiente simulado (dos capas)
    const button = this.add
      .rectangle(x, y, buttonWidth, buttonHeight, 0x0e3a5c, 0.92)
      .setStrokeStyle(3, 0x55d6be, 0.9)
      .setDepth(4)
      .setInteractive({ useHandCursor: true });
    const highlight = this.add
      .rectangle(x, y - 26, buttonWidth - 8, 52, 0x1d5f8a, 0.55)
      .setDepth(4);

    const titleText = this.add
      .text(x, y - 15, title, {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "26px",
        fontStyle: "bold",
        stroke: "#0a3550",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(5);
    const subtitleText = this.add
      .text(x, y + 24, subtitle, {
        color: "#9fd8e8",
        fontFamily: "Arial, sans-serif",
        fontSize: "16px",
      })
      .setOrigin(0.5)
      .setDepth(5);

    // Animación de entrada
    button.setScale(0);
    highlight.setScale(0);
    titleText.setScale(0);
    subtitleText.setScale(0);
    glow.setAlpha(0);
    this.tweens.add({
      targets: [button, highlight, titleText, subtitleText],
      scale: 1,
      duration: 450,
      ease: "Back.easeOut",
    });
    this.tweens.add({
      targets: glow,
      alpha: 1,
      duration: 600,
    });

    // Hover: el botón se agranda y el resplandor se intensifica
    button.on("pointerover", () => {
      this.tweens.add({ targets: [button, highlight], scaleX: 1.05, scaleY: 1.05, duration: 150 });
      this.tweens.add({ targets: glow, alpha: 1.6, duration: 150 });
      titleText.setColor("#aef3e4");
    });
    button.on("pointerout", () => {
      this.tweens.add({ targets: [button, highlight], scaleX: 1, scaleY: 1, duration: 150 });
      this.tweens.add({ targets: glow, alpha: 1, duration: 150 });
      titleText.setColor("#ffffff");
    });
    button.on("pointerdown", () => {
      this.tweens.add({
        targets: [button, highlight],
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 80,
        yoyo: true,
      });
      this.time.delayedCall(90, onClick);
    });
  }

  startGame(mode) {
    const width = this.scale.width;
    const height = this.scale.height;
    this.gameHeight = height;
    this.gameMode = mode;
    this.adventureGoal = 2000;
    this.difficultyLimit = mode === "adventure" ? this.adventureGoal : 1500;
    this.baseBounceSpeed = 760;
    this.maxBounceSpeed = 880;
    this.playMusic("menu-music");
    this.physics.world.setBounds(0, -100000, width, 200000);
    this.cameras.main.setBounds(0, -100000, width, 200000);
    this.cameras.main.setScroll(0, 0);

    this.createParallaxBackground(width, height);

    this.add
      .ellipse(width / 2, 60, 210, 94, 0x55d6be, 0.14)
      .setScrollFactor(0)
      .setDepth(18);

    this.add
      .rectangle(width / 2, 60, 184, 78, 0x0e3a5c, 0.92)
      .setStrokeStyle(2, 0x55d6be, 0.9)
      .setScrollFactor(0)
      .setDepth(19);

    this.add
      .rectangle(width / 2, 43, 178, 34, 0x1d5f8a, 0.55)
      .setScrollFactor(0)
      .setDepth(19.1);

    this.add
      .text(width / 2, 42, "ALTURA", {
        color: "#9fd8e8",
        fontFamily: "Arial, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(20);

    const playerScale = 1.5;
    const playerWidth = 48 * playerScale;
    const playerHeight = 64 * playerScale;
    const platformHeight = PLATFORM_HITBOX_HEIGHT;
    const startPlatformY = height - 100;
    const startPlayerY =
      startPlatformY - platformHeight / 2 - playerHeight / 2;
    this.player = this.add
      .rectangle(width / 2, startPlayerY, playerWidth, playerHeight)
      .setFillStyle(0xff0000, 0)
      .setVisible(false);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);
    this.player.body.setSize(playerWidth, playerHeight, true);
    this.initialPlayerY = this.player.y;
    this.createOceanCreatures(width, height);

    this.playerScale = playerScale;
    this.facing = 1;

    this.avrilSpine = this.add
      .spine(this.player.x, this.player.y, "avril2-spine", "Idle", true)
      .setScale(playerScale)
      .setDepth(12);
    const spineBounds = this.avrilSpine.skeleton.data;
    this.spineCenterX =
      (spineBounds.x + spineBounds.width / 2) * playerScale;
    this.spineCenterY =
      (spineBounds.y + spineBounds.height / 2) * playerScale;
    this.avrilSpine.setPosition(
      this.player.x - this.spineCenterX,
      this.player.y + this.spineCenterY,
    );

    this.platforms = this.physics.add.staticGroup();
    this.nextPlatformY = startPlatformY;
    this.lastPlatformX = width / 2;
    this.addPlatform(this.lastPlatformX, startPlatformY);
    this.generatePlatforms();
    this.physics.add.collider(
      this.player,
      this.platforms,
      this.bounceOnPlatform,
      this.canLandOnPlatform,
      this,
    );
    this.player.body.setVelocityY(-this.getBounceSpeed(0));
    this.highestPlayerY = this.player.y;
    this.score = 0;
    this.gameOver = false;
    this.victoryTransitionStarted = false;
    this.victoryRubio = null;
    this.victoryAvril = null;
    this.scoreText = this.add
      .text(width / 2, 76, "0 m", {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "26px",
        fontStyle: "bold",
        stroke: "#0a3550",
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(20);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
    });

    this.touchPointerActions = new Map();
    this.activeTouchPointers = new Set();

    if (this.sys.game.device.input.touch) {
      // Controles táctiles: tocar cualquier parte de la mitad
      // izquierda de la pantalla mueve a la izquierda, y la mitad
      // derecha mueve a la derecha.
      this.input.on("pointerdown", this.pressTouchSide, this);
      this.input.on("pointermove", this.updateTouchPointerAction, this);
      this.input.on("pointerup", this.releaseTouchPointer, this);
      this.input.on("pointerupoutside", this.releaseTouchPointer, this);
    }
  }

  update(time, delta) {
    if (!this.selectedMode || this.gameOver) {
      return;
    }

    const body = this.player.body;
    let movingLeft =
      this.cursors.left.isDown ||
      this.wasd.left.isDown;
    let movingRight =
      this.cursors.right.isDown ||
      this.wasd.right.isDown;

    for (const action of this.touchPointerActions.values()) {
      movingLeft ||= action === "left";
      movingRight ||= action === "right";
    }

    if (movingLeft === movingRight) {
      body.setVelocityX(0);
    } else {
      body.setVelocityX(movingLeft ? -270 : 270);
      this.facing = movingLeft ? -1 : 1;
    }

    this.avrilSpine.setPosition(
      Math.round(this.player.x - this.facing * this.spineCenterX),
      Math.round(this.player.y + this.spineCenterY),
    );
    this.avrilSpine.setScale(
      this.facing * this.playerScale,
      this.playerScale,
    );

    const camera = this.cameras.main;
    const followY = this.player.y - this.gameHeight * 0.6;
    if (followY < camera.scrollY) {
      camera.scrollY = followY;
    }

    this.generatePlatforms();
    this.updateMovingPlatforms(delta);
    for (const platform of this.platforms.getChildren().slice()) {
      if (platform.y > camera.scrollY + this.gameHeight + 80) {
        platform.visual.destroy();
        this.platforms.remove(platform, true, true);
      }
    }
    this.spawnOceanCreatures();

    if (this.player.y < this.highestPlayerY) {
      this.highestPlayerY = this.player.y;
      this.score = Math.floor((this.initialPlayerY - this.highestPlayerY) / 10);
      this.scoreText.setText(`${this.score} m`);
    }

    if (
      this.gameMode === "adventure" &&
      this.score >= VICTORY_TRANSITION_START
    ) {
      this.startTurtleSurfaceTransition();
      return;
    }

    if (body.bottom > camera.scrollY + this.gameHeight) {
      this.showGameOver();
    }
  }

  getDifficultyProgress(altitude) {
    return Phaser.Math.Clamp(altitude / this.difficultyLimit, 0, 1);
  }

  getBounceSpeed(altitude) {
    const difficulty = this.getDifficultyProgress(altitude);
    return Phaser.Math.Linear(
      this.baseBounceSpeed,
      this.maxBounceSpeed,
      difficulty,
    );
  }

  addPlatform(x, y, moving = false, difficulty = 0) {
    const platform = this.add
      .rectangle(
        x,
        y,
        PLATFORM_HITBOX_WIDTH,
        PLATFORM_HITBOX_HEIGHT,
        0xffffff,
        0,
      )
      .setVisible(false);
    this.platforms.add(platform);

    const textureIndex = Phaser.Math.Between(0, PLATFORM_IMAGES.length - 1);
    platform.visual = this.add
      .image(x, y + PLATFORM_VISUAL_OFFSET_Y, `platform-${textureIndex + 1}`)
      .setDisplaySize(PLATFORM_IMAGE_SIZE, PLATFORM_IMAGE_SIZE)
      .setDepth(4)
      .setAlpha(0.95); // Slightly transparent to distinguish from creatures
    if (moving) {
      platform.visual.setTint(0x9be2d2);
    }

    if (moving) {
      const movementRange = 36 + 36 * difficulty;
      platform.isMoving = true;
      platform.moveDirection = Math.random() < 0.5 ? -1 : 1;
      platform.moveSpeed = 35 + 115 * difficulty;
      platform.moveMinX = Math.max(
        PLATFORM_IMAGE_SIZE / 2 + 8,
        x - movementRange,
      );
      platform.moveMaxX = Math.min(
        this.scale.width - PLATFORM_IMAGE_SIZE / 2 - 8,
        x + movementRange,
      );
    }
  }

  generatePlatforms() {
    const spawnAbove =
      this.cameras.main.scrollY - this.gameHeight * 2 - 180;
    
    // Track recent platform X positions to prevent too many in a vertical line
    if (!this.recentPlatformXs) {
      this.recentPlatformXs = [];
    }
    
    while (this.nextPlatformY > spawnAbove) {
      const currentAltitude = Math.max(
        0,
        (this.initialPlayerY - this.nextPlatformY) / 10,
      );
      const bounceSpeed = this.getBounceSpeed(currentAltitude);
      const maximumJumpHeight =
        (bounceSpeed * bounceSpeed) / (2 * this.physics.world.gravity.y);
      const minimumGap = Math.round(maximumJumpHeight * 0.78);
      const maximumGap = Math.round(maximumJumpHeight * 0.82);
      this.nextPlatformY -= Phaser.Math.Between(minimumGap, maximumGap);

      const altitude = Math.max(
        0,
        (this.initialPlayerY - this.nextPlatformY) / 10,
      );
      const difficulty = this.getDifficultyProgress(altitude);
      
      // High horizontal variation for increased difficulty
      const maximumShift = 200 + 70 * difficulty;
      
      // Ensure platforms don't go too far to the edges
      const minX = PLATFORM_IMAGE_SIZE / 2 + 30;
      const maxX = this.scale.width - PLATFORM_IMAGE_SIZE / 2 - 30;
      
      // Check if we've had too many platforms in a vertical line (within 50px)
      const verticalThreshold = 50;
      const recentInLine = this.recentPlatformXs.filter(
        x => Math.abs(x - this.lastPlatformX) < verticalThreshold
      ).length;
      
      // If we have 2 or more platforms in the same vertical line, force a larger shift
      if (recentInLine >= 2) {
        // Force a significant horizontal shift to break the vertical line
        const forceShift = Phaser.Math.Between(150, 250);
        const direction = this.lastPlatformX < this.scale.width / 2 ? 1 : -1;
        this.lastPlatformX = Phaser.Math.Clamp(
          this.lastPlatformX + (direction * forceShift),
          minX,
          maxX,
        );
      } else {
        this.lastPlatformX = Phaser.Math.Clamp(
          this.lastPlatformX + Phaser.Math.Between(-maximumShift, maximumShift),
          minX,
          maxX,
        );
      }
      
      // Track this platform's X position
      this.recentPlatformXs.push(this.lastPlatformX);
      // Keep only the last 5 positions
      if (this.recentPlatformXs.length > 5) {
        this.recentPlatformXs.shift();
      }
      const moving = Math.random() < 0.32 * difficulty;
      this.addPlatform(
        this.lastPlatformX,
        this.nextPlatformY,
        moving,
        difficulty,
      );
    }
  }

  updateMovingPlatforms(delta) {
    const elapsed = delta / 1000;
    for (const platform of this.platforms.getChildren()) {
      if (platform.isMoving) {
        platform.x += platform.moveDirection * platform.moveSpeed * elapsed;
        if (platform.x < platform.moveMinX || platform.x > platform.moveMaxX) {
          platform.moveDirection *= -1;
          platform.x = Phaser.Math.Clamp(
            platform.x,
            platform.moveMinX,
            platform.moveMaxX,
          );
        }
        platform.body.updateFromGameObject();
      }
      platform.visual.setPosition(
        platform.x,
        platform.y + PLATFORM_VISUAL_OFFSET_Y,
      );
    }
  }

  canLandOnPlatform(player, platform) {
    return (
      player.body.velocity.y > 0 &&
      player.body.prev.y + player.body.height <=
        platform.body.top + player.body.deltaY()
    );
  }

  bounceOnPlatform(player, platform) {
    const altitude = Math.max(
      0,
      (this.initialPlayerY - platform.y) / 10,
    );
    player.body.setVelocityY(-this.getBounceSpeed(altitude));
    if (this.avrilSpine) {
      this.avrilSpine.setAnimation(0, "Jump", false);
    }
    this.playSound("jump-sound");
  }

  // Reproduce un efecto de sonido si está cargado y el volumen de efectos
  // no está en cero.
  playSound(key) {
    if (this.cache.audio.exists(key) && this.sfxVolume > 0) {
      this.sound.play(key, { volume: 0.7 * this.sfxVolume });
    }
  }

  showGameOver() {
    this.gameOver = true;
    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;

    const centerX = this.scale.width / 2;
    const centerY = this.gameHeight / 2;
    this.add
      .rectangle(centerX, centerY, this.scale.width, this.gameHeight, 0x071a2b, 0.72)
      .setScrollFactor(0)
      .setDepth(30);
    this.add
      .text(centerX, centerY - 70, "Fin del juego", {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "34px",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(31);
    this.add
      .text(centerX, centerY - 20, `Altura: ${this.score} m`, {
        color: "#cbd5e1",
        fontFamily: "Arial, sans-serif",
        fontSize: "22px",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(31);

    const retryX = centerX - 86;
    const menuX = centerX + 86;
    const retry = this.add
      .rectangle(retryX, centerY + 55, 154, 56, 0x55d6be)
      .setScrollFactor(0)
      .setDepth(31)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(retryX, centerY + 55, "Reintentar", {
        color: "#071a2b",
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(32);
    retry.on("pointerdown", () => this.scene.restart({ mode: this.gameMode }));

    const menu = this.add
      .rectangle(menuX, centerY + 55, 154, 56, 0x173b55)
      .setStrokeStyle(2, 0x55d6be, 0.9)
      .setScrollFactor(0)
      .setDepth(31)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(menuX, centerY + 55, "Menú", {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(32);
    menu.on("pointerdown", () => this.scene.restart({ mode: null }));
  }

  startTurtleSurfaceTransition() {
    if (this.victoryTransitionStarted) {
      return;
    }

    this.victoryTransitionStarted = true;
    this.gameOver = true;
    this.player.body.setVelocity(0, 0);
    this.player.body.enable = false;
    this.avrilSpine.setAnimation(0, "Jump", false);
    this.playSound("surface-sound");
    for (const platform of this.platforms.getChildren().slice()) {
      const visual = platform.visual;
      this.platforms.remove(platform, true, true);
      this.tweens.add({
        targets: visual,
        alpha: 0,
        duration: 300,
        onComplete: () => visual.destroy(),
      });
    }

    const player = this.player;
    const camera = this.cameras.main;
    const startY = player.y;
    const startCameraY = camera.scrollY;
    const startScore = this.score;
    const ascentDistance = (this.adventureGoal - startScore) * 10;
    const playerHeight = player.body.height;
    const turtleOffsetY = playerHeight * 0.6;
    const turtle = this.add
      .image(
        player.x,
        player.y + turtleOffsetY + 140,
        VICTORY_TURTLE_ASSET.key,
      )
      .setScale(2.3)
      .setDepth(11);
    this.tweens.add({
      targets: turtle,
      y: player.y + turtleOffsetY,
      duration: 750,
      ease: "Sine.easeOut",
    });
    const bubbles = Array.from({ length: 8 }, (_, index) => {
      const bubble = this.add
        .circle(
          player.x + Phaser.Math.Between(-65, 65),
          startY + Phaser.Math.Between(20, 130),
          Phaser.Math.Between(3, 6),
          0xb9f7ff,
          0.75,
        )
        .setDepth(13);

      this.tweens.add({
        targets: bubble,
        y: startY - ascentDistance,
        alpha: 0,
        duration: 3200 + index * 90,
        delay: 750 + index * 110,
        ease: "Sine.easeIn",
      });

      return bubble;
    });
    const ascent = { progress: 0 };

    this.tweens.add({
      targets: ascent,
      progress: 1,
      duration: 3200,
      delay: 750,
      ease: "Sine.easeInOut",
      onUpdate: () => {
        const { progress } = ascent;
        const distance = ascentDistance * progress;
        player.y = startY - distance;
        this.highestPlayerY = player.y;
        this.score = Math.min(
          this.adventureGoal,
          startScore + Math.floor((this.adventureGoal - startScore) * progress),
        );
        this.scoreText.setText(`${this.score} m`);
        camera.scrollY = startCameraY - distance * 0.65;
        this.avrilSpine.setPosition(
          player.x - this.facing * this.spineCenterX,
          player.y + this.spineCenterY,
        );
        turtle.setPosition(player.x, player.y + turtleOffsetY);
        turtle.rotation = Math.sin(progress * Math.PI * 10) * 0.035;
      },
      onComplete: () => {
        this.score = this.adventureGoal;
        this.scoreText.setText(`${this.score} m`);

        const surfaceFlash = this.add
          .rectangle(
            this.scale.width / 2,
            this.gameHeight / 2,
            this.scale.width,
            this.gameHeight,
            0xb9f7ff,
            0,
          )
          .setScrollFactor(0)
          .setDepth(50);

        this.tweens.add({
          targets: surfaceFlash,
          alpha: 1,
          duration: 450,
          onComplete: () => {
            turtle.destroy();
            bubbles.forEach((bubble) => {
              this.tweens.killTweensOf(bubble);
              bubble.destroy();
            });
            this.showVictorySky();
            this.playVictoryCinematic();
            this.tweens.add({
              targets: surfaceFlash,
              alpha: 0,
              duration: 700,
              onComplete: () => surfaceFlash.destroy(),
            });
          },
        });
      },
    });
  }

  showVictorySky(baseDepth = 29) {
    const width = this.scale.width;
    const height = this.gameHeight || this.scale.height;
    const source = this.textures.get("sky-background").getSourceImage();
    const skyHeight = (source.height * width) / source.width;

    this.add
      .rectangle(width / 2, height / 2, width, height, 0x55a9e3)
      .setScrollFactor(0)
      .setDepth(baseDepth);
    this.add
      .image(width / 2, skyHeight / 2, "sky-background")
      .setDisplaySize(width, skyHeight)
      .setScrollFactor(0)
      .setDepth(baseDepth + 0.1);
    const cityBaselineY = height * 0.53;
    const beachTop = height * 0.5;
    const cityLayers = [
      {
        key: "victory-city-far",
        width: width * 1.4,
        opaqueBottom: 584,
        alpha: 0.65,
        depth: baseDepth + 0.12,
      },
      {
        key: "victory-city-near",
        width: width * 1.8,
        opaqueBottom: 648,
        alpha: 0.9,
        depth: baseDepth + 0.14,
      },
    ];
    cityLayers.forEach(({ key, width: displayWidth, opaqueBottom, alpha, depth }) => {
      const layerScale = displayWidth / CITY_BACKGROUND_WIDTH;
      const centerY =
        cityBaselineY -
        (opaqueBottom - CITY_BACKGROUND_HEIGHT / 2) * layerScale;
      this.add
        .image(width / 2, centerY, key)
        .setDisplaySize(
          displayWidth,
          CITY_BACKGROUND_HEIGHT * layerScale,
        )
        .setAlpha(alpha)
        .setScrollFactor(0)
        .setDepth(depth);
    });

    const shoreBase = this.textures
      .get("victory-shore-base")
      .getSourceImage();
    const shoreScale = width / shoreBase.width;
    const shoreTileSize = SHOREBREAK_TILE_SIZE * shoreScale;
    const shoreHeight = shoreBase.height * shoreScale;
    const shoreBottom = beachTop + shoreHeight;
    this.add
      .rectangle(
        width / 2,
        (shoreBottom + height) / 2,
        width,
        height - shoreBottom,
        0x1f8492,
      )
      .setScrollFactor(0)
      .setDepth(baseDepth + 0.2);
    this.add
      .image(width / 2, beachTop + shoreHeight / 2, "victory-shore-base")
      .setDisplaySize(width, shoreHeight)
      .setFlipY(true)
      .setScrollFactor(0)
      .setDepth(baseDepth + 0.3);

    const shoreLeft =
      (width - SHOREBREAK_LAYOUT_COLUMNS * shoreTileSize) / 2;
    const shorebreakSprites = [];

    SHOREBREAK_LAYERS.forEach(({ key }, layerIndex) => {
      SHOREBREAK_LAYOUT.forEach(({ column, row, type }) => {
        const tileRow = SHOREBREAK_TILE_ROWS[type];
        const displayRow = SHOREBREAK_LAYOUT_ROWS - 1 - row;
        const sprite = this.add
          .sprite(
            shoreLeft + (column + 0.5) * shoreTileSize,
            beachTop + (displayRow + 0.5) * shoreTileSize,
            key,
            tileRow * SHOREBREAK_FRAME_COUNT + SHOREBREAK_START_FRAME,
          )
          .setDisplaySize(shoreTileSize, shoreTileSize)
          .setFlipY(true)
          .setScrollFactor(0)
          .setDepth(baseDepth + 0.31 + layerIndex * 0.01);
        shorebreakSprites.push({ sprite, tileRow });
      });
    });

    let shorebreakFrame = SHOREBREAK_START_FRAME;
    this.time.addEvent({
      delay: 80,
      loop: true,
      callback: () => {
        shorebreakFrame = (shorebreakFrame + 1) % SHOREBREAK_FRAME_COUNT;
        shorebreakSprites.forEach(({ sprite, tileRow }) => {
          sprite.setFrame(
            tileRow * SHOREBREAK_FRAME_COUNT + shorebreakFrame,
          );
        });
      },
    });
  }

  // Cinemática de victoria: Avril y rubio se acercan, se toman de la mano,
  // se besan y aparece un corazón. Luego muestra los botones de menú.
  playVictoryCinematic() {
    const centerX = this.scale.width / 2;
    const centerY = this.gameHeight / 2;
    const scale = this.playerScale;
    this.playMusic("victory-music");

    // Oscurecer el fondo suavemente
    const overlay = this.add
      .rectangle(centerX, centerY, this.scale.width, this.gameHeight, 0x071a2b, 0)
      .setScrollFactor(0)
      .setDepth(30);
    this.tweens.add({
      targets: overlay,
      alpha: 0.72,
      duration: 800,
      ease: "Sine.easeOut",
    });

    // Posicionar a Avril en el centro-izquierda mirando a la derecha.
    // Se crea un clon del spine (mismo skeleton/animación) porque el original
    // está anclado a la cámara por el scrollFactor del jugador.
    const avrilX = centerX - 70;
    const avrilY = centerY + 40;
    const avril = this.add
      .spine(avrilX, avrilY, "avril2-spine", "Idle", true)
      .setScale(scale, scale)
      .setScrollFactor(0)
      .setDepth(31);
    this.victoryAvril = avril;

    // Ocultar el Avril del jugador durante la cinemática
    this.avrilSpine.setVisible(false);

    // Crear a rubio en el centro-derecha mirando a la izquierda
    const rubioX = centerX + 70;
    const rubioY = centerY + 40;
    const rubio = this.add
      .spine(rubioX, rubioY, "rubio-spine", "Idle", true)
      .setScale(-scale, scale) // negativo = mirando a la izquierda
      .setScrollFactor(0)
      .setDepth(31);
    this.victoryRubio = rubio;

    // Fase 1: acercarse (después de un breve pausa)
    this.time.delayedCall(600, () => {
      // Fase 2: tomarse de la mano (acercar un poco más)
      this.tweens.add({
        targets: avril,
        x: centerX - 40,
        duration: 900,
        ease: "Sine.easeInOut",
      });
      this.tweens.add({
        targets: rubio,
        x: centerX + 40,
        duration: 900,
        ease: "Sine.easeInOut",
      });

      // Fase 3: besarse (inclinarse uno hacia el otro) + corazón
      this.time.delayedCall(1100, () => {
        // Inclinación suave: mover ligeramente hacia el centro y arriba
        this.tweens.add({
          targets: avril,
          x: centerX - 28,
          y: avrilY - 8,
          duration: 700,
          ease: "Sine.easeInOut",
        });
        this.tweens.add({
          targets: rubio,
          x: centerX + 28,
          y: rubioY - 8,
          duration: 700,
          ease: "Sine.easeInOut",
        });

        // Corazón que aparece entre ellos y sube flotando
        this.time.delayedCall(500, () => this.spawnVictoryHeart(centerX, centerY - 20));
        this.time.delayedCall(1200, () => this.spawnVictoryHeart(centerX - 20, centerY));
        this.time.delayedCall(1700, () => this.spawnVictoryHeart(centerX + 20, centerY));

        // Fase 4: mostrar texto y botones después de la cinemática
        this.time.delayedCall(2600, () => this.showVictoryMenu(centerX, centerY));
      });
    });
  }

  // Corazón pixel-art (imagen con fondo transparente) que flota hacia arriba y se desvanece
  spawnVictoryHeart(x, y) {
    const heart = this.add.image(x, y, "victory-heart");
    heart.setDepth(33);
    heart.setScrollFactor(0);
    heart.setScale(0);

    this.tweens.add({
      targets: heart,
      scale: 0.12,
      duration: 400,
      ease: "Back.easeOut",
      onComplete: () => {
        this.tweens.add({
          targets: heart,
          y: y - 90,
          alpha: 0,
          duration: 1400,
          ease: "Sine.easeOut",
          onComplete: () => heart.destroy(),
        });
        // Pequeño balanceo lateral
        this.tweens.add({
          targets: heart,
          x: x + Phaser.Math.Between(-14, 14),
          duration: 1400,
          ease: "Sine.easeInOut",
        });
      },
    });
  }

  // Menú final después de la cinemática de victoria
  showVictoryMenu(centerX, centerY) {
    this.add
      .text(centerX, centerY - 150, "¡Aventura completada!", {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "34px",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(34);
    this.add
      .text(centerX, centerY - 105, `Altura: ${this.score} m`, {
        color: "#ffd7e6",
        fontFamily: "Arial, sans-serif",
        fontSize: "22px",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(34);

    const retryX = centerX - 86;
    const menuX = centerX + 86;
    const retry = this.add
      .rectangle(retryX, centerY + 150, 154, 56, 0x55d6be)
      .setScrollFactor(0)
      .setDepth(34)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(retryX, centerY + 150, "Reintentar", {
        color: "#071a2b",
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(35);
    retry.on("pointerdown", () => this.scene.restart({ mode: this.gameMode }));

    const menu = this.add
      .rectangle(menuX, centerY + 150, 154, 56, 0x173b55)
      .setStrokeStyle(2, 0x55d6be, 0.9)
      .setScrollFactor(0)
      .setDepth(34)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(menuX, centerY + 150, "Menú", {
        color: "#ffffff",
        fontFamily: "Arial, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(35);
    menu.on("pointerdown", () => this.scene.restart({ mode: null }));
  }

  createParallaxBackground(width, height) {
    this.add.rectangle(width / 2, height / 2, width, height, 0x102a43)
      .setScrollFactor(0)
      .setDepth(-10);

    const source = this.textures.get("ocean-background").getSourceImage();
    const backgroundHeight = (source.height * width) / source.width;
    const tileCount = Math.ceil((height * 3) / backgroundHeight) + 2;

    for (let index = 0; index < tileCount; index += 1) {
      this.add
        .image(
          width / 2,
          height - backgroundHeight / 2 - index * backgroundHeight,
          "ocean-background",
        )
        .setDisplaySize(width, backgroundHeight)
        .setScrollFactor(0.15)
        .setDepth(-9.5);
    }

    this.add
      .graphics()
      .fillStyle(0x001a33, 0.4)
      .fillRect(0, 0, width, height * 3)
      .setScrollFactor(0)
      .setDepth(-9.3);
  }

  createOceanCreatures(width, height) {
    this.oceanCreatures = [];
    this.nextCreatureY = height - 260;

    this.creatureSheetKeys = OCEAN_CREATURE_SHEET_ASSETS.filter(
      ({ key }) => this.textures.exists(key),
    ).map(({ key }) => key);

    this.creatureImageKeys = OCEAN_CREATURE_IMAGE_ASSETS.filter(
      ({ key }) => this.textures.exists(key),
    ).map(({ key }) => key);

    if (
      this.creatureSheetKeys.length === 0 &&
      this.creatureImageKeys.length === 0
    ) {
      return;
    }

    for (const { key } of OCEAN_CREATURE_SHEET_ASSETS) {
      if (!this.textures.exists(key)) {
        continue;
      }

      const animationKey = `${key}-swim`;
      if (this.anims.exists(animationKey)) {
        continue;
      }

      const source = this.textures.get(key).getSourceImage();
      const frameCount = Math.min(
        Math.floor(source.width / CREATURE_FRAME_SIZE),
        4,
      );
      if (frameCount > 1) {
        this.anims.create({
          key: animationKey,
          frames: Array.from({ length: frameCount }, (_, frame) => ({
            key,
            frame,
          })),
          frameRate: 2,
          repeat: -1,
        });
      }
    }

    this.spawnOceanCreatures();
  }

  spawnOceanCreatures() {
    const width = this.scale.width;
    const cameraTop = this.cameras.main.scrollY;
    const spawnLimit = cameraTop - 150;
    const lowerLimit =
      cameraTop * 0.7 + this.scale.height + OCEAN_CREATURE_SPAWN_SPACING;

    for (let index = this.oceanCreatures.length - 1; index >= 0; index -= 1) {
      const creature = this.oceanCreatures[index];
      if (!creature.active || creature.y > lowerLimit) {
        this.tweens.killTweensOf(creature);
        creature.destroy();
        this.oceanCreatures.splice(index, 1);
      }
    }

    while (
      this.nextCreatureY > spawnLimit &&
      this.oceanCreatures.length < OCEAN_CREATURE_MAX_ACTIVE
    ) {
      const useAnimated =
        this.creatureSheetKeys.length > 0 &&
        (this.creatureImageKeys.length === 0 || Math.random() > 0.5);

      const key = useAnimated
        ? Phaser.Utils.Array.GetRandom(this.creatureSheetKeys)
        : Phaser.Utils.Array.GetRandom(this.creatureImageKeys);

      const animationKey = `${key}-swim`;
      const hasAnimation = this.anims.exists(animationKey);

      const targetFrameWidth = useAnimated
        ? Phaser.Math.Between(60, 100)
        : Phaser.Math.Between(40, 70);
      const scale = targetFrameWidth / CREATURE_FRAME_SIZE;
      const fromLeft = Math.random() > 0.5;
      const imageAsset = useAnimated
        ? null
        : OCEAN_CREATURE_IMAGE_ASSETS.find((asset) => asset.key === key);
      const facesRight = Boolean(
        imageAsset && imageAsset.path.endsWith("animal-02.png"),
      );
      const x = fromLeft
        ? Phaser.Math.Between(50, 150)
        : Phaser.Math.Between(width - 150, width - 50);
      const y = this.nextCreatureY;

      const creature = this.add.sprite(x, y, key);
      creature
        .setScale(scale)
        .setAlpha(0.85)
        .setDepth(-6)
        .setScrollFactor(0.7);
      if (imageAsset) {
        creature.setFlipX(facesRight !== fromLeft);
      }

      if (hasAnimation) {
        creature.anims.play(animationKey);
      }

      this.tweens.add({
        targets: creature,
        x: x + (fromLeft ? 1 : -1) * Phaser.Math.Between(15, 40),
        duration: Phaser.Math.Between(12000, 20000),
        ease: "Sine.easeInOut",
        yoyo: true,
        repeat: -1,
      });

      this.tweens.add({
        targets: creature,
        y: y + Phaser.Math.Between(30, 80),
        duration: Phaser.Math.Between(5000, 8000),
        ease: "Sine.easeInOut",
        yoyo: true,
        repeat: -1,
      });

      this.oceanCreatures.push(creature);
      this.nextCreatureY -= OCEAN_CREATURE_SPAWN_SPACING;
    }
  }

  // Determina la acción según el lado de la pantalla tocado:
  // mitad izquierda = "left", mitad derecha = "right".
  getTouchSideAction(pointer) {
    return pointer.x < this.scale.width / 2 ? "left" : "right";
  }

  pressTouchSide(pointer) {
    this.activeTouchPointers.add(pointer.id);
    this.setTouchPointerAction(pointer.id, this.getTouchSideAction(pointer));
  }

  updateTouchPointerAction(pointer, currentlyOver) {
    if (!this.activeTouchPointers.has(pointer.id)) {
      return;
    }

    // Si el dedo se desliza a la otra mitad, cambia la dirección.
    this.setTouchPointerAction(pointer.id, this.getTouchSideAction(pointer));
  }

  setTouchPointerAction(pointerId, action) {
    const previousAction = this.touchPointerActions.get(pointerId);
    if (previousAction === action) {
      return;
    }

    if (previousAction) {
      this.touchPointerActions.delete(pointerId);
    }

    if (action) {
      this.touchPointerActions.set(pointerId, action);
    }
  }

  releaseTouchPointer(pointer) {
    this.activeTouchPointers.delete(pointer.id);
    this.setTouchPointerAction(pointer.id, null);
  }
}
