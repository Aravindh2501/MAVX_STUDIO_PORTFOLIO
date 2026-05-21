"use client";

// In-memory password store for the browser session.
// Password is verified by the server once, then stored here
// so subsequent protected actions don't need re-verification
// (until the user refreshes/closes the tab).
let sessionPassword = "";

export function setSessionPassword(pw: string) {
  sessionPassword = pw;
}

export function getSessionPassword(): string {
  return sessionPassword;
}

export function clearSessionPassword() {
  sessionPassword = "";
}
