import { Suspense } from "react";
import { redirect } from "next/navigation";

import ApplicationsTable, {
  type ApplicationRow,
} from "@/components/applications/applications-table";

import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Board as BoardModel } from "@/lib/models";
import ColumnModel from "@/lib/models/column";
import JobApplicationModel from "@/lib/models/job-application";
import { initializeUserBoard } from "@/lib/init-user-board";

interface ApplicationColumn {
  _id: string;
  name: string;
  color?: string;
}

interface ApplicationsPageData {
  boardId: string;
  columns: ApplicationColumn[];
  applications: ApplicationRow[];
}

async function getApplicationsPageData(
  userId: string,
): Promise<ApplicationsPageData | null> {
  await connectDB();

  const board = await BoardModel.findOne({ userId })
    .sort({ updatedAt: -1 })
    .lean();

  if (!board) {
    return null;
  }

  const columns = await ColumnModel.find({
    _id: { $in: board.columns },
    boardId: board._id,
  })
    .sort({ order: 1 })
    .lean();

  const columnIds = columns.map((column) => column._id);

  const applications =
    columnIds.length > 0
      ? await JobApplicationModel.find({
          columnId: { $in: columnIds },
          boardId: board._id,
          userId,
        })
          .sort({ updatedAt: -1, _id: 1 })
          .lean()
      : [];

  return {
    boardId: board._id.toString(),

    columns: columns.map((column) => ({
      _id: column._id.toString(),
      name: column.name,
      color: column.color ?? undefined,
    })),

    applications: applications.map((application) => ({
      _id: application._id.toString(),
      company: application.company,
      position: application.position,
      location: application.location ?? undefined,
      salary: application.salary ?? undefined,
      jobUrl: application.jobUrl ?? undefined,
      notes: application.notes ?? undefined,
      description: application.description ?? undefined,
      tags: application.tags ?? [],
      columnId: application.columnId.toString(),
      createdAt: application.createdAt.toISOString(),
      updatedAt: application.updatedAt.toISOString(),
      appliedDate: application.appliedDate
        ? application.appliedDate.toISOString()
        : null,
    })),
  };
}

async function getOrInitializeApplicationsPageData(
  userId: string,
): Promise<ApplicationsPageData | null> {
  let data = await getApplicationsPageData(userId);

  if (!data) {
    try {
      await initializeUserBoard(userId);
      data = await getApplicationsPageData(userId);
    } catch (error) {
      console.error("Failed to initialize user board:", error);
      return null;
    }
  }

  return data;
}

async function ApplicationsContent() {
  const session = await getSession();

  if (!session?.user) {
    redirect("/sign-in");
  }

  const data = await getOrInitializeApplicationsPageData(
    session.user.id,
  );

  if (!data) {
    return (
      <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
        <h2 className="text-base font-semibold text-foreground">
          Unable to load your applications
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your career workspace could not be initialized. Please refresh
          the page and try again.
        </p>
      </div>
    );
  }

  return (
    <ApplicationsTable
      boardId={data.boardId}
      columns={data.columns}
      applications={data.applications}
    />
  );
}

function ApplicationsPageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-3 w-36 rounded bg-muted" />
        <div className="h-8 w-56 rounded bg-muted" />
        <div className="h-4 w-80 max-w-full rounded bg-muted" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-24 rounded-2xl border border-border bg-card"
          />
        ))}
      </div>

      <div className="h-105 rounded-2xl border border-border bg-card" />
    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={<ApplicationsPageSkeleton />}>
      <ApplicationsContent />
    </Suspense>
  );
}
