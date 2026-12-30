import { createLocalAccount, signInLocal, setActiveAccount } from "./data-store.js";

const root = document.querySelector(".game-shell");
function showGate() {
  const gate = document.createElement("section");
  gate.className = "auth-gate";
  gate.innerHTML = `
    <div class="auth-panel">
      <div class="auth-brand"><span class="auth-mark">DZ</span><div><b>DEAD ZONE</b><small>ЛОКАЛЬНЫЙ ПРОФИЛЬ ВЫЖИВШЕГО</small></div></div>
      <div class="auth-kicker">ЛОКАЛЬНЫЙ РЕЖИМ · СЕКТОР 01</div>
      <h1 id="auth-title">ВХОД В УБЕЖИЩЕ</h1>
      <p class="auth-description" id="auth-description">Войди в локальный профиль или создай новый. Данные пока хранятся только в этом браузере.</p>
      <form id="auth-form">
        <label for="auth-email">ЭЛЕКТРОННАЯ ПОЧТА</label>
        <input id="auth-email" type="email" autocomplete="username" placeholder="name@example.com" required>
        <label for="auth-password">ПАРОЛЬ</label>
        <input id="auth-password" type="password" autocomplete="current-password" minlength="8" placeholder="Не менее 8 символов" required>
        <button class="auth-submit" id="auth-submit" type="submit">ВОЙТИ</button>
      </form>
      <button class="auth-switch" id="auth-switch" type="button">НЕТ ПРОФИЛЯ? СОЗДАТЬ</button>
      <p class="auth-message" id="auth-message" role="status"></p>
      <div class="auth-foot">ЛОКАЛЬНОЕ СОХРАНЕНИЕ · БЕЗ СЕРВЕРА · ПРОФИЛЬ НЕ СИНХРОНИЗИРУЕТСЯ МЕЖДУ УСТРОЙСТВАМИ</div>
    </div>`;
  root.append(gate);
  return gate;
}
const gate = showGate();
const form = gate.querySelector("#auth-form");
const email = gate.querySelector("#auth-email");
const password = gate.querySelector("#auth-password");
const submit = gate.querySelector("#auth-submit");
const switchButton = gate.querySelector("#auth-switch");
const message = gate.querySelector("#auth-message");
let mode = "login";
let enteringWorld = false;
function say(text, error=false) {
  message.textContent = text;
  message.classList.toggle("error", error);
}
function setMode(next) {
  mode = next;
  gate.querySelector("#auth-title").textContent = mode === "login" ? "ВХОД В УБЕЖИЩЕ" : "НОВЫЙ ВЫЖИВШИЙ";
  gate.querySelector("#auth-description").textContent = mode === "login"
    ? "Войди в локальный профиль, чтобы продолжить."
    : "Создай профиль. Он будет храниться только в этом браузере.";
  submit.textContent = mode === "login" ? "ВОЙТИ" : "СОЗДАТЬ ПРОФИЛЬ";
  switchButton.textContent = mode === "login" ? "НЕТ ПРОФИЛЯ? СОЗДАТЬ" : "УЖЕ ЕСТЬ ПРОФИЛЬ? ВОЙТИ";
  password.autocomplete = mode === "login" ? "current-password" : "new-password";
  say("");
}
switchButton.addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));
async function enterWorld(account) {
  if (!account || enteringWorld) return;
  enteringWorld = true;
  submit.disabled = true;
  switchButton.disabled = true;
  say("ПРОФИЛЬ ОТКРЫТ. ПОДГОТОВКА МИРА…");
  try {
    setActiveAccount(account);
    await import("./world.js?v=20261230-local1");
    gate.remove();
    document.dispatchEvent(new CustomEvent("deadzone:authenticated", { detail: { userId: account.id, mode: "local" } }));
  } catch (error) {
    say("Не удалось запустить игровой мир: " + (error?.message || "ошибка загрузки"), true);
    submit.disabled = false;
    switchButton.disabled = false;
    enteringWorld = false;
  }
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  submit.disabled = true;
  say(mode === "login" ? "ПРОВЕРКА ЛОКАЛЬНОГО ПРОФИЛЯ…" : "СОЗДАНИЕ ПРОФИЛЯ…");
  try {
    const credentials = { email: email.value.trim(), password: password.value };
    const account = mode === "login"
      ? await signInLocal(credentials.email, credentials.password)
      : await createLocalAccount(credentials.email, credentials.password);
    await enterWorld(account);
  } catch (error) {
    say(error?.message || "Не удалось выполнить операцию.", true);
  } finally {
    submit.disabled = false;
  }
});
