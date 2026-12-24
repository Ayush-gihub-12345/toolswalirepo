// What to tell someone when signing in did not work. Closing Google's window is not a mistake, so it says nothing.
const SAID = {
  "auth/popup-closed-by-user": "", "auth/cancelled-popup-request": "",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/unauthorized-domain": "Google sign-in is not set up for this address yet. Use your email instead.",
  "auth/operation-not-allowed": "This way of signing in is not switched on. Try the other one.",
  "auth/email-already-in-use": "This email already has an account. Sign in instead.",
  "auth/invalid-email": "That email address does not look right.",
  "auth/weak-password": "Choose a longer password, at least 8 characters.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes, or reset your password.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/user-disabled": "This account has been closed.",
  "auth/requires-recent-login": "Sign out, sign in again, then try once more.",
};
const WRONG = new Set(["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-login-credentials"]);
export const signInError = (code) => (WRONG.has(code) ? "The email or password is not right." : code in SAID ? SAID[code] : "That did not work. Try again in a moment.");
