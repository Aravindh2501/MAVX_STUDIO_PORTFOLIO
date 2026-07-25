"use client";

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
