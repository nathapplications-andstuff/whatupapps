/* Main page: scroll-rail ride, prices, GIF, and the studio preview. */
(function () {
  const $ = (id) => document.getElementById(id);
  const GIF_W = 1280;
  const GIF_H = 720;
  const FRAMES = 24;

  let playing = true;
  try { playing = !matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  let renderer = null;
  let scene = null;
  let cam = null;
  let ctl = null;
  let part = null;
  let rider = null;
  let riderTex = null;
  let spec = null;
  let sizeMet = null;
  let photo = null;
  let photoUrl = "";
  let bgTexture = null;
  let gifBlob = null;
  let gifUrl = "";
  let capturing = false;
  let grabTarget = null;
  let shown = -1;
  let started = 0;
  let railId = "scroll";
  let showCap = true;
  let lastT = 0.42;
  let colorSig = "";
  let partZoom = null;
  const partColor = {};
  const PREF_KEY = "bouncy-rail-ride";

  function setStatus(text) {
    const el = $("rideStatus");
    if (el) el.textContent = text;
  }

  function browserStore() {
    return {
      get: (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } },
      set: (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} },
      remove: (key) => { try { localStorage.removeItem(key); } catch (e) {} }
    };
  }

  function fillPrices() {
    document.querySelectorAll("[data-rail]").forEach((el) => {
      const quote = PriceKit.quote(el.getAttribute("data-rail"));
      if (quote) el.textContent = PriceKit.money(quote.sell);
    });
  }

  function css(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#eef1f3";
  }

  function paintPause() {
    const btn = $("pauseRide");
    btn.textContent = playing ? "Pause" : "Bounce";
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
  }

  const RIDER_H = 1.15;
  const SAMPLE_RIDER = "reference/rider-cutout.png";
  let defaultRider = true;

  function refreshRider() {
    if (!riderTex || !rider) return;
    const canvas = riderTex.image;
    const blackout = defaultRider || $("blackout").checked;
    if (photo) {
      const iw = photo.naturalWidth || photo.width;
      const ih = photo.naturalHeight || photo.height;
      canvas.width = iw;
      canvas.height = ih;
      rider.scale.set(RIDER_H * iw / ih, RIDER_H, 1);
    } else {
      canvas.width = 210;
      canvas.height = 360;
      rider.scale.set(RIDER_H * 210 / 360, RIDER_H, 1);
    }
    RiderKit.paintRider(canvas.getContext("2d"), canvas.width, canvas.height, photo, blackout);
    riderTex.needsUpdate = true;
  }

  function isHex(value) {
    return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
  }

  function readSpec() {
    spec = RailKit.scrollSpec({
      D: +$("rideD").value,
      L: +$("rideL").value,
      bc: +$("rideBc").value / 1000,
      be: +$("rideBe").value / 1000,
      lb: +$("rideM").value
    });
    spec.cap = showCap;
    sizeMet = RailKit.metrics(railId, spec);
    $("rideDOut").textContent = (spec.D * 100).toFixed(0) + " cm";
    $("rideLOut").textContent = spec.L.toFixed(1) + " m";
    $("rideBcOut").textContent = Math.round(spec.bc * 1000) + " mm";
    $("rideBeOut").textContent = Math.round(spec.be * 1000) + " mm";
    $("rideMOut").textContent = $("rideM").value + " lb";
    $("readTravel").textContent = (sizeMet.travel * 100).toFixed(0) + " cm";
    $("readPop").textContent = sizeMet.popText || ((sizeMet.pop * 100).toFixed(0) + " cm");
    $("readCentre").textContent = (sizeMet.centre * 1000).toFixed(1) + " mm";
    $("readScroll").textContent = (sizeMet.end * 1000).toFixed(1) + " mm";
    $("readMass").textContent = sizeMet.massText || (sizeMet.mass.toFixed(1) + " kg");
  }

  function showKind() {
    railId = $("rideKind").value || "scroll";
    const scroll = railId === "scroll";
    document.querySelectorAll("#ridePrefs [data-scroll]").forEach((el) => { el.hidden = !scroll; });
    $("rideDLabel").textContent = scroll ? "Scroll height" : "Height";
    $("rideBeLabel").textContent = scroll ? "Scroll width" : "Foot width";
    $("readScrollLabel").textContent = scroll ? "Scroll thickness" : "End thickness";
    const info = RailKit.typeById(railId);
    $("rideKindNote").textContent = scroll
      ? "Glass-faced maple, one continuous part, sized for the selected rider."
      : info.note;
    const view = $("rideView");
    if (view) view.setAttribute("aria-label", info.name + " with a rider bouncing");
  }

  function savePrefs() {
    browserStore().set(PREF_KEY, JSON.stringify({
      kind: railId,
      D: +$("rideD").value,
      L: +$("rideL").value,
      bc: +$("rideBc").value,
      be: +$("rideBe").value,
      m: +$("rideM").value,
      cap: showCap,
      colors: partColor
    }));
  }

  function restorePrefs() {
    let saved = null;
    try { saved = JSON.parse(browserStore().get(PREF_KEY) || "null"); } catch (e) {}
    const query = new URLSearchParams(location.search).get("rail");
    if (saved) {
      if (saved.D != null) $("rideD").value = saved.D;
      if (saved.L != null) $("rideL").value = saved.L;
      if (saved.bc != null) $("rideBc").value = saved.bc;
      if (saved.be != null) $("rideBe").value = saved.be;
      if (saved.m != null) $("rideM").value = saved.m;
      if (saved.cap != null) showCap = !!saved.cap;
      if (saved.colors) {
        Object.keys(saved.colors).forEach((key) => {
          if (isHex(saved.colors[key])) partColor[key] = saved.colors[key];
        });
      }
      if (RailKit.TYPES.some((type) => type.id === saved.kind)) $("rideKind").value = saved.kind;
    }
    if (RailKit.TYPES.some((type) => type.id === query)) $("rideKind").value = query;
    $("grindCap").setAttribute("aria-pressed", String(showCap));
  }

  function usedPartKeys() {
    const keys = [];
    if (!part) return keys;
    part.traverse((obj) => {
      const name = obj.material && obj.material.name;
      if (name && keys.indexOf(name) < 0) keys.push(name);
    });
    return keys;
  }

  function applyStoredColors() {
    const mats = part && part.userData.kitMats;
    if (!mats) return;
    Object.keys(partColor).forEach((key) => {
      const mat = mats[key];
      if (mat && mat.color && typeof mat.color.set === "function" && isHex(partColor[key])) mat.color.set(partColor[key]);
    });
  }

  function renderColorControls() {
    const host = $("partColors");
    if (!host || !part || !part.userData.kitMats) return;
    const used = usedPartKeys();
    const railKey = RailKit.RAIL_COLOR[railId] || "steel";
    host.replaceChildren();
    const heading = document.createElement("p");
    heading.className = "note";
    heading.textContent = "Rail and part colors";
    host.appendChild(heading);
    RailKit.PARTS.forEach((item) => {
      if (used.indexOf(item.key) < 0) return;
      const mat = part.userData.kitMats[item.key];
      const label = document.createElement("label");
      label.className = "swatch";
      const name = document.createElement("span");
      name.textContent = item.key === railKey ? "Rail · " + item.label : item.label;
      const input = document.createElement("input");
      input.type = "color";
      input.dataset.part = item.key;
      input.setAttribute("aria-label", name.textContent);
      const current = partColor[item.key] || (mat && mat.color && mat.color.getHexString ? "#" + mat.color.getHexString() : "#888888");
      input.value = isHex(current) ? current : "#888888";
      input.addEventListener("input", () => {
        partColor[item.key] = input.value;
        if (mat && mat.color && typeof mat.color.set === "function") mat.color.set(input.value);
        savePrefs();
      });
      label.append(name, input);
      host.appendChild(label);
    });
  }

  function scrollSag(f) {
    const travel = RailKit.profile("scroll", 1).travel;
    return travel * f;
  }

  function placeRider(f, hop) {
    const lift = hop || 0;
    if (railId === "scroll") {
      const capLift = spec.cap !== false ? spec.bc * 0.5 : 0;
      rider.position.set(0, spec.D - scrollSag(f) + capLift + lift, 0);
      return;
    }
    const met = sizeMet || RailKit.metrics(railId, spec);
    const spot = RailKit.mount(railId);
    const load = Math.max(0, Math.min(1, f * met.loadK));
    const travel = RailKit.profile(railId, 1).travel;
    rider.position.set(
      spot.x * met.scale.x,
      spot.y * met.scale.y - travel * load * met.scale.y + lift * met.heightK,
      (spot.z || 0) * met.scale.z
    );
  }

  function rebuild(f) {
    if (!part) return;
    if (railId === "scroll") {
      spec.cap = showCap;
      const sag = scrollSag(f);
      RailKit.build(part, "scroll", spec.trav ? sag / spec.trav : 0, spec);
    } else {
      RailKit.build(part, railId, f, spec);
    }
    applyStoredColors();
    const sig = railId + ":" + usedPartKeys().join(",");
    if (sig !== colorSig) {
      colorSig = sig;
      renderColorControls();
    }
  }

  function syncLoad(f) {
    const slider = $("rideLoad");
    if (!slider || document.activeElement === slider) return;
    const pct = Math.round(f * 100);
    slider.value = String(pct);
    $("rideLoadOut").textContent = pct + " %";
  }

  function holdLoad() {
    const f = Math.max(0, Math.min(1, (+$("rideLoad").value || 0) / 100));
    shown = f;
    rebuild(f);
    placeRider(f, 0);
    $("rideLoadOut").textContent = Math.round(f * 100) + " %";
  }

  function fitView(dir) {
    if (partZoom) partZoom.release();
    if (!cam || !ctl || !spec) return;
    const scroll = railId === "scroll";
    const met = sizeMet || RailKit.metrics(railId, spec);
    const base = RailKit.frame(railId);
    const fr = scroll ? { span: spec.L + spec.D, y: spec.D * 0.5 } : { span: base.span * met.scale.x, y: base.y * met.scale.y };
    const d = dir === "top" ? [0, 1, 0.001] : dir === "side" ? [0, 0.42, 1] : [0.9, 0.62, 1];
    const v = new THREE.Vector3(...d).normalize().multiplyScalar(Math.max(fr.span, 3.2) * 1.85);
    ctl.target.set(0, fr.y + 1.05, 0);
    cam.position.copy(ctl.target).add(v);
    const on = { side: "viewSide", top: "viewTop", iso: "viewIso" };
    ["viewSide", "viewTop", "viewIso"].forEach((id) => $(id).setAttribute("aria-pressed", String(id === on[dir])));
  }

  function onSize() {
    readSpec();
    shown = -1;
    if (!playing) holdLoad();
    savePrefs();
  }

  function applyPose(t, exact) {
    lastT = t;
    const travel = railId === "scroll"
      ? RailKit.profile("scroll", 1).travel
      : RailKit.profile(railId, 1).travel;
    const pose = RiderKit.bouncePose(t, travel);
    if (exact || Math.abs(pose.f - shown) > 0.02) {
      shown = pose.f;
      rebuild(pose.f);
    }
    placeRider(pose.f, pose.hop);
    syncLoad(pose.f);
  }

  function applyTheme() {
    if (!scene) return;
    if (!bgTexture) scene.background = new THREE.Color(css("--bg"));
  }

  function loadImage(url, cross) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (cross) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("image"));
      img.src = url;
    });
  }

  async function usePhoto(url, label) {
    let image;
    let crossFailed = false;
    try {
      image = await loadImage(url, /^https?:/i.test(url));
    } catch (e) {
      try {
        image = await loadImage(url, false);
        crossFailed = true;
      } catch (err) {
        setStatus("That image did not load. Download it from the network, then use Upload a photo.");
        return;
      }
    }
    photo = image;
    if (photoUrl && photoUrl !== url) URL.revokeObjectURL(photoUrl);
    photoUrl = url.indexOf("blob:") === 0 ? url : "";
    defaultRider = url === SAMPLE_RIDER;
    const box = $("blackout");
    box.checked = defaultRider;
    box.disabled = defaultRider;
    refreshRider();
    if (defaultRider) setStatus("The default rider is on the rail, blacked out.");
    else if (crossFailed) setStatus(label + " is on the rail. If Create GIF fails, download the photo and use Upload a photo.");
    else setStatus(label + " is on the rail.");
  }

  function showSocialStep() {
    const who = AuthKit.session(browserStore());
    const allowed = AuthKit.canUseSocialPhoto(browserStore());
    $("loginForm").hidden = allowed;
    $("socialForm").hidden = !allowed;
    if (allowed && who) $("signedInName").textContent = who.name;
  }

  async function openSocial() {
    try { await AuthKit.pullSession(browserStore()); } catch (e) {}
    showSocialStep();
    $("loginError").textContent = "";
    $("socialDialog").showModal();
  }

  async function onLogin(event) {
    event.preventDefault();
    const result = await AuthKit.signInEmail(browserStore(), $("loginEmail").value, $("loginPass").value);
    if (!result.ok) {
      $("loginError").textContent = result.error;
      return;
    }
    $("loginError").textContent = "";
    $("loginPass").value = "";
    showSocialStep();
    document.dispatchEvent(new Event("bouncy-rail-session"));
  }

  async function onGoogle() {
    const result = await AuthKit.googleSignIn();
    if (!result.ok) {
      $("loginError").textContent = result.error;
      return;
    }
    location.assign(result.url);
  }

  function onSocial(event) {
    event.preventDefault();
    if (!AuthKit.canUseSocialPhoto(browserStore())) {
      showSocialStep();
      $("loginError").textContent = "Sign in before using a social photo.";
      return;
    }
    const file = $("socialFile").files && $("socialFile").files[0];
    const network = $("socialNetwork").value;
      if (file) {
      const url = URL.createObjectURL(file);
      usePhoto(url, "Your " + network + " photo").then(() => $("socialDialog").close());
      return;
    }
    const remote = $("socialUrl").value.trim();
    if (!remote) {
      setStatus("Paste an image address or choose a photo you saved.");
      return;
    }
    usePhoto(remote, "Your " + network + " photo").then(() => {
      if (photo) $("socialDialog").close();
    });
  }

  function onShare(event) {
    const btn = event.target.closest("[data-share]");
    if (!btn) return;
    if (!gifBlob) {
      setStatus("Create the GIF first.");
      return;
    }
    const id = btn.getAttribute("data-share");
    if (id === "device") {
      shareFile().then((shared) => {
        if (!shared) setStatus("This browser cannot attach the file. Use Save GIF to this device, then post bouncy-rail.gif.");
      });
      return;
    }
    const target = ShareKit.shareTarget(id, {
      url: ShareKit.pageUrl(location.href),
      text: ShareKit.caption
    });
    if (!target) return;
    if (target.file) {
      shareFile().then((shared) => {
        if (!shared) setStatus("Save the GIF, then attach bouncy-rail.gif in " + target.name + ".");
      });
      return;
    }
    window.open(target.href, "_blank", "noopener,noreferrer");
    setStatus("Opened " + target.name + ". Attach the saved GIF if that post should play the animation.");
  }

  async function shareFile() {
    const file = new File([gifBlob], "bouncy-rail.gif", { type: "image/gif" });
    if (!navigator.share || !navigator.canShare || !navigator.canShare({ files: [file] })) return false;
    try {
      await navigator.share({ files: [file], title: "Bouncy Rail", text: ShareKit.caption });
      setStatus("Share sheet opened with bouncy-rail.gif.");
      return true;
    } catch (e) {
      if (e && e.name === "AbortError") return true;
      return false;
    }
  }

  function saveGif() {
    if (!gifBlob) return;
    const a = document.createElement("a");
    const url = URL.createObjectURL(gifBlob);
    a.href = url;
    a.download = "bouncy-rail.gif";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2500);
    setStatus("Saving bouncy-rail.gif to this device.");
  }

  async function makeGif() {
    if (!renderer) {
      setStatus("The 3D view is not available, so there is no GIF to make.");
      return;
    }
    $("makeGif").disabled = true;
    setStatus("Drawing frames…");
    capturing = true;
    const prevSize = renderer.getSize(new THREE.Vector2());
    const prevRatio = renderer.getPixelRatio();
    const prevAspect = cam.aspect;
    renderer.setPixelRatio(1);
    renderer.setSize(GIF_W, GIF_H, false);
    cam.aspect = GIF_W / GIF_H;
    cam.updateProjectionMatrix();
    if (!grabTarget || grabTarget.width !== GIF_W || grabTarget.height !== GIF_H) {
      if (grabTarget) grabTarget.dispose();
      grabTarget = new THREE.WebGLRenderTarget(GIF_W, GIF_H);
    }
    const frames = [];
    const pixels = new Uint8Array(GIF_W * GIF_H * 4);
    let failed = false;
    try {
      for (let i = 0; i < FRAMES; i++) {
        applyPose(i / (FRAMES - 1), true);
        ctl.update();
        renderer.setRenderTarget(grabTarget);
        renderer.render(scene, cam);
        renderer.readRenderTargetPixels(grabTarget, 0, 0, GIF_W, GIF_H, pixels);
        frames.push(GifKit.flipRows(pixels, GIF_W, GIF_H));
      }
    } catch (e) {
      failed = true;
      setStatus("This photo cannot be read into a GIF. Download it and use Upload a photo.");
    } finally {
      renderer.setRenderTarget(null);
      renderer.setPixelRatio(prevRatio);
      renderer.setSize(prevSize.x, prevSize.y, false);
      cam.aspect = prevAspect;
      cam.updateProjectionMatrix();
    }
    if (failed) {
      capturing = false;
      $("makeGif").disabled = false;
      return;
    }
    setStatus("Encoding the GIF…");
    await new Promise((resolve) => setTimeout(resolve, 20));
    const bytes = GifKit.encodeGif(frames, GIF_W, GIF_H, 6);
    gifBlob = new Blob([bytes], { type: "image/gif" });
    if (gifUrl) URL.revokeObjectURL(gifUrl);
    gifUrl = URL.createObjectURL(gifBlob);
    const result = $("gifResult");
    result.src = gifUrl;
    result.hidden = false;
    $("saveGif").disabled = false;
    $("shareBar").hidden = false;
    setStatus("GIF ready. Save it to this device, or share it.");
    $("makeGif").disabled = false;
    capturing = false;
    shown = -1;
  }

  function wire() {
    $("pauseRide").addEventListener("click", () => {
      playing = !playing;
      if (playing) started = performance.now();
      paintPause();
    });
    $("uploadBtn").addEventListener("click", () => $("photoFile").click());
    $("photoFile").addEventListener("change", () => {
      const file = $("photoFile").files && $("photoFile").files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      usePhoto(url, "Your photo");
    });
    $("socialBtn").addEventListener("click", openSocial);
    $("loginForm").addEventListener("submit", onLogin);
    $("loginGoogle").addEventListener("click", onGoogle);
    $("socialForm").addEventListener("submit", onSocial);
    $("logoutBtn").addEventListener("click", () => {
      AuthKit.signOutServer(browserStore()).then(() => {
        showSocialStep();
        document.dispatchEvent(new Event("bouncy-rail-session"));
        setStatus("Signed out. A social photo needs a verified sign-in.");
      });
    });
    $("socialClose").addEventListener("click", () => $("socialDialog").close());
    $("blackout").addEventListener("change", refreshRider);
    $("bgBtn").addEventListener("click", () => $("bgFile").click());
    $("bgFile").addEventListener("change", () => {
      const file = $("bgFile").files && $("bgFile").files[0];
      if (!file || !scene) return;
      const img = new Image();
      img.onload = () => {
        bgTexture = new THREE.Texture(img);
        bgTexture.needsUpdate = true;
        scene.background = bgTexture;
        $("clearBg").hidden = false;
        setStatus("Background added. It is in the view and in the GIF.");
      };
      img.onerror = () => setStatus("That background could not be read.");
      img.src = URL.createObjectURL(file);
    });
    $("clearBg").addEventListener("click", () => {
      bgTexture = null;
      $("bgFile").value = "";
      $("clearBg").hidden = true;
      applyTheme();
    });
    $("makeGif").addEventListener("click", () => { makeGif(); });
    $("saveGif").addEventListener("click", saveGif);
    $("shareBar").addEventListener("click", onShare);
    $("rideKind").addEventListener("input", () => {
      showKind();
      readSpec();
      shown = -1;
      colorSig = "";
      if (playing) applyPose(lastT, true);
      else holdLoad();
      fitView("iso");
      savePrefs();
    });
    $("rideLoad").addEventListener("input", () => {
      playing = false;
      paintPause();
      holdLoad();
      savePrefs();
    });
    ["rideD", "rideL", "rideBc", "rideBe", "rideM"].forEach((id) => $(id).addEventListener("input", onSize));
    $("viewSide").addEventListener("click", () => fitView("side"));
    $("viewTop").addEventListener("click", () => fitView("top"));
    $("viewIso").addEventListener("click", () => fitView("iso"));
    $("grindCap").addEventListener("click", () => {
      showCap = !showCap;
      $("grindCap").setAttribute("aria-pressed", String(showCap));
      spec.cap = showCap;
      shown = -1;
      colorSig = "";
      if (playing) applyPose(lastT, true);
      else holdLoad();
      savePrefs();
    });
  }

  function bootRide() {
    const host = $("rideView");
    RailKit.fillSelect($("rideKind"));
    $("rideKind").value = "scroll";
    restorePrefs();
    showKind();
    readSpec();
    renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    host.prepend(renderer.domElement);
    scene = new THREE.Scene();
    cam = new THREE.PerspectiveCamera(35, 1, 0.05, 100);
    ctl = new THREE.OrbitControls(cam, renderer.domElement);
    ctl.enableDamping = true;
    ctl.maxPolarAngle = Math.PI * 0.495;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7f70, 0.75));
    const sun = new THREE.DirectionalLight(0xffffff, 0.85);
    sun.position.set(3, 6, 4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    part = new THREE.Group();
    scene.add(part);
    const mark = document.createElement("canvas");
    mark.width = 256;
    mark.height = 420;
    riderTex = new THREE.CanvasTexture(mark);
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.translate(0, 0.5, 0);
    const mat = new THREE.MeshBasicMaterial({ map: riderTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    rider = new THREE.Mesh(geo, mat);
    rider.scale.set(RIDER_H, RIDER_H, 1);
    scene.add(rider);
    refreshRider();
    partZoom = RailKit.bindPartZoom({
      dom: renderer.domElement,
      camera: cam,
      controls: ctl,
      root: part,
      hint: document.querySelector("#rideView .hint"),
      onReset() { fitView("iso"); },
      onZoom() {
        ["viewSide", "viewTop", "viewIso"].forEach((id) => $(id).setAttribute("aria-pressed", "false"));
      }
    });
    const span = spec.L + spec.D * 2;
    ctl.target.set(0, 1.15, 0);
    cam.position.set(span * 1.05, 2.35, span * 1.35);
    function resize() {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      cam.aspect = w / Math.max(1, h);
      cam.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(host);
    resize();
    applyTheme();
    applyPose(0.42, true);
    if (railId !== "scroll") fitView("iso");
    paintPause();
    started = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      if (capturing || !renderer) return;
      if (playing) applyPose(((now - started) / 1440) % 1, false);
      if (partZoom) partZoom.tick(now);
      ctl.update();
      try { renderer.render(scene, cam); }
      catch (err) {
        photo = null;
        refreshRider();
        setStatus("That photo cannot be drawn here. Download it and use Upload a photo.");
        try { renderer.render(scene, cam); } catch (again) {}
      }
    }
    requestAnimationFrame(frame);
    usePhoto(SAMPLE_RIDER, "The GIF rider");
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme);
    new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }

  function bootStudio() {
    const host = $("studioView");
    const studioRenderer = new THREE.WebGLRenderer({ antialias: true });
    studioRenderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    host.prepend(studioRenderer.domElement);
    const studioScene = new THREE.Scene();
    studioScene.background = new THREE.Color(css("--bg"));
    const studioCam = new THREE.PerspectiveCamera(40, 1, 0.05, 80);
    studioCam.position.set(3.6, 1.45, 4.8);
    studioCam.lookAt(0, 0.42, 0);
    studioScene.add(new THREE.HemisphereLight(0xffffff, 0x8a7f70, 0.8));
    const sun = new THREE.DirectionalLight(0xffffff, 0.85);
    sun.position.set(4, 8, 5);
    studioScene.add(sun);
    const line = new THREE.Group();
    [-1, 0, 1].forEach((i) => {
      const unit = new THREE.Group();
      RailKit.build(unit, "flex", 0);
      unit.position.x = i * 3.5;
      line.add(unit);
    });
    line.rotation.y = 0.7;
    studioScene.add(line);
    studioScene.add(new THREE.GridHelper(16, 16, new THREE.Color(css("--muted")), new THREE.Color(css("--line"))));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.18 }));
    ground.rotation.x = -Math.PI / 2;
    studioScene.add(ground);
    function resize() {
      const w = host.clientWidth;
      const h = host.clientHeight;
      studioRenderer.setSize(w, h, false);
      studioCam.aspect = w / Math.max(1, h);
      studioCam.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(host);
    resize();
    function frame() {
      requestAnimationFrame(frame);
      if (!playing) {
        studioRenderer.render(studioScene, studioCam);
        return;
      }
      line.rotation.y += 0.004;
      studioRenderer.render(studioScene, studioCam);
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll("[data-shop-handle]").forEach((node) => {
    node.textContent = OrderKit.SHOP.handle;
  });
  document.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    const path = href.split("?")[0].split("#")[0];
    if (!/(?:assembly-steps|blueprints)\.pdf$|stl-pack\.zip$/.test(path)) return;
    if (typeof OrderKit !== "undefined" && OrderKit.filesOpen(OrderKit.readFiles(localStorage))) return;
    event.preventDefault();
    location.href = "shop/order.html?intent=files";
  });
  fillPrices();
  wire();
  paintPause();
  try { bootRide(); }
  catch (e) { setStatus("The 3D view could not start in this browser."); }
  try { bootStudio(); }
  catch (e) {}
})();
