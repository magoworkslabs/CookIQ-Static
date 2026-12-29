/* ===== CookIQ Static Website Interactions & Photorealistic 3D Chef Toque ===== */

// 1. Theme Toggle (instant & persisted)
document.addEventListener("gesturestart", (e) => e.preventDefault(), { passive: false });
document.addEventListener(
  "touchmove",
  (e) => {
    if (e.touches && e.touches.length > 1) e.preventDefault();
  },
  { passive: false }
);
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

// 2. Interactive 360° 3D Smartphone (drag to spin front, sides & back + Flip button)
const phoneStage = document.getElementById("phoneStage");
const phone3d = document.getElementById("phone3d");
const flipPhoneBtn = document.getElementById("flipPhoneBtn");
if (phoneStage && phone3d) {
  let rotY = -12;
  let rotX = 5;
  let targetY = -12;
  let targetX = 5;
  let velY = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;

  const start = (x, y) => {
    dragging = true;
    lastX = x;
    lastY = y;
    velY = 0;
  };
  const move = (x, y) => {
    if (!dragging) return;
    const dx = x - lastX;
    const dy = y - lastY;
    targetY += dx * 0.65;
    velY = dx * 0.35;
    targetX = Math.max(-35, Math.min(35, targetX - dy * 0.35));
    lastX = x;
    lastY = y;
  };
  const end = () => {
    dragging = false;
  };

  phoneStage.addEventListener("mousedown", (e) => {
    e.preventDefault();
    start(e.clientX, e.clientY);
  });
  window.addEventListener("mousemove", (e) => move(e.clientX, e.clientY));
  window.addEventListener("mouseup", end);

  phoneStage.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches[0]) start(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  phoneStage.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  phoneStage.addEventListener("touchend", end);

  flipPhoneBtn?.addEventListener("click", () => {
    targetY += 180;
    velY = 0;
  });

  function animatePhone() {
    if (!dragging) {
      targetY += velY;
      velY *= 0.92;
    }
    rotY += (targetY - rotY) * 0.12;
    rotX += (targetX - rotX) * 0.12;
    phone3d.style.transform = `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
    requestAnimationFrame(animatePhone);
  }
  animatePhone();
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

// 5. High-Detail PBR 3D Chef Toque Hat (Three.js WebGL)
(function init3DChefHat() {
  const canvas = document.getElementById("chefHatCanvas");
  if (!canvas || typeof THREE === "undefined") return;

  // High-resolution cotton twill PBR textures (albedo + bump + roughness)
  function createCottonPBR() {
    const size = 512;
    const cCanvas = document.createElement("canvas");
    const bCanvas = document.createElement("canvas");
    const rCanvas = document.createElement("canvas");
    cCanvas.width = bCanvas.width = rCanvas.width = size;
    cCanvas.height = bCanvas.height = rCanvas.height = size;

    const cctx = cCanvas.getContext("2d");
    const bctx = bCanvas.getContext("2d");
    const rctx = rCanvas.getContext("2d");

    cctx.fillStyle = "#faf4ec";
    cctx.fillRect(0, 0, size, size);
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    rctx.fillStyle = "#d8d8d8";
    rctx.fillRect(0, 0, size, size);

    // Fine diagonal cotton twill weave
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const twill = ((x + y) % 8 < 4) ? 1 : -1;
        const warp = Math.sin(x * 0.9) * Math.cos(y * 0.85);
        const micro = Math.sin(x * 2.1 + y * 1.7) * 3;
        const cDelta = Math.round(twill * 4.5 + warp * 3 + micro);
        const cr = Math.min(255, Math.max(225, 248 + cDelta));
        const cg = Math.min(255, Math.max(218, 242 + cDelta));
        const cb = Math.min(255, Math.max(206, 232 + cDelta));
        cctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        cctx.fillRect(x, y, 2, 2);

        const bv = Math.min(255, Math.max(0, Math.round(128 + twill * 34 + warp * 22)));
        bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
        bctx.fillRect(x, y, 2, 2);

        const rv = Math.min(255, Math.max(170, Math.round(215 - twill * 18)));
        rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rctx.fillRect(x, y, 2, 2);
      }
    }

    const wrap = (cv) => {
      const tex = new THREE.CanvasTexture(cv);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(5, 3);
      return tex;
    };
    return { map: wrap(cCanvas), bumpMap: wrap(bCanvas), roughnessMap: wrap(rCanvas) };
  }

  // Embroidered forest-green twill chef headband with CookIQ crest
  function createBandTextures() {
    const w = 1024;
    const h = 256;
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");

    // Rich dark forest-green twill base
    ctx.fillStyle = "#213c27";
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal twill weave
    ctx.strokeStyle = "rgba(255,255,255,0.045)";
    ctx.lineWidth = 2;
    for (let i = -h; i < w + h; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }

    // Subtle woven shadow gradient top & bottom
    const vg = ctx.createLinearGradient(0, 0, 0, h);
    vg.addColorStop(0, "rgba(0,0,0,0.28)");
    vg.addColorStop(0.18, "rgba(0,0,0,0)");
    vg.addColorStop(0.82, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.32)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);

    // Spicy orange accent ribbon strip near bottom edge
    ctx.fillStyle = "#ea7025";
    ctx.fillRect(0, h - 42, w, 14);

    // Double gold topstitching
    ctx.setLineDash([12, 8]);
    ctx.strokeStyle = "#f2c14e";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(w, 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, h - 54);
    ctx.lineTo(w, h - 54);
    ctx.stroke();
    ctx.setLineDash([]);

    // Embroidered "COOKIQ" crest centered on front face (u ≈ 0.25)
    const cx = w * 0.25;
    const cy = h * 0.44;
    ctx.font = "900 54px 'Plus Jakarta Sans', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // Subtle dark thread drop shadow
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.fillText("COOK", cx - 44, cy + 2);
    ctx.fillText("IQ", cx + 78, cy + 2);
    // Satin-stitched text
    ctx.fillStyle = "#fff8ee";
    ctx.fillText("COOK", cx - 46, cy);
    ctx.fillStyle = "#ffa563";
    ctx.fillText("IQ", cx + 76, cy);

    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    return tex;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    36,
    canvas.clientWidth / Math.max(1, canvas.clientHeight),
    0.1,
    100
  );
  camera.position.set(0, 0.35, 6.85);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  // Soft photographic 3-point studio lighting
  scene.add(new THREE.HemisphereLight(0xfffaf2, 0x4b2a14, 0.9));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(4.5, 7.0, 5.5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55);
  fillLight.position.set(-5.0, 2.5, 3.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffd7ad, 1.1);
  rimLight.position.set(-1.5, 4.0, -5.5);
  scene.add(rimLight);

  const pbr = createCottonPBR();
  const bandTex = createBandTextures();

  // Vertex-colored pleated fabric material for true ambient occlusion in folds
  const fabricMat = new THREE.MeshStandardMaterial({
    map: pbr.map,
    bumpMap: pbr.bumpMap,
    bumpScale: 0.045,
    roughnessMap: pbr.roughnessMap,
    roughness: 0.88,
    metalness: 0.0,
    vertexColors: true,
    side: THREE.DoubleSide,
  });

  const rimFabricMat = new THREE.MeshStandardMaterial({
    map: pbr.map,
    bumpMap: pbr.bumpMap,
    bumpScale: 0.03,
    roughness: 0.82,
    metalness: 0.0,
  });

  const bandMat = new THREE.MeshStandardMaterial({
    map: bandTex,
    bumpMap: pbr.bumpMap,
    bumpScale: 0.025,
    roughness: 0.72,
    metalness: 0.04,
  });

  const pipingMat = new THREE.MeshStandardMaterial({
    color: 0xf4c14e,
    roughness: 0.4,
    metalness: 0.3,
  });

  const hatGroup = new THREE.Group();

  // 1. Tailored Chef Headband (crisp slight taper, rotated so COOKIQ faces viewer)
  const cuffGeo = new THREE.CylinderGeometry(1.03, 0.96, 0.76, 96, 1, true);
  const cuffMesh = new THREE.Mesh(cuffGeo, bandMat);
  cuffMesh.position.y = -0.92;
  cuffMesh.rotation.y = Math.PI * 0.02;
  hatGroup.add(cuffMesh);

  // Inner cotton sweatband lining (realistic depth when viewed from underneath)
  const innerCuff = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 0.94, 0.74, 72, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0xe6d9c9,
      roughness: 0.95,
      side: THREE.BackSide,
    })
  );
  innerCuff.position.y = -0.92;
  hatGroup.add(innerCuff);

  // Subtle rounded inner dark ring for realistic hollow interior shadow
  const innerShade = new THREE.Mesh(
    new THREE.CircleGeometry(0.95, 64),
    new THREE.MeshBasicMaterial({ color: 0x2c2017, transparent: true, opacity: 0.55 })
  );
  innerShade.rotation.x = Math.PI / 2;
  innerShade.position.y = -0.62;
  hatGroup.add(innerShade);

  // Crisp stitched bottom rolled cotton rim + upper gold cord piping
  const bottomRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.045, 24, 96),
    rimFabricMat
  );
  bottomRim.rotation.x = Math.PI / 2;
  bottomRim.position.y = -1.3;
  hatGroup.add(bottomRim);

  const upperPiping = new THREE.Mesh(
    new THREE.TorusGeometry(1.035, 0.024, 18, 96),
    pipingMat
  );
  upperPiping.rotation.x = Math.PI / 2;
  upperPiping.position.y = -0.54;
  hatGroup.add(upperPiping);

  // 2. Authentic Gathered & Tall Pleated Chef Toque Crown (with AO vertex shading!)
  const radialSegs = 160;
  const heightSegs = 56;
  const crownGeo = new THREE.BufferGeometry();
  const positions = [];
  const colors = [];
  const uvs = [];
  const indices = [];
  const primaryFolds = 20;

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs; // 0 = cuff seam, 1 = top center gather

    // Tall, softly rounded traditional French chef toque silhouette
    let baseRadius;
    let y;
    if (v < 0.62) {
      const t = v / 0.62;
      // Graceful outward flare right from the headband seam
      baseRadius = 1.02 + 0.54 * Math.sin(t * Math.PI * 0.55);
      y = -0.54 + t * 1.38;
    } else {
      const t = (v - 0.62) / 0.38;
      // Soft pillowy dome instead of a flat pancake top!
      baseRadius = 1.545 * Math.cos(t * Math.PI * 0.5);
      y = 0.84 + 0.72 * Math.sin(t * Math.PI * 0.5);
    }

    // Folds stay crisp from the cuff up and gracefully gather toward the top center
    const pleatEnv =
      Math.pow(Math.sin(Math.min(1, v / 0.96) * Math.PI), 0.7) * (1 - 0.35 * v);

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = u * Math.PI * 2;

      // Primary sharp linen pleats + secondary hand-gathered creases
      const p1 = Math.sin(theta * primaryFolds + 0.14 * Math.sin(v * 3.5));
      const p2 = Math.sin(theta * (primaryFolds * 2) + 0.8) * 0.22;
      const softAsym =
        0.04 * Math.sin(theta * 3 + 0.7) +
        0.028 * Math.cos(theta * 5 - v * 2.1);

      // Slight fabric slump/character so it looks genuinely cloth-formed
      const slump = Math.sin(v * Math.PI) * 0.045 * Math.cos(theta - 0.6);

      const radialDisp = (p1 * 0.092 + p2 * 0.045 + softAsym) * pleatEnv;
      const r = Math.max(0, baseRadius + radialDisp);
      const py =
        y +
        (Math.cos(theta * primaryFolds) * 0.03 + softAsym * 0.5) *
          pleatEnv *
          Math.pow(v, 0.7) +
        slump;

      positions.push(Math.cos(theta) * r, py, Math.sin(theta) * r);
      uvs.push(u, v);

      // Soft photographic ambient occlusion inside deep pleat valleys + cuff seam
      const foldAO = 0.86 + 0.14 * p1;
      const seamAO = 0.8 + 0.2 * Math.min(1, v / 0.16);
      const shade = Math.min(1, foldAO * seamAO);
      colors.push(shade, shade * 0.985, shade * 0.965);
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

  crownGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  crownGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  crownGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  crownGeo.setIndex(indices);
  crownGeo.computeVertexNormals();

  const crownMesh = new THREE.Mesh(crownGeo, fabricMat);
  hatGroup.add(crownMesh);

  // Subtle covered fabric button at top center gather
  const topButton = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 24, 16),
    rimFabricMat
  );
  topButton.scale.set(1, 0.45, 1);
  topButton.position.y = 1.56;
  hatGroup.add(topButton);

  // Soft contact shadow disc directly below the floating hat
  const sCanvas = document.createElement("canvas");
  sCanvas.width = 128;
  sCanvas.height = 128;
  const sctx = sCanvas.getContext("2d");
  const grad = sctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  grad.addColorStop(0, "rgba(75, 28, 6, 0.34)");
  grad.addColorStop(1, "rgba(75, 28, 6, 0.0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.4, 48),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(sCanvas),
      transparent: true,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = -1.7;
  scene.add(shadowDisc);

  // Signature slight CookIQ angle facing the viewer
  hatGroup.rotation.z = 0.12;
  scene.add(hatGroup);

  // Pointer drag rotation with silky inertia
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let velY = 0.0045;
  let targetRotY = -0.1;
  let targetRotX = 0.18;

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
    targetRotX = Math.max(-0.45, Math.min(0.55, targetRotX + dy * 0.008));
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
      velY = velY * 0.96 + 0.004 * 0.04;
    }
    hatGroup.rotation.y += (targetRotY - hatGroup.rotation.y) * 0.1;
    hatGroup.rotation.x += (targetRotX - hatGroup.rotation.x) * 0.1;
    hatGroup.position.y = 0.06 + Math.sin(t * 1.45) * 0.12;
    shadowDisc.scale.setScalar(1 - Math.sin(t * 1.45) * 0.08);
    renderer.render(scene, camera);
  }
  animate();
})();
