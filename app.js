/* ===== CookIQ Static Website Interactions & Textured 3D Chef Hat ===== */

// 1. Theme Toggle (instant & persisted)
const htmlEl = document.documentElement;
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("cookiq_site_theme");
if (savedTheme === "dark" || savedTheme === "light") {
  htmlEl.setAttribute("data-theme", savedTheme);
} else if (
  window.matchMedia &&
  window.matchMedia("(prefers-color-scheme: dark)").matches
) {
  htmlEl.setAttribute("data-theme", "dark");
}
themeToggle?.addEventListener("click", () => {
  const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
  htmlEl.setAttribute("data-theme", next);
  localStorage.setItem("cookiq_site_theme", next);
});

// 2. Interactive 3D Phone Tilt (mouse & touch — zero text highlight)
const phoneStage = document.getElementById("phoneStage");
const phoneFrame = document.getElementById("phoneFrame");
if (phoneStage && phoneFrame) {
  const applyTilt = (clientX, clientY) => {
    const rect = phoneStage.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;
    phoneFrame.style.transform = `rotateY(${x * 26}deg) rotateX(${-y * 20}deg) scale(1.02)`;
  };
  const resetTilt = () => {
    phoneFrame.style.transform = "rotateY(-6deg) rotateX(4deg)";
  };
  resetTilt();
  phoneStage.addEventListener("mousemove", (e) => {
    applyTilt(e.clientX, e.clientY);
  });
  phoneStage.addEventListener("mouseleave", resetTilt);
  phoneStage.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches[0]) applyTilt(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  phoneStage.addEventListener("touchend", resetTilt);
}

// 3. Recipe Category Filters
const filterChips = document.querySelectorAll("#recipeFilters .filter-chip");
const recipeCards = document.querySelectorAll("#recipesGrid .recipe-card");
filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    filterChips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    const cat = chip.getAttribute("data-filter");
    recipeCards.forEach((card) => {
      const match = cat === "all" || card.getAttribute("data-cat") === cat;
      card.classList.toggle("hidden", !match);
    });
  });
});

// 4. Scroll Reveal Animations
const revealEls = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealEls.forEach((el) => observer.observe(el));

// 5. Realistic Textured 3D Chef Toque Hat (Three.js WebGL)
(function init3DChefHat() {
  const canvas = document.getElementById("chefHatCanvas");
  if (!canvas || typeof THREE === "undefined") return;

  // Build woven cotton fabric color + bump textures procedurally
  function createFabricTextures() {
    const size = 256;
    const colorCanvas = document.createElement("canvas");
    colorCanvas.width = size;
    colorCanvas.height = size;
    const cctx = colorCanvas.getContext("2d");

    const bumpCanvas = document.createElement("canvas");
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bctx = bumpCanvas.getContext("2d");

    cctx.fillStyle = "#fcf6ee";
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);

    // Subtle cotton cross-weave
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const checker = ((x + y) / 4) % 2 === 0;
        const n = (Math.sin(x * 0.7) * Math.cos(y * 0.7)) * 6;
        const shade = Math.round((checker ? 248 : 238) + n);
        cctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 10})`;
        cctx.fillRect(x, y, 4, 4);

        const bShade = Math.round((checker ? 148 : 112) + n);
        bctx.fillStyle = `rgb(${bShade}, ${bShade}, ${bShade})`;
        bctx.fillRect(x, y, 4, 4);
      }
    }

    const colorTex = new THREE.CanvasTexture(colorCanvas);
    colorTex.wrapS = THREE.RepeatWrapping;
    colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.repeat.set(4, 3);

    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(4, 3);

    return { colorTex, bumpTex };
  }

  function createBandTexture() {
    const w = 512;
    const h = 128;
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");

    // Forest green cotton band
    ctx.fillStyle = "#26422c";
    ctx.fillRect(0, 0, w, h);

    // Fine stitched weave lines
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Subtle double gold stitching top & bottom
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.lineTo(w, 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, h - 16);
    ctx.lineTo(w, h - 16);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    38,
    canvas.clientWidth / Math.max(1, canvas.clientHeight),
    0.1,
    100
  );
  camera.position.set(0, 0.2, 6.7);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  // 3-Point Soft Studio Lighting
  scene.add(new THREE.HemisphereLight(0xfff7ed, 0x5c2408, 0.95));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(4.5, 6.5, 5.0);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xffd7b0, 0.65);
  fillLight.position.set(-5.0, 2.0, 3.0);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xffedd5, 1.35, 18);
  rimLight.position.set(0, 3.5, -5.0);
  scene.add(rimLight);

  const { colorTex, bumpTex } = createFabricTextures();
  const bandTex = createBandTexture();

  const fabricMat = new THREE.MeshStandardMaterial({
    map: colorTex,
    bumpMap: bumpTex,
    bumpScale: 0.032,
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const bandMat = new THREE.MeshStandardMaterial({
    map: bandTex,
    bumpMap: bumpTex,
    bumpScale: 0.025,
    roughness: 0.65,
    metalness: 0.05,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf4c95d,
    roughness: 0.35,
    metalness: 0.35,
  });

  const hatGroup = new THREE.Group();

  // 1. Fitted Chef Hat Headband (slightly tapered cotton cuff)
  const cuffGeo = new THREE.CylinderGeometry(1.04, 0.98, 0.68, 72, 1, true);
  const cuffMesh = new THREE.Mesh(cuffGeo, bandMat);
  cuffMesh.position.y = -0.88;
  hatGroup.add(cuffMesh);

  // Inner soft white cuff wall
  const innerCuff = new THREE.Mesh(
    new THREE.CylinderGeometry(1.02, 0.96, 0.67, 64, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xede2d4,
      roughness: 0.9,
      side: THREE.BackSide,
    })
  );
  innerCuff.position.y = -0.88;
  hatGroup.add(innerCuff);

  // Bottom rolled rim + subtle gold piping
  const bottomRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.98, 0.048, 20, 72),
    fabricMat
  );
  bottomRim.rotation.x = Math.PI / 2;
  bottomRim.position.y = -1.21;
  hatGroup.add(bottomRim);

  const upperPiping = new THREE.Mesh(
    new THREE.TorusGeometry(1.045, 0.022, 16, 72),
    trimMat
  );
  upperPiping.rotation.x = Math.PI / 2;
  upperPiping.position.y = -0.54;
  hatGroup.add(upperPiping);

  // 2. Crisp Tall Pleated Toque Crown (22 real vertical fabric folds!)
  const radialSegs = 132;
  const heightSegs = 40;
  const crownGeo = new THREE.BufferGeometry();
  const positions = [];
  const uvs = [];
  const indices = [];
  const folds = 22;

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs; // 0 = base cuff, 1 = top center
    // Classic chef toque silhouette curve
    let baseRadius;
    let y;
    if (v < 0.72) {
      const t = v / 0.72;
      baseRadius = 1.03 + 0.56 * Math.sin(t * Math.PI * 0.76);
      y = -0.54 + t * 1.48;
    } else {
      const t = (v - 0.72) / 0.28;
      baseRadius = 1.41 * Math.cos(t * Math.PI * 0.5);
      y = 0.94 + Math.sin(t * Math.PI * 0.5) * 0.42;
    }

    // Pleat amplitude fades smoothly at the very bottom & very top
    const pleatEnv = Math.sin(Math.min(1, v / 0.85) * Math.PI) * (1 - Math.pow(v, 5));

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2;
      const foldWave = Math.sin(theta * folds);
      // Slight soft organic ripple so it feels like real cloth, not CAD metal
      const organic = 0.025 * Math.sin(theta * 3 + v * 2.2);
      const r = Math.max(0, baseRadius + (foldWave * 0.085 + organic) * pleatEnv);
      const py = y + Math.cos(theta * folds) * 0.028 * pleatEnv * Math.pow(v, 0.8);

      positions.push(Math.cos(theta) * r, py, Math.sin(theta) * r);
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * (radialSegs + 1) + ix;
      const b = a + 1;
      const c = a + (radialSegs + 1);
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  crownGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );
  crownGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  crownGeo.setIndex(indices);
  crownGeo.computeVertexNormals();

  const crownMesh = new THREE.Mesh(crownGeo, fabricMat);
  hatGroup.add(crownMesh);

  // Soft floor contact shadow disc directly beneath the hat
  const shadowGeo = new THREE.CircleGeometry(1.35, 48);
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext("2d");
  const grad = sctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, "rgba(75, 22, 0, 0.42)");
  grad.addColorStop(1, "rgba(75, 22, 0, 0.0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: new THREE.CanvasTexture(shadowCanvas),
    transparent: true,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -1.62;
  scene.add(shadowDisc);

  // Subtle signature CookIQ tilt
  hatGroup.rotation.z = 0.14;
  scene.add(hatGroup);

  // Pointer drag rotation with smooth inertia
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let velY = 0.006;
  let targetRotY = 0.35;
  let targetRotX = 0.14;

  const startDrag = (x, y) => {
    isDragging = true;
    lastX = x;
    lastY = y;
    velY = 0;
  };
  const moveDrag = (x, y) => {
    if (!isDragging) return;
    const dx = x - lastX;
    const dy = y - lastY;
    targetRotY += dx * 0.011;
    velY = dx * 0.008;
    targetRotX = Math.max(-0.5, Math.min(0.55, targetRotX + dy * 0.008));
    lastX = x;
    lastY = y;
  };
  const endDrag = () => {
    isDragging = false;
  };

  canvas.addEventListener("mousedown", (e) => {
    e.preventDefault();
    startDrag(e.clientX, e.clientY);
  });
  window.addEventListener("mousemove", (e) => moveDrag(e.clientX, e.clientY));
  window.addEventListener("mouseup", endDrag);

  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches[0]) startDrag(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches[0]) moveDrag(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  canvas.addEventListener("touchend", endDrag);

  const onResize = () => {
    const w = canvas.clientWidth;
    const h = Math.max(1, canvas.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  window.addEventListener("resize", onResize);

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (!isDragging) {
      targetRotY += velY;
      velY = velY * 0.96 + 0.005 * 0.04;
    }
    hatGroup.rotation.y += (targetRotY - hatGroup.rotation.y) * 0.1;
    hatGroup.rotation.x += (targetRotX - hatGroup.rotation.x) * 0.1;
    hatGroup.position.y = 0.08 + Math.sin(t * 1.45) * 0.12;
    shadowDisc.scale.setScalar(1 - Math.sin(t * 1.45) * 0.08);
    renderer.render(scene, camera);
  }
  animate();
})();
