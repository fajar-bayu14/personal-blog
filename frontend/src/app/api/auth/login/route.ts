import { NextResponse } from "next/server";
import { BACKEND_URL } from "@/lib/api";
import {
  ACCESS_TOKEN_COOKIE,
  COOKIE_OPTIONS,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/auth";
import { isSameOrigin } from "@/lib/auth-server";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { success: false, message: "Forbidden" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const res = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.success) {
      return NextResponse.json(
        {
          success: false,
          message: data?.message || "Invalid credentials",
          errors: data?.errors,
        },
        { status: res.status || 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      message: data.message || "Logged in",
      data: { user: data.data?.user ?? null },
    });

    if (data.data?.access_token) {
      response.cookies.set(ACCESS_TOKEN_COOKIE, data.data.access_token, {
        ...COOKIE_OPTIONS,
        maxAge: data.data.expires_in ?? 60 * 60 * 24,
      });
    }

    if (data.data?.refresh_token) {
      response.cookies.set(REFRESH_TOKEN_COOKIE, data.data.refresh_token, {
        ...COOKIE_OPTIONS,
        maxAge: 60 * 60 * 24 * 7,
      });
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
