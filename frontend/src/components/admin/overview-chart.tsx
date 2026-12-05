"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  views: {
    label: "Views",
    color: "var(--chart-1)",
  },
  posts: {
    label: "Posts",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export interface OverviewChartPoint {
  label: string;
  views: number;
  posts: number;
}

const fallbackData: OverviewChartPoint[] = [
  { label: "Mon", views: 0, posts: 0 },
  { label: "Tue", views: 0, posts: 0 },
  { label: "Wed", views: 0, posts: 0 },
  { label: "Thu", views: 0, posts: 0 },
  { label: "Fri", views: 0, posts: 0 },
  { label: "Sat", views: 0, posts: 0 },
  { label: "Sun", views: 0, posts: 0 },
];

export function OverviewChart({
  data,
  isOffline = false,
}: {
  data?: OverviewChartPoint[];
  isOffline?: boolean;
}) {
  const chartData = data && data.length > 0 ? data : fallbackData;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Content &amp; Reader Activity</CardTitle>
        <CardDescription>
          {isOffline
            ? "Menunggu koneksi API backend (port 8080) untuk data aktivitas mingguan."
            : "Ringkasan jumlah pembaca dan publikasi artikel 7 hari terakhir."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[240px] w-full">
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="views" fill="var(--color-views)" radius={4} />
            <Bar dataKey="posts" fill="var(--color-posts)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
