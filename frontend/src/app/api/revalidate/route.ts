import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";

function safeEqual(provided: string, expected: string): boolean {
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);

  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;

  if (!secret) {
    return NextResponse.json(
      { success: false, message: "Revalidation is not configured" },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const provided = typeof body?.secret === "string" ? body.secret : "";

  if (!safeEqual(provided, secret)) {
    return NextResponse.json(
      { success: false, message: "Invalid revalidation secret" },
      { status: 401 }
    );
  }

  const tags: string[] = Array.isArray(body?.tags)
    ? body.tags.filter((tag: unknown): tag is string => typeof tag === "string")
    : ["posts"];
  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  revalidatePath("/");
  if (typeof body?.slug === "string" && body.slug.length > 0) {
    revalidatePath(`/blog/${body.slug}`, "page");
  }

  return NextResponse.json({
    success: true,
    revalidated: true,
    tags,
    slug: body?.slug ?? null,
    timestamp: new Date().toISOString(),
  });
}

export async function GET() {
  return NextResponse.json(
    { success: false, message: "Method not allowed" },
    { status: 405 }
  );
}
