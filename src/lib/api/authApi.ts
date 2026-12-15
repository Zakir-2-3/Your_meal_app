import { RegForm } from "@/types/auth/user-data";

const postJson = (url: string, payload: unknown) => {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

export const signInRequest = (email: string, password: string) => {
  return postJson("/api/auth/sign-in", { email, password });
};

export const signUpRequest = (data: RegForm, city: string, lang: string) => {
  return postJson("/api/auth/register", { ...data, city, lang });
};

export const verifyCodeRequest = (
  email: string,
  code: string,
  city: string,
) => {
  return postJson("/api/auth/verify", { email, code, city });
};

export const forgotPasswordRequest = (email: string, lang: string) => {
  return postJson("/api/auth/forgot-password", { email, lang });
};

export const resetPasswordRequest = (
  email: string,
  code: string,
  newPassword: string,
) => {
  return postJson("/api/auth/reset-password", { email, code, newPassword });
};

export const changePasswordRequest = (email: string, newPassword: string) => {
  return postJson("/api/auth/change-password", { email, newPassword });
};

export const resendVerificationCodeRequest = (
  email: string,
  name: string,
  password: string,
  lang: string,
) => {
  return postJson("/api/auth/register", {
    email,
    name,
    password,
    isResend: true,
    lang,
  });
};
