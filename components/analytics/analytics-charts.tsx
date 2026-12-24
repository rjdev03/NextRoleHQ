
"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

type ActivityData = {
  month: string;
  applications: number;
};

type PipelineData = {
  stage: string;
  count: number;
  fill: string;
};

type LocationData = {
  location: string;
  count: number;
};

type AnalyticsChartsProps = {
  activity: ActivityData[];
  pipeline: PipelineData[];
  locations: LocationData[];
};

const activityConfig = {
  applications: {
    label: "Applications",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

const pipelineConfig = {
  count: {
    label: "Applications",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const locationConfig = {
  count: {
    label: "Applications",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

export default function AnalyticsCharts({
  activity,
  pipeline,
  locations,
}: AnalyticsChartsProps) {
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm xl:col-span-2 sm:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Application activity
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Applications submitted over the last six months.
          </p>
        </div>

        <ChartContainer
          config={activityConfig}
          className="h-70 w-full"
        >
          <AreaChart
            accessibilityLayer
            data={activity}
            margin={{ top: 12, right: 12, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id="applicationFill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--color-applications)"
                  stopOpacity={0.28}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-applications)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              fontSize={12}
              stroke="var(--muted-foreground)"
            />

            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              fontSize={12}
              stroke="var(--muted-foreground)"
            />

            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" />}
            />

            <Area
              dataKey="applications"
              type="monotone"
              stroke="var(--color-applications)"
              strokeWidth={2.5}
              fill="url(#applicationFill)"
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ChartContainer>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Pipeline distribution
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            How your applications are distributed across your stages.
          </p>
        </div>

        {pipeline.length > 0 ? (
          <ChartContainer
            config={pipelineConfig}
            className="mx-auto h-70 w-full max-w-105"
          >
            <PieChart>
              <ChartTooltip
                content={<ChartTooltipContent nameKey="stage" />}
              />

              <Pie
                data={pipeline}
                dataKey="count"
                nameKey="stage"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
                stroke="var(--card)"
                strokeWidth={3}
              >
                {pipeline.map((entry) => (
                  <Cell key={entry.stage} fill={entry.fill} />
                ))}
              </Pie>

              <ChartLegend
                content={<ChartLegendContent nameKey="stage" />}
                verticalAlign="bottom"
              />
            </PieChart>
          </ChartContainer>
        ) : (
          <div className="flex h-70 items-center justify-center text-sm text-muted-foreground">
            No pipeline data available yet.
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Applications by location
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your most common application locations.
          </p>
        </div>

        {locations.length > 0 ? (
          <ChartContainer
            config={locationConfig}
            className="h-70 w-full"
          >
            <BarChart
              accessibilityLayer
              data={locations}
              layout="vertical"
              margin={{ top: 0, right: 12, left: 8, bottom: 0 }}
            >
              <CartesianGrid
                horizontal={false}
                stroke="var(--border)"
                strokeDasharray="3 3"
              />

              <XAxis
                type="number"
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                fontSize={12}
                stroke="var(--muted-foreground)"
              />

              <YAxis
                type="category"
                dataKey="location"
                width={100}
                axisLine={false}
                tickLine={false}
                fontSize={12}
                stroke="var(--muted-foreground)"
              />

              <ChartTooltip
                cursor={{ fill: "var(--muted)", opacity: 0.35 }}
                content={<ChartTooltipContent />}
              />

              <Bar
                dataKey="count"
                fill="var(--color-count)"
                radius={[0, 5, 5, 0]}
                barSize={22}
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="flex h-70 items-center justify-center text-sm text-muted-foreground">
            Add application locations to see insights here.
          </div>
        )}
      </section>
    </div>
  );
}
