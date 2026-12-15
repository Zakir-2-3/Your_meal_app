import { createMailTransporter } from "./createMailTransporter";
import { verificationEmailTemplate } from "../emailTemplates/verificationEmailTemplate";

export async function sendVerificationEmail(
  code: string,
  email: string,
  lang: "ru" | "en" = "ru",
  isResend = false,
) {
  const transporter = createMailTransporter(5000);

  // Проверяем доступность SMTP с жёстким лимитом 5 сек до отправки письма
  try {
    await Promise.race([
      transporter.verify(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("SMTP_VERIFY_TIMEOUT")), 5000),
      ),
    ]);
  } catch (verifyError) {
    console.error("SMTP verify failed:", verifyError);
    throw new Error("SMTP_UNAVAILABLE");
  }

  const subject =
    lang === "ru"
      ? isResend
        ? "Повторное подтверждение регистрации"
        : "Код подтверждения регистрации"
      : isResend
        ? "Resend registration confirmation"
        : "Registration verification code";

  const html = verificationEmailTemplate(code, lang);

  await transporter.sendMail({
    from: `"YourMeal" <${process.env.SMTP_USER}>`,
    to: email,
    subject,
    html,
  });
}
