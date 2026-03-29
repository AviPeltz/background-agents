import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import { checkAccessAllowed, parseAllowlist } from "./access-control";
import { getServerAuthMode, isPreviewStubAuthMode, PREVIEW_STUB_AUTH_MODE } from "./auth-mode";

// Extend NextAuth types to include GitHub-specific user info
declare module "next-auth" {
  interface Session {
    authMode?: "github" | "preview-stub";
    user: {
      id?: string; // GitHub user ID
      login?: string; // GitHub username
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    authMode?: "github" | "preview-stub";
    accessToken?: string;
    refreshToken?: string;
    accessTokenExpiresAt?: number; // Unix timestamp in milliseconds
    githubUserId?: string;
    githubLogin?: string;
  }
}

const authMode = getServerAuthMode();
const previewUser = {
  id: "preview-user",
  login: process.env.PREVIEW_AUTH_LOGIN ?? "preview-user",
  name: process.env.PREVIEW_AUTH_NAME ?? "Preview User",
  email: process.env.PREVIEW_AUTH_EMAIL ?? "preview@example.com",
};

export const authOptions: NextAuthOptions = {
  debug: process.env.NODE_ENV === "development" || process.env.NEXTAUTH_DEBUG === "true",
  session: {
    strategy: "jwt",
  },
  providers: [
    ...(isPreviewStubAuthMode(authMode)
      ? [
          CredentialsProvider({
            id: PREVIEW_STUB_AUTH_MODE,
            name: "Preview",
            credentials: {},
            async authorize() {
              return previewUser;
            },
          }),
        ]
      : [
          GitHubProvider({
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET!,
            authorization: {
              params: {
                scope: "read:user user:email repo",
              },
            },
          }),
        ]),
  ],
  callbacks: {
    async signIn({ account, profile, user }) {
      if (isPreviewStubAuthMode(authMode) || account?.provider === PREVIEW_STUB_AUTH_MODE) {
        return true;
      }

      const config = {
        allowedDomains: parseAllowlist(process.env.ALLOWED_EMAIL_DOMAINS),
        allowedUsers: parseAllowlist(process.env.ALLOWED_USERS),
      };

      const githubProfile = profile as { login?: string };
      const isAllowed = checkAccessAllowed(config, {
        githubUsername: githubProfile.login,
        email: user.email ?? undefined,
      });

      if (!isAllowed) {
        return false;
      }
      return true;
    },
    async jwt({ token, account, profile, user }) {
      if (
        account?.provider === PREVIEW_STUB_AUTH_MODE ||
        token.authMode === PREVIEW_STUB_AUTH_MODE
      ) {
        token.authMode = PREVIEW_STUB_AUTH_MODE;
        token.githubUserId = typeof user?.id === "string" ? user.id : previewUser.id;
        token.githubLogin = previewUser.login;
        return token;
      }

      token.authMode = "github";

      if (account) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token as string | undefined;
        // expires_at is in seconds, convert to milliseconds (only set if provided)
        token.accessTokenExpiresAt = account.expires_at ? account.expires_at * 1000 : undefined;
      }
      if (profile) {
        // GitHub profile includes id (numeric) and login (username)
        const githubProfile = profile as { id?: number; login?: string };
        if (githubProfile.id) {
          token.githubUserId = githubProfile.id.toString();
        }
        if (githubProfile.login) {
          token.githubLogin = githubProfile.login;
        }
      }
      return token;
    },
    async session({ session, token }) {
      session.authMode = token.authMode;

      if (session.user) {
        session.user.id = token.githubUserId;
        session.user.login = token.githubLogin;
      }

      if (token.authMode === PREVIEW_STUB_AUTH_MODE) {
        session.user = {
          id: previewUser.id,
          login: previewUser.login,
          name: previewUser.name,
          email: previewUser.email,
          image: null,
        };
      }

      return session;
    },
  },
  pages: {
    error: "/access-denied",
  },
};
