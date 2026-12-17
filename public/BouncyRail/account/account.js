/* Sign-in, verified email signup, Google, and profile. */
(function (root, factory) {
  const auth = typeof module === "object" && module.exports ? require("../auth.js") : root.AuthKit;
  const api = factory(auth);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.AccountPages = api;
  if (typeof document !== "undefined" && document.body && document.body.getAttribute("data-account")) {
    const store = auth.browserStore();
    api.mount(document, {
      session: () => auth.pullSession(store),
      signIn: (email, password) => auth.signInEmail(store, email, password),
      signUp: (fields) => auth.createAccount(store, fields.name, fields.email, fields.password, fields.confirm),
      signOut: () => auth.signOutServer(store),
      google: () => auth.googleSignIn(),
      inbox: () => auth.inbox(),
    }, function (href) { location.assign(href); });
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function tellNav(doc) {
    if (!doc || typeof doc.dispatchEvent !== "function" || typeof Event === "undefined") return;
    doc.dispatchEvent(new Event("bouncy-rail-session"));
  }

  function mount(doc, client, navigate) {
    const page = doc.body.getAttribute("data-account");
    const $ = (id) => doc.getElementById(id);

    function showError(text) {
      const el = $("accountError");
      if (el) el.textContent = text || "";
    }

    async function paintSession() {
      const note = $("sessionNote");
      if (!note) return;
      const who = await client.session();
      note.textContent = who && who.emailVerified ? "Signed in as " + who.name + "." : "";
    }

    if (page === "sign-in" || page === "create") {
      const google = $("googleBtn");
      if (google) {
        google.addEventListener("click", async () => {
          const result = await client.google();
          if (!result.ok) {
            showError(result.error);
            return;
          }
          navigate(result.url);
        });
      }
      $("accountForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        if (page === "create") {
          const result = await client.signUp({
            name: $("accountName").value,
            email: $("accountEmail").value,
            password: $("accountPass").value,
            confirm: $("accountConfirm") ? $("accountConfirm").value : undefined,
          });
          if (!result.ok) {
            showError(result.error);
            return;
          }
          showError("");
          $("accountForm").hidden = true;
          const pending = $("pending");
          if (pending) pending.hidden = false;
          const mail = $("pendingMail");
          if (mail) mail.textContent = "Check " + result.email + ".";
          const local = $("localMail");
          if (local) local.hidden = result.mail === "resend";
          return;
        }
        const result = await client.signIn($("accountEmail").value, $("accountPass").value);
        if (!result.ok) {
          showError(result.error);
          return;
        }
        showError("");
        tellNav(doc);
        navigate("profile.html");
      });
      return paintSession();
    }

    if (page === "profile") {
      const signedIn = $("profileIn");
      const signedOut = $("profileOut");
      const name = $("profileName");
      const email = $("profileEmail");
      const verified = $("profileVerified");
      async function paint() {
        const who = await client.session();
        signedIn.hidden = !who;
        signedOut.hidden = !!who;
        if (name) name.textContent = who ? who.name : "";
        if (email) email.textContent = who && who.email ? who.email : "";
        if (verified) verified.textContent = who ? (who.emailVerified ? "Email verified." : "Email not verified.") : "";
      }
      $("signOutBtn").addEventListener("click", async () => {
        await client.signOut();
        await paint();
        tellNav(doc);
      });
      return paint();
    }

    if (page === "inbox") {
      return client.inbox().then((data) => {
        const note = $("inboxNote");
        const list = $("inboxList");
        const messages = data && data.messages || [];
        if (note) {
          note.textContent = data && data.mail === "resend"
            ? "Verification links are sent to your email."
            : "No email sender is set, so links for this computer show up here.";
        }
        if (!list || !doc.createElement) return;
        list.replaceChildren();
        if (!messages.length) {
          const empty = doc.createElement("li");
          empty.textContent = "No verification links yet.";
          list.append(empty);
          return;
        }
        messages.forEach((item) => {
          const li = doc.createElement("li");
          const link = doc.createElement("a");
          link.href = item.url;
          link.textContent = item.to;
          li.append(link);
          list.append(li);
        });
      });
    }
  }

  return { mount };
});
