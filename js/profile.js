import { requireAuth } from "./guards.js";
import {
  getUsers,
  saveUsers,
  setSessionEmail,
  clearSession,
} from "./storage.js";
import {
  validateName,
  validateEmail,
  validatePassword,
} from "./validators.js";

const currentUser = requireAuth();

const profileForm = document.getElementById("profile-form");
const nombreInput = document.getElementById("nombre");
const apellidoInput = document.getElementById("apellido");
const correoInput = document.getElementById("correo");
const contraseñaInput = document.getElementById("contraseña");
const adminLink = document.getElementById("admin-link");
const logoutBtn = document.getElementById("logout-btn");
const feedbackEl = document.getElementById("profile-feedback");

function clearErrors() {
  if (!profileForm) return;

  profileForm.querySelectorAll("small[data-error]").forEach((el) => {
    el.textContent = "";
  });

  if (feedbackEl) {
    feedbackEl.textContent = "";
  }
}

function showErrors(errors) {
  if (!profileForm) return;

  Object.entries(errors).forEach(([field, message]) => {
    const errorEl = profileForm.querySelector(`small[data-error="${field}"]`);
    if (errorEl) {
      errorEl.textContent = message;
    }
  });
}

function fillForm(user) {
  if (nombreInput) nombreInput.value = user.nombre ?? "";
  if (apellidoInput) apellidoInput.value = user.apellido ?? "";
  if (correoInput) correoInput.value = user.correo ?? "";
  if (contraseñaInput) contraseñaInput.value = "";
}

if (currentUser && profileForm) {
  fillForm(currentUser);

  if (adminLink) {
    adminLink.hidden = currentUser.rol !== "admin";
  }

  logoutBtn?.addEventListener("click", () => {
    clearSession();
    window.location.href = "./login.html";
  });

  profileForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();

    const nombre = nombreInput ? nombreInput.value : "";
    const apellido = apellidoInput ? apellidoInput.value : "";
    const correo = correoInput ? correoInput.value : "";
    const contraseña = contraseñaInput ? contraseñaInput.value : "";

    const errors = {};

    const nombreCheck = validateName(nombre, "El nombre");
    if (!nombreCheck.valid) errors.nombre = nombreCheck.message;

    const apellidoCheck = validateName(apellido, "El apellido");
    if (!apellidoCheck.valid) errors.apellido = apellidoCheck.message;

    const correoCheck = validateEmail(correo);
    if (!correoCheck.valid) errors.correo = correoCheck.message;

    if (contraseña.trim() !== "") {
      const passwordCheck = validatePassword(contraseña);
      if (!passwordCheck.valid) errors.contraseña = passwordCheck.message;
    }

    if (Object.keys(errors).length > 0) {
      showErrors(errors);
      return;
    }

    const cleanNombre = nombre.trim();
    const cleanApellido = apellido.trim();
    const normalizedEmail = correo.trim().toLowerCase();
    const currentEmail = currentUser.correo.trim().toLowerCase();
    const users = getUsers();

    const emailTakenByOther = users.some(
      (user) =>
        user.correo.trim().toLowerCase() === normalizedEmail &&
        user.correo.trim().toLowerCase() !== currentEmail
    );

    if (emailTakenByOther) {
      showErrors({ correo: "Ese correo ya lo está usando otro usuario." });
      return;
    }

    const updatedPassword =
      contraseña.trim() !== "" ? contraseña : currentUser.contraseña;

    const updatedUsers = users.map((user) => {
      if (user.correo.trim().toLowerCase() === currentEmail) {
        return {
          ...user,
          nombre: cleanNombre,
          apellido: cleanApellido,
          correo: normalizedEmail,
          contraseña: updatedPassword,
        };
      }
      return user;
    });

    saveUsers(updatedUsers);
    setSessionEmail(normalizedEmail);

    currentUser.nombre = cleanNombre;
    currentUser.apellido = cleanApellido;
    currentUser.correo = normalizedEmail;
    currentUser.contraseña = updatedPassword;

    if (contraseñaInput) {
      contraseñaInput.value = "";
    }

    if (feedbackEl) {
      feedbackEl.textContent = "Perfil actualizado correctamente.";
    }
  });
}