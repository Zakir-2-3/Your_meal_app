import nodemailer from "nodemailer";

export const createMailTransporter = (timeoutMs = 30000) => {
  const port = Number(process.env.SMTP_PORT) || 587;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: { minVersion: "TLSv1.2" },
    // Используем IPv4, чтобы избежать таймаутов подключения к Gmail SMTP
    family: 4,
    connectionTimeout: timeoutMs,
    greetingTimeout: timeoutMs,
    socketTimeout: timeoutMs,
  });
};
