const { onCall } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
admin.initializeApp();

// Called from the admin panel (the panel is only shown to admins in the UI)
exports.grantPremium = onCall(async (request) => {
  const { uid } = request.data;
  await admin.firestore().doc(`users/${uid}`).update({ plan: 'premium' });
  return { ok: true };
});
