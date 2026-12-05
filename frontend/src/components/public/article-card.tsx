import Link from "next/link";
import { Clock, Eye, ArrowUpRight } from "lucide-react";
import type { Post } from "@/types/api";
import { FeaturedImage } from "@/components/public/featured-image";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Badge,
  Skeleton,
} from "@/components/public/nb-ui";

export function ArticleCard({
  post,
  featured = false,
}: {
  post: Post;
  featured?: boolean;
}) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block h-full">
      <Card
        featured={featured}
        className="nb-interactive flex h-full flex-col justify-between"
      >
        {post.featured_media && (
          <FeaturedImage media={post.featured_media} />
        )}
        <div>
          <CardHeader>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {post.category && (
                <Badge variant={featured ? "default" : "yellow"}>
                  {post.category.name}
                </Badge>
              )}
              {post.tags?.slice(0, 2).map((tag) => (
                <Badge key={tag.id} variant="outline">
                  #{tag.name}
                </Badge>
              ))}
              <span className="inline-flex items-center gap-1 font-mono text-xs font-medium opacity-80">
                <Clock className="h-3.5 w-3.5" />
                {post.reading_time_min} min read
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-medium opacity-80">
                <Eye className="h-3.5 w-3.5" />
                {(post.views_count ?? 0).toLocaleString("id-ID")}
              </span>
            </div>
            <CardTitle className={featured ? "text-2xl sm:text-3xl" : "text-xl"}>
              {post.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="line-clamp-3 text-sm sm:text-base leading-relaxed opacity-90">
              {post.excerpt ?? ""}
            </p>
          </CardContent>
        </div>

        <CardFooter className="justify-between border-t-2 border-[var(--nb-border)] pt-4 font-display text-xs font-bold uppercase">
          <span>
            {post.published_at
              ? new Date(post.published_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "Draft"}
          </span>
          <span className="inline-flex items-center gap-1 group-hover:underline">
            Read <ArrowUpRight className="h-4 w-4" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}

export function ArticleCardSkeleton({ featured = false }: { featured?: boolean }) {
  return (
    <Card featured={false} className="flex h-full flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="mb-4 flex items-center gap-2">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-5 w-20" />
        </div>
        <Skeleton className={featured ? "mb-3 h-9 w-4/5" : "mb-3 h-7 w-4/5"} />
        <Skeleton className="mb-2 h-4 w-full" />
        <Skeleton className="mb-2 h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="mt-6 flex items-center justify-between border-t-2 border-[var(--nb-border)] pt-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-14" />
      </div>
    </Card>
  );
}
