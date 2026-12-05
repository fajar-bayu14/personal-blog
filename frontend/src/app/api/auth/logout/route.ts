import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BACKEND_URL } from "@/lib/api";
import { REFRESH_TOKEN_COOKIE } from "@/lib/auth";
import {
  clearAuthCookies,
  isSameOrigin,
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

  if (refreshToken) {
    try {
      await fetch(`${BACKEND_URL}/api/v1/auth/logout`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
        cache: "no-store",
      });
    } catch {
      // Cookies are cleared even when the backend is unreachable.
    }
  }

  const response = NextResponse.json({
    success: true,
    message: "Logged out",
    data: null,
  });

  clearAuthCookies(response);

  return response;
}
