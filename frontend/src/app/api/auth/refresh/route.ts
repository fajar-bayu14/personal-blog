import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BACKEND_URL } from "@/lib/api";
import { REFRESH_TOKEN_COOKIE } from "@/lib/auth";
import {
  clearAuthCookies,
  isSameOrigin,
  setAuthCookies,
  type AuthTokens,
} from "@/lib/auth-server";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { success: false, message: "Forbidden" },
      { status: 403 }
    );
  }

  const cookieStore = await cookies();
  const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  if (!refreshToken) {
    return NextResponse.json(
      { success: false, message: "Unauthenticated" },
      { status: 401 }
    );
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/v1/auth/refresh`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: "no-store",
    });

    const json = await res.json().catch(() => null);

    if (!res.ok || !json?.success || !json.data?.access_token) {
      const response = NextResponse.json(
        {
          success: false,
          message: json?.message || "Invalid refresh token",
        },
        { status: 401 }
      );
      clearAuthCookies(response);

      return response;
    }

    const response = NextResponse.json({
      success: true,
      message: "Token refreshed",
      data: { user: json.data.user ?? null },
    });

    setAuthCookies(response, json.data as AuthTokens);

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
