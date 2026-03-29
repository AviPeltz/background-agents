import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { controlPlaneFetch } from "@/lib/control-plane";
import { getMutableSession } from "@/lib/server-session";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const sessionResult = await getMutableSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  const { session } = sessionResult;
  const { id } = await params;
  const userId = session.user.id || session.user.email || "anonymous";

  try {
    const response = await controlPlaneFetch(`/sessions/${id}/unarchive`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Unarchive session error:", error);
    return NextResponse.json({ error: "Failed to unarchive session" }, { status: 500 });
  }
}
