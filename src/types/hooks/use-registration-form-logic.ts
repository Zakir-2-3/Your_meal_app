import { useRegistrationUI } from "@/hooks/auth/useRegistrationUI";
import { useRegistrationLogic } from "@/hooks/auth/useRegistrationLogic";
import { useUserDataLoader } from "@/hooks/auth/useUserDataLoader";

export interface UseRegistrationFormLogicProps {
  ui: ReturnType<typeof useRegistrationUI>;
  logic: ReturnType<typeof useRegistrationLogic>;
  loadUserData: ReturnType<typeof useUserDataLoader>["loadUserData"];
}
