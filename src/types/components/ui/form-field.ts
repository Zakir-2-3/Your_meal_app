import { ReactNode } from "react";

export interface FormFieldProps {
  label: string;
  id: string;
  error?: { message?: unknown };
  lang: string;
  children: ReactNode;
}
