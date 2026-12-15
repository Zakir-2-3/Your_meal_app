import { FormFieldProps } from "@/types/components/ui/form-field";

const FormField = ({ label, id, error, lang, children }: FormFieldProps) => {
  return (
    <div className="registration-form__field">
      <label className="registration-form__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {typeof error?.message === "string" && (
        <p
          className={`registration-form__input--error ${lang === "en" ? "english-style" : ""}`}
        >
          {error.message}
        </p>
      )}
    </div>
  );
};

export default FormField;
