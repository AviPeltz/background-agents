import type { Session } from "next-auth";

export const PREVIEW_STUB_AUTH_MODE = "preview-stub";
export const GITHUB_AUTH_MODE = "github";
export const PREVIEW_STUB_ACTION_UNAVAILABLE_MESSAGE =
  "Preview mode disables live GitHub-backed actions.";

export type AppAuthMode = typeof GITHUB_AUTH_MODE | typeof PREVIEW_STUB_AUTH_MODE;

export function isPreviewStubAuthMode(
  authMode: AppAuthMode | string | null | undefined
): authMode is typeof PREVIEW_STUB_AUTH_MODE {
  return authMode === PREVIEW_STUB_AUTH_MODE;
}

export function getServerAuthMode(): AppAuthMode {
  return isPreviewStubAuthMode(process.env.AUTH_MODE) ? PREVIEW_STUB_AUTH_MODE : GITHUB_AUTH_MODE;
}

export function getPublicAuthMode(): AppAuthMode {
  return isPreviewStubAuthMode(process.env.NEXT_PUBLIC_AUTH_MODE)
    ? PREVIEW_STUB_AUTH_MODE
    : GITHUB_AUTH_MODE;
}

export function isPreviewStubSession(session: Session | null | undefined): boolean {
  return isPreviewStubAuthMode(session?.authMode);
}
