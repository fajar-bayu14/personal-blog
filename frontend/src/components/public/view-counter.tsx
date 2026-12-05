"use client";

import * as React from "react";
import { Eye } from "lucide-react";

export function ViewCounter({
  slug,
  initialViews,
}: {
  slug: string;
  initialViews: number;
}) {
  const [views, setViews] = React.useState(initialViews);

  React.useEffect(() => {
    let active = true;
    fetch(`/api/proxy/posts/${encodeURIComponent(slug)}/view`, {
      method: "POST",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (active && typeof json?.data?.views_count === "number") {
          setViews(json.data.views_count);
        }
      })
      .catch(() => {
        // Backend offline; keep initial count silently
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium">
      <Eye className="h-4 w-4" />
      {views.toLocaleString()} views
    </span>
  );
}
