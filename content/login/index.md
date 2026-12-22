---
title: Авторизация — TDOC
description: Демонстрационная страница входа во внутренний контур
---

<div class="tdoc-login-page">
  <div class="tdoc-eyebrow">TDOC · ВНУТРЕННИЙ КОНТУР</div>
  <h1>Авторизация</h1>
  <p>Демонстрационная форма входа. Проверка логина и пароля не выполняется.</p>
  <form class="tdoc-login-form" id="tdoc-login-form">
    <label for="tdoc-login-email">Электронная почта
      <input id="tdoc-login-email" name="email" type="email" value="sisv@tavrida.ru" autocomplete="username" required>
    </label>
    <label for="tdoc-login-password">Пароль
      <input id="tdoc-login-password" name="password" type="password" value="tdoc-demo-password" autocomplete="current-password" required>
    </label>
    <div class="tdoc-login-note">Макет интерфейса: данные заполнены автоматически, пароль отображается точками. Нажатие «Войти» открывает внутренний контур без реальной аутентификации.</div>
    <button type="submit">Войти</button>
  </form>
  <p><a href="https://semsig13-tech.github.io/NEW-DESIGN/">← Вернуться во внешний контур</a></p>
</div>
<script src="/NEW-DESIGN/static/tdoc-design.js"></script>
