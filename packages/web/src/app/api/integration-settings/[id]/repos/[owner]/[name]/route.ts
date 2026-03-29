import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { controlPlaneFetch } from "@/lib/control-plane";
import { getMutableSession, getRequiredSession } from "@/lib/server-session";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; owner: string; name: string }> }
) {
  const sessionResult = await getRequiredSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  const { id, owner, name } = await params;

  try {
    const response = await controlPlaneFetch(
      `/integration-settings/${encodeURIComponent(id)}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`
    );
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Failed to fetch repo integration settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch repo integration settings" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; owner: string; name: string }> }
) {
  const sessionResult = await getMutableSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  const { id, owner, name } = await params;

  try {
    const body = await request.json();
    const response = await controlPlaneFetch(
      `/integration-settings/${encodeURIComponent(id)}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
      {
        method: "PUT",
        body: JSON.stringify(body),
      }
    );
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Failed to update repo integration settings:", error);
    return NextResponse.json(
      { error: "Failed to update repo integration settings" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; owner: string; name: string }> }
) {
  const sessionResult = await getMutableSession();
  if ("response" in sessionResult) {
    return sessionResult.response;
  }

  const { id, owner, name } = await params;

  try {
    const response = await controlPlaneFetch(
      `/integration-settings/${encodeURIComponent(id)}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`,
      {
        method: "DELETE",
      }
    );
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Failed to delete repo integration settings:", error);
    return NextResponse.json(
      { error: "Failed to delete repo integration settings" },
      { status: 500 }
    );
  }
}
