
import KanbanBoard from "@/components/kanban-board";
import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board as BoardModel } from "@/lib/models";
import ColumnModel from "@/lib/models/column";
import JobApplicationModel from "@/lib/models/job-application";
import type { Board } from "@/lib/models/models.types";
import { initializeUserBoard } from "@/lib/init-user-board";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, BriefcaseBusiness } from "lucide-react";

async function getBoardByUserId(userId: string): Promise<Board | null> {
  await connectDB();

  const boardDoc = await BoardModel.findOne({ userId })
    .sort({ updatedAt: -1 })
    .lean();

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

  const applications = await JobApplicationModel.find({
    columnId: { $in: columnIds },
    boardId: boardDoc._id,
    userId,
  })
    .sort({ order: 1, _id: 1 })
    .lean();

  const applicationsByColumn = new Map<string, typeof applications>();

  for (const application of applications) {
    const columnId = String(application.columnId);
    const existingApplications = applicationsByColumn.get(columnId) ?? [];

    existingApplications.push(application);
    applicationsByColumn.set(columnId, existingApplications);
  }

  const populatedBoard = {
    ...boardDoc,
    columns: columns.map((column) => ({
      ...column,
      jobApplications:
        applicationsByColumn.get(String(column._id)) ?? [],
    })),
  };

  return JSON.parse(JSON.stringify(populatedBoard)) as Board;
}

async function getOrInitializeBoard(userId: string) {
  let board = await getBoardByUserId(userId);

  if (!board) {
    try {
      await initializeUserBoard(userId);
      board = await getBoardByUserId(userId);
    } catch (error) {
      console.error("Failed to initialize board:", error);
      return null;
    }
  }

  return board;
}

async function DashboardPage() {
  const session = await getSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const board = await getOrInitializeBoard(session.user.id);

  if (!board) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background p-4">
        <div className="flex max-w-md flex-col items-center justify-center rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </div>

          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            Failed to load your workspace
          </h2>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            We couldn&apos;t retrieve your career workspace. Please refresh the
            page or try again later.
          </p>
        </div>
      </div>
    );
  }

  const applicationCount = board.columns.reduce(
    (total, column) => total + (column.jobApplications?.length ?? 0),
    0,
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
        <header className="mb-7 flex flex-col gap-5 border-b border-border/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              <BriefcaseBusiness className="h-4 w-4" />
              Career workspace
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {board.name}
              </h1>

              <span className="inline-flex items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-emerald-600 dark:text-emerald-400">
                Active workspace
              </span>
            </div>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Organize your opportunities, manage every stage, and keep your
              next career move in view.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="rounded-xl border border-border/80 bg-card px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Applications
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
                {applicationCount}
              </p>
            </div>

            <div className="rounded-xl border border-border/80 bg-card px-4 py-3 shadow-sm">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Stages
              </p>
              <p className="mt-1 text-xl font-semibold tabular-nums text-foreground">
                {board.columns.length}
              </p>
            </div>
          </div>
        </header>

        <div className="w-full pb-4">
          <KanbanBoard board={board} userId={session.user.id} />
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto w-full max-w-[1800px] px-4 py-6 sm:px-6 sm:py-8 xl:px-8">
        <div className="mb-8 flex items-end justify-between border-b border-border/80 pb-6">
          <div className="space-y-3">
            <div className="h-3 w-32 animate-pulse rounded bg-muted" />
            <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
            <div className="h-4 w-72 max-w-full animate-pulse rounded bg-muted" />
          </div>

          <div className="hidden gap-3 sm:flex">
            <div className="h-16 w-28 animate-pulse rounded-xl bg-muted" />
            <div className="h-16 w-28 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((column) => (
            <div
              key={column}
              className="flex h-125 flex-col gap-3 rounded-2xl border border-border bg-card/60 p-4"
            >
              <div className="mb-2 h-6 w-32 animate-pulse rounded bg-muted" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-muted/80" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-muted/80" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-muted/80" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function Dashboard() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardPage />
    </Suspense>
  );
}
