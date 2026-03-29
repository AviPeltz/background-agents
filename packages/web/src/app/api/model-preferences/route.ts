import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { controlPlaneFetch } from "@/lib/control-plane";
import { getMutableSession, getRequiredSession } from "@/lib/server-session";

export async function GET() {
  const sessionResult = await getRequiredSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  try {
    const response = await controlPlaneFetch("/model-preferences");
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Failed to fetch model preferences:", error);
    return NextResponse.json({ error: "Failed to fetch model preferences" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const sessionResult = await getMutableSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  try {
    const body = await request.json();

    const response = await controlPlaneFetch("/model-preferences", {
      method: "PUT",
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Failed to update model preferences:", error);
    return NextResponse.json({ error: "Failed to update model preferences" }, { status: 500 });
  }
}
