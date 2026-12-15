import { Metadata } from "next";
import localFont from "next/font/local";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import AppProvider from "./AppProvider";
import Header from "@/components/layout/Header/Header";
import Footer from "@/components/layout/Footer/Footer";
import ScrollToTop from "@/components/layout/ScrollToTop/ScrollToTop";
import GlobalSpinner from "@/components/product/GlobalSpinner/GlobalSpinner";
import RegistrationForm from "@/components/auth/RegistrationForm/RegistrationForm";

import "@/styles/reset.css";
import "@/styles/globals.scss";
import "@/styles/toastify.scss";

const nunito = localFont({
  src: [
    {
      path: "../assets/fonts/nunito-cyrillic-wght-normal.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "../assets/fonts/nunito-latin-wght-normal.woff2",
      weight: "400 700",
      style: "normal",
    },
  ],
  display: "swap",
  fallback: ["Arial", "sans-serif"],
});

export const metadata: Metadata = {
  title: "YourMeal",
  description: "Лучшие блюда в YourMeal!",
  icons: "/favicon.ico",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className={nunito.className}>
        <AppProvider>
          <Header />
          <main className="main">{children}</main>
          <Footer />
          <RegistrationForm />
          <ToastContainer
            position="top-right" // Позиция тостов
            autoClose={3000} // Автозакрытие через 3 секунды
            hideProgressBar={false} // Показывать прогресс-бар
            newestOnTop={false} // Новые тосты снизу
            closeOnClick // Закрывать по клику
            rtl={false} // Направление текста (слева направо)
            pauseOnFocusLoss // Пауза при потере фокуса
            draggable // Возможность перетаскивать тосты
            pauseOnHover // Пауза при наведении
          />
          <ScrollToTop />
          <GlobalSpinner />
        </AppProvider>
      </body>
    </html>
  );
}
