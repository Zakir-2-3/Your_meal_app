import { SubmitHandler } from "react-hook-form";

export interface UseVerifyCodeFormProps {
  email: string;
  name: string;
  password: string;
  attempts: number;
  startTimer: (seconds: number) => void;
  setAttempts: (val: number) => void;
  onSubmit: SubmitHandler<{ code: string }>;
}

export interface UseVerifyCodeFormReturn {
  isSubmitting: boolean;
  handleResendCode: () => Promise<void>;
  handleFormSubmit: (
    e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>,
  ) => Promise<void>;
  handleCodeChange: (val: string) => void;
}
