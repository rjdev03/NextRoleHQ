"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import {
  Edit2,
  ExternalLink,
  GripVertical,
  MoreVertical,
  Trash2,
  MapPin,
  DollarSign,
} from "lucide-react";
import { Column, JobApplication } from "@/lib/models/models.types";
import {
  deleteJobApplication,
  updateJobApplication,
} from "@/lib/actions/job-applications";
import { Card, CardContent } from "./ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

export interface JobApplicationCardProps {
  job: JobApplication;
  columns: Column[];
  dragHandleProps?: React.ButtonHTMLAttributes<HTMLButtonElement> & {
    ref?: React.Ref<HTMLButtonElement>;
  };
}

function getSafeExternalUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;

  const trimmed = rawUrl.trim();

  if (/^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }

  return /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
}

function getInitialFormData(job: JobApplication) {
  return {
    company: job.company,
    position: job.position,
    location: job.location || "",
    notes: job.notes || "",
    salary: job.salary || "",
    jobUrl: job.jobUrl || "",
    columnId: job.columnId || "",
    tags: job.tags?.join(", ") || "",
    description: job.description || "",
  };
}

export default function JobApplicationCard({
  job,
  columns,
  dragHandleProps,
}: JobApplicationCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(() =>
    getInitialFormData(job),
  );

  const safeJobUrl = getSafeExternalUrl(job.jobUrl);

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setFormData(getInitialFormData(job));
    }

    setIsEditing(open);
  };

  async function handleUpdate(e: React.SyntheticEvent) {
    e.preventDefault();

    const toastId = toast.loading("Updating application...");

    try {
      const result = await updateJobApplication(job._id, {
        ...formData,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      });

      if (!result.error) {
        toast.success("Application updated!", { id: toastId });
        setIsEditing(false);
      } else {
        toast.error(result.error ?? "Failed to update", {
          id: toastId,
        });
      }
    } catch (error) {
      toast.error("Failed to update job application", {
        id: toastId,
      });
      console.error(error);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete application for ${job.position} at ${job.company}?`,
    );

    if (!confirmed) return;

    const toastId = toast.loading("Deleting application...");

    try {
      const result = await deleteJobApplication(job._id);

      if (!result.error) {
        toast.success("Application removed", { id: toastId });
      } else {
        toast.error(result.error ?? "Failed to delete", {
          id: toastId,
        });
      }
    } catch (error) {
      toast.error("Failed to delete job application", {
        id: toastId,
      });
      console.error(error);
    }
  }

  async function handleMove(newColumnId: string) {
    const toastId = toast.loading("Moving application...");

    try {
      const result = await updateJobApplication(job._id, {
        columnId: newColumnId,
      });

      if (!result.error) {
        toast.success("Application moved!", { id: toastId });
      } else {
        toast.error(result.error ?? "Failed to move", {
          id: toastId,
        });
      }
    } catch (error) {
      toast.error("Failed to move application", { id: toastId });
      console.error(error);
    }
  }

  const updateField = (
    field: keyof typeof formData,
    value: string,
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const fieldClassName =
    "h-10 border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-ring";

  const labelClassName =
    "text-xs font-semibold uppercase tracking-wider text-muted-foreground";

  return (
    <>
      <Card
        data-testid="job-application-card"
        className="group relative rounded-xl border border-border/80 bg-card text-card-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md dark:border-slate-600/70 dark:bg-slate-800 dark:shadow-md dark:shadow-black/20 dark:hover:border-primary/50 dark:hover:bg-slate-750"
      >
        <CardContent className="p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold leading-snug text-foreground">
                {job.position}
              </h3>

              <p className="mt-0.5 truncate text-xs font-medium text-muted-foreground">
                {job.company}
              </p>

              {job.description && (
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {job.description}
                </p>
              )}

              {(job.location || job.salary) && (
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  {job.location && (
                    <span className="flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {job.location}
                    </span>
                  )}

                  {job.salary && (
                    <span className="flex items-center gap-1 truncate">
                      <DollarSign className="h-3 w-3 shrink-0" />
                      {job.salary}
                    </span>
                  )}
                </div>
              )}

              {job.tags && job.tags.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {job.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {safeJobUrl && (
                <a
                  href={safeJobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>Listing</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {dragHandleProps && (
                <button
                  type="button"
                  {...dragHandleProps}
                  aria-label={`Move ${job.position} at ${job.company}`}
                  title="Drag to move application"
                  className="inline-flex h-8 w-8 touch-none items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
                >
                  <GripVertical className="h-4 w-4" />
                </button>
              )}

              <div
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <DropdownMenu>
                  <DropdownMenuTrigger
                    aria-label="Application actions"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuItem
                      onClick={() => handleOpenChange(true)}
                      className="cursor-pointer text-xs"
                    >
                      <Edit2 className="mr-2 h-3.5 w-3.5" />
                      Edit Application
                    </DropdownMenuItem>

                    {columns.length > 1 && (
                      <>
                        {columns
                          .filter((column) => column._id !== job.columnId)
                          .map((column) => (
                            <DropdownMenuItem
                              key={column._id}
                              onClick={() => handleMove(column._id)}
                              className="cursor-pointer text-xs"
                            >
                              Move to {column.name}
                            </DropdownMenuItem>
                          ))}
                      </>
                    )}

                    <DropdownMenuItem
                      className="cursor-pointer text-xs font-medium text-destructive focus:bg-destructive/10 focus:text-destructive"
                      onClick={handleDelete}
                    >
                      <Trash2 className="mr-2 h-3.5 w-3.5" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isEditing} onOpenChange={handleOpenChange}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-4 sm:p-6">
          <DialogHeader className="border-b border-border pb-3">
            <DialogTitle className="text-xl font-bold text-foreground">
              Edit Job Application
            </DialogTitle>

            <DialogDescription className="text-xs text-muted-foreground">
              Update details for this job application.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4 pt-2" onSubmit={handleUpdate}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="company" className={labelClassName}>
                    Company *
                  </Label>
                  <Input
                    id="company"
                    value={formData.company}
                    onChange={(e) =>
                      updateField("company", e.target.value)
                    }
                    required
                    className={fieldClassName}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="position" className={labelClassName}>
                    Position *
                  </Label>
                  <Input
                    id="position"
                    value={formData.position}
                    onChange={(e) =>
                      updateField("position", e.target.value)
                    }
                    required
                    className={fieldClassName}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="location" className={labelClassName}>
                    Location
                  </Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) =>
                      updateField("location", e.target.value)
                    }
                    className={fieldClassName}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="salary" className={labelClassName}>
                    Salary
                  </Label>
                  <Input
                    id="salary"
                    placeholder="e.g., $100k - $150k"
                    value={formData.salary}
                    onChange={(e) =>
                      updateField("salary", e.target.value)
                    }
                    className={fieldClassName}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="jobUrl" className={labelClassName}>
                  Job URL
                </Label>
                <Input
                  id="jobUrl"
                  placeholder="https://..."
                  value={formData.jobUrl}
                  onChange={(e) =>
                    updateField("jobUrl", e.target.value)
                  }
                  className={fieldClassName}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tags" className={labelClassName}>
                  Tags (comma separated)
                </Label>
                <Input
                  id="tags"
                  placeholder="React, Tailwind, High Pay"
                  value={formData.tags}
                  onChange={(e) =>
                    updateField("tags", e.target.value)
                  }
                  className={fieldClassName}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description" className={labelClassName}>
                  Description
                </Label>
                <Textarea
                  id="description"
                  rows={3}
                  placeholder="Brief description of the role..."
                  value={formData.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  className="border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="notes" className={labelClassName}>
                  Notes
                </Label>
                <Textarea
                  id="notes"
                  rows={3}
                  value={formData.notes}
                  onChange={(e) =>
                    updateField("notes", e.target.value)
                  }
                  className="border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-ring"
                />
              </div>
            </div>

            <DialogFooter className="flex-col gap-2 border-t border-border pt-4 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditing(false)}
                className="w-full text-sm sm:w-auto"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                className="w-full text-sm font-semibold sm:w-auto"
              >
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
