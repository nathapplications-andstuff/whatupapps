/* Shared rail catalog. THREE is only needed by build(). */
(function (root) {
  const KEY = "bouncy-rail-studio";
  const TYPES = [
    { id: "scroll", name: "Scroll rail", note: "Glass-faced maple, one continuous part with scrolled ends.", travel: "sized live", pop: "sized live", mass: "sized live" },
    { id: "z-spring", name: "Z-spring, 3 parts", note: "5160 leaf and two wide C-legs. No pivots.", travel: "42 cm", pop: "37 cm", mass: "77 kg" },
    { id: "parabolic", name: "Parabolic leaf", note: "One 5160 leaf on stands, camber so it can flatten.", travel: "38 cm", pop: "37 cm", mass: "118 kg" },
    { id: "c-coil", name: "C-coil", note: "C-shaped spring legs with car coils standing inside.", travel: "34 cm", pop: "34 cm", mass: "120 kg" },
    { id: "coil", name: "Coil spring", note: "Round tube on swing arms, car coils underneath.", travel: "34 cm", pop: "37 cm", mass: "130 kg" },
    { id: "one-piece", name: "One-piece coil", note: "One 5160 bar wound into a coil, the rail, and a coil. No welds.", travel: "18 cm", pop: "17 cm", mass: "125 kg" },
    { id: "conic", name: "Conic coil", note: "One 5160 bar wound Ø700 to Ø300, then the rail, then the other cone.", travel: "22 cm", pop: "21 cm", mass: "145 kg" },
    { id: "wheel-hub", name: "Wheel-hub", note: "Flat junkyard wheels as feet, coils on short levers.", travel: "34 cm", pop: "37 cm", mass: "145 kg" },
    { id: "wishbone", name: "Wishbone wheel-hub", note: "Each mag carries the height. The wishbone corners and the coil foot bolt to it, and a bracket stops the arm.", travel: "12 cm", pop: "14 cm", mass: "92 kg" },
    { id: "torsion", name: "Torsion bar", note: "Coil-rail arms, each turning a 5160 bar. Ø18 × 900 mm is the pop.", travel: "34 cm", pop: "38 cm", mass: "79 kg" },
    { id: "flex", name: "Flex unit", note: "Composite flex unit, the piece the studio repeats along a line.", travel: "12 cm", pop: "soft", mass: "per unit" }
  ];
  const LOOK = {
    scroll: { color: 0x7fb3a6, radius: 0.045, legs: "c" },
    "z-spring": { color: 0x3b434b, radius: 0.03, legs: "cwide" },
    parabolic: { color: 0x5c6770, radius: 0.018, legs: "post" },
    "c-coil": { color: 0x6d7c8a, radius: 0.038, legs: "c" },
    coil: { color: 0x9aa3ab, radius: 0.038, legs: "arm" },
    "one-piece": { color: 0x3b434b, radius: 0.017, legs: "coil" },
    conic: { color: 0x3b434b, radius: 0.017, legs: "coil" },
    "wheel-hub": { color: 0x9aa3ab, radius: 0.038, legs: "wheel" },
    wishbone: { color: 0x9aa3ab, radius: 0.030, legs: "wishbone" },
    torsion: { color: 0x8a5a3c, radius: 0.030, legs: "torsion" },
    flex: { color: null, radius: 0.06, legs: "c" }
  };

  function typeById(id) { return TYPES.find((t) => t.id === id) || TYPES[0]; }
  function look(id) { return LOOK[id] || LOOK.flex; }

  function fillSelect(select, extra) {
    const opts = (extra || []).concat(TYPES.map((t) => `<option value="${t.id}">${t.name}</option>`));
    select.innerHTML = opts.join("");
  }

  function saveStudio(data) {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }
  function loadStudio() {
    try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; }
  }

  function clearGroup(group) {
    while (group.children.length) {
      const o = group.children.pop();
      if (o.geometry) o.geometry.dispose();
    }
  }
  function add(group, geo, mat) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    if (mat && mat.name) m.userData = { part: mat.name };
    group.add(m);
    return m;
  }
  const PARTS = [
    { key: "glass", label: "Glass face" },
    { key: "wood", label: "Wood" },
    { key: "cap", label: "Grind cap" },
    { key: "steel", label: "Steel" },
    { key: "dark", label: "Frame" },
    { key: "coil", label: "Coil" },
    { key: "pu", label: "Urethane" },
    { key: "clamp", label: "Hardware" },
    { key: "bronze", label: "Bronze" }
  ];
  const RAIL_COLOR = {
    scroll: "glass",
    "z-spring": "steel",
    parabolic: "steel",
    "c-coil": "steel",
    coil: "steel",
    "one-piece": "steel",
    conic: "steel",
    "wheel-hub": "steel",
    wishbone: "steel",
    torsion: "steel",
    flex: "glass"
  };
  function kitMats(group) {
    if (!group.userData.kitMats) {
      const make = (name, opts) => {
        const mat = new THREE.MeshStandardMaterial(opts);
        mat.name = name;
        return mat;
      };
      group.userData.kitMats = {
        steel: make("steel", { color: 0x3b434b, roughness: 0.45, metalness: 0.6, side: THREE.DoubleSide }),
        dark: make("dark", { color: 0x2a2d31, roughness: 0.7, metalness: 0.3 }),
        coil: make("coil", { color: 0x2f6f9f, roughness: 0.4, metalness: 0.5 }),
        glass: make("glass", { color: 0x7fb3a6, roughness: 0.35, metalness: 0.05, side: THREE.DoubleSide }),
        wood: make("wood", { color: 0xc9975c, roughness: 0.7, side: THREE.DoubleSide }),
        cap: make("cap", { color: 0xf1efe9, roughness: 0.5, side: THREE.DoubleSide }),
        pu: make("pu", { color: 0xd9a521, roughness: 0.8 }),
        clamp: make("clamp", { color: 0xd1561b, roughness: 0.5, metalness: 0.3 }),
        bronze: make("bronze", { color: 0xc58f6a, roughness: 0.45, metalness: 0.35 })
      };
    }
    return group.userData.kitMats;
  }
  function ribbon(group, pts, mat) {
    const n = pts.length;
    const nr = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
      return [ty / l, -tx / l];
    });
    const V = (p, k, s, inn) => [p.x + nr[k][0] * (inn ? p.t : 0), p.y + nr[k][1] * (inn ? p.t : 0), s * p.w / 2];
    const arr = [];
    for (let i = 0; i < n - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      const a0 = V(p, i, -1, 0), a1 = V(p, i, 1, 0), b0 = V(q, i + 1, -1, 0), b1 = V(q, i + 1, 1, 0);
      const c0 = V(p, i, -1, 1), c1 = V(p, i, 1, 1), d0 = V(q, i + 1, -1, 1), d1 = V(q, i + 1, 1, 1);
      arr.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1, ...c0, ...d1, ...d0, ...c0, ...c1, ...d1, ...a1, ...b1, ...d1, ...a1, ...d1, ...c1, ...a0, ...c0, ...d0, ...a0, ...d0, ...b0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
    g.computeVertexNormals();
    add(group, g, mat);
  }

  function tubePath(group, pts, radius, mat, tubular) {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, p.z || 0)));
    add(group, new THREE.TubeGeometry(curve, Math.max(8, pts.length), radius, tubular || 10, false), mat);
  }
  function boxAt(group, sx, sy, sz, mat, x, y, z) {
    const m = add(group, new THREE.BoxGeometry(sx, sy, sz), mat);
    m.position.set(x, y, z);
    return m;
  }
  function cyl(group, r, len, mat, x, y, z, axis) {
    const m = add(group, new THREE.CylinderGeometry(r, r, len, 18), mat);
    if (axis === "x") m.rotation.z = Math.PI / 2;
    if (axis === "z") m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    return m;
  }
  function barBetween(group, ax, ay, az, bx, by, bz, hy, hz, mat) {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.hypot(dx, dy, dz) || 0.001;
    const m = add(group, new THREE.BoxGeometry(len, hy, hz), mat);
    m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
    return m;
  }
  function helixY(group, cx, cz, y0, y1, radius, wire, turns, mat) {
    const n = Math.max(28, Math.round(Math.abs(turns) * 14));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(cx + Math.cos(a) * radius, y0 + (y1 - y0) * t, cz + Math.sin(a) * radius));
    }
    add(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, wire, 6, false), mat);
  }
  const DEG = Math.PI / 180;

  /* Same mesh as New files/Z-Spring Rail 3-Part.html: taper leaf, R250 C-legs, T-feet, corner clamps. */
  function buildZ(group, f) {
    const L = 3, RW = 0.06, RWC = 0.06, TC = 0.025, TE = 0.008, LW = 0.3, LWMIN = 0.15, TFW = 0.45, TFL = 0.1, LT = 0.008, A = 0.3, RB = 0.25, TRAV = 0.3, SQ = 0.12;
    const mat = kitMats(group).steel, cl = kitMats(group).clamp;
    const sag = TRAV * f, yEnd = 2 * (RB - SQ * f / 2) + LT, rail = [];
    for (let i = 0; i <= 120; i++) {
      const x = -L / 2 + (i / 120) * L;
      const u = 1 - Math.abs(x) / (L / 2);
      const t = Math.max(TE, TC * Math.sqrt(Math.max(0, 1 - Math.abs(x) / (L / 2))));
      rail.push({ x, y: yEnd - sag * (1 - (2 * x / L) ** 2), w: RW + (RWC - RW) * u, t });
    }
    ribbon(group, rail, mat);
    [-1, 1].forEach((side) => {
      const x0 = side * L / 2, r = RB - SQ * f / 2, yTop = 2 * r + LT, pts = [], dmax = A + RB;
      const push = (x, y) => {
        const d = Math.abs(x - x0), foot = y < LT + 0.03 && d < TFL + 1e-6;
        pts.push({ x, y, w: foot ? TFW : Math.max(LWMIN, LW * d / dmax), t: LT });
      };
      for (let i = 0; i <= 14; i++) push(x0 + side * A * i / 14, yTop);
      const cx = x0 + side * A, cy = yTop - r;
      for (let i = 1; i <= 24; i++) {
        const ang = Math.PI / 2 - (i / 24) * Math.PI;
        push(cx + side * Math.cos(ang) * r, cy + Math.sin(ang) * r);
      }
      for (let i = 1; i <= 14; i++) {
        const xx = cx - side * A * i / 14;
        if (Math.abs(xx - x0) < TFL && Math.abs(xx - x0) > TFL - A / 14) push(x0 + side * (TFL + 0.002), yTop - 2 * r);
        push(xx, yTop - 2 * r);
      }
      ribbon(group, pts, mat);
      [0.014, -0.022].forEach((dy) => {
        const c = add(group, new THREE.BoxGeometry(0.1, 0.012, LW + 0.04), cl);
        c.position.set(x0 + side * 0.03, yTop + dy, 0);
        c.scale.z = (LWMIN + 0.04) / (LW + 0.04);
      });
    });
  }

  /* FR-PL1: 80 mm leaf, eyes 3.0 m apart at 450, camber 150, shackle stand, 1.2 m sleds, tie bar. */
  function buildLeaf(group, f) {
    const M = kitMats(group), EH = 0.45, C = 0.15 - 0.382 * f;
    const thick = (d) => Math.max(0.010, 0.020 * Math.sqrt(Math.max(0, d) / 1.5));
    const pts = [];
    for (let i = 0; i <= 90; i++) {
      const u = -1.47 + 2.94 * i / 90;
      const x = u - 0.048 * f * (u + 1.5) / 3;
      pts.push({ x, y: EH + C * (1 - (u / 1.5) ** 2), w: 0.08, t: thick(1.5 - Math.abs(u)) });
    }
    ribbon(group, pts, M.steel);
    const eyes = [
      { x: -1.5, y: EH },
      { x: 1.5 - 0.048 * f, y: EH + C * (1 - 1) }
    ];
    eyes.forEach((e) => {
      const eye = add(group, new THREE.TorusGeometry(0.021, 0.008, 8, 18), M.steel);
      eye.position.set(e.x, e.y, 0);
      cyl(group, 0.01, 0.14, M.pu, e.x, e.y, 0, "z");
    });
    [{ x: -1.5, top: 0.42 }, { x: 1.437, top: 0.314 }].forEach((s) => {
      boxAt(group, 0.10, s.top - 0.108, 0.10, M.dark, s.x, (s.top + 0.108) / 2, 0);
      boxAt(group, 0.40, 0.012, 0.40, M.dark, s.x, 0.096, 0);
      [-0.16, 0.16].forEach((dx) => {
        boxAt(group, 0.04, 0.08, 1.20, M.dark, s.x + dx, 0.05, 0);
        [-0.52, 0.52].forEach((z) => boxAt(group, 0.10, 0.015, 0.14, M.pu, s.x + dx, 0.008, z));
      });
    });
    const e = eyes[1];
    [-0.055, 0.055].forEach((z) => barBetween(group, e.x, e.y, z, 1.437, 0.314, z, 0.010, 0.050, M.dark));
    cyl(group, 0.01, 0.16, M.clamp, 1.437, 0.314, 0, "z");
    boxAt(group, 2.58, 0.08, 0.04, M.dark, -0.03, 0.05, 0);
  }

  /* FR-CL1: 5160 C-leg 5 × 300, R175, stiffener, rocking saddle, 2″ sch 80 pipe, row-A coils, outriggers. */
  function buildCCoil(group, f) {
    const M = kitMats(group);
    const RUN = 0.60, R = 0.175, T = 0.005, YB = 0.0425, YT = YB + 2 * R, AU = RUN + R, AY = YB + R, CLAMP = 1.30, WID = 0.30;
    const th = f * 24 * DEG;
    const rot = (u, y) => {
      const x = u - AU, yy = y - AY, c = Math.cos(th), s = Math.sin(th);
      return [AU + x * c - yy * s, AY + x * s + yy * c];
    };
    const pinY = YT + T / 2 + 0.025;
    const pipeC = pinY + 0.065 + 0.012 + 0.003 + 0.03015 - 0.315 * f;
    [-1, 1].forEach((side) => {
      const pts = [];
      const place = (u, y) => pts.push({ x: side * (CLAMP + u), y, w: WID, t: T });
      for (let i = 0; i <= 18; i++) {
        const u = -0.04 + (RUN + 0.04) * i / 18;
        const p = rot(u, YT);
        place(p[0], p[1]);
      }
      for (let i = 1; i < 28; i++) {
        const ph = Math.PI * i / 28;
        const u = RUN + R * Math.sin(ph), y = AY + R * Math.cos(ph);
        const p = ph < Math.PI / 2 ? rot(u, y) : [u, y];
        place(p[0], p[1]);
      }
      for (let i = 0; i <= 16; i++) place(RUN - (RUN - 0.04) * i / 16, YB);
      ribbon(group, pts, M.steel);
      const a = rot(-0.02, YT + 0.028), b = rot(0.62, YT + 0.028);
      barBetween(group, side * (CLAMP + a[0]), a[1], 0, side * (CLAMP + b[0]), b[1], 0, 0.050, 0.10, M.dark);
      const pn = rot(0, pinY);
      const px = side * (CLAMP + pn[0]);
      cyl(group, 0.0125, 0.16, M.clamp, px, pn[1], 0, "z");
      boxAt(group, 0.12, 0.012, 0.14, M.dark, px, pn[1] + 0.045, 0);
      boxAt(group, 0.09, 0.08, 0.012, M.dark, px, pn[1] + 0.09, 0.055);
      boxAt(group, 0.09, 0.08, 0.012, M.dark, px, pn[1] + 0.09, -0.055);
      const seat = AU - 0.20;
      const cup = rot(seat, YT - 0.012);
      [-0.075, 0.075].forEach((z) => helixY(group, side * (CLAMP + seat), z, YB + 0.02, Math.max(YB + 0.08, cup[1]), 0.055, 0.011, 6, M.coil));
      boxAt(group, 0.08, 0.13, 0.08, M.pu, side * (CLAMP + 0.30), 0.065, 0);
      [0.10, 0.55].forEach((u) => boxAt(group, 0.08, 0.04, 1.20, M.dark, side * (CLAMP + u), 0.02, 0));
    });
    cyl(group, 0.03015, 2.90, M.steel, 0, pipeC, 0, "x");
  }

  /* FR-OP1: one Ø34 bar. Coils Ø500 × 4.5 turns, centers 2.6 m apart, rail axis 314 mm. */
  function onePiecePose(f) {
    const y0 = 0.314;
    const coil = (4000 / (2 * 26.5)) / 1000 * f;
    const mid = coil + (4000 / 37.1) / 1000 * f;
    return { y0, yEnd: y0 - coil, yMid: y0 - mid, half: 1.3, coilR: 0.25, wire: 0.017 };
  }
  function buildOnePiece(group, f) {
    const M = kitMats(group);
    const pose = onePiecePose(f);
    [-1, 1].forEach((side) => {
      const x = side * pose.half;
      const n = 72;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const a = t * 4.5 * Math.PI * 2 * side;
        const pig = Math.max(0, (t - 0.9) / 0.1);
        const r = pose.coilR * (1 - pig);
        pts.push(new THREE.Vector3(x + Math.cos(a) * r, 0.04 + (pose.yEnd - 0.04) * t, Math.sin(a) * r));
      }
      add(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, pose.wire, 6, false), M.steel);
      boxAt(group, 0.08, 0.04, 1.2, M.dark, x, 0.02, 0);
      boxAt(group, 0.12, 0.006, 1.16, M.pu, x, 0.043, 0);
      [-0.36, 0, 0.36].forEach((z) => boxAt(group, 0.05, 0.016, 0.04, M.clamp, x, 0.052, z));
    });
    const rail = [];
    for (let i = 0; i <= 32; i++) {
      const u = -1 + 2 * i / 32;
      rail.push({ x: u * pose.half, y: pose.yMid + (pose.yEnd - pose.yMid) * u * u, z: 0 });
    }
    tubePath(group, rail, pose.wire, M.steel);
  }

  /* FR-CN1: one Ø34 bar. Cones Ø700 to Ø300 × 5 turns, centers 2.6 m, rail axis 253 mm. */
  function conicPose(f) {
    const y0 = 0.253;
    const coil = (4000 / (2 * 18.3)) / 1000 * f;
    const mid = coil + (4000 / 37.1) / 1000 * f;
    return { y0, yEnd: y0 - coil, yMid: y0 - mid, half: 1.3, baseR: 0.35, topR: 0.15, wire: 0.017 };
  }
  function buildConic(group, f) {
    const M = kitMats(group);
    const pose = conicPose(f);
    [-1, 1].forEach((side) => {
      const x = side * pose.half;
      const n = 80;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const a = t * 5 * Math.PI * 2 * side;
        const pig = Math.max(0, (t - 0.9) / 0.1);
        const r = (pose.baseR + (pose.topR - pose.baseR) * t) * (1 - pig);
        pts.push(new THREE.Vector3(x + Math.cos(a) * r, 0.04 + (pose.yEnd - 0.04) * t, Math.sin(a) * r));
      }
      add(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, pose.wire, 6, false), M.steel);
      boxAt(group, 0.08, 0.04, 1.2, M.dark, x, 0.02, 0);
      boxAt(group, 0.12, 0.006, 1.16, M.pu, x, 0.043, 0);
      [-0.36, 0, 0.36].forEach((z) => boxAt(group, 0.05, 0.016, 0.04, M.clamp, x, 0.052, z));
    });
    const rail = [];
    for (let i = 0; i <= 32; i++) {
      const u = -1 + 2 * i / 32;
      rail.push({ x: u * pose.half, y: pose.yMid + (pose.yEnd - pose.yMid) * u * u, z: 0 });
    }
    tubePath(group, rail, pose.wire, M.steel);
  }

  /* Coil spring drawing: Ø76.1 × 6.3 rail, parallel 450 mm arms at 27°, pivots 300 mm high and 3000 apart, perch B. */
  function coilArm(f) {
    const py = 0.30, L = 0.45, s0 = Math.sin(27 * DEG);
    const ty = py + L * s0 - 0.335 * f;
    const th = Math.asin(Math.max(-0.95, Math.min(0.95, (ty - py) / L)));
    return { py, L, ty, th };
  }
  function buildCoil(group, f) {
    const M = kitMats(group), arm = coilArm(f);
    [-0.55, 0.55].forEach((z) => boxAt(group, 4.10, 0.04, 0.05, M.dark, 0.20, 0.02, z));
    [-1.7, 0.2, 1.9].forEach((x) => boxAt(group, 0.05, 0.04, 1.20, M.dark, x, 0.02, 0));
    [-1, 1].forEach((side) => {
      const px = side * 1.5;
      const tx = px + arm.L * Math.cos(arm.th);
      boxAt(group, 0.08, arm.py - 0.04, 0.08, M.dark, px, arm.py / 2 + 0.02, 0);
      barBetween(group, px, arm.py, 0, tx, arm.ty, 0, 0.04, 0.06, M.steel);
      cyl(group, 0.0125, 0.12, M.clamp, px, arm.py, 0, "z");
      cyl(group, 0.010, 0.10, M.clamp, tx, arm.ty, 0, "z");
      const perch = 0.184;
      const cx = px + perch * Math.cos(arm.th), cy = arm.py + perch * Math.sin(arm.th);
      helixY(group, cx, 0, 0.06, Math.max(0.12, cy - 0.02), 0.055, 0.012, 6, M.coil);
      boxAt(group, 0.16, 0.02, 0.16, M.dark, cx, 0.05, 0);
      boxAt(group, 0.06, 0.08, 0.08, M.pu, px + 0.28, 0.08, 0);
    });
    cyl(group, 0.038, 3.20, M.steel, 0.40, arm.ty + 0.050, 0, "x");
  }

  /* FR-WH1: flat tyres Ø630 × 240, knuckle plate, 450 mm lever, pivot 300 high, 2″ rail, tie pipe. */
  function hubArm(side, f) {
    const py = 0.30, L = 0.45, s0 = Math.sin(27 * DEG);
    const ty = py + L * s0 - 0.335 * f;
    const th = Math.asin(Math.max(-0.95, Math.min(0.95, (ty - py) / L)));
    const px = side * 1.701;
    return { px, py, tx: px - side * L * Math.cos(th), ty, th };
  }
  function buildWheel(group, f) {
    const M = kitMats(group);
    [-1, 1].forEach((side) => {
      const a = hubArm(side, f), hx = side * 1.931;
      cyl(group, 0.318, 0.24, M.dark, hx, 0.12, 0, "y");
      cyl(group, 0.215, 0.16, M.steel, hx, 0.12, 0, "y");
      boxAt(group, 0.28, 0.012, 0.22, M.dark, hx, 0.252, 0);
      boxAt(group, 0.06, 0.05, 0.06, M.dark, a.px, 0.278, 0);
      barBetween(group, a.px, a.py, 0, a.tx, a.ty, 0, 0.04, 0.06, M.steel);
      cyl(group, 0.0125, 0.10, M.clamp, a.px, a.py, 0, "z");
      cyl(group, 0.010, 0.08, M.clamp, a.tx, a.ty + 0.025, 0, "y");
      const perch = 0.184;
      const cx = a.px - side * perch * Math.cos(a.th), cy = a.py + perch * Math.sin(a.th);
      helixY(group, cx, 0, 0.06, Math.max(0.14, cy - 0.02), 0.055, 0.012, 6, M.coil);
      boxAt(group, 0.16, 0.02, 0.16, M.dark, cx, 0.05, 0);
      boxAt(group, 0.04, 0.20, 0.04, M.dark, a.px - side * 0.15, 0.40, 0);
      boxAt(group, 0.08, 0.12, 0.08, M.pu, a.px - side * 0.33, 0.10, 0);
    });
    const A = hubArm(-1, f), B = hubArm(1, f);
    cyl(group, 0.030, Math.abs(B.tx - A.tx) + 0.04, M.steel, (A.tx + B.tx) / 2, A.ty + 0.050, 0, "x");
    cyl(group, 0.025, 2.70, M.dark, 0, 0.055, 0, "x");
  }

  /* FR-WH2: mounts sit on the mag face. Knuckles 2 m apart, pipe locked on the left bore. */
  function wishbonePose(f) {
    const arm = 0.43, py = 0.225, th0 = 27 * DEG, travel = 0.118 * f;
    const s = Math.sin(th0) - travel / arm;
    const th = Math.asin(Math.max(-0.95, Math.min(0.95, s)));
    const reach = arm * Math.cos(th);
    const reach0 = arm * Math.cos(th0);
    const halfPivot = 1 + reach0;
    const tipY = py + arm * Math.sin(th);
    return { arm, py, th, th0, reach, reach0, halfPivot, tipY, pipeY: tipY + 0.036 };
  }
  function buildWishbone(group, f) {
    const M = kitMats(group), pose = wishbonePose(f), spread = 0.13;
    const ends = [-1, 1].map((side) => {
      const pivot = side * pose.halfPivot;
      return { side, pivot, tipX: pivot - side * pose.reach, wheel: pivot - side * 0.125 };
    });
    const left = ends[0];
    const pipeX = left.tipX + 1;
    cyl(group, 0.03015, 3, M.steel, pipeX, pose.pipeY, 0, "x");
    ends.forEach((e) => {
      cyl(group, 0.315, 0.225, M.dark, e.wheel, 0.1125, 0, "y");
      cyl(group, 0.20, 0.02, M.steel, e.wheel, 0.215, 0, "y");
      [-spread, spread].forEach((z) => {
        cyl(group, 0.014, 0.03, M.clamp, e.pivot, pose.py - 0.01, z, "y");
        cyl(group, 0.016, 0.04, M.clamp, e.pivot, pose.py, z, "z");
        barBetween(group, e.pivot, pose.py, z, e.tipX, pose.tipY, 0, 0.022, 0.016, M.steel);
      });
      cyl(group, 0.046, 0.08, M.steel, e.tipX, pose.pipeY, 0, "x");
      barBetween(group, e.tipX, pose.pipeY, 0, e.tipX, pose.tipY, 0, 0.018, 0.018, M.steel);
      const restTipX = e.pivot - e.side * pose.reach0;
      const restTipY = pose.py + pose.arm * Math.sin(pose.th0);
      const lift = 0.012;
      const at = (t, z) => ({
        x: e.pivot + (restTipX - e.pivot) * t,
        y: pose.py + (restTipY - pose.py) * t + lift,
        z: z * (1 - t),
      });
      const mid = at(0.5, spread);
      cyl(group, 0.012, 0.02, M.clamp, mid.x, pose.py - 0.005, 0, "y");
      barBetween(group, mid.x, pose.py, 0, mid.x, mid.y, 0, 0.016, 0.016, M.bronze);
      [-spread, spread].forEach((z) => {
        const a = at(0.4, z);
        const b = at(0.6, z);
        barBetween(group, a.x, a.y, a.z, b.x, b.y, b.z, 0.02, 0.05, M.bronze);
      });
      barBetween(group, mid.x, mid.y, -mid.z, mid.x, mid.y, mid.z, 0.012, 0.02, M.bronze);
      const restLocal = 0.65 * pose.reach0;
      const nowLocal = 0.65 * pose.arm * Math.cos(pose.th);
      const restX = e.pivot - e.side * restLocal;
      const perchX = e.pivot - e.side * nowLocal;
      const seatY = pose.py;
      const perchY = pose.py + 0.65 * pose.arm * Math.sin(pose.th);
      cyl(group, 0.04, 0.016, M.clamp, restX, seatY - 0.004, 0, "y");
      barBetween(group, restX, seatY, 0, perchX, Math.max(seatY + 0.04, perchY), 0, 0.02, 0.02, M.steel);
      helixY(group, (restX + perchX) / 2, 0, seatY, Math.max(seatY + 0.05, perchY), 0.048, 0.008, 6, M.coil);
    });
    cyl(group, 0.006, 0.11, M.clamp, left.tipX, pose.pipeY, 0, "z");
  }

  /* FR-TB1: coil-rail arms at 27°. The Ø18 × 900 mm bar runs outboard of each pivot.
     The pipe is the 2 m span, so it drops between the posts instead of through them. */
  function torsionPose(f) {
    const arm = 0.45, py = 0.30, th0 = 27 * DEG, hang = 0.08;
    const phi = 44.4 * DEG * f;
    const th = th0 - phi;
    const reach = arm * Math.cos(th);
    const reach0 = arm * Math.cos(th0);
    const tipY = py + arm * Math.sin(th);
    const pivotX = 1 + reach0;
    const leftPin = -pivotX + reach;
    return { arm, py, th, reach, reach0, tipY, pivotX, pipeY: tipY + hang, pipeX: leftPin + 1 };
  }
  function buildTorsion(group, f) {
    const M = kitMats(group), pose = torsionPose(f), pipeR = 0.03015;
    boxAt(group, pose.pivotX * 2 - 0.3, 0.03, 0.03, M.dark, 0, 0.035, 0);
    [-1, 1].forEach((side) => {
      const pivot = side * pose.pivotX;
      const tipX = pivot - side * pose.reach;
      const anchor = pivot + side * 0.90;
      boxAt(group, 1.15, 0.016, 0.25, M.dark, (pivot + anchor) / 2, 0.02, 0);
      boxAt(group, 0.04, 0.04, 1.2, M.dark, pivot, 0.04, 0);
      boxAt(group, 0.06, 0.26, 0.06, M.dark, pivot, 0.17, 0);
      boxAt(group, 0.05, pose.py - 0.04, 0.05, M.dark, anchor, pose.py / 2, 0);
      cyl(group, 0.009, 0.90, M.bronze, (anchor + pivot) / 2, pose.py, 0, "x");
      cyl(group, 0.014, 0.05, M.steel, pivot, pose.py, 0, "x");
      boxAt(group, 0.06, 0.06, 0.06, M.clamp, anchor, pose.py, 0);
      const arm = barBetween(group, pivot, pose.py, 0, tipX, pose.tipY, 0, 0.032, 0.028, M.steel);
      Object.assign(arm.userData, { role: "arm", x0: pivot, y0: pose.py, x1: tipX, y1: pose.tipY });
      cyl(group, 0.012, 0.05, M.clamp, tipX, pose.tipY, 0, "z");
      const lugH = pose.pipeY - pipeR - pose.tipY;
      boxAt(group, 0.028, lugH, 0.018, M.dark, tipX, pose.tipY + lugH / 2, 0);
    });
    cyl(group, pipeR, 2, M.steel, pose.pipeX, pose.pipeY, 0, "x");
  }

  /* One flex unit: Ø61 grind tube, two formed C strips, urethane feet. */
  function buildFlex(group, f) {
    const M = kitMats(group), y = 0.45 - 0.12 * f, R = 0.12;
    cyl(group, 0.0305, 3.0, M.glass, 0, y, 0, "x");
    [-1, 1].forEach((side) => {
      const x0 = side * 1.15, pts = [];
      for (let i = 0; i <= 10; i++) pts.push({ x: x0 + side * 0.22 * i / 10, y, w: 0.15, t: 0.008 });
      const cx = x0 + side * 0.22, cy = y - R;
      for (let i = 1; i <= 16; i++) {
        const a = Math.PI / 2 - i / 16 * Math.PI;
        pts.push({ x: cx + side * Math.cos(a) * R, y: cy + Math.sin(a) * R, w: 0.15, t: 0.008 });
      }
      for (let i = 1; i <= 8; i++) pts.push({ x: cx - side * 0.18 * i / 8, y: y - 2 * R, w: 0.15, t: 0.008 });
      ribbon(group, pts, M.steel);
      boxAt(group, 0.22, 0.03, 0.22, M.pu, x0 + side * 0.04, 0.015, 0);
    });
  }

  /* Same scroll body as the Rail 3D page: glass faces, maple edges, grind cap, urethane pads. */
  const SCROLL_K = 135.8e6, SCROLL_EPS = 0.006, SCROLL_EK = SCROLL_K / SCROLL_EPS;
  const SCROLL_TMIN = 0.006, SCROLL_RHO = 1240, SCROLL_MARGIN = 0.08, SCROLL_N = 5;
  function scrollBeam(F, L, bc, be, s, n = 300) {
    let d = 0, vol = 0;
    const prof = [];
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n * L / 2, b = be + (bc - be) * x / (L / 2), M = F * x / 2;
      const c = Math.max(SCROLL_TMIN / 2, Math.sqrt(M / (SCROLL_K * b))) * s;
      d += M / (SCROLL_EK * b * c * c * c) * x * (L / 2 / n);
      vol += b * 2 * c * (L / 2 / n);
      prof.push([x, 2 * c]);
    }
    return { d, vol: 2 * vol, prof };
  }
  function scrollSpec(input) {
    const src = input || {};
    const D = src.D == null ? 0.5 : +src.D;
    const L = src.L == null ? 3 : +src.L;
    const bc = src.bc == null ? 0.06 : +src.bc;
    const be = src.be == null ? 0.3 : +src.be;
    const lb = src.lb == null ? 180 : +src.lb;
    const F = SCROLL_N * lb * 0.4536 * 9.81;
    let s = 1, r = scrollBeam(F, L, bc, be, 1);
    const tgt = D - SCROLL_MARGIN;
    if (r.d > tgt) {
      let lo = 1, hi = 4;
      for (let k = 0; k < 36; k++) {
        const m = (lo + hi) / 2;
        if (scrollBeam(F, L, bc, be, m).d > tgt) lo = m;
        else hi = m;
      }
      s = hi;
      r = scrollBeam(F, L, bc, be, s);
    }
    const te = SCROLL_TMIN * s, tc = r.prof[r.prof.length - 1][1];
    const V = r.vol + 2 * be * te * Math.PI * D;
    return { D, L, bc, be, lb, te, tc, trav: r.d, prof: r.prof, pop: r.d * (0.5 * 0.75 * SCROLL_N - 1), mass: V * SCROLL_RHO };
  }
  let cachedScroll = null;
  function defaultScrollSpec() {
    if (!cachedScroll) cachedScroll = scrollSpec();
    return cachedScroll;
  }
  function scrollCenterline(spec, sag) {
    const { D, L, bc, be, te, prof } = spec, R = D / 2, pts = [];
    const tAt = (ax) => {
      const x = L / 2 - Math.min(Math.abs(ax), L / 2);
      const i = Math.min(prof.length - 1, Math.max(0, Math.round(x / (L / 2) * prof.length - 0.5)));
      return prof[i][1];
    };
    const scroll = (cx, dir, rev) => {
      const arr = [];
      for (let a = 0; a <= Math.PI * 2.1 + 1e-6; a += 0.05) {
        const rr = R * (a <= Math.PI ? 1 : 1 - 0.35 * (a - Math.PI) / Math.PI);
        const th = Math.PI / 2 - dir * a;
        arr.push({ x: cx + Math.cos(th) * rr, y: R + Math.sin(th) * rr, w: be, t: te });
      }
      return rev ? arr.reverse() : arr;
    };
    pts.push(...scroll(-L / 2, -1, true));
    for (let i = 1; i < 120; i++) {
      const x = -L / 2 + (i / 120) * L, u = 1 - Math.abs(x) / (L / 2);
      pts.push({ x, y: D - sag * (1 - (2 * x / L) ** 2), w: be + (bc - be) * u, t: tAt(x) });
    }
    pts.push(...scroll(L / 2, 1, false));
    return pts;
  }
  function buildScroll(group, f, spec) {
    const M = kitMats(group), sag = spec.trav * f, pts = scrollCenterline(spec, sag), n = pts.length;
    const nrm = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      const tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
      return [ty / l, -tx / l];
    });
    const V = (p, k, side, inner) => {
      const o = inner ? p.t : 0;
      return [p.x + nrm[k][0] * o, p.y + nrm[k][1] * o, side * p.w / 2];
    };
    const outer = [], inner = [], sides = [];
    for (let i = 0; i < n - 1; i++) {
      const p = pts[i], q = pts[i + 1];
      const a0 = V(p, i, -1, 0), a1 = V(p, i, 1, 0), b0 = V(q, i + 1, -1, 0), b1 = V(q, i + 1, 1, 0);
      const c0 = V(p, i, -1, 1), c1 = V(p, i, 1, 1), d0 = V(q, i + 1, -1, 1), d1 = V(q, i + 1, 1, 1);
      outer.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1);
      inner.push(...c0, ...d1, ...d0, ...c0, ...c1, ...d1);
      sides.push(...a1, ...b1, ...d1, ...a1, ...d1, ...c1, ...a0, ...c0, ...d0, ...a0, ...d0, ...b0);
    }
    const mk = (arr, mat) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      g.computeVertexNormals();
      add(group, g, mat);
    };
    mk(outer, M.glass);
    mk(inner, M.glass);
    mk(sides, M.wood);
    if (spec.cap !== false) {
      const seg = 0.25, start = -spec.L / 2 + 0.3, end = spec.L / 2 - 0.3;
      for (let x = start; x < end - 0.05; x += seg + 0.006) {
        const xm = x + seg / 2, y = spec.D - sag * (1 - (2 * xm / spec.L) ** 2), slope = sag * 8 * xm / (spec.L * spec.L);
        const g = new THREE.CylinderGeometry(spec.bc * 0.5, spec.bc * 0.5, seg, 24, 1, false, 0, Math.PI);
        g.rotateZ(Math.PI / 2);
        const c = add(group, g, M.cap);
        c.position.set(xm, y, 0);
        c.rotation.z = Math.atan(slope);
      }
    }
    [-spec.L / 2, spec.L / 2].forEach((x) => {
      const m = add(group, new THREE.BoxGeometry(0.12, 0.012, spec.be * 0.95), M.pu);
      m.position.set(x, 0.006, 0);
    });
  }

  /* Catalog figures at the scroll defaults: 3 m, 50 cm, 60 mm rail, 300 mm foot, 180 lb. */
  const DESIGN = {
    "z-spring": { travel: 0.42, pop: 0.37, mass: 77, centre: 0.025, end: 0.008 },
    parabolic: { travel: 0.38, pop: 0.37, mass: 118, centre: 0.020, end: 0.010 },
    "c-coil": { travel: 0.34, pop: 0.34, mass: 120, centre: 0.060, end: 0.060 },
    coil: { travel: 0.34, pop: 0.37, mass: 130, centre: 0.076, end: 0.076 },
    "one-piece": { travel: 0.183, pop: 0.17, mass: 125, centre: 0.034, end: 0.034 },
    conic: { travel: 0.217, pop: 0.21, mass: 145, centre: 0.034, end: 0.034 },
    "wheel-hub": { travel: 0.34, pop: 0.37, mass: 145, centre: 0.060, end: 0.060 },
    wishbone: { travel: 0.12, pop: 0.14, mass: 92, centre: 0.060, end: 0.060 },
    torsion: { travel: 0.34, pop: 0.38, mass: 79, centre: 0.018, end: 0.060 },
    flex: { travel: 0.12, pop: null, mass: null, centre: 0.061, end: 0.008 }
  };

  function metrics(id, spec) {
    const s = spec || defaultScrollSpec();
    if (id === "scroll") {
      return {
        travel: s.trav, pop: s.pop, centre: s.tc, end: s.te, mass: s.mass,
        scale: { x: 1, y: 1, z: 1 }, loadK: 1, heightK: 1, popText: null, massText: null
      };
    }
    const base = DESIGN[id] || DESIGN.flex;
    const spanK = s.L / 3;
    const heightK = s.D / 0.5;
    const widthK = ((s.bc / 0.06) + (s.be / 0.3)) / 2;
    const riderK = (s.lb == null ? 180 : +s.lb) / 180;
    const travel = Math.min(s.D * 0.9, base.travel * spanK * heightK * riderK);
    const pop = base.pop == null ? null : Math.min(s.D * 0.9, base.pop * spanK * heightK * riderK);
    return {
      travel,
      pop,
      centre: base.centre * heightK,
      end: base.end * heightK,
      mass: base.mass == null ? null : base.mass * spanK * heightK * widthK,
      scale: { x: spanK, y: heightK, z: widthK },
      loadK: riderK,
      heightK,
      popText: base.pop == null ? "soft" : null,
      massText: base.mass == null ? "per unit" : null
    };
  }

  function build(group, id, f, spec) {
    clearGroup(group);
    if (group.scale && typeof group.scale.set === "function") group.scale.set(1, 1, 1);
    const sized = spec || defaultScrollSpec();
    const met = metrics(id, sized);
    const raw = +f || 0;
    const load = id === "scroll" ? raw : Math.max(0, Math.min(1, raw * met.loadK));
    if (id === "scroll") buildScroll(group, load, sized);
    else if (id === "z-spring") buildZ(group, load);
    else if (id === "parabolic") buildLeaf(group, load);
    else if (id === "c-coil") buildCCoil(group, load);
    else if (id === "coil") buildCoil(group, load);
    else if (id === "one-piece") buildOnePiece(group, load);
    else if (id === "conic") buildConic(group, load);
    else if (id === "wheel-hub") buildWheel(group, load);
    else if (id === "wishbone") buildWishbone(group, load);
    else if (id === "torsion") buildTorsion(group, load);
    else if (id === "flex") buildFlex(group, load);
    if (id !== "scroll" && group.scale && typeof group.scale.set === "function") {
      group.scale.set(met.scale.x, met.scale.y, met.scale.z);
    }
  }

  /* Point on the grind surface that the studio lays onto each drawn bay. */
  function mount(id) {
    if (id === "scroll") return { x: 0, y: defaultScrollSpec().D, z: 0 };
    if (id === "z-spring") return { x: 0, y: 2 * 0.25 + 0.008, z: 0 };
    if (id === "parabolic") return { x: 0, y: 0.45 + 0.15, z: 0 };
    if (id === "c-coil") {
      const YT = 0.0425 + 2 * 0.175, pinY = YT + 0.005 / 2 + 0.025;
      return { x: 0, y: pinY + 0.065 + 0.012 + 0.003 + 0.03015 + 0.03015, z: 0 };
    }
    if (id === "coil") {
      const arm = coilArm(0);
      return { x: 0.4, y: arm.ty + 0.088, z: 0 };
    }
    if (id === "one-piece") {
      const pose = onePiecePose(0);
      return { x: 0, y: pose.yMid + pose.wire, z: 0 };
    }
    if (id === "conic") {
      const pose = conicPose(0);
      return { x: 0, y: pose.yMid + pose.wire, z: 0 };
    }
    if (id === "wheel-hub") return { x: 0, y: hubArm(-1, 0).ty + 0.08, z: 0 };
    if (id === "wishbone") return { x: 0, y: wishbonePose(0).pipeY + 0.03015, z: 0 };
    if (id === "torsion") return { x: 0, y: torsionPose(0).pipeY + 0.03015, z: 0 };
    return { x: 0, y: 0.45 + 0.0305, z: 0 };
  }

  /* Side-view polyline in metres for the GIF. x from the left, y is the grind height. */
  function profile(id, f) {
    const n = 60;
    const pts = [];
    const pushLine = (x0, x1, fn) => { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; pts.push({ x, y: fn(x) }); } };
    if (id === "z-spring") {
      const r = 0.25 - 0.06 * f, yEnd = 2 * r + 0.008, sag = 0.3 * f;
      pushLine(-1.5, 1.5, (x) => yEnd - sag * (1 - (x / 1.5) ** 2));
    } else if (id === "parabolic") {
      const camber = 0.15 - 0.382 * f;
      pushLine(-1.5, 1.5, (x) => 0.45 + camber * (1 - (x / 1.5) ** 2));
    } else if (id === "c-coil") {
      const y = 0.560 - 0.335 * f;
      pushLine(-1.45, 1.45, () => y);
    } else if (id === "coil") {
      const top = coilArm(f).ty + 0.088;
      pushLine(-1.6, 1.6, () => top);
    } else if (id === "one-piece") {
      const pose = onePiecePose(f);
      pushLine(-pose.half, pose.half, (x) => {
        const u = x / pose.half;
        return pose.yMid + (pose.yEnd - pose.yMid) * u * u + pose.wire;
      });
    } else if (id === "conic") {
      const pose = conicPose(f);
      pushLine(-pose.half, pose.half, (x) => {
        const u = x / pose.half;
        return pose.yMid + (pose.yEnd - pose.yMid) * u * u + pose.wire;
      });
    } else if (id === "wheel-hub") {
      const top = hubArm(-1, f).ty + 0.080;
      pushLine(-1.3, 1.3, () => top);
    } else if (id === "wishbone") {
      const top = wishbonePose(f).pipeY + 0.030;
      pushLine(-1.5, 1.5, () => top);
    } else if (id === "torsion") {
      const top = torsionPose(f).pipeY + 0.03015;
      pushLine(-1.5, 1.5, () => top);
    } else if (id === "scroll") {
      const D = 0.5, sag = 0.2 * f;
      pushLine(-1.5, 1.5, (x) => D - sag * (1 - (x / 1.5) ** 2));
    } else {
      const y = 0.5 - 0.12 * f;
      pushLine(-1.5, 1.5, () => y);
    }
    const travel = id === "flex" ? 0.12 : id === "wishbone" ? 0.118 : id === "torsion" ? torsionPose(0).pipeY - torsionPose(1).pipeY : id === "one-piece" ? onePiecePose(0).yMid - onePiecePose(1).yMid : id === "conic" ? conicPose(0).yMid - conicPose(1).yMid : id === "scroll" ? 0.2 : id === "parabolic" ? 0.38 : id === "z-spring" ? 0.3 : 0.34;
    return { points: pts, travel };
  }

  function studioProfile(saved) {
    const pts = (saved && saved.points) || [];
    if (pts.length < 2) return null;
    let run = 0;
    const out = [{ x: 0, y: pts[0].y + (saved.railH || 0.35) }];
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i].x - pts[i - 1].x, dz = (pts[i].z || 0) - (pts[i - 1].z || 0);
      run += Math.hypot(dx, dz);
      out.push({ x: run, y: pts[i].y + (saved.railH || 0.35) });
    }
    return { points: out, travel: 0.12 };
  }

  function frame(id) {
    return {
      "z-spring": { span: 4.2, y: 0.28 },
      parabolic: { span: 4.2, y: 0.32 },
      "c-coil": { span: 4.6, y: 0.30 },
      coil: { span: 4.8, y: 0.32 },
      "one-piece": { span: 3.8, y: 0.22 },
      conic: { span: 4.0, y: 0.2 },
      "wheel-hub": { span: 5.2, y: 0.24 },
      wishbone: { span: 4.6, y: 0.30 },
      torsion: { span: 5.6, y: 0.36 },
      flex: { span: 3.6, y: 0.28 }
    }[id] || { span: 4.4, y: 0.32 };
  }

  /* Distance that fits a part of this radius in the current view. */
  function viewFitDistance(radius, fovDeg, aspect) {
    const r = Math.max(0.02, +radius || 0);
    const fov = ((+fovDeg > 0 ? +fovDeg : 35) * Math.PI) / 180;
    const a = +aspect > 0 ? +aspect : 1;
    const halfV = fov / 2;
    const halfH = Math.atan(Math.tan(halfV) * a);
    const half = Math.min(halfV, halfH);
    return Math.max((r / Math.sin(half)) * 1.25, 0.18);
  }

  function partFrame(camPos, lookAt, center, radius, fovDeg, aspect) {
    const cam = camPos || { x: 0, y: 1, z: 1 };
    const look = lookAt || { x: 0, y: 0, z: 0 };
    const c = center || { x: 0, y: 0, z: 0 };
    let dx = (+cam.x || 0) - (+look.x || 0);
    let dy = (+cam.y || 0) - (+look.y || 0);
    let dz = (+cam.z || 0) - (+look.z || 0);
    let len = Math.hypot(dx, dy, dz);
    if (len < 1e-6) {
      dx = 0.9;
      dy = 0.55;
      dz = 1;
      len = Math.hypot(dx, dy, dz);
    }
    const dist = viewFitDistance(radius, fovDeg, aspect);
    const s = dist / len;
    return {
      target: { x: +c.x || 0, y: +c.y || 0, z: +c.z || 0 },
      position: {
        x: (+c.x || 0) + dx * s,
        y: (+c.y || 0) + dy * s,
        z: (+c.z || 0) + dz * s
      }
    };
  }

  /* Zoom when the part is not already filling the view. Clicking it again steps back. */
  function focusChoice(cameraPos, target, center, radius, fovDeg, aspect) {
    if (!center) return "reset";
    if (!cameraPos || !target) return "zoom";
    const gap = Math.hypot((+target.x || 0) - (+center.x || 0), (+target.y || 0) - (+center.y || 0), (+target.z || 0) - (+center.z || 0));
    const dist = Math.hypot((+cameraPos.x || 0) - (+target.x || 0), (+cameraPos.y || 0) - (+target.y || 0), (+cameraPos.z || 0) - (+target.z || 0));
    const fit = viewFitDistance(radius, fovDeg, aspect);
    const aimed = gap <= Math.max(0.05, (+radius || 0.05) * 0.45);
    const close = dist <= fit * 1.15;
    return aimed && close ? "reset" : "zoom";
  }

  function partLabel(mesh) {
    const key = (mesh && mesh.userData && mesh.userData.part) || (mesh && mesh.material && mesh.material.name) || "";
    const item = PARTS.find((p) => p.key === key);
    return item ? item.label : "Part";
  }

  function meshBounds(object) {
    if (!object || typeof THREE === "undefined" || !THREE.Box3) return null;
    const box = new THREE.Box3().setFromObject(object);
    if (!box || box.isEmpty()) return null;
    const center = box.getCenter(new THREE.Vector3());
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    return { center: { x: center.x, y: center.y, z: center.z }, radius: Math.max((sphere && sphere.radius) || 0, 0.02) };
  }

  function glideView(camera, controls) {
    let anim = null;
    const nowMs = () => (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now());
    const vec = (v) => new THREE.Vector3(+v.x || 0, +v.y || 0, +v.z || 0);
    function to(frame) {
      const toT = vec(frame.target);
      const toP = vec(frame.position);
      let still = false;
      try { still = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
      if (still) {
        controls.target.copy(toT);
        camera.position.copy(toP);
        anim = null;
        return;
      }
      anim = { fromT: controls.target.clone(), fromP: camera.position.clone(), toT, toP, t0: nowMs() };
    }
    function tick(time) {
      if (!anim) return;
      const t = time == null ? nowMs() : time;
      const k = Math.min(1, Math.max(0, (t - anim.t0) / 420));
      const e = 1 - (1 - k) * (1 - k) * (1 - k);
      controls.target.lerpVectors(anim.fromT, anim.toT, e);
      camera.position.lerpVectors(anim.fromP, anim.toP, e);
      if (k >= 1) anim = null;
    }
    function cancel() { anim = null; }
    return { to, tick, cancel };
  }

  /* Click a part to frame it. A drag still orbits. Click that part again, or empty space, to step back. */
  function bindPartZoom(opts) {
    const dom = opts.dom;
    const camera = opts.camera;
    const controls = opts.controls;
    const root = opts.root;
    const glide = glideView(camera, controls);
    const hint = opts.hint || null;
    const hintRest = hint ? hint.textContent : "";
    let pointer = null;
    let saved = null;
    function allow() { return !opts.allow || opts.allow(); }
    function showRest() { if (hint) hint.textContent = hintRest; }
    function showZoom(mesh) {
      if (!hint) return;
      const name = partLabel(mesh);
      hint.textContent = name === "Part" ? "Looking close · click again to step back" : "Looking at " + name + " · click again to step back";
    }
    function release() {
      glide.cancel();
      saved = null;
    }
    function reset() {
      release();
      showRest();
      if (opts.onReset) opts.onReset();
    }
    function zoom(mesh, frame) {
      if (!saved) {
        saved = {
          target: { x: controls.target.x, y: controls.target.y, z: controls.target.z },
          position: { x: camera.position.x, y: camera.position.y, z: camera.position.z }
        };
      }
      glide.to(frame);
      showZoom(mesh);
      if (opts.onZoom) opts.onZoom();
    }
    function clickAt(clientX, clientY) {
      if (!allow()) return "skip";
      const rect = dom.getBoundingClientRect();
      const w = rect.width || 1;
      const h = rect.height || 1;
      const ndc = new THREE.Vector2(((clientX - rect.left) / w) * 2 - 1, -((clientY - rect.top) / h) * 2 + 1);
      const ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObject(root, true).filter((hit) => {
        const mesh = hit.object;
        if (!mesh || !mesh.isMesh) return false;
        if (opts.pick && !opts.pick(mesh)) return false;
        return true;
      });
      if (!hits.length) {
        if (opts.emptyResets === false || !saved) return "miss";
        reset();
        return "reset";
      }
      const mesh = hits[0].object;
      const bounds = meshBounds(mesh);
      if (!bounds) return "miss";
      const choice = focusChoice(camera.position, controls.target, bounds.center, bounds.radius, camera.fov, camera.aspect);
      if (choice === "reset") {
        if (saved && !opts.onReset) {
          const back = saved;
          glide.cancel();
          saved = null;
          showRest();
          glide.to(back);
        } else reset();
        return "reset";
      }
      zoom(mesh, partFrame(camera.position, controls.target, bounds.center, bounds.radius, camera.fov, camera.aspect));
      return "zoom";
    }
    function onDown(event) {
      if (event.button != null && event.button !== 0) return;
      pointer = { x: event.clientX, y: event.clientY, id: event.pointerId };
    }
    function onUp(event) {
      if (!pointer) return;
      if (event.pointerId != null && pointer.id != null && event.pointerId !== pointer.id) return;
      const moved = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
      pointer = null;
      if (event.button != null && event.button !== 0) return;
      if (moved > 6) return;
      clickAt(event.clientX, event.clientY);
    }
    dom.addEventListener("pointerdown", onDown);
    dom.addEventListener("pointerup", onUp);
    return { tick: glide.tick, cancel: glide.cancel, release, clickAt };
  }

  root.RailKit = { KEY, TYPES, PARTS, RAIL_COLOR, look, typeById, fillSelect, saveStudio, loadStudio, build, clearGroup, profile, studioProfile, frame, scrollSpec, metrics, mount, viewFitDistance, partFrame, focusChoice, partLabel, meshBounds, bindPartZoom };
})(typeof globalThis !== "undefined" ? globalThis : this);
