import { getCurrentUser } from "./storage.js";

export function requireAuth() {
  const user = getCurrentUser();

  if (!user) {
    window.location.href = "./login.html";
    return null;
  }

  return user;
}

export function requireAdmin() {
  const user = getCurrentUser();

  if (!user) {
    window.location.href = "./login.html";
    return null;
  }

  if (user.rol !== "admin") {
    window.location.href = "./home.html";
    return null;
  }

  return user;
}