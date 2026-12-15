import { RegForm } from "@/types/auth/user-data";

export interface ProcessResponseProps {
  data: RegForm;
  res: Response;
  result: any;
  t: any;
  ui: any;
  dispatch: any;
  startTimer: (seconds: number) => void;
  onSuccess: () => void;
}
