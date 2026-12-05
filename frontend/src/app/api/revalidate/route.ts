import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  const body = await request.json().catch(() => ({}));

  if (secret && body?.secret !== secret) {
    return NextResponse.json(
      { success: false, message: "Invalid revalidation secret" },
      { status: 401 }
    );
  }

  const tags: string[] = Array.isArray(body?.tags) ? body.tags : ["posts"];
  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  revalidatePath("/");
  if (typeof body?.slug === "string" && body.slug.length > 0) {
    revalidatePath(`/blog/${body.slug}`);
  }

  return NextResponse.json({
    success: true,
    revalidated: true,
    tags,
    slug: body?.slug ?? null,
    timestamp: new Date().toISOString(),
  });
}
