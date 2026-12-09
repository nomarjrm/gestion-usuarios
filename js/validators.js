const NAME_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñüÜ]+(?:\s[A-Za-zÁÉÍÓÚáéíóúÑñüÜ]+)*$/;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

const ALLOWED_ROLES = ["user", "admin"];

export function validateName(value = "", fieldLabel = "Nombre") {
  const cleanValue = String(value).trim();

  if (!cleanValue) {
    return { valid: false, message: `${fieldLabel} es obligatorio.` };
  }

  if (cleanValue.length < 2 || cleanValue.length > 30) {
    return {
      valid: false,
      message: `${fieldLabel} debe tener entre 2 y 30 caracteres.`,
    };
  }

  if (!NAME_REGEX.test(cleanValue)) {
    return {
      valid: false,
      message: `${fieldLabel} solo puede contener letras y espacios.`,
    };
  }

  return { valid: true, message: "" };
}

export function validateEmail(value = "") {
  const cleanValue = String(value).trim();

  if (!cleanValue) {
    return { valid: false, message: "El correo es obligatorio." };
  }

  if (!EMAIL_REGEX.test(cleanValue)) {
    return { valid: false, message: "Ingresa un correo electrónico válido." };
  }

  return { valid: true, message: "" };
}

export function validatePassword(value = "") {
  const rawValue = String(value);

  if (!rawValue.trim()) {
    return { valid: false, message: "La contraseña es obligatoria." };
  }

  if (!PASSWORD_REGEX.test(rawValue)) {
    return {
      valid: false,
      message:
        "La contraseña debe tener al menos 8 caracteres, incluyendo letras y números.",
    };
  }

  return { valid: true, message: "" };
}

export function validateRole(role = "user") {
  if (!ALLOWED_ROLES.includes(role)) {
    return {
      valid: false,
      message: 'El rol debe ser "user" o "admin".',
    };
  }

  return { valid: true, message: "" };
}

export function validateUserForm({
  nombre,
  apellido,
  correo,
  contraseña,
  rol = "user",
}) {
  const errors = {};

  const nombreCheck = validateName(nombre, "El nombre");
  if (!nombreCheck.valid) errors.nombre = nombreCheck.message;

  const apellidoCheck = validateName(apellido, "El apellido");
  if (!apellidoCheck.valid) errors.apellido = apellidoCheck.message;

  const correoCheck = validateEmail(correo);
  if (!correoCheck.valid) errors.correo = correoCheck.message;

  const passwordCheck = validatePassword(contraseña);
  if (!passwordCheck.valid) errors.contraseña = passwordCheck.message;

  const roleCheck = validateRole(rol);
  if (!roleCheck.valid) errors.rol = roleCheck.message;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}