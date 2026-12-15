import type { Session } from "next-auth";
import type { JWT } from "next-auth/jwt";

export type AppJWT = JWT & {
  id?: string;
  error?: string;
};

export type AppSession = Session & {
  error?: string;
  user: NonNullable<Session["user"]> & {
    id?: string;
  };
};
