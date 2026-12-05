export const ACCESS_TOKEN_COOKIE = "blog_access_token";
export const REFRESH_TOKEN_COOKIE = "blog_refresh_token";

export const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
};
