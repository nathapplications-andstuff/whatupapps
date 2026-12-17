/* Account checks shared by the pages. The password lives on the server. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.AuthKit = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const SESSION = "bouncy-rail-session";
  const MIN_PASSWORD = 8;

  function checkNewAccount(email, password, confirm) {
    const clean = String(email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, error: "Enter an email address." };
    if (String(password || "").length < MIN_PASSWORD) return { ok: false, error: "Use at least 8 characters." };
    if (confirm !== undefined && String(confirm) !== String(password)) {
      return { ok: false, error: "Those passwords do not match." };
    }
    return { ok: true, email: clean };
  }

  function read(store, key) {
    try { return JSON.parse(store.get(key) || "null"); }
    catch (e) { return null; }
  }

  function session(store) {
    const value = read(store, SESSION);
    if (!value || !value.name) return null;
    return {
      name: value.name,
      email: value.email || "",
      emailVerified: !!value.emailVerified,
    };
  }

  function signOut(store) {
    store.remove(SESSION);
  }

  function canUseSocialPhoto(store) {
    const who = session(store);
    return !!(who && who.emailVerified);
  }

  function browserStore() {
    return {
      get: (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } },
      set: (key, value) => { try { localStorage.setItem(key, value); } catch (e) {} },
      remove: (key) => { try { localStorage.removeItem(key); } catch (e) {} },
    };
  }

  async function request(path, body) {
    let res;
    try {
      res = await fetch(path, {
        method: body == null ? "GET" : "POST",
        credentials: "include",
        headers: body == null ? undefined : { "Content-Type": "application/json" },
        body: body == null ? undefined : JSON.stringify(body),
      });
    } catch (e) {
      return { ok: false, status: 0, data: { message: "The account server is not running." } };
    }
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    return { ok: res.ok, status: res.status, data: data };
  }

  function remember(store, user) {
    if (!user) {
      store.remove(SESSION);
      return null;
    }
    const value = {
      name: user.name || user.email,
      email: user.email || "",
      emailVerified: !!user.emailVerified,
    };
    store.set(SESSION, JSON.stringify(value));
    return value;
  }

  async function pullSession(store) {
    const res = await request("/api/auth/get-session");
    if (res.status === 0) return session(store);
    return remember(store, res.data && res.data.user);
  }

  async function mailMode() {
    const res = await request("/api/local-config");
    return res.data && res.data.mail === "resend" ? "resend" : "local";
  }

  async function createAccount(store, name, email, password, confirm) {
    const cleanName = String(name || "").trim();
    if (!cleanName) return { ok: false, error: "Enter a name." };
    const check = checkNewAccount(email, password, confirm);
    if (!check.ok) return check;
    const res = await request("/api/auth/sign-up/email", {
      name: cleanName,
      email: check.email,
      password: password,
      callbackURL: "/account/profile.html",
    });
    if (!res.ok && res.status !== 0) {
      const code = res.data && res.data.code;
      if (code !== "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL" && code !== "USER_ALREADY_EXISTS") {
        return { ok: false, error: (res.data && res.data.message) || "Could not create the account." };
      }
    }
    if (res.status === 0) return { ok: false, error: "The account server is not running." };
    return { ok: true, pending: true, email: check.email, mail: await mailMode() };
  }

  async function signInEmail(store, email, password) {
    const check = checkNewAccount(email, password);
    if (!check.ok) return check;
    const res = await request("/api/auth/sign-in/email", {
      email: check.email,
      password: password,
      callbackURL: "/account/profile.html",
    });
    if (res.data && res.data.code === "EMAIL_NOT_VERIFIED") {
      return { ok: false, pending: true, error: "Verify your email first. We sent another link." };
    }
    if (!res.ok) {
      return { ok: false, error: res.status === 0 ? "The account server is not running." : "That email and password do not match." };
    }
    const who = await pullSession(store);
    return { ok: true, name: who && who.name };
  }

  async function signOutServer(store) {
    await request("/api/auth/sign-out", {});
    signOut(store);
  }

  async function googleSignIn() {
    const res = await request("/api/auth/sign-in/social", {
      provider: "google",
      callbackURL: "/account/profile.html",
    });
    if (res.data && res.data.url) return { ok: true, url: res.data.url };
    return { ok: false, error: "Google sign-in needs a client id from Google Cloud. Email still works." };
  }

  async function inbox() {
    const res = await request("/api/local-inbox");
    if (!res.data) return { mail: "local", messages: [] };
    return res.data;
  }

  return {
    SESSION,
    MIN_PASSWORD,
    checkNewAccount,
    session,
    signOut,
    canUseSocialPhoto,
    browserStore,
    pullSession,
    createAccount,
    signInEmail,
    signOutServer,
    googleSignIn,
    inbox,
  };
});
