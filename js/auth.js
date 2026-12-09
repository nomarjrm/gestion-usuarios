import {
  getUsers,
  saveUsers,
  setSessionEmail,
  getCurrentUser,
} from "./storage.js";
import {
  validateEmail,
  validatePassword,
  validateUserForm,
} from "./validators.js";

const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");
const feedbackElement = document.getElementById("form-feedback");

if ((registerForm || loginForm) && getCurrentUser()) {
  window.location.href = "./home.html";
}

function clearFieldErrors(form) {
  form.querySelectorAll("small[data-error]").forEach((el) => {
    el.textContent = "";
  });
  if (feedbackElement) {
    feedbackElement.textContent = "";
  }
}

function showFieldErrors(form, errors) {
  Object.entries(errors).forEach(([fieldName, message]) => {
    const errorEl = form.querySelector(`small[data-error="${fieldName}"]`);
    if (errorEl) {
      errorEl.textContent = message;
    }
  });
}

if (registerForm) {
  registerForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFieldErrors(registerForm);

    const nombre = document.getElementById("nombre").value;
    const apellido = document.getElementById("apellido").value;
    const correo = document.getElementById("correo").value;
    const contraseña = document.getElementById("contraseña").value;

    const validation = validateUserForm({
      nombre,
      apellido,
      correo,
      contraseña,
      rol: "user",
    });

    if (!validation.isValid) {
      showFieldErrors(registerForm, validation.errors);
      return;
    }

    const normalizedEmail = correo.trim().toLowerCase();
    const users = getUsers();
    const emailExist = users.some(
      (user) => user.correo.toLowerCase() === normalizedEmail
    );

    if (emailExist) {
      showFieldErrors(registerForm, {
        correo: "Este correo ya está registrado.",
      });
      return;
    }

    const newUser = {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      correo: normalizedEmail,
      contraseña,
      rol: "user",
    };

    users.push(newUser);
    saveUsers(users);

    registerForm.reset();
    if (feedbackElement) {
      feedbackElement.textContent =
        "Registro exitoso. Ya puedes iniciar sesión.";
    }
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFieldErrors(loginForm);

    const correo = document.getElementById("correo").value;
    const contraseña = document.getElementById("contraseña").value;

    const fieldErrors = {};
    const emailCheck = validateEmail(correo);
    if (!emailCheck.valid) fieldErrors.correo = emailCheck.message;

    const passwordCheck = validatePassword(contraseña);
    if (!passwordCheck.valid) fieldErrors.contraseña = passwordCheck.message;

    if (Object.keys(fieldErrors).length > 0) {
      showFieldErrors(loginForm, fieldErrors);
      return;
    }

    const normalizedEmail = correo.trim().toLowerCase();
    const users = getUsers();
    const matchedUser = users.find(
      (user) =>
        user.correo.toLowerCase() === normalizedEmail &&
        user.contraseña === contraseña
    );

    if (!matchedUser) {
      if (feedbackElement) {
        feedbackElement.textContent = "Correo o contraseña incorrectos.";
      }
      return;
    }

    setSessionEmail(matchedUser.correo);
    window.location.href = "./home.html";
  });
}