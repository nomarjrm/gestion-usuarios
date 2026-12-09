import { requireAuth } from "./guards.js";
import { getUsers, saveUsers, clearSession } from "./storage.js";

const currentUser = requireAuth();

const welcomeTitle = document.getElementById("welcome-title");
const currentRoleEl = document.getElementById("current-role");
const adminLink = document.getElementById("admin-link");
const toggleRoleBtn = document.getElementById("toggle-role-btn");
const logoutBtn = document.getElementById("logout-btn");
const roleFeedback = document.getElementById("role-feedback");

function renderUserInfo(user) {
  if (!user) return;

  if (welcomeTitle) {
    welcomeTitle.textContent = `Bienvenido, ${user.nombre} ${user.apellido}`;
  }

  if (currentRoleEl) {
    currentRoleEl.textContent = user.rol;
  }

  if (toggleRoleBtn) {
    toggleRoleBtn.textContent =
      user.rol === "user" ? "Cambiar a admin" : "Cambiar a user";
  }

  if (adminLink) {
    adminLink.hidden = user.rol !== "admin";
  }
}

if (currentUser) {
  renderUserInfo(currentUser);

  if (toggleRoleBtn) {
    toggleRoleBtn.addEventListener("click", () => {
      const users = getUsers();
      const nextRole = currentUser.rol === "user" ? "admin" : "user";
      const currentEmail = currentUser.correo.trim().toLowerCase();

      const updatedUsers = users.map((user) => {
        if (user.correo.trim().toLowerCase() === currentEmail) {
          return { ...user, rol: nextRole };
        }
        return user;
      });

      saveUsers(updatedUsers);
      currentUser.rol = nextRole;
      renderUserInfo(currentUser);

      if (roleFeedback) {
        roleFeedback.textContent = `Tu rol ahora es "${nextRole}".`;
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearSession();
      window.location.href = "./login.html";
    });
  }
}