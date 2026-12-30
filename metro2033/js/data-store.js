// Единая точка доступа к локальным данным. Позже этот модуль можно заменить
// серверным адаптером, не переписывая игровую логику.
const ACCOUNT_KEY = "dead-zone.accounts.v1";
const ACTIVE_KEY = "dead-zone.active-account.v1";
const PLAYER_PREFIX = "dead-zone.player.v1.";

function readAccounts() {
  try { return JSON.parse(localStorage.getItem(ACCOUNT_KEY) || "[]"); }
  catch { return []; }
}
function randomHex(bytes=16) {
  const data = new Uint8Array(bytes);
  crypto.getRandomValues(data);
  return [...data].map(v => v.toString(16).padStart(2,"0")).join("");
}
async function passwordHash(password, salt) {
  if (!crypto.subtle) throw new Error("Для локального профиля нужен современный браузер с поддержкой Web Crypto.");
  const enc = new TextEncoder();
  const material = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name:"PBKDF2", salt:enc.encode(salt), iterations:120000, hash:"SHA-256" }, material, 256);
  return [...new Uint8Array(bits)].map(v => v.toString(16).padStart(2,"0")).join("");
}
export async function createLocalAccount(email, password) {
  const normalized = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) throw new Error("Укажи корректный адрес электронной почты.");
  if (password.length < 8) throw new Error("Пароль должен содержать не менее 8 символов.");
  const accounts = readAccounts();
  if (accounts.some(a => a.email === normalized)) throw new Error("Профиль с такой почтой уже существует. Попробуй войти.");
  const salt = randomHex(16);
  const account = { id: randomHex(16), email: normalized, salt, passwordHash: await passwordHash(password, salt), createdAt: Date.now() };
  accounts.push(account);
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accounts));
  return { id: account.id, email: account.email };
}
export async function signInLocal(email, password) {
  const normalized = String(email).trim().toLowerCase();
  const account = readAccounts().find(a => a.email === normalized);
  if (!account || await passwordHash(password, account.salt) !== account.passwordHash) {
    throw new Error("Неверная почта или пароль. Профиль существует только в этом браузере.");
  }
  return { id: account.id, email: account.email };
}
export function setActiveAccount(account) {
  localStorage.setItem(ACTIVE_KEY, JSON.stringify({ id:account.id, email:account.email }));
}
export function getActiveAccount() {
  try { return JSON.parse(localStorage.getItem(ACTIVE_KEY) || "null"); }
  catch { return null; }
}
export function loadPlayerState() {
  const account = getActiveAccount();
  if (!account) return null;
  try { return JSON.parse(localStorage.getItem(PLAYER_PREFIX + account.id) || "null"); }
  catch { return null; }
}
export function savePlayerState(state) {
  const account = getActiveAccount();
  if (!account) return;
  localStorage.setItem(PLAYER_PREFIX + account.id, JSON.stringify({ ...state, savedAt:Date.now() }));
}
