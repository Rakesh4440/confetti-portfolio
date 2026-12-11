// Firebase Admin setup. When no service account is configured (e.g. local dev),
// messaging and Firestore become no-ops so the rest of the app still works.
const admin = require("firebase-admin");
const serviceAccount = require("./firebase-admin-config");

const enabled = Boolean(serviceAccount.project_id && serviceAccount.private_key && serviceAccount.client_email);

// A chainable stub: any property access or call returns the stub, and awaiting it resolves.
function makeStub() {
  const fn = function () { return proxy; };
  const proxy = new Proxy(fn, {
    get(_t, prop) {
      if (prop === "then") return (resolve) => resolve(undefined);
      if (prop === "exists") return false;
      if (prop === "data") return () => undefined;
      return proxy;
    },
    apply() { return proxy; },
  });
  return proxy;
}

let messaging, db;
if (enabled) {
  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  }
  messaging = admin.messaging();
  db = admin.firestore();
} else {
  console.warn("Firebase service account not set: push notifications and live stats are disabled.");
  messaging = makeStub();
  db = makeStub();
}

module.exports = { admin, messaging, db, enabled };
