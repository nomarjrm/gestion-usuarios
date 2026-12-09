import { requireAdmin } from "./guards.js";
import {
  getUsers,
  saveUsers,
  getSessionEmail,
  setSessionEmail,
  clearSession,
} from "./storage.js";
import {
  validateName,
  validateEmail,
  validatePassword,
  validateRole,
} from "./validators.js";

const adminUser = requireAdmin();

const form = document.getElementById("admin-user-form");
const editingEmailInput = document.getElementById("editing-email");
const formTitle = document.getElementById("form-title");
const passwordLabel = document.getElementById("password-label");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const nombreInput = document.getElementById("nombre");
const apellidoInput = document.getElementById("apellido");
const correoInput = document.getElementById("correo");
const contraseñaInput = document.getElementById("contraseña");
const rolSelect = document.getElementById("rol");

const totalUsersEl = document.getElementById("total-users");
const tableBody = document.getElementById("users-table-body");
const feedbackEl = document.getElementById("admin-feedback");
const logoutBtn = document.getElementById("logout-btn");

function setFeedback(message) {
  if (feedbackEl) {
    feedbackEl.textContent = message;
  }
}

function clearErrors() {
  if (!form) return;
  form.querySelectorAll("small[data-error]").forEach((el) => {
    el.textContent = "";
  });
}

function showErrors(errors) {
  if (!form) return;
  Object.entries(errors).forEach(([field, message]) => {
    const errorEl = form.querySelector(`small[data-error="${field}"]`);
    if (errorEl) {
      errorEl.textContent = message;
    }
  });
}

function resetFormMode() {
  if (editingEmailInput) editingEmailInput.value = "";
  if (formTitle) formTitle.textContent = "Crear nuevo usuario";
  if (passwordLabel) passwordLabel.textContent = "Contraseña";
  if (submitBtn) submitBtn.textContent = "Guardar usuario";
  if (cancelEditBtn) cancelEditBtn.hidden = true;
  form?.reset();
  clearErrors();
}

function startEditUser(targetEmail) {
  const users = getUsers();
  const normalizedTarget = targetEmail.trim().toLowerCase();
  const userToEdit = users.find(
    (u) => u.correo.trim().toLowerCase() === normalizedTarget
  );
  if (!userToEdit) return;

  clearErrors();
  setFeedback("");

  if (editingEmailInput) editingEmailInput.value = userToEdit.correo;
  if (formTitle) {
    formTitle.textContent = `Editando a ${userToEdit.nombre} ${userToEdit.apellido}`;
  }
  if (passwordLabel) {
    passwordLabel.textContent = "Nueva contraseña (opcional al editar)";
  }
  if (submitBtn) submitBtn.textContent = "Actualizar usuario";
  if (cancelEditBtn) cancelEditBtn.hidden = false;

  if (nombreInput) nombreInput.value = userToEdit.nombre ?? "";
  if (apellidoInput) apellidoInput.value = userToEdit.apellido ?? "";
  if (correoInput) correoInput.value = userToEdit.correo ?? "";
  if (contraseñaInput) contraseñaInput.value = "";
  if (rolSelect) rolSelect.value = userToEdit.rol ?? "user";
}

function deleteUser(targetEmail) {
  const users = getUsers();
  const normalizedTarget = targetEmail.trim().toLowerCase();
  const activeEmail = getSessionEmail()?.trim().toLowerCase();

  const filteredUsers = users.filter(
    (u) => u.correo.trim().toLowerCase() !== normalizedTarget
  );

  saveUsers(filteredUsers);

  if (editingEmailInput?.value.trim().toLowerCase() === normalizedTarget) {
    resetFormMode();
  }

  if (activeEmail && activeEmail === normalizedTarget) {
    clearSession();
    window.location.href = "./login.html";
    return;
  }

  renderUsersTable();
  setFeedback("Usuario eliminado correctamente.");
}

function renderUsersTable() {
  const users = getUsers();
  if (totalUsersEl) {
    totalUsersEl.textContent = String(users.length);
  }
  if (!tableBody) return;

  tableBody.innerHTML = "";

  if (users.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 5;
    emptyCell.className = "py-6 px-4 text-center text-sm text-neutral-500";
    emptyCell.textContent = "No hay usuarios registrados.";
    emptyRow.appendChild(emptyCell);
    tableBody.appendChild(emptyRow);
    return;
  }

  users.forEach((user) => {
    const tr = document.createElement("tr");
    tr.className = "hover:bg-neutral-50 transition";

    const nombreTd = document.createElement("td");
    nombreTd.className = "py-3 px-4 font-medium text-neutral-900 whitespace-nowrap";
    nombreTd.textContent = user.nombre;

    const apellidoTd = document.createElement("td");
    apellidoTd.className = "py-3 px-4 text-neutral-700 whitespace-nowrap";
    apellidoTd.textContent = user.apellido;

    const correoTd = document.createElement("td");
    correoTd.className = "py-3 px-4 text-neutral-700 whitespace-nowrap";
    correoTd.textContent = user.correo;

    const rolTd = document.createElement("td");
    rolTd.className = "py-3 px-4 whitespace-nowrap";
    const roleBadge = document.createElement("span");
    roleBadge.textContent = user.rol;
    roleBadge.className =
      user.rol === "admin"
        ? "inline-flex items-center rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-xs font-semibold"
        : "inline-flex items-center rounded-full bg-neutral-200 text-neutral-800 px-2.5 py-0.5 text-xs font-semibold";
    rolTd.appendChild(roleBadge);

    const actionsTd = document.createElement("td");
    actionsTd.className = "py-3 px-4 whitespace-nowrap";

    const actionsGroup = document.createElement("div");
    actionsGroup.className = "flex items-center gap-2";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.textContent = "Editar";
    editBtn.className =
      "bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer";
    editBtn.addEventListener("click", () => startEditUser(user.correo));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.className =
      "bg-neutral-900 hover:bg-red-600 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer";
    deleteBtn.addEventListener("click", () => deleteUser(user.correo));

    actionsGroup.append(editBtn, deleteBtn);
    actionsTd.appendChild(actionsGroup);
    tr.append(nombreTd, apellidoTd, correoTd, rolTd, actionsTd);
    tableBody.appendChild(tr);
  });
}

if (adminUser && form) {
  renderUsersTable();

  logoutBtn?.addEventListener("click", () => {
    clearSession();
    window.location.href = "./login.html";
  });

  cancelEditBtn?.addEventListener("click", () => {
    resetFormMode();
    setFeedback("");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors();
    setFeedback("");

    const originalEmail = editingEmailInput ? editingEmailInput.value.trim() : "";
    const isEditing = originalEmail !== "";

    const nombre = nombreInput ? nombreInput.value : "";
    const apellido = apellidoInput ? apellidoInput.value : "";
    const correo = correoInput ? correoInput.value : "";
    const contraseña = contraseñaInput ? contraseñaInput.value : "";
    const rol = rolSelect ? rolSelect.value : "user";

    const errors = {};

    const nombreCheck = validateName(nombre, "El nombre");
    if (!nombreCheck.valid) errors.nombre = nombreCheck.message;

    const apellidoCheck = validateName(apellido, "El apellido");
    if (!apellidoCheck.valid) errors.apellido = apellidoCheck.message;

    const correoCheck = validateEmail(correo);
    if (!correoCheck.valid) errors.correo = correoCheck.message;

    if (!isEditing || contraseña.trim() !== "") {
      const passwordCheck = validatePassword(contraseña);
      if (!passwordCheck.valid) errors.contraseña = passwordCheck.message;
    }

    const roleCheck = validateRole(rol);
    if (!roleCheck.valid) errors.rol = roleCheck.message;

    if (Object.keys(errors).length > 0) {
      showErrors(errors);
      return;
    }

    const cleanNombre = nombre.trim();
    const cleanApellido = apellido.trim();
    const normalizedEmail = correo.trim().toLowerCase();
    const normalizedOriginal = originalEmail.toLowerCase();
    const users = getUsers();

    const duplicateEmail = users.some((u) => {
      const sameEmail = u.correo.trim().toLowerCase() === normalizedEmail;
      if (!isEditing) return sameEmail;
      return sameEmail && u.correo.trim().toLowerCase() !== normalizedOriginal;
    });

    if (duplicateEmail) {
      showErrors({ correo: "Ese correo ya está registrado por otro usuario." });
      return;
    }

    if (!isEditing) {
      users.push({
        nombre: cleanNombre,
        apellido: cleanApellido,
        correo: normalizedEmail,
        contraseña,
        rol,
      });
      saveUsers(users);
      renderUsersTable();
      resetFormMode();
      setFeedback("Usuario creado correctamente.");
      return;
    }

    const existingUser = users.find(
      (u) => u.correo.trim().toLowerCase() === normalizedOriginal
    );
    const finalPassword =
      contraseña.trim() !== ""
        ? contraseña
        : existingUser?.contraseña || "";

    const updatedUsers = users.map((u) => {
      if (u.correo.trim().toLowerCase() === normalizedOriginal) {
        return {
          ...u,
          nombre: cleanNombre,
          apellido: cleanApellido,
          correo: normalizedEmail,
          contraseña: finalPassword,
          rol,
        };
      }
      return u;
    });

    saveUsers(updatedUsers);

    if (getSessionEmail()?.trim().toLowerCase() === normalizedOriginal) {
      setSessionEmail(normalizedEmail);
    }

    renderUsersTable();
    resetFormMode();
    setFeedback("Usuario actualizado correctamente.");
  });
}