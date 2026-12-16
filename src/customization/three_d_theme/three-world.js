// 3D Mode, hero scene (Three.js): real books (the covers you see on the page) float, turn and drift in depth behind the home
// hero, and the whole scene leans toward the pointer (parallax). The canvas lives INSIDE the hero section (not fixed to the
// page), so the rest of the page stays plain. Skipped on weak devices and when data saving or reduced motion is on; pauses when
// the hero is off screen or the tab is hidden. The 3D theme only changes lighting and material. Loaded only while 3D Mode is on.
import * as THREE from "three";

const LOOKS = {
  orbit: { light: 0xfff1dd, ground: 0x6a5acd, key: 1.0, rough: 0.55, metal: 0.05, glow: 0 },
  shelf: { light: 0xffd9a0, ground: 0x8a5a2b, key: 1.1, rough: 0.85, metal: 0, glow: 0 },
  holo: { light: 0xcfeaff, ground: 0x7c3aed, key: 0.9, rough: 0.2, metal: 0.3, glow: 0.1 },
  iso: { light: 0xffffff, ground: 0x4a5568, key: 1.3, rough: 0.7, metal: 0, glow: 0 },
};
// where each book floats, mostly in the upper right so they peek out from behind the hero picture and never sit under text:
// x and y as fractions of the half-width / half-height visible at its depth, z depth, scale
const SPOTS = [
  { x: 0.9, y: 0.34, z: -2, s: 1.9 },
  { x: 0.6, y: 0.62, z: -6, s: 2.2 },
  { x: 1.02, y: 0.1, z: -4, s: 2.0 },
  { x: 0.78, y: 0.5, z: -9, s: 2.6 },
  { x: 0.4, y: 0.68, z: -10, s: 2.4 },
  { x: 0.96, y: -0.2, z: -9, s: 2.4 },
];

/** False on phones/laptops that are likely to struggle, with data saving on, or with reduced motion. */
export function worldAllowed() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  const n = navigator;
  if (n.deviceMemory && n.deviceMemory <= 4) return false;
  if (n.hardwareConcurrency && n.hardwareConcurrency <= 4) return false;
  if (n.connection?.saveData) return false;
  return true;
}

export function startWorld() {
  if (!worldAllowed()) return () => {};
  const hero = document.querySelector("main section.hero-glow");
  if (!hero) return null; // not on this page, or not rendered yet (World3D tries again for a few seconds)
  const canvas = document.createElement("canvas");
  canvas.className = "bq3d-world";
  canvas.setAttribute("aria-hidden", "true");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return () => {};
  }
  hero.classList.add("bq3d-hero");
  hero.prepend(canvas);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  cam.position.set(0, 0, 14);
  const hemi = new THREE.HemisphereLight(0xfff1dd, 0x4a3b8a, 1.0);
  const key = new THREE.DirectionalLight(0xffffff, 1.0);
  key.position.set(-4, 6, 8); // light from the top left
  scene.add(hemi, key);

  const brand = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue("--color-brand-500").trim() || "#5b4bdb");
  const geo = new THREE.BoxGeometry(0.55, 0.8, 0.14);
  const side = new THREE.MeshStandardMaterial({ color: 0xf2ead6, roughness: 0.9 });
  const spine = new THREE.MeshStandardMaterial({ color: brand.clone().multiplyScalar(0.55), roughness: 0.7 });
  const textures = [];
  const mats = [side, spine];
  const books = [];
  // the covers on the page (the same pictures the visitor sees), the first six distinct ones
  const urls = [];
  document.querySelectorAll("main img").forEach((im) => {
    const u = im.currentSrc || im.src;
    if (u && /cover|books?\//i.test(u) && !urls.includes(u) && im.naturalWidth > 40) urls.push(u);
  });
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");
  SPOTS.forEach((sp, i) => {
    const front = new THREE.MeshStandardMaterial({ color: brand.clone().offsetHSL((i - 2) * 0.05, -0.1, 0.02), roughness: 0.6 });
    mats.push(front);
    const b = new THREE.Mesh(geo, [side, spine, side, side, front, spine]);
    b.scale.setScalar(sp.s);
    b.userData = { sp, s: 0.18 + (i % 3) * 0.07, o: i * 1.7, front };
    books.push(b);
    scene.add(b);
    const u = urls[i];
    b.visible = false; // a book only shows once its cover picture is in (no blank colored boxes); no picture, no book
    if (u)
      loader.load(
        u,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 4;
          const a = tex.image.width / tex.image.height;
          const target = 0.55 / 0.8;
          if (a > target) {
            tex.repeat.x = target / a;
            tex.offset.x = (1 - tex.repeat.x) / 2;
          } else {
            tex.repeat.y = a / target;
            tex.offset.y = (1 - tex.repeat.y) / 2;
          }
          textures.push(tex);
          front.map = tex;
          front.color.set(0xffffff);
          front.needsUpdate = true;
          b.visible = true;
          kick();
        },
        undefined,
        () => {},
      );
  });

  function look() {
    const l = LOOKS[document.documentElement.dataset.theme3d] || LOOKS.orbit;
    hemi.color.set(l.light);
    hemi.groundColor.set(l.ground);
    key.intensity = l.key;
    mats.forEach((m) => {
      m.roughness = l.rough;
      m.metalness = l.metal;
    });
    kick();
  }
  const themeMo = new MutationObserver(look);
  themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme3d"] });

  const place = () => {
    const t = Math.tan((cam.fov * Math.PI) / 360);
    for (const b of books) {
      const { sp } = b.userData;
      const d = cam.position.z - sp.z;
      b.userData.x = sp.x * t * d * cam.aspect;
      b.userData.y = sp.y * t * d;
    }
  };
  const resize = () => {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    place();
    kick();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(hero);

  // the scene leans toward the pointer: the camera slides and turns a little
  let mx = 0;
  let my = 0;
  let cx = 0;
  let cy = 0;
  const onMove = (e) => {
    const r = hero.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    kick();
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const t0 = performance.now();
  let raf = 0;
  let visible = true;
  function frame() {
    raf = 0;
    if (!visible || document.hidden) return;
    const t = (performance.now() - t0) / 1000;
    cx += (mx - cx) * 0.06;
    cy += (my - cy) * 0.06;
    cam.position.x = cx * 1.6;
    cam.position.y = -cy * 0.9;
    cam.lookAt(0, 0, -4);
    for (const b of books) {
      const u = b.userData;
      b.position.set(u.x + Math.sin(t * u.s + u.o) * 0.25, u.y + Math.sin(t * u.s * 1.3 + u.o) * 0.45, u.sp.z);
      // books keep facing the viewer and sway, so you can read the covers
      b.rotation.y = -0.45 + Math.sin(t * u.s + u.o) * 0.55 + cx * 0.3;
      b.rotation.x = Math.sin(t * u.s * 0.8 + u.o) * 0.16 - cy * 0.15;
      b.rotation.z = Math.sin(t * u.s * 0.6 + u.o) * 0.05;
    }
    renderer.render(scene, cam);
    raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const io = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    kick();
  });
  io.observe(hero);
  document.addEventListener("visibilitychange", kick);
  look();
  resize();
  kick();

  return function stop() {
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    themeMo.disconnect();
    window.removeEventListener("pointermove", onMove);
    document.removeEventListener("visibilitychange", kick);
    geo.dispose();
    mats.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
    renderer.dispose();
    canvas.remove();
    hero.classList.remove("bq3d-hero");
  };
}
