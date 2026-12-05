import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { BACKEND_URL } from "@/lib/api";
import { ACCESS_TOKEN_COOKIE } from "@/lib/auth";
import {
  clearAuthCookies,
  isSameOrigin,
  refreshSession,
  setAuthCookies,
  type AuthTokens,
} from "@/lib/auth-server";

async function forwardRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  if (
    request.method !== "GET" &&
    request.method !== "HEAD" &&
    !isSameOrigin(request)
  ) {
    return NextResponse.json(
      { success: false, message: "Forbidden" },
      { status: 403 }
    );
  }

  const { path } = await context.params;
  const targetPath = path.join("/");
  const search = request.nextUrl.search;
  const targetUrl = `${BACKEND_URL}/api/v1/${targetPath}${search}`;

  const cookieStore = await cookies();
  const contentType = request.headers.get("content-type");
  let body: BodyInit | undefined;

  if (request.method !== "GET" && request.method !== "HEAD") {
    if (contentType?.includes("multipart/form-data")) {
      body = await request.formData();
    } else {
      body = await request.text();
    }
  }

  const send = async (token?: string) => {
    const headers = new Headers();
    headers.set("Accept", "application/json");

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    if (contentType && !contentType.includes("multipart/form-data")) {
      headers.set("Content-Type", contentType);
    }

    return fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
    });
  };

  try {
    const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;
    let res = await send(accessToken);
    let rotated: AuthTokens | null = null;

    if (res.status === 401) {
      rotated = await refreshSession();

      if (rotated) {
        res = await send(rotated.access_token);
      }
    }

    const data = await res.json().catch(() => null);

    const response = NextResponse.json(
      data ?? { success: res.ok, message: res.statusText },
      { status: res.status }
    );

    if (rotated && res.status !== 401) {
      setAuthCookies(response, rotated);
    } else if (res.status === 401) {
      clearAuthCookies(response);
    }

    return response;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: `Backend API at ${BACKEND_URL} is unavailable.`,
      },
      { status: 503 }
    );
  }
}

export const GET = forwardRequest;
export const POST = forwardRequest;
export const PUT = forwardRequest;
export const DELETE = forwardRequest;
