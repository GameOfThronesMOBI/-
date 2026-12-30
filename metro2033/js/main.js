import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

const root = document.querySelector(".game-shell");
const configured = /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(SUPABASE_URL) &&
  SUPABASE_PUBLISHABLE_KEY && !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_");

function showGate() {
  const gate = document.createElement("section");
  gate.className = "auth-gate";
  gate.innerHTML = `
    <div class="auth-panel">
      <div class="auth-brand"><span class="auth-mark">DZ</span><div><b>DEAD ZONE</b><small>СЕТЕВОЙ ПРОФИЛЬ ВЫЖИВШЕГО</small></div></div>
      <div class="auth-kicker">СИСТЕМА ДОСТУПА · СЕКТОР 01</div>
      <h1 id="auth-title">ВХОД В УБЕЖИЩЕ</h1>
      <p class="auth-description" id="auth-description">Войди в свой профиль или создай новый, чтобы продолжить.</p>
      <form id="auth-form">
        <label for="auth-email">ЭЛЕКТРОННАЯ ПОЧТА</label>
        <input id="auth-email" type="email" autocomplete="email" placeholder="name@example.com" required>
        <label for="auth-password">ПАРОЛЬ</label>
        <input id="auth-password" type="password" autocomplete="current-password" minlength="6" placeholder="Не менее 6 символов" required>
        <button class="auth-submit" id="auth-submit" type="submit">ВОЙТИ</button>
      </form>
      <button class="auth-switch" id="auth-switch" type="button">НЕТ АККАУНТА? СОЗДАТЬ</button>
      <p class="auth-message" id="auth-message" role="status"></p>
      <div class="auth-foot">УЧЁТНАЯ ЗАПИСЬ ХРАНИТСЯ НА СЕРВЕРЕ · СОЕДИНЕНИЕ ЗАЩИЩЕНО</div>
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
let supabase = null;
let enteringWorld = false;

function say(text, error=false) {
  message.textContent = text;
  message.classList.toggle("error", error);
}
function setMode(next) {
  mode = next;
  gate.querySelector("#auth-title").textContent = mode === "login" ? "ВХОД В УБЕЖИЩЕ" : "НОВЫЙ ВЫЖИВШИЙ";
  gate.querySelector("#auth-description").textContent = mode === "login"
    ? "Войди в свой профиль, чтобы продолжить."
    : "Создай серверный аккаунт. Подтверди почту, если это потребуется.";
  submit.textContent = mode === "login" ? "ВОЙТИ" : "СОЗДАТЬ АККАУНТ";
  switchButton.textContent = mode === "login" ? "НЕТ АККАУНТА? СОЗДАТЬ" : "УЖЕ ЕСТЬ АККАУНТ? ВОЙТИ";
  password.autocomplete = mode === "login" ? "current-password" : "new-password";
  say("");
}
switchButton.addEventListener("click", () => setMode(mode === "login" ? "register" : "login"));

async function enterWorld(session) {
  if (!session?.user || enteringWorld) return;
  enteringWorld = true;
  say("ПРОФИЛЬ ПОДТВЕРЖДЁН. ПОДГОТОВКА МИРА…");
  submit.disabled = true;
  switchButton.disabled = true;
  try {
    const module = await import("./world.js?v=20261230-auth1");
    gate.remove();
    document.dispatchEvent(new CustomEvent("deadzone:authenticated", { detail: { userId: session.user.id } }));
  } catch (error) {
    say("Не удалось запустить игровой мир: " + (error?.message || "ошибка загрузки"), true);
    submit.disabled = false;
    switchButton.disabled = false;
    enteringWorld = false;
  }
}

if (!configured) {
  form.hidden = true;
  switchButton.hidden = true;
  gate.querySelector("#auth-title").textContent = "ТРЕБУЕТСЯ НАСТРОЙКА СЕРВЕРА";
  gate.querySelector("#auth-description").textContent = "Серверная авторизация подготовлена, но проект Supabase ещё не подключён.";
  say("Открой metro2033/js/supabase-config.js и укажи Project URL и публичный Publishable/anon key из настроек Supabase.", true);
} else {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (data.session) await enterWorld(data.session);
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user && gate.isConnected) enterWorld(session);
    });
  } catch (error) {
    say("Ошибка подключения к серверу: " + (error?.message || "проверь настройки Supabase"), true);
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!supabase) return;
    submit.disabled = true;
    say(mode === "login" ? "ПРОВЕРКА ДАННЫХ…" : "СОЗДАНИЕ ПРОФИЛЯ…");
    try {
      const credentials = { email: email.value.trim(), password: password.value };
      const result = mode === "login"
        ? await supabase.auth.signInWithPassword(credentials)
        : await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: location.href } });
      if (result.error) throw result.error;
      if (mode === "register" && !result.data.session) {
        say("Аккаунт создан. Проверь почту и перейди по ссылке подтверждения, затем вернись сюда.");
      } else if (result.data.session) {
        await enterWorld(result.data.session);
      } else {
        say("Сессия не получена. Попробуй войти ещё раз.");
      }
    } catch (error) {
      say(error?.message || "Не удалось выполнить запрос.", true);
    } finally {
      submit.disabled = false;
    }
  });
}
