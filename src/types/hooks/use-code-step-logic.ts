import { UseFormReturn } from "react-hook-form";
import { CodeStepData } from "@/types/components/auth/forgot-password-form";

export interface UseCodeStepLogicProps {
  form: UseFormReturn<CodeStepData>;
  onSubmit: (data: CodeStepData) => Promise<void>;
  onResendCode: () => Promise<void>;
}

export interface UseCodeStepLogicReturn {
  isSubmitting: boolean;
  handleFormSubmit: (
    e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>,
  ) => Promise<void>;
  handleRepeatClick: () => Promise<void>;
}
