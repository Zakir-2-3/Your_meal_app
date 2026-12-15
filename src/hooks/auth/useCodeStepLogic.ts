import { SyntheticEvent, useEffect, useState } from "react";

import {
  UseCodeStepLogicProps,
  UseCodeStepLogicReturn,
} from "@/types/hooks/use-code-step-logic";

export const useCodeStepLogic = ({
  form,
  onSubmit,
  onResendCode,
}: UseCodeStepLogicProps): UseCodeStepLogicReturn => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { watch, trigger, handleSubmit } = form;

  // Перепроверяем совпадение повторного пароля при изменении основного
  useEffect(() => {
    const subscription = watch((_, { name }) => {
      if (name === "newPassword") {
        trigger("repeatPassword");
      }
    });

    return () => subscription.unsubscribe();
  }, [watch, trigger]);

  // Защита от двойного сабмита формы
  const handleFormSubmit = async (
    e: SyntheticEvent<HTMLFormElement, SubmitEvent>,
  ) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await handleSubmit(onSubmit)(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRepeatClick = async () => {
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onResendCode();
    } finally {
      setIsSubmitting(false);
    }
  };

  return { isSubmitting, handleFormSubmit, handleRepeatClick };
};
