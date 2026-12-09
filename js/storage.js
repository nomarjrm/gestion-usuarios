const USERS_KEY = "users";
const SESSION_KEY = "activeUserEmail";

export function getUsers() {
  const rawUsers = localStorage.getItem(USERS_KEY);
  if (!rawUsers) return [];

  try {
    const parsed = JSON.parse(rawUsers);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSessionEmail() {
  return localStorage.getItem(SESSION_KEY);
}

export function setSessionEmail(email) {
  localStorage.setItem(SESSION_KEY, email);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function getCurrentUser() {
  const email = getSessionEmail();
  if (!email) return null;

  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();
  return (
    users.find((user) => user.correo.toLowerCase() === normalizedEmail) || null
  );
}