"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  AlertCircle,
  Calendar,
  Edit2,
  MoreVertical,
  Trash2,
  X,
} from "lucide-react";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Board, Column, JobApplication } from "@/lib/models/models.types";
import { useBoard } from "@/lib/hooks/useBoards";
import { getColumnColor, ColumnColorTheme } from "@/lib/column-colors";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import CreateJobApplicationDialog from "./create-job-dialog";
import JobApplicationCard from "./job-application-card";
import EditColumnDialog from "./edit-column-dialog";
import CreateColumnDialog from "./create-column-dialog";
import type { UpdateColumnInput } from "@/lib/validation/column";

interface KanbanBoardProps {
  board: Board;
  userId: string;
}

interface DroppableColumnProps {
  column: Column;
  config: ColumnColorTheme;
  boardId: string;
  sortedColumns: Column[];
  onUpdateColumn: (
    columnId: string,
    updates: UpdateColumnInput
  ) => Promise<{ error?: string; data?: Column }>;
  onDeleteColumn: (columnId: string) => Promise<boolean>;
}

function DroppableColumn({
  column,
  config,
  boardId,
  sortedColumns,
  onUpdateColumn,
  onDeleteColumn,
}: DroppableColumnProps) {
  const [isEditing, setIsEditing] = useState(false);

  const sortedJobs = [...(column.jobApplications || [])].sort(
    (a, b) => a.order - b.order,
  );

  const { setNodeRef, isOver } = useDroppable({
    id: column._id,
    data: {
      type: "column",
      columnId: column._id,
    },
  });

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${column.name}"? All job applications inside this column will be permanently removed.`,
    );

    if (!confirmed) return;

    const toastId = toast.loading(`Deleting "${column.name}"...`);

    try {
      const success = await onDeleteColumn(column._id);

      if (success) {
        toast.success(`Column "${column.name}" deleted!`, {
          id: toastId,
        });
      } else {
        toast.error(`Failed to delete column "${column.name}"`, {
          id: toastId,
        });
      }
    } catch (error) {
      toast.error("An unexpected error occurred", {
        id: toastId,
      });
      console.error(error);
    }
  };

  return (
    <>
      <Card
        className={`w-[85vw] max-w-[320px] shrink-0 snap-center rounded-2xl border border-border/80 bg-muted/40 p-0 shadow-sm transition-all dark:border-slate-700/80 dark:bg-slate-900/80 sm:w-[320px] sm:snap-align-none ${
          isOver ? "ring-2 ring-primary/50 dark:bg-slate-800/90" : ""
        }`}
      >
        <CardHeader
          className={`${config.color} rounded-t-2xl px-4 py-3 text-white shadow-sm`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0" />

              <CardTitle className="truncate text-sm font-semibold text-white">
                {column.name}
              </CardTitle>

              <span
                className={`${config.badgeBg} shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold text-white`}
              >
                {sortedJobs.length}
              </span>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Options for ${column.name}`}
                    className="h-8 w-8 shrink-0 rounded-lg text-white hover:bg-white/20"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                }
              />

              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  className="cursor-pointer text-xs"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit2 className="mr-2 h-3.5 w-3.5" />
                  Edit Column
                </DropdownMenuItem>

                <DropdownMenuItem
                  className="cursor-pointer text-xs font-medium text-destructive focus:bg-destructive/10 focus:text-destructive"
                  onClick={handleDelete}
                >
                  <Trash2 className="mr-2 h-3.5 w-3.5" />
                  Delete Column
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent
          ref={setNodeRef}
          className="flex min-h-125 flex-col justify-between space-y-3 p-3"
        >
          <div className="max-h-[calc(100vh-16rem)] min-w-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
            <SortableContext
              items={sortedJobs.map((job) => job._id)}
              strategy={verticalListSortingStrategy}
            >
              {sortedJobs.map((job) => (
                <SortableJobCard
                  key={job._id}
                  job={{ ...job, columnId: column._id }}
                  columns={sortedColumns}
                />
              ))}
            </SortableContext>

            {sortedJobs.length === 0 && (
              <div className="flex min-h-28 flex-col items-center justify-center rounded-xl border border-dashed border-border/80 px-4 text-center dark:border-slate-700">
                <p className="text-xs font-medium text-muted-foreground">
                  No applications yet
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground/75">
                  Add an application to get started.
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-border/70 pt-3 dark:border-slate-700/80">
            <CreateJobApplicationDialog
              columnId={column._id}
              boardId={boardId}
            />
          </div>
        </CardContent>
      </Card>

      <EditColumnDialog
        column={column}
        open={isEditing}
        onOpenChange={setIsEditing}
        onUpdateColumn={onUpdateColumn}
      />
    </>
  );
}

function SortableJobCard({
  job,
  columns,
}: {
  job: JobApplication;
  columns: Column[];
}) {
  const {
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
    setNodeRef,
    setActivatorNodeRef,
  } = useSortable({
    id: job._id,
    data: {
      type: "job",
      job,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <JobApplicationCard
        job={job}
        columns={columns}
        dragHandleProps={{
          ...attributes,
          ...listeners,
          ref: setActivatorNodeRef,
        }}
      />
    </div>
  );
}

export default function KanbanBoard({ board }: KanbanBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const {
    columns,
    error,
    clearError,
    moveJob,
    addColumn,
    updateColumn,
    deleteColumn,
  } = useBoard(board);

  const sortedColumns = [...(columns || [])].sort(
    (a, b) => a.order - b.order,
  );

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 150,
        tolerance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    setActiveId(null);

    if (!over || !board._id) return;

    const draggedId = active.id as string;
    const overId = over.id as string;

    let draggedJob: JobApplication | null = null;
    let sourceColumn: Column | null = null;
    let sourceIndex = -1;

    for (const column of sortedColumns) {
      const jobs = [...(column.jobApplications || [])].sort(
        (a, b) => a.order - b.order,
      );

      const jobIndex = jobs.findIndex((job) => job._id === draggedId);

      if (jobIndex !== -1) {
        draggedJob = jobs[jobIndex];
        sourceColumn = column;
        sourceIndex = jobIndex;
        break;
      }
    }

    if (!draggedJob || !sourceColumn) return;

    const targetColumn = sortedColumns.find(
      (column) => column._id === overId,
    );

    const targetJob = sortedColumns
      .flatMap((column) => column.jobApplications || [])
      .find((job) => job._id === overId);

    let targetColumnId: string;
    let newIndex: number;

    if (targetColumn) {
      targetColumnId = targetColumn._id;

      const jobsInTarget = [...(targetColumn.jobApplications || [])]
        .filter((job) => job._id !== draggedId)
        .sort((a, b) => a.order - b.order);

      newIndex = jobsInTarget.length;
    } else if (targetJob) {
      const targetJobColumn = sortedColumns.find((column) =>
        (column.jobApplications || []).some(
          (job) => job._id === targetJob._id,
        ),
      );

      targetColumnId =
        targetJob.columnId || targetJobColumn?._id || "";

      if (!targetColumnId) return;

      const targetColumnObj = sortedColumns.find(
        (column) => column._id === targetColumnId,
      );

      if (!targetColumnObj) return;

      const originalJobs = [...(targetColumnObj.jobApplications || [])].sort(
        (a, b) => a.order - b.order,
      );

      const filteredJobs = originalJobs.filter(
        (job) => job._id !== draggedId,
      );

      const originalTargetIndex = originalJobs.findIndex(
        (job) => job._id === overId,
      );

      const filteredTargetIndex = filteredJobs.findIndex(
        (job) => job._id === overId,
      );

      if (filteredTargetIndex !== -1) {
        if (sourceColumn._id === targetColumnId) {
          newIndex =
            sourceIndex < originalTargetIndex
              ? filteredTargetIndex + 1
              : filteredTargetIndex;
        } else {
          newIndex = filteredTargetIndex;
        }
      } else {
        newIndex = filteredJobs.length;
      }
    } else {
      return;
    }

    if (
      sourceColumn._id === targetColumnId &&
      sourceIndex === newIndex
    ) {
      return;
    }

    try {
      await moveJob(draggedId, targetColumnId, newIndex);
    } catch (error) {
      console.error("Failed to move job application:", error);
      toast.error("Failed to move application");
    }
  }

  const activeJob = sortedColumns
    .flatMap((column) => column.jobApplications || [])
    .find((job) => job._id === activeId);

  return (
    <DndContext
      id="kanban-dnd-context"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="w-full min-w-0 space-y-4">
        {error && (
          <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-xs font-medium text-destructive shadow-sm sm:text-sm">
            <div className="flex min-w-0 items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="min-w-0 wrap-break-word">{error}</span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Dismiss error"
              className="h-7 w-7 shrink-0 text-destructive hover:bg-destructive/15"
              onClick={clearError}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {/* Only the Kanban columns participate in horizontal scrolling. */}
        <div className="scrollbar-thin flex w-full min-w-0 items-start gap-4 overflow-x-auto overscroll-x-contain pb-6 snap-x snap-mandatory scrollbar-thumb-border sm:snap-none">
          {sortedColumns.map((column, index) => {
            const config = getColumnColor(column.color, index);

            return (
              <DroppableColumn
                key={column._id}
                column={column}
                config={config}
                boardId={board._id}
                sortedColumns={sortedColumns}
                onUpdateColumn={updateColumn}
                onDeleteColumn={deleteColumn}
              />
            );
          })}
        </div>

        {/* This control stays outside the horizontal scroller. */}
        <div className="flex w-full min-w-0 items-center border-t border-border/60 pt-4">
          <CreateColumnDialog onAddColumn={addColumn} />
        </div>
      </div>

      <DragOverlay>
        {activeJob ? (
          <div className="rotate-1 rounded-xl opacity-95 shadow-2xl">
            <JobApplicationCard
              job={activeJob}
              columns={sortedColumns}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
