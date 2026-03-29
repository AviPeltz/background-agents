import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { controlPlaneFetch } from "@/lib/control-plane";
import { getMutableSession } from "@/lib/server-session";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const sessionResult = await getMutableSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  const { id } = await params;

  try {
    const response = await controlPlaneFetch(`/automations/${id}/trigger`, {
      method: "POST",
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Failed to trigger automation:", error);
    return NextResponse.json({ error: "Failed to trigger automation" }, { status: 500 });
  }
}
