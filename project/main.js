
    import * as THREE from "three";
    import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

    // ===== 全局场景变量 =====
let scene, camera, renderer, ocean, ship;
let coneHandle = null;

const keys = {};
const islands = [];
let islandLabels = {};

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();


let isDraggingCone = false;

const wakes = [];
let wakeSpawnTimer = 0;

let landingPage = null;
let enterSailingBtn = null;
let hasEnteredSailingPage = false;

let landingModelBaseScale = 1;
let landingScaleTarget = 1;

const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const dragPoint = new THREE.Vector3();
const lastDragPoint = new THREE.Vector3();
const shipToConeOffset = new THREE.Vector3();

const desiredShipPos = new THREE.Vector3();
const desiredForward = new THREE.Vector3(0, 0, -1);

const shipVelocity = new THREE.Vector3();
let shipYawVelocity = 0;

let baseShipY = 0.35;
let bobbingTime = 0;

let oceanFade = null;

const clock = new THREE.Clock();

let islandViewYaw = 0;
let islandViewPitch = 0.45;
let islandViewRadius = 6.5;

const islandViewMinRadius = 3.5;
const islandViewMaxRadius = 10;

let islandViewDragStartX = 0;
let islandViewDragStartY = 0;

// ===== Landing Page 3D =====
let landingScene = null;
let landingCamera = null;
let landingRenderer = null;
let landingContainer = null;
let landingClock = new THREE.Clock();

let landingCurrentModel = null;
let landingCurrentIndex = 0;
let landingTargetRotationY = 0;
let landingBaseRotationY = 0;
let landingAutoRotateSpeed = 0.35;

let landingHovered = false;
let landingDragging = false;
let landingPointer = new THREE.Vector2();
let landingRaycaster = new THREE.Raycaster();
let landingDragStartX = 0;
let landingDragStartRotationY = 0;

let landingTransitioning = false;

// ===== 页面背景音乐 =====
let landingBgm = null;
let sceneBgm = null;
let currentBgm = null;

const LANDING_BGM_VOLUME = 0.32;
const SCENE_BGM_VOLUME = 0.28;
const BGM_FADE_DURATION = 900;

let audioUnlockBound = false;

//👇主页面旋转模型位置
const landingModelEntries = [
  {
    path: "https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/models/ship.glb",
    name: "ship",
    scale: 6.0,
    x: 3.0,
    y: -1.8,
    z: 0,
    rotX: 0,
    rotY: -0.5,
    rotZ: 0
  },
  {
    path: "https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/models/Beach.glb",
    name: "beach",
    scale: 8.0,
    x: 2.5,
    y: 0.5,
    z: 0,
    rotX: 0.08,
    rotY: -0.35,
    rotZ: 0
  },
  {
    path: "https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/models/Forest.glb",
    name: "forest",
    scale: 7.0,
    x: 2.6,
    y: 0.5,
    z: 0,
    rotX: 0.06,
    rotY: -0.55,
    rotZ: 0
  },
  {
    path: "https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/models/Island.glb",
    name: "island",
    scale: 8.0,
    x: 2.55,
    y: 0.5,
    z: 0,
    rotX: 0.04,
    rotY: -0.45,
    rotZ: 0
  }
];
const landingPalettes = [
  {
    bg: 0xffee00,   // ship：亮黄底
    model: 0x0a36ff,
    accent: 0xc6e6ff
  },
  {
    bg: 0xc6e6ff,   // beach：浅蓝底
    model: 0x0a36ff,
    accent: 0xffee00
  },
  {
    bg: 0x0a36ff,   // forest：深蓝底
    model: 0xffee00,
    accent: 0xc6e6ff
  },
  {
    bg: 0xb9d8ef,   // island：更柔一点的浅蓝底
    model: 0x0a36ff,
    accent: 0xffee00
  }
];

let landingBubblesInitialized = false;

const landingLoader = new GLTFLoader();

// ===== 岛屿查看模式 =====
let currentFocusIsland = null;
let isIslandView = false;
let isRotatingIsland = false;
// ===== Library Popup 模式 =====
let isLibraryPopupOpen = false;
let currentPopupIsland = null;
let libraryOverlay = null;
let libraryPanel = null;

const islandGlowDistance = 8;   // 靠近多少开始发光
const islandClickDistance = 10; // 靠近多少允许点击进入

const islandHighlightColors = {
  beach: 0xffee00,   // 亮黄
  forest: 0x0a36ff,  // 宝蓝
  island: 0xc6e6ff   // 浅蓝
};

const islandViewOffset = new THREE.Vector3(0, 3.0, 6.5);//👈调岛屿查看时镜头相对于岛屿的默认位置
const islandViewLookOffset = new THREE.Vector3(0, 0.7, 0);

const cameraTargetPosition = new THREE.Vector3();
const cameraTargetLookAt = new THREE.Vector3();

let islandDragStartX = 0;

// ===== 镜头参数 =====
let cameraDistance = 12;
const minDistance = 6;
const maxDistance = 25;

// ===== 船手感参数 =====
const grabDistance = 3.5;
const dragDamping = 0.02;
const dragFriction = 0.75;
const turnSpeed = 0.06;
const turnFriction = 0.85;

const cameraOffset = new THREE.Vector3(7, 7, 7);
const cameraLookOffset = new THREE.Vector3(0, 0.6, 0);
const shipRotationOffset = Math.PI;

// ===== 海面参数（必须放全局）=====
const oceanRadius = 40;
const wallPadding = 3.5;
const oceanColor = 0x89B8C2;

function getBgmTargetVolume(audio) {
  if (audio === landingBgm) return LANDING_BGM_VOLUME;
  if (audio === sceneBgm) return SCENE_BGM_VOLUME;
  return 0.3;
}

function fadeAudio(audio, targetVolume, duration = BGM_FADE_DURATION) {
  return new Promise((resolve) => {
    if (!audio) {
      resolve();
      return;
    }

    const safeTarget = Math.max(0, Math.min(1, targetVolume));
    const startVolume = Math.max(0, Math.min(1, audio.volume));
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const nextVolume = startVolume + (safeTarget - startVolume) * t;

      audio.volume = Math.max(0, Math.min(1, nextVolume));

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        audio.volume = safeTarget;
        resolve();
      }
    }

    requestAnimationFrame(step);
  });
}

function bindAudioUnlock() {
  if (audioUnlockBound) return;
  audioUnlockBound = true;

  const unlock = async () => {
    try {
      if (currentBgm) {
        await currentBgm.play();
        currentBgm.volume = 0;
        fadeAudio(currentBgm, getBgmTargetVolume(currentBgm));
      }
    } catch (err) {
      console.warn("音频解锁失败：", err);
    }

    audioUnlockBound = false;
  };

  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
}

function initPageAudio() {
  if (landingBgm && sceneBgm) return;

  landingBgm = new Audio("https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/assets/landing.mp3");
sceneBgm = new Audio("https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/assets/island.mp3");

  [landingBgm, sceneBgm].forEach((audio) => {
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
  });

  bindAudioUnlock();
}

async function crossfadeToBgm(targetName) {
  initPageAudio();

  const nextAudio = targetName === "landing" ? landingBgm : sceneBgm;
  const nextVolume = targetName === "landing" ? LANDING_BGM_VOLUME : SCENE_BGM_VOLUME;

  if (!nextAudio) return;
  if (currentBgm === nextAudio) return;

  const prevAudio = currentBgm;

  try {
    await nextAudio.play();
  } catch (err) {
    console.warn("自动播放可能被浏览器拦截，等待用户首次交互后再播放。", err);
    currentBgm = nextAudio;
    bindAudioUnlock();
    return;
  }

  currentBgm = nextAudio;
  nextAudio.volume = 0;
  fadeAudio(nextAudio, nextVolume);

  if (prevAudio && prevAudio !== nextAudio) {
    fadeAudio(prevAudio, 0).then(() => {
      prevAudio.pause();
      prevAudio.currentTime = 0;
    });
  }
}

function showLandingPage() {
  const intro = document.getElementById("intro");
  const water = document.getElementById("water");
  const main = document.getElementById("main");

  if (landingPage) {
    landingPage.classList.remove("page-hidden");
  }

  if (main) {
    main.classList.add("page-hidden");
  }

  initLandingBubbles();

  if (!landingRenderer) {
    initLanding3D();
  }

  crossfadeToBgm("landing");

  requestAnimationFrame(() => {
    if (intro) intro.classList.add("intro-exit");
    if (water) water.classList.add("water-exit");
  });

  setTimeout(() => {
    if (intro) intro.style.display = "none";
    if (water) water.style.display = "none";
  }, 900);
}

function enterSailingPage() {
  const main = document.getElementById("main");

  if (main) {
    main.classList.remove("page-hidden");
  }

  requestAnimationFrame(() => {
    if (landingPage) {
      landingPage.classList.add("page-hidden");
    }
  });

  if (landingContainer) {
    landingContainer.style.pointerEvents = "none";
  }

  crossfadeToBgm("scene");

  if (!hasEnteredSailingPage) {
    hasEnteredSailingPage = true;
    init3D();
  }
}

function returnToLandingPage() {
  const main = document.getElementById("main");

  if (landingPage) {
    landingPage.classList.remove("page-hidden");
  }

  if (main) {
    main.classList.add("page-hidden");
  }

  if (landingContainer) {
    landingContainer.style.pointerEvents = "auto";
  }

  crossfadeToBgm("landing");
}

//下面这个代码控制模型加载、缩放、位置调整，并将岛屿信息存储在 islands 数组中，方便后续碰撞检测和标签显示。
    function loadIslandModel(loader, path, position, labelKey, targetSize = 4) {
  loader.load(
    path,
    (gltf) => {
      const model = gltf.scene;

      const outlineMeshes = [];
      const sourceMeshes = [];

      // 先遍历原始岛屿 mesh
      model.traverse((child) => {
        if (child.isMesh && child.geometry) {
          sourceMeshes.push(child);

          child.castShadow = true;     // ⭐ 岛屿投影
          child.receiveShadow = true;

          if (child.material) {
            child.material = child.material.clone();
          }
        }
      });

      // 再统一创建 outline，避免 traverse 套娃递归
      for (const mesh of sourceMeshes) {
        const outlineMaterial = new THREE.MeshBasicMaterial({
      color: islandHighlightColors[labelKey] ?? 0xffee00,
      transparent: true,
      opacity: 0,
      side: THREE.BackSide,
      depthWrite: false
});
        const outlineMesh = new THREE.Mesh(mesh.geometry.clone(), outlineMaterial);
        outlineMesh.scale.multiplyScalar(1.04); // 外轮廓厚度
        outlineMesh.visible = true;

        mesh.add(outlineMesh);
        outlineMeshes.push(outlineMesh);
      }

      const size = new THREE.Vector3();
      const center = new THREE.Vector3();

      const tempBox = new THREE.Box3().setFromObject(model);
      tempBox.getSize(size);
      tempBox.getCenter(center);

      model.position.sub(center);

      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = targetSize / maxDim;
      model.scale.setScalar(scale);

      model.position.add(position);

      scene.add(model);

      const box = new THREE.Box3().setFromObject(model);
      box.expandByScalar(-1.0); // ⭐ 岛屿碰撞范围收一点

      const finalBox = new THREE.Box3().setFromObject(model);
      const finalSize = new THREE.Vector3();
      finalBox.getSize(finalSize);

      islands.push({
        name: labelKey,
        model: model,
        box: box,
        label: islandLabels[labelKey],
        labelHeight: finalSize.y + 1.5,
        outlineMeshes: outlineMeshes
      });

      console.log("当前 islands:", islands);
    },
    undefined,
    (error) => {
      console.error(`${path} 加载失败:`, error);
    }
  );
}

function initLandingBubbles() {
  if (landingBubblesInitialized) return;

  const backLayer = document.getElementById("landing-bubbles-back");
  const frontLayer = document.getElementById("landing-bubbles-front");
  if (!backLayer || !frontLayer) return;

  landingBubblesInitialized = true;

  const createBubble = (layer, options) => {
    const bubble = document.createElement("span");
    bubble.className = `landing-bubble ${options.className}`;

    bubble.style.left = `${options.left}%`;
    bubble.style.width = `${options.size}px`;
    bubble.style.height = `${options.size}px`;
    bubble.style.animationDuration = `${options.duration}s`;
    bubble.style.animationDelay = `${options.delay}s`;
    bubble.style.setProperty("--drift-x", `${options.driftX}px`);
    bubble.style.setProperty("--bubble-opacity", options.opacity);

    layer.appendChild(bubble);
  };

  // 后层：更小、更淡、更虚
  for (let i = 0; i < 16; i++) {
    createBubble(backLayer, {
      className: "back",
      left: 4 + Math.random() * 92,
      size: 10 + Math.random() * 18,
      duration: 14 + Math.random() * 10,
      delay: -Math.random() * 18,
      driftX: -20 + Math.random() * 40,
      opacity: (0.22 + Math.random() * 0.16).toFixed(2)
    });
  }

  // 前层：稍大一点，清楚一点，但数量更少
  for (let i = 0; i < 9; i++) {
    createBubble(frontLayer, {
      className: "front",
      left: 8 + Math.random() * 84,
      size: 20 + Math.random() * 28,
      duration: 11 + Math.random() * 8,
      delay: -Math.random() * 16,
      driftX: -28 + Math.random() * 56,
      opacity: (0.38 + Math.random() * 0.20).toFixed(2)
    });
  }
}


function initLanding3D() {
  landingContainer = document.getElementById("landing-3d-container");
  if (!landingContainer) return;

  landingScene = new THREE.Scene();

  landingCamera = new THREE.PerspectiveCamera(
    40,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  landingCamera.position.set(0, 0.3, 12);

  landingRenderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});
landingRenderer.setClearColor(0x000000, 0);
landingRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
landingRenderer.setSize(window.innerWidth, window.innerHeight);
landingRenderer.outputColorSpace = THREE.SRGBColorSpace;
landingRenderer.domElement.style.background = "transparent";
landingContainer.appendChild(landingRenderer.domElement);

  // 灯光：图形化、高对比
  const ambient = new THREE.AmbientLight(0xffffff, 1.4);
  landingScene.add(ambient);

  const dir1 = new THREE.DirectionalLight(0xffffff, 2.0);
  dir1.position.set(4, 6, 8);
  landingScene.add(dir1);

  const dir2 = new THREE.DirectionalLight(0xffffff, 1.2);
  dir2.position.set(-6, 2, 4);
  landingScene.add(dir2);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 0.8);
  landingScene.add(hemi);

  applyLandingPalette(0);
  loadLandingModel(0, true);

  landingContainer.addEventListener("pointermove", onLandingPointerMove);
  landingContainer.addEventListener("pointerdown", onLandingPointerDown);
  window.addEventListener("pointerup", onLandingPointerUp);
  window.addEventListener("resize", onLandingResize);

  // 点击空白切换模型
  const landingPageEl = document.getElementById("landing-page");
  if (landingPageEl) {
    landingPageEl.addEventListener("click", onLandingPageClick);
  }

  animateLanding3D();
}

function applyLandingPalette(index) {
  const palette = landingPalettes[index % landingPalettes.length];
  const landingPageEl = document.getElementById("landing-page");
  if (landingPageEl) {
    landingPageEl.style.backgroundColor = `#${palette.bg.toString(16).padStart(6, "0")}`;
  }
}

function createHalftoneMaterial(baseColor, lightColor = 0xc6e6ff, darkColor = 0x0a36ff) {
  const material = new THREE.MeshToonMaterial({
    color: baseColor,
    emissive: 0x000000,
    emissiveIntensity: 0.0
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLightColor = { value: new THREE.Color(lightColor) };
    shader.uniforms.uMidColor   = { value: new THREE.Color(0xffee00) };
    shader.uniforms.uDarkColor  = { value: new THREE.Color(darkColor) };
    shader.uniforms.uDotColor   = { value: new THREE.Color(0x0a36ff) };
    shader.uniforms.uDotScale   = { value: 8.5 };
    shader.uniforms.uDotSize    = { value: 0.24 };

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <common>",
      `
      #include <common>
      uniform vec3 uLightColor;
      uniform vec3 uMidColor;
      uniform vec3 uDarkColor;
      uniform vec3 uDotColor;
      uniform float uDotScale;
      uniform float uDotSize;
      `
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      `
      vec3 normalDir = normalize(normal);
      vec3 lightDir = normalize(vec3(-0.4, 0.8, 0.55));
      float ndl = dot(normalDir, lightDir) * 0.5 + 0.5;

      vec3 layeredColor = uDarkColor;

      if (ndl > 0.72) {
        layeredColor = uLightColor;
      } else if (ndl > 0.38) {
        layeredColor = uMidColor;
      } else {
        layeredColor = uDarkColor;
      }

      float midMask = smoothstep(0.32, 0.45, ndl) * (1.0 - smoothstep(0.68, 0.78, ndl));

      vec2 gridUV = gl_FragCoord.xy / uDotScale;
      vec2 cell = fract(gridUV) - 0.5;
      float dist = length(cell);

      float dotShape = 1.0 - smoothstep(uDotSize, uDotSize + 0.06, dist);
      float dynamicDots = dotShape * midMask;

      vec3 finalColor = layeredColor;
      finalColor = mix(finalColor, uDotColor, dynamicDots);

      gl_FragColor.rgb = finalColor;

      #include <dithering_fragment>
      `
    );
  };

  return material;
}



function stylizeLandingModel(root, paletteIndex) {
  const palette = landingPalettes[paletteIndex % landingPalettes.length];

  let lightColor = palette.accent;
  let darkColor = palette.model;
  let baseColor = palette.model;

  if (landingModelEntries[paletteIndex]?.name === "island") {
    baseColor = 0xffee00;
    lightColor = 0xc6e6ff;
    darkColor = 0x0a36ff;
  }

  root.traverse((child) => {
    if (!child.isMesh) return;

    child.castShadow = false;
    child.receiveShadow = false;
    child.material = createHalftoneMaterial(baseColor, lightColor, darkColor);
  });
}

function normalizeLandingModel(root, entry) {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  root.position.sub(center);

  const maxDim = Math.max(size.x, size.y, size.z);
  const scale = entry.scale / maxDim;

  landingModelBaseScale = scale;
  root.scale.setScalar(scale);

  root.position.x = entry.x ?? 2.5;
  root.position.y = entry.y ?? -1.2;
  root.position.z = entry.z ?? 0;

  root.rotation.x = entry.rotX ?? 0;
  root.rotation.y = entry.rotY ?? 0;
  root.rotation.z = entry.rotZ ?? 0;
}

function loadLandingModel(index, immediate = false) {
  const entry = landingModelEntries[index];
  if (!entry || !landingScene) return;

  landingLoader.load(
    entry.path,
    (gltf) => {
      const model = gltf.scene;

      normalizeLandingModel(model, entry);
      stylizeLandingModel(model, index);

      if (immediate || !landingCurrentModel) {
  landingCurrentModel = model;
  landingScene.add(model);
  model.position.y = entry.y;
  landingBaseRotationY = 0;
  landingTargetRotationY = 0;
  landingScaleTarget = 1;
  return;
}

      // 新模型从上方进入
      model.position.y = entry.y + 6.5;
      landingScene.add(model);

      const oldModel = landingCurrentModel;
      const oldStartY = oldModel.position.y;
      const newTargetY = entry.y;

      landingTransitioning = true;
      let progress = 0;

      function transitionStep() {
        progress += 0.05;

        const t = Math.min(progress, 1);
        const ease = 1 - Math.pow(1 - t, 3);

        if (oldModel) {
          oldModel.position.y = oldStartY + ease * 7.5;
        }

        model.position.y = (entry.y + 6.5) + (newTargetY - (entry.y + 6.5)) * ease;

        if (t < 1) {
          requestAnimationFrame(transitionStep);
        } else {
          if (oldModel) landingScene.remove(oldModel);
          landingCurrentModel = model;
          landingBaseRotationY = model.rotation.y;
          landingTargetRotationY = model.rotation.y;
          landingTransitioning = false;
        }
      }

      transitionStep();
    },
    undefined,
    (error) => {
      console.error("Landing 模型加载失败:", error);
    }
  );
}

function cycleLandingModel() {
  if (landingTransitioning) return;

  landingCurrentIndex = (landingCurrentIndex + 1) % landingModelEntries.length;
  applyLandingPalette(landingCurrentIndex);
  loadLandingModel(landingCurrentIndex, false);
}

function onLandingPageClick(event) {
  if (landingDragging || landingTransitioning) return;

  const clickedUI = event.target.closest(
    ".landing-nav, .landing-footer, .enter-sailing-btn"
  );
  

  if (clickedUI) return;

  // 如果点中了模型，不切换
  updateLandingPointer(event);
  landingRaycaster.setFromCamera(landingPointer, landingCamera);
  const intersects = landingCurrentModel
    ? landingRaycaster.intersectObject(landingCurrentModel, true)
    : [];

  if (intersects.length > 0) return;

  cycleLandingModel();
}

function updateLandingPointer(event) {
  if (!landingContainer) return;
  const rect = landingContainer.getBoundingClientRect();

  landingPointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  landingPointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function onLandingPointerMove(event) {
  if (!landingContainer || !landingCurrentModel) return;

  updateLandingPointer(event);

  if (landingDragging) {
    const dx = event.clientX - landingDragStartX;
    landingTargetRotationY = landingDragStartRotationY + dx * 0.01;
    return;
  }

  landingRaycaster.setFromCamera(landingPointer, landingCamera);
  const intersects = landingRaycaster.intersectObject(landingCurrentModel, true);

  landingHovered = intersects.length > 0;

  landingContainer.classList.toggle("is-hovering", landingHovered);
  landingContainer.classList.toggle("is-dragging", false);
}

function onLandingPointerDown(event) {
  if (!landingHovered || !landingCurrentModel) return;

  landingDragging = true;
  landingDragStartX = event.clientX;
  landingDragStartRotationY = landingTargetRotationY;

  if (landingContainer) {
    landingContainer.classList.add("is-dragging");
  }
}

function onLandingPointerUp() {
  if (!landingDragging) return;

  landingDragging = false;

  if (landingContainer) {
    landingContainer.classList.remove("is-dragging");
  }
}

function onLandingResize() {
  if (!landingCamera || !landingRenderer) return;

  landingCamera.aspect = window.innerWidth / window.innerHeight;
  landingCamera.updateProjectionMatrix();
  landingRenderer.setSize(window.innerWidth, window.innerHeight);
}

function animateLanding3D() {
  requestAnimationFrame(animateLanding3D);
  if (!landingScene || !landingCamera || !landingRenderer) return;

  const delta = landingClock.getDelta();

  if (landingCurrentModel) {
    // 自动旋转
    if (!landingDragging) {
      landingBaseRotationY += delta * landingAutoRotateSpeed;
      landingTargetRotationY += (landingBaseRotationY - landingTargetRotationY) * 0.04;
    }

    landingCurrentModel.rotation.y +=
      (landingTargetRotationY - landingCurrentModel.rotation.y) * 0.12;

    // hover 微微放大
    const hoverMul = landingHovered ? 1.06 : 1.0;
    landingScaleTarget += (hoverMul - landingScaleTarget) * 0.08;
    landingCurrentModel.scale.setScalar(
      landingModelBaseScale * landingScaleTarget
    );
  }

  landingRenderer.render(landingScene, landingCamera);
}

    function init3D() {
  console.log("init3D 开始");

  islandLabels = {
    beach: document.getElementById("label-beach"),
    forest: document.getElementById("label-forest"),
    island: document.getElementById("label-island")
  };

  libraryOverlay = document.getElementById("library-overlay");
  libraryPanel = document.getElementById("library-panel");

  // forest 标签点击 → 打开 Library Popup
  if (islandLabels.forest) {
    islandLabels.forest.addEventListener("click", (event) => {
      event.stopPropagation();

      if (isLibraryPopupOpen) return;

      const forestIsland = islands.find((item) => item.name === "forest");
      if (!forestIsland || !ship) return;

      const center = new THREE.Vector3();
      forestIsland.model.getWorldPosition(center);
      const distance = ship.position.distanceTo(center);

      if (distance < islandClickDistance) {
        openLibraryPopup(forestIsland);
      }
    });
  }

  // 点击遮罩空白处关闭
  if (libraryOverlay) {
    libraryOverlay.addEventListener("click", (event) => {
      if (event.target === libraryOverlay) {
        closeLibraryPopup();
      }
    });
  }

  // 点击弹窗内不关闭
  if (libraryPanel) {
    libraryPanel.addEventListener("click", (event) => {
      event.stopPropagation();
    });
  }

  // 关闭按钮也可以收起
  const shelfBackBtn = document.querySelector(".bookshelf-back-btn");
  if (shelfBackBtn) {
    shelfBackBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      closeLibraryPopup();
    });
  }

  console.log("标签检查:", islandLabels);

  const container = document.getElementById("scene-container");

  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xF0C85A, 18, 70);

  // ===== 天空渐变背景 =====
  const canvas = document.createElement("canvas");
  canvas.width = 16;
  canvas.height = 256;

  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(0, 0, 0, 256);

  // 上 → 下
  gradient.addColorStop(0, "#FEE59A");
  gradient.addColorStop(0.45, "#F4D26D");
  gradient.addColorStop(0.75, "#E3BE57");
  gradient.addColorStop(1, "#CFA94A");

  context.fillStyle = gradient;
  context.fillRect(0, 0, 16, 256);

  const texture = new THREE.CanvasTexture(canvas);
  scene.background = texture;

  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.copy(cameraOffset);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
  container.appendChild(renderer.domElement);

  console.log("renderer 已添加到页面");

  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  // ===== 灯光 =====
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(ambientLight);

  const sunlight = new THREE.DirectionalLight(0xFFE7A8, 1.45);
  sunlight.position.set(-18, 20, 10);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.width = 2048;
  sunlight.shadow.mapSize.height = 2048;
  sunlight.shadow.camera.near = 1;
  sunlight.shadow.camera.far = 120;
  sunlight.shadow.camera.left = -40;
  sunlight.shadow.camera.right = 40;
  sunlight.shadow.camera.top = 40;
  sunlight.shadow.camera.bottom = -40;
  sunlight.shadow.bias = -0.0008;
  sunlight.shadow.normalBias = 0.02;
  scene.add(sunlight);

  const hemisphereLight = new THREE.HemisphereLight(0xFFF3C6, 0x4F8AA0, 0.8);
  scene.add(hemisphereLight);

  const rimLight = new THREE.DirectionalLight(0xFFD27A, 0.45);
  rimLight.position.set(20, 8, -18);
  scene.add(rimLight);

  // ===== 海面 =====
  const oceanGeometry = new THREE.CircleGeometry(oceanRadius, 128);
  const oceanMaterial = new THREE.MeshStandardMaterial({
    color: 0x009DBB,
    roughness: 0.12,
    metalness: 0.28
  });

  ocean = new THREE.Mesh(oceanGeometry, oceanMaterial);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.2;
  ocean.receiveShadow = true;
  scene.add(ocean);

  console.log("海面已加入 scene");

  const loader = new GLTFLoader();

  loader.load(
    "https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/models/ship.glb",
    (gltf) => {
      ship = gltf.scene;

      ship.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.frustumCulled = false;

          if (child.material) {
            child.material = child.material.clone();
          }
        }
      });

      console.log("===== ship 内部结构开始 =====");
      ship.traverse((child) => {
        console.log("name:", child.name, "type:", child.type);
      });
      console.log("===== ship 内部结构结束 =====");

      const box = new THREE.Box3().setFromObject(ship);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      ship.position.sub(center);

      const maxDim = Math.max(size.x, size.y, size.z);
      const targetSize = 1.8;
      const scale = targetSize / maxDim;
      ship.scale.setScalar(scale);
      ship.position.y = -0.3;

      // ===== 海面边缘渐隐层 =====
      const fadeCanvas = document.createElement("canvas");
      fadeCanvas.width = 512;
      fadeCanvas.height = 512;

      const fadeCtx = fadeCanvas.getContext("2d");
      const grad = fadeCtx.createRadialGradient(256, 256, 120, 256, 256, 256);
      grad.addColorStop(0.0, "rgba(255,255,255,0)");
      grad.addColorStop(0.65, "rgba(255,255,255,0)");
      grad.addColorStop(1.0, "rgba(255,255,255,0.55)");

      fadeCtx.fillStyle = grad;
      fadeCtx.fillRect(0, 0, 512, 512);

      const fadeTexture = new THREE.CanvasTexture(fadeCanvas);

      oceanFade = new THREE.Mesh(
        new THREE.CircleGeometry(oceanRadius * 1.02, 128),
        new THREE.MeshBasicMaterial({
          map: fadeTexture,
          transparent: true,
          depthWrite: false,
          opacity: 0.9
        })
      );

      oceanFade.rotation.x = -Math.PI / 2;
      oceanFade.position.y = -0.18;
      scene.add(oceanFade);

      scene.add(ship);

      coneHandle = ship.getObjectByName("part_8");

      if (coneHandle) {
        console.log("找到拖拽part_8:", coneHandle);
      } else {
        console.warn("没有找到名为“part_8”的对象，请检查 Blender 导出后的名称");
      }

      baseShipY = ship.position.y;
      desiredShipPos.copy(ship.position);

      console.log("船加载成功");
      console.log("模型尺寸:", size);
    },
    undefined,
    (error) => {
      console.error("模型加载失败:", error);

      const testBoat = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.6, 2.2),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
      );

      testBoat.position.set(0, 0.35, 0);
      scene.add(testBoat);

      ship = testBoat;
      baseShipY = 0.35;
      desiredShipPos.copy(ship.position);
    }
  );

  // ===== 滚轮缩放 =====
  renderer.domElement.addEventListener("wheel", (event) => {
    if (isLibraryPopupOpen) return;

    const zoomSpeed = 0.002;

    if (isIslandView) {
      islandViewRadius += event.deltaY * zoomSpeed * 2.2;
      islandViewRadius = Math.max(
        islandViewMinRadius,
        Math.min(islandViewMaxRadius, islandViewRadius)
      );
      return;
    }

    cameraDistance += event.deltaY * zoomSpeed;
    cameraDistance = Math.max(minDistance, Math.min(maxDistance, cameraDistance));
  });

  // ===== 加载岛屿 =====
  loadIslandModel(
    loader,
    "https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/models/Beach.glb",
    new THREE.Vector3(-10, -0.2, -10),
    "beach",
    7
  );

  loadIslandModel(
    loader,
    "https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/models/Forest.glb",
    new THREE.Vector3(10, 0.2, -8),
    "forest",
    7
  );

  loadIslandModel(
    loader,
    "https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/https://pub-caa8ea9a1bf0415fafde5094eebf6169.r2.dev/ARTBOOK/models/Island.glb",
    new THREE.Vector3(-8, -0.2, 10),
    "island",
    9
  );

  window.addEventListener("resize", onWindowResize);

  document.addEventListener("keydown", (e) => {
    keys[e.key] = true;
  });

  document.addEventListener("keyup", (e) => {
    keys[e.key] = false;
  });

  animate();
}


    function onWindowResize() {
        if (!camera || !renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function checkCollision(newPosition) {
    if (!ship) return false;

    const shipBox = new THREE.Box3().setFromObject(ship);
    const offset = newPosition.clone().sub(ship.position);
    shipBox.translate(offset);

    for (const island of islands) {
    if (!island || !island.box) continue;

    if (shipBox.intersectsBox(island.box)) {
        return true;
    }
    }

    return false;
}

    function checkOceanBoundary(newPosition) {
    const distanceFromCenter = Math.sqrt(
    newPosition.x * newPosition.x +
    newPosition.z * newPosition.z
    );

    return distanceFromCenter > (oceanRadius - wallPadding);
}
    
    function updateShip() {
    if (!ship) return;

  // ===== 位置惯性 =====
    if (isDraggingCone) {
    const toTarget = desiredShipPos.clone().sub(ship.position);
    toTarget.y = 0;

    shipVelocity.x += toTarget.x * dragDamping;
    shipVelocity.z += toTarget.z * dragDamping;
    }

  // 阻尼：让拖动更丝滑更慢
  shipVelocity.x *= dragFriction;
  shipVelocity.z *= dragFriction;

    const newPosition = ship.position.clone();
    newPosition.x += shipVelocity.x;
    newPosition.z += shipVelocity.z;
    newPosition.y = ship.position.y;

  // ===== 岛屿碰撞 + 海面边界 =====
    if (!checkCollision(newPosition) && !checkOceanBoundary(newPosition)) {
    ship.position.x = newPosition.x;
    ship.position.z = newPosition.z;
    } else {
    shipVelocity.x *= 0.25;
    shipVelocity.z *= 0.25;
    }

  // ===== 平滑转向 =====
    if (isDraggingCone && desiredForward.lengthSq() > 0.00001) {
    const targetYaw = Math.atan2(-desiredForward.x, desiredForward.z);
    const currentYaw = ship.rotation.y - shipRotationOffset;
    const yawDiff = shortestAngleDiff(currentYaw, targetYaw);

    shipYawVelocity += yawDiff * turnSpeed;
    }

  shipYawVelocity *= turnFriction;
    ship.rotation.y += shipYawVelocity;
}
    function updateCamera() {
  if (!camera) return;

  // ===== Library Popup 镜头模式 =====
  if (isLibraryPopupOpen && currentPopupIsland) {
    const islandPos = new THREE.Vector3();
    currentPopupIsland.model.getWorldPosition(islandPos);

    const lookTarget = islandPos.clone().add(new THREE.Vector3(0, 1.3, 0));

    // 这组参数决定“拉近到哪里”
    const popupYaw = -0.42;
    const popupPitch = 0.34;
    const popupRadius = 5.8;

    const x = Math.sin(popupYaw) * Math.cos(popupPitch) * popupRadius;
    const y = Math.sin(popupPitch) * popupRadius;
    const z = Math.cos(popupYaw) * Math.cos(popupPitch) * popupRadius;

    cameraTargetPosition.set(
      lookTarget.x + x,
      lookTarget.y + y,
      lookTarget.z + z
    );

    cameraTargetLookAt.copy(lookTarget);

    camera.position.lerp(cameraTargetPosition, 0.075);
    camera.lookAt(cameraTargetLookAt);
    return;
  }

  // ===== 原来的岛屿查看模式 =====
  if (isIslandView && currentFocusIsland) {
    const islandPos = new THREE.Vector3();
    currentFocusIsland.model.getWorldPosition(islandPos);

    const lookTarget = islandPos.clone().add(new THREE.Vector3(0, 1.2, 0));

    const x = Math.sin(islandViewYaw) * Math.cos(islandViewPitch) * islandViewRadius;
    const y = Math.sin(islandViewPitch) * islandViewRadius;
    const z = Math.cos(islandViewYaw) * Math.cos(islandViewPitch) * islandViewRadius;

    cameraTargetPosition.set(
      lookTarget.x + x,
      lookTarget.y + y,
      lookTarget.z + z
    );

    camera.position.lerp(cameraTargetPosition, 0.08);
    camera.lookAt(lookTarget);
    return;
  }

  // ===== 原来的跟船镜头 =====
  if (!ship) return;

  const dir = new THREE.Vector3(0, 0.6, 1).normalize();
  const offset = dir.multiplyScalar(cameraDistance);

  cameraTargetPosition.copy(ship.position).add(offset);
  cameraTargetLookAt.copy(ship.position).add(cameraLookOffset);

  camera.position.lerp(cameraTargetPosition, 0.08);
  camera.lookAt(cameraTargetLookAt);
}

function worldToScreen(position) {
    const vector = position.clone().project(camera);

    return {
    x: (vector.x * 0.5 + 0.5) * window.innerWidth,
    y: (-vector.y * 0.5 + 0.5) * window.innerHeight,
    visible: vector.z > -1 && vector.z < 1
    };
}

function updateWakes(delta) {
  wakeSpawnTimer += delta;

  if (wakeSpawnTimer > 0.06) {
    spawnWake();
    wakeSpawnTimer = 0;
  }

  for (let i = wakes.length - 1; i >= 0; i--) {
    const wake = wakes[i];

    wake.userData.life -= delta * 0.9;

    // 拖尾向后轻微漂移
    wake.position.add(wake.userData.drift);

    // 椭圆状逐渐拉开
    wake.scale.x += wake.userData.spread * 0.7;
    wake.scale.y += wake.userData.spread * 1.8;

    // 越来越透明
    wake.material.opacity = Math.max(0, wake.userData.life * 0.16);

    if (wake.userData.life <= 0) {
      scene.remove(wake);
      wake.geometry.dispose();
      wake.material.dispose();
      wakes.splice(i, 1);
    }
  }
}

    function spawnWake() {
  if (!ship) return;

  const speed = Math.sqrt(
    shipVelocity.x * shipVelocity.x + shipVelocity.z * shipVelocity.z
  );

  if (speed < 0.01) return;

  // 船朝向的“后方”
  const backward = new THREE.Vector3(0, 0, 1)
    .applyEuler(ship.rotation)
    .normalize();

  // 船左右方向
  const right = new THREE.Vector3(1, 0, 0)
    .applyEuler(ship.rotation)
    .normalize();

  // 更贴近船尾的位置（你可以继续微调这里）
  const sternOffset = 0.55;      //👈 船尾前后位置
  const sideOffset = 0.16;       // 👈左右分叉距离
  const wakeY = -0.17;           //👈 贴近海面

  // 左右两股拖尾，更像船划开的水纹
  const spawnPoints = [
    ship.position.clone()
      .add(backward.clone().multiplyScalar(sternOffset))
      .add(right.clone().multiplyScalar(sideOffset)),
    ship.position.clone()
      .add(backward.clone().multiplyScalar(sternOffset))
      .add(right.clone().multiplyScalar(-sideOffset))
  ];

  for (const point of spawnPoints) {
    const wake = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.5),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide
      })
    );

    wake.position.copy(point);
    wake.position.y = wakeY;
    wake.rotation.x = -Math.PI / 2;

    // 顺着船方向略微旋转，并加一点随机感
    wake.rotation.z = ship.rotation.y + (Math.random() - 0.5) * 0.25;

    wake.userData = {
      life: 1.0,
      drift: backward.clone().multiplyScalar(0.015 + Math.random() * 0.01),
      spread: 0.006 + Math.random() * 0.004
    };

    scene.add(wake);
    wakes.push(wake);
  }
}

function updateMouseFromEvent(event) {
    const rect = renderer.domElement.getBoundingClientRect();

  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function getShipGrabHit() {
    if (!ship || !renderer) return null;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(ship, true);

    if (hits.length === 0) return null;

    const hitPoint = hits[0].point;
    const dist = hitPoint.distanceTo(ship.position);

    if (dist <= grabDistance) {
    return {
    point: hitPoint,
    distance: dist
    };
}

    return null;
}

function isMouseNearShip() {
    if (!ship) return false;

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(ship, true);

    if (hits.length === 0) return false;

    const hitPoint = hits[0].point;
    const dist = hitPoint.distanceTo(ship.position);

  return dist < 3.5; // ⭐ 这里可以调（抓取范围）
}



function onPointerUp(event) {
    isDraggingCone = false;
    isRotatingIsland = false;
    renderer.domElement.style.cursor = "default";
    renderer.domElement.releasePointerCapture?.(event.pointerId);
}


function shortestAngleDiff(from, to) {
    let diff = to - from;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
}



function onPointerDown(event) {
    if (!renderer) return;

    updateMouseFromEvent(event);

    if (isLibraryPopupOpen) {
  return;
}

  // ===== 岛屿查看模式下：左键按住旋转岛 =====
    if (isIslandView) {
    if (event.button === 0 && currentFocusIsland) {
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(currentFocusIsland.model, true);

    if (hits.length > 0) {
    isRotatingIsland = true;
    islandViewDragStartX = event.clientX;
    islandViewDragStartY = event.clientY;
    renderer.domElement.style.cursor = "grabbing";
    event.preventDefault();
    return;
    }

    // 点击空白处：退出查看模式
    exitIslandView();
    return;
    }
    return;
}
  // ===== 开船模式下：左键点击岛屿进入查看模式 =====
    if (event.button === 0) {
    const clickableIsland = getClickableIsland();

    if (clickableIsland) {
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObject(clickableIsland.model, true);

        if (hits.length > 0) {
        enterIslandView(clickableIsland);
        event.preventDefault();
        return;
        }
    }
    }

  // ===== 开船模式下：右键拖船 =====
    if (!ship || event.button !== 2) return;

    const grabHit = getShipGrabHit();
    if (!grabHit) return;

    isDraggingCone = true;
    renderer.domElement.style.cursor = "grabbing";
    renderer.domElement.setPointerCapture?.(event.pointerId);

    dragPlane.set(new THREE.Vector3(0, 1, 0), -baseShipY);

    raycaster.setFromCamera(mouse, camera);

    if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
    shipToConeOffset.copy(ship.position).sub(dragPoint);

    desiredShipPos.copy(dragPoint).add(shipToConeOffset);
    desiredShipPos.y = baseShipY;

    lastDragPoint.copy(dragPoint);
    }

    event.preventDefault();
}


function onPointerMove(event) {
    if (!renderer) return;

    updateMouseFromEvent(event);

  // ===== 查看模式：左键旋转岛 =====
    if (isIslandView && currentFocusIsland) {
    if (isRotatingIsland) {
    const deltaX = event.clientX - islandViewDragStartX;
    const deltaY = event.clientY - islandViewDragStartY;

    islandViewYaw -= deltaX * 0.008;
    islandViewPitch += deltaY * 0.006;

    // 限制俯仰角，防止翻过去
    islandViewPitch = Math.max(-0.2, Math.min(1.15, islandViewPitch));

    islandViewDragStartX = event.clientX;
    islandViewDragStartY = event.clientY;
    return;
    }

    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObject(currentFocusIsland.model, true);
    renderer.domElement.style.cursor = hits.length > 0 ? "grab" : "default";
    return;
}

  // ===== 开船模式：拖船 =====
    if (!ship || !renderer) return;

    if (isDraggingCone) {
    raycaster.setFromCamera(mouse, camera);

    if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
    desiredShipPos.copy(dragPoint).add(shipToConeOffset);
    desiredShipPos.y = baseShipY;

    const delta = dragPoint.clone().sub(lastDragPoint);
    delta.y = 0;

    if (delta.lengthSq() > 0.00001) {
        desiredForward.copy(delta.normalize());
    }

    lastDragPoint.copy(dragPoint);
    }
    return;
}

    const grabHit = getShipGrabHit();
    renderer.domElement.style.cursor = grabHit ? "grab" : "default";
}

function updateIdleBobbing(delta) {
    if (!ship) return;

  // 只有不拖拽时才浮动
    if (!isDraggingCone) {
    bobbingTime += delta;

    const floatY =
      Math.sin(bobbingTime * 1.8) * 0.06 +
      Math.sin(bobbingTime * 3.1) * 0.02;

    ship.position.y = baseShipY + floatY;
    } else {
    // 拖拽时回到基准高度
    ship.position.y += (baseShipY - ship.position.y) * 0.15;
    }
}

    function updateOcean() {
    if (!ocean) return;

  const time = performance.now() * 0.0012;

    const pos = ocean.geometry.attributes.position;

    for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);

    // 两层波叠加：大波 + 小波
    const wave1 = Math.sin(x * 0.35 + time * 1.4) * 0.06;
    const wave2 = Math.cos(y * 0.55 + time * 2.1) * 0.035;
    const wave3 = Math.sin((x + y) * 0.25 + time * 1.7) * 0.025;

    pos.setZ(i, wave1 + wave2 + wave3);
    }

    pos.needsUpdate = true;
    ocean.geometry.computeVertexNormals();

  // 整体轻微起伏
  ocean.position.y = -0.2 + Math.sin(time * 1.1) * 0.008;
}

function updateIslandLabels() {
    if (isIslandView) {
    for (const island of islands) {
    if (island && island.label) {
        island.label.classList.remove("show");
    }
    }
    return;
    }
    if (!ship) return;

    const showDistance = 8;
    const labelYOffset = 1.8;

    for (const island of islands) {
    if (!island || !island.label || !island.model) continue;

    const label = island.label;

    const worldPos = new THREE.Vector3();
    island.model.getWorldPosition(worldPos);

    const distance = ship.position.distanceTo(worldPos);

    if (distance < showDistance) {
    const labelPos = worldPos.clone();
    labelPos.y += labelYOffset;

    const screen = worldToScreen(labelPos);

    if (screen.visible) {
        label.style.left = `${screen.x}px`;
        label.style.top = `${screen.y}px`;
        label.classList.add("show");
    } else {
        label.classList.remove("show");
    }
    } else {
    label.classList.remove("show");
    }
}
}
function updateIslandGlow(delta) {
    for (const island of islands) {
    if (!island || !island.model || !island.outlineMeshes) continue;

    let targetOpacity = 0;

    if (!isIslandView && ship) {
    const center = new THREE.Vector3();
    island.model.getWorldPosition(center);

    const distance = ship.position.distanceTo(center);
    if (distance < islandGlowDistance) {
  if (island.name === "island") {
    targetOpacity = 0.48; // 浅蓝需要更明显一点
  } else if (island.name === "forest") {
    targetOpacity = 0.38;
  } else {
    targetOpacity = 0.35;
  }
} else {
  targetOpacity = 0.0;
}
    }

    for (const outline of island.outlineMeshes) {
    if (!outline.material) continue;
      outline.material.opacity += (targetOpacity - outline.material.opacity) * 0.12;
    }
}
}

    function getClickableIsland() {
    if (!ship) return null;

    let nearest = null;
    let nearestDistance = Infinity;

    for (const island of islands) {
    if (!island || !island.model) continue;

    const center = new THREE.Vector3();
    island.model.getWorldPosition(center);

    const distance = ship.position.distanceTo(center);

    if (distance < islandClickDistance && distance < nearestDistance) {
    nearest = island;
    nearestDistance = distance;
    }
}

    return nearest;
}

    function enterIslandView(island) {
    if (!island || !island.model) return;

    currentFocusIsland = island;
    isIslandView = true;
    isDraggingCone = false;
    isRotatingIsland = false;

    islandViewYaw = 0;
    islandViewPitch = 0.45;
    islandViewRadius = 6.5;

    renderer.domElement.style.cursor = "grab";
}
    function exitIslandView() {
    currentFocusIsland = null;
    isIslandView = false;
    isRotatingIsland = false;
    renderer.domElement.style.cursor = "default";
}

function openLibraryPopup(island) {
  if (!island || !island.model) return;

  currentPopupIsland = island;
  isLibraryPopupOpen = true;

  // 关闭其他交互状态，避免打架
  isDraggingCone = false;
  isRotatingIsland = false;
  isIslandView = false;
  currentFocusIsland = null;

  renderer.domElement.style.cursor = "default";

  if (libraryOverlay) {
    libraryOverlay.classList.add("show");
  }
}

function closeLibraryPopup() {
  isLibraryPopupOpen = false;
  currentPopupIsland = null;

  if (libraryOverlay) {
    libraryOverlay.classList.remove("show");
  }

  renderer.domElement.style.cursor = "default";
}


    function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.033);

    updateOcean();
    updateShip();
    updateIdleBobbing(delta);
    updateWakes(delta);
    updateCamera();
    updateIslandLabels();
    updateIslandGlow(delta);
    renderer.render(scene, camera);
}
landingPage = document.getElementById("landing-page");
enterSailingBtn = document.getElementById("enter-sailing-btn");

if (enterSailingBtn) {
  enterSailingBtn.addEventListener("click", enterSailingPage);
}

const backToLandingBtn = document.getElementById("back-to-landing-btn");
backToLandingBtn?.addEventListener("click", returnToLandingPage);

    function startIntroSequence() {
  const loaderEl = document.getElementById("intro-loader");
  const waterEl = document.getElementById("water");

  let progress = 0;
  const duration = 3200; // 总时长
  const intervalMs = 30;
  const increment = 100 / (duration / intervalMs);

  const timer = setInterval(() => {
    progress += increment;
    const shownValue = Math.min(100, Math.floor(progress));

    if (loaderEl) {
      loaderEl.textContent = `${shownValue}%`;
    }

    // 接近结束时让水层落下
    if (shownValue >= 82 && waterEl && !waterEl.classList.contains("water-active")) {
      waterEl.classList.add("water-active");
    }

    if (shownValue >= 100) {
      clearInterval(timer);

      if (loaderEl) loaderEl.textContent = "100%";

      setTimeout(() => {
        showLandingPage();
      }, 250);
    }
  }, intervalMs);
}
      initPageAudio();
startIntroSequence();
