import { createMailTransporter } from "./createMailTransporter";
import { passwordRecoveryEmailTemplate } from "../emailTemplates/passwordRecoveryEmailTemplate";

export async function sendPasswordRecoveryEmail(
  email: string,
  code: string,
  lang: "ru" | "en" = "ru",
) {
  const transporter = createMailTransporter();
  const subject = lang === "ru" ? "Восстановление пароля" : "Password Recovery";

  await transporter.sendMail({
    from: `"YourMeal" <${process.env.SMTP_USER}>`,
    to: email,
    subject,
    html: passwordRecoveryEmailTemplate(code, lang),
  });
}
