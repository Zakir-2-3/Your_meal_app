import NextAuth, { type AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";

import { supabaseAdmin } from "@/lib/supabase/supabaseAdminClient";
import { cleanupOldUsers } from "@/lib/user/cleanupOldUsers";

import { AppJWT, AppSession } from "@/types/auth/next-auth";

const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30; // 30 дней
const STALE_CODES_TTL_MS = 2 * 60 * 60 * 1000; // 2 часа

export const authOptions: AuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "select_account",
          access_type: "offline",
          response_type: "code",
          scope: "openid email profile",
        },
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SEC,
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google" && user?.email) {
        await cleanupOldUsers();

        await supabaseAdmin
          .from("VerificationCode")
          .delete()
          .lt(
            "createdAt",
            new Date(Date.now() - STALE_CODES_TTL_MS).toISOString(),
          );

        const { data: existingUser } = await supabaseAdmin
          .from("users")
          .select("id, password")
          .eq("email", user.email)
          .maybeSingle();

        // Блокируем вход через Google, если почта уже зарегистрирована по паролю
        if (existingUser?.password) {
          return "/?error=EmailAlreadyRegistered";
        }
      }
      return true;
    },

    async jwt({ token, user, account }) {
      const appToken = token as AppJWT;
      await cleanupOldUsers();

      // При первом входе через Google синхронизируем или создаём профиль в Supabase
      if (account && user?.email) {
        const { data: existingUser } = await supabaseAdmin
          .from("users")
          .select("*")
          .eq("email", user.email)
          .maybeSingle();

        if (existingUser) {
          appToken.id = existingUser.id;
          appToken.email = existingUser.email;
          appToken.name = existingUser.name;
          appToken.picture = existingUser.avatar;
          return appToken;
        }

        const { data: newUser, error: insertError } = await supabaseAdmin
          .from("users")
          .insert([
            {
              email: user.email,
              name: user.name,
              avatar: user.image,
              createdAt: new Date().toISOString(),
            },
          ])
          .select()
          .single();

        if (insertError) {
          console.error("Error creating user:", insertError);
          appToken.error = "SignInError";
          return appToken;
        }

        appToken.id = newUser.id;
        appToken.email = newUser.email;
        appToken.name = newUser.name;
        appToken.picture = newUser.avatar;
        return appToken;
      }

      return appToken;
    },

    async session({ session, token }) {
      const appSession = session as AppSession;
      const appToken = token as AppJWT;

      if (appToken.error) {
        appSession.error = appToken.error;
        return appSession;
      }

      if (appSession.user) {
        appSession.user.id = appToken.id;
        appSession.user.email = appToken.email;
        appSession.user.name = appToken.name;
        appSession.user.image = appToken.picture;
      }

      return appSession;
    },
  },
  secret: process.env.NEXTAUTH_SECRET!,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
