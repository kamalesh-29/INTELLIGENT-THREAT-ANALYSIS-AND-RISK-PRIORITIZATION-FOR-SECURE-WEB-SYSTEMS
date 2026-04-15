import api from "../services/api";

export async function register(email, password, username = null) {
  const res = await api.registerUser(email, password, username);
  if (res.status === 201) return true;
  const body = await res.json();
  throw new Error(body.error || "Register failed");
}

export async function login(email, password) {
  const res = await api.loginUser(email, password);
  if (res.status === 200) {
    const body = await res.json();
    localStorage.setItem("user", JSON.stringify(body.user));
    return true;
  }
  const body = await res.json();
  return false;
}

export function logout() {
  localStorage.removeItem("user");
}

export function getUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}