// 3D Mode, Three.js side. Every book cover on the page (.cover with an <img>) becomes a real 3D book: a box with the cover
// image on the front, page edges, a spine and a soft shadow, lit and angled per 3D theme (orbit / shelf / holo / iso).
// One shared WebGL renderer draws each visible book on demand and copies the picture into a small canvas placed inside
// that cover, so scrolling, overlays (play buttons, badges) and layout stay exactly as in the DOM. The flat cover stays until
// the 3D picture is ready, then they cross-fade (CSS: data-three-ready). Covers near the first screen load their textures at once. A cover whose image
// cannot be used as a texture keeps the CSS tilt from three-d.css. Loaded only while 3D Mode is on (see Book3D.jsx).
import * as THREE from "three";

const PAD = 0.22; // the book may spill this fraction of the cover size on every side
const MAX = 0.3; // pointer tilt, radians (about 11 degrees from edge to edge)
const DEPTH = 0.2; // book thickness relative to its height
const LOOKS = {
  orbit: { rx: 0.09, ry: -0.4 },
  shelf: { rx: 0.02, ry: -0.36 },
  holo: { rx: 0.1, ry: -0.38 },
  iso: { rx: 0.22, ry: -0.55 },
};
const SELECTOR = '.cover:not([style*="transform"]):not([data-three-fail]):not([data-bq-no3d])';

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const radialShadow = () =>
  canvasTexture(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    r.addColorStop(0, "rgba(0,0,0,.55)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  });
const spineShade = () =>
  canvasTexture(64, 8, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, 0);
    l.addColorStop(0, "rgba(0,0,0,.45)");
    l.addColorStop(0.3, "rgba(255,255,255,.32)");
    l.addColorStop(0.65, "rgba(0,0,0,.14)");
    l.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
  });
const gloss = () =>
  canvasTexture(64, 64, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, h);
    l.addColorStop(0, "rgba(255,255,255,.22)");
    l.addColorStop(0.45, "rgba(255,255,255,0)");
    l.addColorStop(1, "rgba(0,0,0,.12)");
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
  });
const sheen = () =>
  canvasTexture(256, 4, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, 0);
    l.addColorStop(0, "rgba(120,220,255,0)");
    l.addColorStop(0.35, "rgba(120,220,255,.75)");
    l.addColorStop(0.55, "rgba(255,140,230,.7)");
    l.addColorStop(1, "rgba(255,140,230,0)");
    g.fillStyle = l;
    g.fillRect(0, 0, w, h);
  });
const pageLines = () =>
  canvasTexture(64, 8, (g, w, h) => {
    g.fillStyle = "#ece3cd";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(120,100,60,.28)";
    for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h);
  });

export function startBooks() {
  const glCanvas = document.createElement("canvas");
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true, premultipliedAlpha: true });
  } catch {
    return () => {};
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, (1 + 2 * PAD) / 2 / Math.tan(THREE.MathUtils.degToRad(14)));
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");

  const tex = { shadow: radialShadow(), spine: spineShade(), gloss: gloss(), sheen: sheen(), pages: pageLines() };
  tex.pages.wrapS = THREE.RepeatWrapping;
  tex.pages.repeat.set(10, 1);
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const items = new Map();
  const awake = new Set();
  let raf = 0;
  let stopped = false;
  let hovered = null;

  const basic = (props) => new THREE.MeshBasicMaterial({ toneMapped: false, ...props });
  const theme = () => (LOOKS[document.documentElement.dataset.theme3d] ? document.documentElement.dataset.theme3d : "orbit");

  function fail(item) {
    item.el.setAttribute("data-three-fail", "");
    item.io.disconnect();
    items.delete(item.el);
    awake.delete(item);
  }

  function decorate(item) {
    const name = theme();
    if (item.extras) {
      item.group.remove(item.extras);
      item.extras.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) {
          o.material.map && o.material.map !== tex.shadow && o.material.map !== tex.sheen && o.material.map.dispose?.();
          o.material.dispose();
        }
      });
    }
    const r = item.ratio;
    const z = DEPTH / 2;
    const ex = new THREE.Group();
    const plane = (w, h, mat, x, y, zz, order) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(x, y, zz);
      m.renderOrder = order;
      ex.add(m);
      return m;
    };
    // spine hinge and a soft gloss on the front, every theme
    plane(r * 0.1, 1, basic({ map: tex.spine, transparent: true, depthWrite: false }), -r / 2 + r * 0.05, 0, z + 0.002, 2);
    plane(r, 1, basic({ map: tex.gloss, transparent: true, depthWrite: false }), 0, 0, z + 0.003, 3);
    // soft contact shadow on the floor under the book, every theme (light from the top left, so it falls to the right)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.15, DEPTH * 3.4), basic({ map: tex.shadow, transparent: true, depthWrite: false, opacity: 0.5 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0.05, -0.505, 0.02);
    floor.renderOrder = 0;
    ex.add(floor);
    if (name === "shelf") {
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(r * 1.1, 0.03, DEPTH * 1.5), basic({ color: 0x8a5a2b }));
      ledge.position.set(0, -0.512, 0.02);
      ex.add(ledge);
    } else if (name === "holo") {
      const s = tex.sheen.clone();
      s.needsUpdate = true;
      s.wrapS = THREE.RepeatWrapping;
      s.repeat.set(0.6, 1);
      item.sheen = s;
      plane(r, 1, basic({ map: s, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4 }), 0, 0, z + 0.004, 4);
    } else if (name === "iso") {
      plane(r, 1, basic({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false }), 0.06, -0.06, -z - 0.02, 0);
    }
    if (name !== "holo") item.sheen = null;
    item.group.add(ex);
    item.extras = ex;
    item.theme = name;
  }

  function build(item, map) {
    const { el } = item;
    const w = el.clientWidth;
    const h = el.clientHeight;
    item.ratio = w && h ? w / h : 2 / 3;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    // object-fit: cover
    const ia = map.image.width / map.image.height;
    if (ia > item.ratio) {
      map.repeat.x = item.ratio / ia;
      map.offset.x = (1 - map.repeat.x) / 2;
    } else {
      map.repeat.y = ia / item.ratio;
      map.offset.y = (1 - map.repeat.y) / 2;
    }
    const pages = basic({ map: tex.pages });
    const plain = (c) => basic({ color: c });
    const body = new THREE.Mesh(new THREE.BoxGeometry(item.ratio, 1, DEPTH), [
      pages, // +x, the page edge on the right
      plain(0x2b3050), // -x, spine
      plain(0xf2ead6), // top
      plain(0xd8cdb4), // bottom
      basic({ map }), // +z, front cover
      plain(0x2b3050), // -z, back
    ]);
    item.group = new THREE.Group();
    item.group.add(body);
    item.body = body;
    item.map = map;
    const out = document.createElement("canvas");
    out.className = "bq3d-canvas";
    out.setAttribute("aria-hidden", "true");
    Object.assign(out.style, { position: "absolute", left: `${-PAD * 100}%`, top: `${-PAD * 100}%`, width: `${(1 + 2 * PAD) * 100}%`, height: `${(1 + 2 * PAD) * 100}%`, maxWidth: "none", maxHeight: "none", margin: "0", pointerEvents: "none" });
    el.prepend(out);
    item.out = out;
    item.ctx = out.getContext("2d");
    decorate(item);
    const look = LOOKS[item.theme];
    item.cur = { rx: look.rx, ry: look.ry, lift: 0 };
    item.ready = true;
    if (item.visible) {
      awake.add(item);
      kick();
    }
  }

  function load(item) {
    if (item.loading) return;
    item.loading = true;
    const img = item.el.querySelector("img");
    if (!img) return fail(item);
    const run = () => {
      const src = img.currentSrc || img.src;
      if (!src || img.naturalWidth < 20) return fail(item);
      loader.load(
        src,
        (map) => {
          if (stopped) return map.dispose();
          build(item, map);
        },
        undefined,
        () => fail(item),
      );
    };
    if (img.complete && img.naturalWidth) run();
    else {
      img.addEventListener("load", run, { once: true });
      img.addEventListener("error", () => fail(item), { once: true });
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const item = items.get(e.target);
        if (!item) continue;
        item.visible = e.isIntersecting;
        if (!item.visible) {
          awake.delete(item);
          continue;
        }
        if (!item.ready) load(item);
        else {
          awake.add(item);
          kick();
        }
      }
    },
    { rootMargin: "120px" },
  );

  function add(el) {
    if (items.has(el)) return;
    const item = { el, io, visible: false, ready: false, loading: false, px: null };
    items.set(el, item);
    io.observe(el);
  }
  const scan = () =>
    document.querySelectorAll(SELECTOR).forEach((el) => {
      add(el);
      // preload: start fetching the textures of covers on or just below the first screen, before they are "visible"
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 1.3 && r.bottom > -200) {
        const item = items.get(el);
        if (item && !item.ready) load(item);
      }
    });

  function draw(item) {
    const { el, out, ctx } = item;
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const k = 1 + 2 * PAD;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bw = Math.round(w * k * dpr);
    const bh = Math.round(h * k * dpr);
    if (out.width !== bw || out.height !== bh) {
      out.width = bw;
      out.height = bh;
    }
    if (glCanvas.width !== bw || glCanvas.height !== bh) renderer.setSize(bw, bh, false);
    camera.aspect = bw / bh;
    camera.updateProjectionMatrix();
    const { cur } = item;
    item.group.rotation.set(-cur.rx, cur.ry, 0);
    item.group.position.y = cur.lift;
    item.group.scale.setScalar(1 + cur.lift * 0.7);
    if (item.sheen) item.sheen.offset.x = 0.5 + cur.ry * 2.2;
    scene.add(item.group);
    renderer.render(scene, camera);
    scene.remove(item.group);
    ctx.clearRect(0, 0, bw, bh);
    ctx.drawImage(glCanvas, 0, 0);
    if (!item.shown) {
      // first picture is in: the flat cover cross-fades out (CSS) and this canvas fades in
      item.shown = true;
      el.setAttribute("data-three", "");
      requestAnimationFrame(() => el.setAttribute("data-three-ready", ""));
    }
  }

  function step(item) {
    if (item.theme !== theme()) decorate(item);
    const look = LOOKS[item.theme];
    const hover = item.el.matches(":hover");
    const t = { rx: look.rx, ry: look.ry, lift: 0 };
    if (hover) {
      t.rx = look.rx * 0.3;
      t.ry = look.ry * 0.3;
      t.lift = 0.08;
      if (item.px) {
        t.ry += item.px.x * MAX * 2;
        t.rx += -item.px.y * MAX * 2;
      }
    }
    const f = calm ? 1 : 0.2;
    let moving = false;
    for (const key of ["rx", "ry", "lift"]) {
      const d = t[key] - item.cur[key];
      if (Math.abs(d) > 0.0006) {
        item.cur[key] += d * f;
        moving = true;
      } else item.cur[key] = t[key];
    }
    draw(item);
    return moving || (hover && !!item.px);
  }

  function tick() {
    raf = 0;
    if (stopped || document.hidden) return;
    for (const item of [...awake]) {
      if (!item.ready || !item.visible || !item.el.isConnected) {
        awake.delete(item);
        continue;
      }
      if (!step(item)) awake.delete(item);
    }
    if (awake.size) raf = requestAnimationFrame(tick);
  }
  function kick() {
    if (!raf && !stopped) raf = requestAnimationFrame(tick);
  }

  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    const el = e.target instanceof Element ? e.target.closest(".cover[data-three]") : null;
    const item = el ? items.get(el) : null;
    if (hovered && hovered !== item) {
      hovered.px = null;
      awake.add(hovered);
    }
    hovered = item || null;
    if (item) {
      const r = el.getBoundingClientRect();
      item.px = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
      awake.add(item);
    }
    kick();
  };
  const onResize = () => {
    for (const item of items.values()) if (item.ready && item.visible) awake.add(item);
    kick();
  };
  const onThemeChange = () => {
    for (const item of items.values()) if (item.ready && item.visible) awake.add(item);
    kick();
  };

  let scanTimer = 0;
  const mo = new MutationObserver(() => {
    clearTimeout(scanTimer);
    scanTimer = setTimeout(scan, 150);
  });
  const themeMo = new MutationObserver(onThemeChange);
  themeMo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme3d"] });
  mo.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", kick);
  scan();

  return function stop() {
    stopped = true;
    cancelAnimationFrame(raf);
    clearTimeout(scanTimer);
    io.disconnect();
    mo.disconnect();
    themeMo.disconnect();
    document.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange", kick);
    for (const item of items.values()) {
      item.out?.remove();
      item.el.removeAttribute("data-three");
      item.el.removeAttribute("data-three-ready");
      item.map?.dispose();
      item.body?.geometry.dispose();
    }
    document.querySelectorAll("[data-three-fail]").forEach((n) => n.removeAttribute("data-three-fail"));
    Object.values(tex).forEach((t) => t.dispose());
    renderer.dispose();
    items.clear();
    awake.clear();
  };
}
