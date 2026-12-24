import { redirect } from "next/navigation";
import {
  Activity,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  MapPin,
  Layers3,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Suspense } from "react";

import AnalyticsCharts from "@/components/analytics/analytics-charts";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board as BoardModel } from "@/lib/models";
import ColumnModel from "@/lib/models/column";
import JobApplicationModel from "@/lib/models/job-application";
import { initializeUserBoard } from "@/lib/init-user-board";

type MetricCardProps = {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
};

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
}: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums text-foreground">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMonth(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
  });
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

async function getAnalytics(userId: string) {
  await connectDB();

  let boardDoc = await BoardModel.findOne({ userId })
    .sort({ updatedAt: -1 })
    .lean();

  if (!boardDoc) {
    try {
      await initializeUserBoard(userId);

      boardDoc = await BoardModel.findOne({ userId })
        .sort({ updatedAt: -1 })
        .lean();
    } catch (error) {
      console.error("Failed to initialize analytics board:", error);
      return null;
    }
  }

  if (!boardDoc) {
    return null;
  }

  const columns = await ColumnModel.find({
    _id: { $in: boardDoc.columns },
    boardId: boardDoc._id,
  })
    .sort({ order: 1 })
    .lean();

  const columnIds = columns.map((column) => column._id);

  const applications = columnIds.length
    ? await JobApplicationModel.find({
        columnId: { $in: columnIds },
        boardId: boardDoc._id,
        userId,
      })
        .select(
          "company position location columnId appliedDate createdAt updatedAt",
        )
        .sort({ updatedAt: -1 })
        .lean()
    : [];

  const now = new Date();

  const monthStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    1,
  );

  const weekStart = new Date(
    now.getTime() - 7 * 24 * 60 * 60 * 1000,
  );

  const totalApplications = applications.length;

  const addedThisMonth = applications.filter(
    (application) => new Date(application.createdAt) >= monthStart,
  ).length;

  const updatedThisWeek = applications.filter(
    (application) => new Date(application.updatedAt) >= weekStart,
  ).length;

  const activityMap = new Map<string, number>();
  const activityDates: Date[] = [];

  for (let index = 5; index >= 0; index--) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - index,
      1,
    );

    activityDates.push(date);
    activityMap.set(getMonthKey(date), 0);
  }

  for (const application of applications) {
    const effectiveDate = application.appliedDate
      ? new Date(application.appliedDate)
      : new Date(application.createdAt);

    const key = getMonthKey(effectiveDate);

    if (activityMap.has(key)) {
      activityMap.set(key, (activityMap.get(key) ?? 0) + 1);
    }
  }

  const activity = activityDates.map((date) => ({
    month: formatMonth(date),
    applications: activityMap.get(getMonthKey(date)) ?? 0,
  }));

  const pipelineColors = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
  ];

  const applicationsByColumn = new Map<string, number>();

  for (const application of applications) {
    const columnId = String(application.columnId);

    applicationsByColumn.set(
      columnId,
      (applicationsByColumn.get(columnId) ?? 0) + 1,
    );
  }

  const pipeline = columns.map((column, index) => ({
    stage: column.name,
    count: applicationsByColumn.get(String(column._id)) ?? 0,
    fill: pipelineColors[index % pipelineColors.length],
  }));

  const locationMap = new Map<
    string,
    { location: string; count: number }
  >();

  for (const application of applications) {
    const location = application.location?.trim();

    if (!location) continue;

    const key = location.toLowerCase();
    const existing = locationMap.get(key);

    if (existing) {
      existing.count += 1;
    } else {
      locationMap.set(key, {
        location,
        count: 1,
      });
    }
  }

  const locations = Array.from(locationMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const recentApplications = applications.slice(0, 5).map((application) => {
    const column = columns.find(
      (item) => String(item._id) === String(application.columnId),
    );

    return {
      id: String(application._id),
      company: application.company,
      position: application.position,
      stage: column?.name ?? "Unknown stage",
      updatedAt: formatDate(new Date(application.updatedAt)),
    };
  });

  return {
    totalApplications,
    addedThisMonth,
    updatedThisWeek,
    stageCount: columns.length,
    activity,
    pipeline,
    locations,
    recentApplications,
  };
}

async function AnalyticsContent() {
  const session = await getSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const analytics = await getAnalytics(session.user.id);

  if (!analytics) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <BriefcaseBusiness className="mx-auto h-8 w-8 text-muted-foreground" />
          <h1 className="mt-4 text-lg font-semibold text-foreground">
            Unable to load analytics
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            We couldn&apos;t retrieve your career analytics. Please refresh
            the page or try again later.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto w-full max-w-[1800px] space-y-7 px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
        <header className="border-b border-border/80 pb-6">
          <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            <Activity className="h-4 w-4" />
            Career insights
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Analytics
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Understand your application activity, track your pipeline, and
            get a clearer picture of your job search progress.
          </p>
        </header>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Total applications"
            value={analytics.totalApplications}
            description="Across all your pipeline stages"
            icon={BriefcaseBusiness}
          />

          <MetricCard
            title="Added this month"
            value={analytics.addedThisMonth}
            description="New applications created this month"
            icon={CalendarDays}
          />

          <MetricCard
            title="Updated this week"
            value={analytics.updatedThisWeek}
            description="Applications updated in the last 7 days"
            icon={Clock3}
          />

          <MetricCard
            title="Pipeline stages"
            value={analytics.stageCount}
            description="Your configured application stages"
            icon={Layers3}
          />
        </section>

        <AnalyticsCharts
          activity={analytics.activity}
          pipeline={analytics.pipeline}
          locations={analytics.locations}
        />

        <section className="rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex flex-col gap-2 border-b border-border/80 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                Recent applications
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your five most recently updated opportunities.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Activity className="h-4 w-4" />
              Latest activity
            </div>
          </div>

          {analytics.recentApplications.length > 0 ? (
            <div className="divide-y divide-border/70">
              {analytics.recentApplications.map((application) => (
                <div
                  key={application.id}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {application.company}
                    </p>
                    <p className="mt-1 truncate text-sm text-muted-foreground">
                      {application.position}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <span className="rounded-full border border-primary/15 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
                      {application.stage}
                    </span>

                    <span className="text-xs tabular-nums text-muted-foreground">
                      {application.updatedAt}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="px-6 py-12 text-center">
              <MapPin className="mx-auto h-7 w-7 text-muted-foreground" />
              <p className="mt-3 text-sm font-medium text-foreground">
                No applications yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your application activity will appear here once you start
                adding opportunities.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function AnalyticsSkeleton() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto w-full max-w-[1800px] space-y-7 px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
        <header className="space-y-3 border-b border-border/80 pb-6">
          <div className="h-3 w-32 animate-pulse rounded bg-muted" />
          <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-muted" />
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-32 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-card xl:col-span-2" />
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-80 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <Suspense fallback={<AnalyticsSkeleton />}>
      <AnalyticsContent />
    </Suspense>
  );
}
