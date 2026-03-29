import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { controlPlaneFetch } from "@/lib/control-plane";
import { buildControlPlanePath } from "@/lib/control-plane-query";
import { getMutableSession, getRequiredSession } from "@/lib/server-session";

export async function GET(request: NextRequest) {
  const sessionResult = await getRequiredSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  const path = buildControlPlanePath("/automations", request.nextUrl.searchParams);

  try {
    const response = await controlPlaneFetch(path);
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Failed to fetch automations:", error);
    return NextResponse.json({ error: "Failed to fetch automations" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const sessionResult = await getMutableSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  try {
    const body = await request.json();
    const { session } = sessionResult;
    const user = session.user;
    const userId = user.id || user.email || "anonymous";

    const response = await controlPlaneFetch("/automations", {
      method: "POST",
      body: JSON.stringify({ ...body, userId }),
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Failed to create automation:", error);
    return NextResponse.json({ error: "Failed to create automation" }, { status: 500 });
  }
}
