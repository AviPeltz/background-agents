import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { Session } from "next-auth";
import { authOptions } from "@/lib/auth";
import { isPreviewStubSession, PREVIEW_STUB_ACTION_UNAVAILABLE_MESSAGE } from "@/lib/auth-mode";

type SessionResult = { session: Session } | { response: NextResponse };

function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export async function getRequiredSession(): Promise<SessionResult> {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return { response: unauthorizedResponse() };
  }

  return { session };
}

export async function getMutableSession(): Promise<SessionResult> {
  const sessionResult = await getRequiredSession();
  if ("response" in sessionResult) {
    return sessionResult;
  }

  if (isPreviewStubSession(sessionResult.session)) {
    return {
      response: NextResponse.json(
        { error: PREVIEW_STUB_ACTION_UNAVAILABLE_MESSAGE },
        { status: 501 }
      ),
    };
  }

  return sessionResult;
}
