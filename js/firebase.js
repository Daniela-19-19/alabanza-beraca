/* Conecta la página con Firebase (Firestore + inicio de sesión con Google). */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, setDoc, deleteDoc, getDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const cfg = window.BERACA_CONFIG || {};
if (cfg.firebase && cfg.firebase.apiKey && window.Beraca) {
  const app = initializeApp(cfg.firebase);
  let db;
  try { db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); }
  catch (e) { db = initializeFirestore(app, {}); }
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const admin = String(cfg.admin || "").trim().toLowerCase();
  const editoresRef = doc(db, "config", "editores");

  window.Beraca.connect({
    subscribe(col, next, fail) {
      return onSnapshot(collection(db, col), { includeMetadataChanges: true },
        snap => next(snap.docs.map(d => Object.assign({}, d.data(), { id: d.id })), snap.metadata.fromCache),
        err => { console.error(err); fail(err); });
    },
    set: (col, id, data) => setDoc(doc(db, col, id), data),
    del: (col, id) => deleteDoc(doc(db, col, id)),
    async signIn() {
      try { await signInWithPopup(auth, provider); }
      catch (e) {
        if (e && /popup-blocked|operation-not-supported/.test(e.code)) return signInWithRedirect(auth, provider);
        if (e && e.code === "auth/popup-closed-by-user") return;
        throw e;
      }
    },
    signOut: () => signOut(auth),
    async getEditors() { const d = await getDoc(editoresRef); return d.exists() ? (d.data().correos || []) : []; },
    setEditors: correos => setDoc(editoresRef, { correos })
  });

  onAuthStateChanged(auth, async u => {
    if (!u) return window.Beraca.setUser(null);
    const email = String(u.email || "").toLowerCase();
    const isAdmin = !!admin && email === admin && u.emailVerified;
    let editor = isAdmin;
    if (!editor) { try { const d = await getDoc(editoresRef); editor = d.exists() && (d.data().correos || []).map(x => String(x).toLowerCase()).includes(email); } catch (e) { editor = false; } }
    window.Beraca.setUser({ email, editor, admin: isAdmin });
  });
}
