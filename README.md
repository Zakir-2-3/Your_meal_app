# 🍔 YourMeal — интернет-магазин (Next.js + TypeScript)

Веб-приложение интернет-магазина с каталогом блюд, адаптивным интерфейсом, корзиной, личным кабинетом, авторизацией и отправкой email-уведомлений с чеком и кодами подтверждения.

🌐 **[Открыть Live Demo (Vercel)](https://your-meal-app.vercel.app/)** &nbsp;|&nbsp; 🎨 **[Дизайн-макет в Figma](https://www.figma.com/design/QJoHnruBHpiQOAzKfbDCST/YouMeal--Copy-?node-id=0-1&p=f)**

<p align="center">
  <img src="./public/screenshots/01-main-page.png" alt="Главная страница" />
  <br />
  <sub><b>Главная страница</b></sub>
</p>

---

## 🛠 Технологический стек

* **Frontend:** Next.js 15 (App Router, Server & Client Components), React 19, TypeScript, SCSS (адаптивная вёрстка)
* **Стейт-менеджмент:** Redux Toolkit, Redux Persist
* **База данных и хранилище:** Supabase (PostgreSQL, Supabase Storage)
* **Авторизация и безопасность:** NextAuth.js (Google OAuth + Credentials), `bcryptjs`, валидация через React Hook Form + Zod
* **Почтовые уведомления:** Nodemailer (SMTP Gmail)
* **UI и работа с медиа:** Sharp (генерация blur-плейсхолдеров), Embla Carousel, Lottie, React Dropzone + Easy Crop, React Toastify
* **Локализация:** ручная мультиязычность RU / EN (словарь переводов в `i18n/`)
* **Тестирование:** Vitest, React Testing Library, Playwright (E2E + скриншотные тесты)

---

## ✨ Основной функционал и особенности реализации

### 1. Каталог, оптимизация загрузки и кастомные скелетоны
* Товары и их характеристики хранятся в **Supabase (PostgreSQL)**, а оптимизированные изображения блюд и аватарки загружены в **Supabase Storage** и подгружаются по ссылкам.
* Для плавного появления картинок без скачков вёрстки написан скрипт на базе **`sharp`** (`npm run generate-blur`), который генерирует `base64` blur-плейсхолдеры.
* Вместо сторонних библиотек реализованы собственные лёгкие **скелетоны** загрузки карточек и кастомный **индикатор загрузки (спиннер)** при запросах к серверу.
* Поддерживаются фильтрация по категориям, сортировка, живой поиск с **`debounce`**, карусель фото (**Embla Carousel**), избранное (**Lottie**), интерактивный рейтинг звёзд и переключение языка **RU / EN** через собственный словарь `i18n/`.

<table>
  <tr>
    <td align="center">
      <img src="./public/screenshots/02-blur-loading.png" width="380" alt="LQIP Blur загрузка" />
      <br />
      <sub><b>Плавная загрузка карточек (Sharp blur)</b></sub>
    </td>
    <td align="center">
      <img src="./public/screenshots/03-skeletons.png" width="380" alt="Кастомные скелетоны" />
      <br />
      <sub><b>Кастомные скелетоны при загрузке данных</b></sub>
    </td>
  </tr>
</table>

---

### 2. Корзина, промокоды, геолокация и email-чек
* Состояние корзины сохраняется в `localStorage` через **`redux-persist`** и не сбрасывается при перезагрузке страницы.
* Реализованы применение промокодов (скидка `-10%`), выбор чаевых, определение адреса по **геолокации** и отправка итогового чека с составом корзины на почту пользователя.

<table>
  <tr>
    <td align="center">
      <img src="./public/screenshots/04-cart-checkout.png" width="260" alt="Корзина и чек" />
      <br />
      <sub><b>Страница корзины и расчёт чека</b></sub>
    </td>
    <td align="center">
      <img src="./public/screenshots/05-promocode.png" width="260" alt="Промокоды" />
      <br />
      <sub><b>Активация промокода в профиле</b></sub>
    </td>
    <td align="center">
      <img src="./public/screenshots/06-geolocation.png" width="260" alt="Геолокация" />
      <br />
      <sub><b>Определение адреса по геолокации</b></sub>
    </td>
  </tr>
</table>

---

### 3. Авторизация, SMTP-рассылка и автоочистка базы данных
* Вход через **Google OAuth** или **Email + пароль** (`NextAuth.js`, хэширование через `bcryptjs`, валидация через **React Hook Form + Zod**).
* Настроена отправка писем через **Nodemailer (Gmail SMTP)**: подтверждение почты кодом (с возможностью повторной отправки при исчерпании попыток), восстановление забытого пароля и отправка чека.
* **Автоочистка БД:** временные данные регистрации удаляются сразу после успешного подтверждения почты, а неактивные аккаунты (более 30 дней без входа) автоматически удаляются из PostgreSQL при следующем обращении к авторизации/регистрации, чтобы не засорять базу.

<p align="center">
  <img src="./public/screenshots/07-smtp-email.png" width="460" alt="Чек из почты" />
  <br />
  <sub><b>Чек из почты</b></sub>
</p>

---

### 4. Личный кабинет и кроппер аватарок
* В профиле доступны редактирование личных данных, просмотр **истории заказов** и полное удаление аккаунта вместе со всеми данными из базы.
* Реализована загрузка аватарки через **`react-dropzone`** с интерактивной обрезкой (**`react-easy-crop`**) и сохранением результата в **Supabase Storage**.

<p align="center">
  <img src="./public/screenshots/08-profile-cropper.png" width="460" alt="Редактирование изображения" />
  <br />
  <sub><b>Редактирование изображения</b></sub>
</p>

---

## 🧪 Тестирование

Проект покрыт тестами четырёх типов:

| Тип тестов | Инструменты | Что проверяется |
| :--- | :--- | :--- |
| **Unit** | Vitest | Редьюсер корзины (`cartSlice`), расчёт скидок и утилиты верификации |
| **Компонентные** | React Testing Library | Рендер UI, клики пользователя и вызов коллбэков (`RatingStars`) |
| **E2E** | Playwright | Сценарии в реальном браузере Chromium (открытие главной страницы, добавление товара в корзину) |
| **Скриншотные** | Playwright | Визуальное сравнение главной страницы с эталонным снапшотом |

---

## 🚀 Локальный запуск

> 💡 Быстро посмотреть и покликать проект без настройки БД и почтового сервера можно в **[Live Demo](https://your-meal-app.vercel.app/)**.

1. **Клонируйте репозиторий и перейдите в папку проекта:**
   ```bash
   git clone https://github.com/Zakir-2-3/Your_meal_app
   cd Your_meal_app
   ```

2. **Установите зависимости:**
   ```bash
   npm install
   ```

3. **Настройте переменные окружения:**
   Создайте файл `.env.local` в корне проекта и заполните свои ключи (Supabase, NextAuth, Google OAuth, SMTP):
   ```env
   DATABASE_URL=
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=
   NEXTAUTH_DEBUG=

   SUPABASE_URL=
   SUPABASE_ANON_KEY=
   SUPABASE_SERVICE_ROLE_KEY=
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=

   GOOGLE_CLIENT_ID=
   GOOGLE_CLIENT_SECRET=

   SMTP_HOST=
   SMTP_PORT=
   SMTP_USER=
   SMTP_PASS=
   EMAIL_FROM=
   ```

4. **Запустите сервер разработки:**
   ```bash
   npm run dev
   ```
   Сайт откроется по адресу `http://localhost:3000`.

---

## 🛠 Основные команды

| Команда | Описание |
| :--- | :--- |
| `npm run dev` | Запуск проекта в режиме разработки |
| `npm run build` | Сборка продакшен-версии приложения |
| `npm run start` | Запуск собранного продакшен-сервера |
| `npm run lint` | Проверка кода линтером ESLint |
| `npm run generate-blur` | Генерация base64 blur-плейсхолдеров через Sharp |
| `npm run test` | Запуск Unit и компонентных тестов (Vitest) |
| `npm run test:run` | Однократный прогон всех Vitest-тестов |
| `npm run test:e2e` | Запуск E2E и скриншотных тестов (Playwright) |
