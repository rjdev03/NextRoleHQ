"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  BriefcaseBusiness,
  CalendarDays,
  Check,
  ChevronDown,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import {
  createJobApplication,
  deleteJobApplication,
  updateJobApplication,
} from "@/lib/actions/job-applications";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ApplicationRow {
  _id: string;
  company: string;
  position: string;
  location?: string;
  salary?: string;
  jobUrl?: string;
  notes?: string;
  description?: string;
  tags?: string[];
  columnId: string;
  createdAt: string;
  updatedAt: string;
  appliedDate?: string | null;
}

interface ApplicationColumn {
  _id: string;
  name: string;
  color?: string;
}

interface ApplicationsTableProps {
  boardId: string;
  columns: ApplicationColumn[];
  applications: ApplicationRow[];
}

type ApplicationFormData = {
  company: string;
  position: string;
  location: string;
  salary: string;
  jobUrl: string;
  tags: string;
  description: string;
  notes: string;
  columnId: string;
};

const EMPTY_FORM: ApplicationFormData = {
  company: "",
  position: "",
  location: "",
  salary: "",
  jobUrl: "",
  tags: "",
  description: "",
  notes: "",
  columnId: "",
};

type SortOption = "updated" | "company" | "position" | "stage";

function getSafeExternalUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;

  const trimmed = rawUrl.trim();

  if (!trimmed || /^(javascript|data|vbscript):/i.test(trimmed)) {
    return null;
  }

  return /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getInitialFormData(
  application: ApplicationRow,
): ApplicationFormData {
  return {
    company: application.company,
    position: application.position,
    location: application.location ?? "",
    salary: application.salary ?? "",
    jobUrl: application.jobUrl ?? "",
    tags: application.tags?.join(", ") ?? "",
    description: application.description ?? "",
    notes: application.notes ?? "",
    columnId: application.columnId,
  };
}

function getTags(value: string) {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export default function ApplicationsTable({
  boardId,
  columns,
  applications,
}: ApplicationsTableProps) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [selectedStages, setSelectedStages] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("updated");

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingApplication, setEditingApplication] =
    useState<ApplicationRow | null>(null);

  const [formData, setFormData] =
    useState<ApplicationFormData>({
      ...EMPTY_FORM,
      columnId: columns[0]?._id ?? "",
    });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const columnNames = useMemo(
    () => new Map(columns.map((column) => [column._id, column.name])),
    [columns],
  );

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = applications.filter((application) => {
      const matchesSearch =
        !query ||
        [
          application.company,
          application.position,
          application.location,
          application.salary,
          application.description,
          application.notes,
          ...(application.tags ?? []),
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(query));

      const matchesStage =
        selectedStages.length === 0 ||
        selectedStages.includes(application.columnId);

      return matchesSearch && matchesStage;
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case "company":
          return a.company.localeCompare(b.company);
        case "position":
          return a.position.localeCompare(b.position);
        case "stage":
          return (columnNames.get(a.columnId) ?? "").localeCompare(
            columnNames.get(b.columnId) ?? "",
          );
        case "updated":
        default:
          return (
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime()
          );
      }
    });
  }, [
    applications,
    columnNames,
    search,
    selectedStages,
    sortBy,
  ]);

  const toggleStage = (columnId: string) => {
    setSelectedStages((current) =>
      current.includes(columnId)
        ? current.filter((id) => id !== columnId)
        : [...current, columnId],
    );
  };

  const updateField = (
    field: keyof ApplicationFormData,
    value: string,
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  function openCreateDialog() {
    setFormData({
      ...EMPTY_FORM,
      columnId: columns[0]?._id ?? "",
    });
    setIsCreateOpen(true);
  }

  function openEditDialog(application: ApplicationRow) {
    setEditingApplication(application);
    setFormData(getInitialFormData(application));
    setIsEditOpen(true);
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formData.columnId) {
      toast.error("Select a pipeline stage first.");
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading("Adding application...");

    try {
      const result = await createJobApplication({
        company: formData.company,
        position: formData.position,
        location: formData.location,
        salary: formData.salary,
        jobUrl: formData.jobUrl,
        tags: getTags(formData.tags),
        description: formData.description,
        notes: formData.notes,
        columnId: formData.columnId,
        boardId,
      });

      if (result.error) {
        toast.error(result.error, { id: toastId });
        return;
      }

      toast.success("Application added.", { id: toastId });
      setIsCreateOpen(false);
      setFormData({
        ...EMPTY_FORM,
        columnId: columns[0]?._id ?? "",
      });
      router.refresh();
    } catch (error) {
      console.error("Failed to create application:", error);
      toast.error("Could not add the application.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editingApplication) return;

    setIsSubmitting(true);
    const toastId = toast.loading("Saving changes...");

    try {
      const result = await updateJobApplication(
        editingApplication._id,
        {
          company: formData.company,
          position: formData.position,
          location: formData.location,
          salary: formData.salary,
          jobUrl: formData.jobUrl,
          tags: getTags(formData.tags),
          description: formData.description,
          notes: formData.notes,
          columnId: formData.columnId,
        },
      );

      if (result.error) {
        toast.error(result.error, { id: toastId });
        return;
      }

      toast.success("Application updated.", { id: toastId });
      setIsEditOpen(false);
      setEditingApplication(null);
      router.refresh();
    } catch (error) {
      console.error("Failed to update application:", error);
      toast.error("Could not update the application.", { id: toastId });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStageChange(
    application: ApplicationRow,
    columnId: string,
  ) {
    if (columnId === application.columnId) return;

    const toastId = toast.loading("Updating stage...");

    try {
      const result = await updateJobApplication(application._id, {
        columnId,
      });

      if (result.error) {
        toast.error(result.error, { id: toastId });
        return;
      }

      toast.success("Stage updated.", { id: toastId });
      router.refresh();
    } catch (error) {
      console.error("Failed to update application stage:", error);
      toast.error("Could not update the stage.", { id: toastId });
    }
  }

  async function handleDelete(application: ApplicationRow) {
    const confirmed = window.confirm(
      `Delete the application for ${application.position} at ${application.company}?`,
    );

    if (!confirmed) return;

    const toastId = toast.loading("Deleting application...");

    try {
      const result = await deleteJobApplication(application._id);

      if (result.error) {
        toast.error(result.error, { id: toastId });
        return;
      }

      toast.success("Application deleted.", { id: toastId });
      router.refresh();
    } catch (error) {
      console.error("Failed to delete application:", error);
      toast.error("Could not delete the application.", { id: toastId });
    }
  }

  const inputClassName =
    "h-10 border-input bg-background text-sm text-foreground placeholder:text-muted-foreground";

  const labelClassName =
    "text-xs font-semibold uppercase tracking-wider text-muted-foreground";

  function ApplicationFormFields() {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className={labelClassName} htmlFor="application-company">
              Company *
            </Label>
            <Input
              id="application-company"
              value={formData.company}
              onChange={(event) =>
                updateField("company", event.target.value)
              }
              className={inputClassName}
              required
              maxLength={120}
            />
          </div>

          <div className="space-y-1.5">
            <Label className={labelClassName} htmlFor="application-position">
              Position *
            </Label>
            <Input
              id="application-position"
              value={formData.position}
              onChange={(event) =>
                updateField("position", event.target.value)
              }
              className={inputClassName}
              required
              maxLength={120}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className={labelClassName} htmlFor="application-location">
              Location
            </Label>
            <Input
              id="application-location"
              value={formData.location}
              onChange={(event) =>
                updateField("location", event.target.value)
              }
              className={inputClassName}
              maxLength={120}
            />
          </div>

          <div className="space-y-1.5">
            <Label className={labelClassName} htmlFor="application-salary">
              Salary
            </Label>
            <Input
              id="application-salary"
              value={formData.salary}
              onChange={(event) =>
                updateField("salary", event.target.value)
              }
              placeholder="e.g. $100k – $150k"
              className={inputClassName}
              maxLength={120}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className={labelClassName} htmlFor="application-stage">
            Pipeline stage
          </Label>
          <select
            id="application-stage"
            value={formData.columnId}
            onChange={(event) =>
              updateField("columnId", event.target.value)
            }
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
            required
          >
            {columns.map((column) => (
              <option key={column._id} value={column._id}>
                {column.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label className={labelClassName} htmlFor="application-url">
            Job listing URL
          </Label>
          <Input
            id="application-url"
            value={formData.jobUrl}
            onChange={(event) =>
              updateField("jobUrl", event.target.value)
            }
            placeholder="https://..."
            className={inputClassName}
            maxLength={2048}
          />
        </div>

        <div className="space-y-1.5">
          <Label className={labelClassName} htmlFor="application-tags">
            Tags
          </Label>
          <Input
            id="application-tags"
            value={formData.tags}
            onChange={(event) =>
              updateField("tags", event.target.value)
            }
            placeholder="React, Remote, Full-time"
            className={inputClassName}
          />
          <p className="text-[11px] text-muted-foreground">
            Separate tags with commas.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label className={labelClassName} htmlFor="application-description">
            Description
          </Label>
          <Textarea
            id="application-description"
            value={formData.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            rows={3}
            className="border-input bg-background text-sm text-foreground"
            maxLength={5000}
          />
        </div>

        <div className="space-y-1.5">
          <Label className={labelClassName} htmlFor="application-notes">
            Notes
          </Label>
          <Textarea
            id="application-notes"
            value={formData.notes}
            onChange={(event) =>
              updateField("notes", event.target.value)
            }
            rows={3}
            className="border-input bg-background text-sm text-foreground"
            maxLength={5000}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Your career pipeline
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Applications
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            Keep every opportunity organized, searchable, and moving forward.
          </p>
        </div>

        <Button
          onClick={openCreateDialog}
          disabled={columns.length === 0}
          className="h-10 shrink-0 rounded-xl px-4 text-sm font-semibold shadow-sm"
        >
          <Plus className="mr-2 size-4" />
          Add application
        </Button>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <BriefcaseBusiness className="size-4" />
            <span className="text-xs font-medium">Total applications</span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {applications.length}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="size-4" />
            <span className="text-xs font-medium">Added this month</span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {applications.filter((application) => {
              const date = new Date(application.createdAt);
              const now = new Date();
              return (
                date.getMonth() === now.getMonth() &&
                date.getFullYear() === now.getFullYear()
              );
            }).length}
          </p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Check className="size-4" />
            <span className="text-xs font-medium">Pipeline stages</span>
          </div>
          <p className="mt-3 text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {columns.length}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
        <div className="space-y-4 border-b border-border/80 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                All applications
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {filteredApplications.length} of {applications.length}{" "}
                {applications.length === 1 ? "application" : "applications"}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative min-w-0 sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search company, role, tags..."
                  aria-label="Search applications"
                  className="h-10 rounded-xl border-border bg-background pl-9 text-sm"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <label className="relative">
                <span className="sr-only">Sort applications</span>
                <select
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value as SortOption)
                  }
                  className="h-10 w-full appearance-none rounded-xl border border-border bg-background py-2 pl-3 pr-9 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-44"
                >
                  <option value="updated">Recently updated</option>
                  <option value="company">Company name</option>
                  <option value="position">Position</option>
                  <option value="stage">Pipeline stage</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              </label>
            </div>
          </div>

          {columns.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Stage
              </span>

              {columns.map((column) => {
                const isSelected = selectedStages.includes(column._id);

                return (
                  <button
                    key={column._id}
                    type="button"
                    onClick={() => toggleStage(column._id)}
                    aria-pressed={isSelected}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    {column.name}
                  </button>
                );
              })}

              {selectedStages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedStages([])}
                  className="px-2 py-1.5 text-xs font-medium text-primary hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {filteredApplications.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              {applications.length === 0 ? (
                <BriefcaseBusiness className="size-5" />
              ) : (
                <Search className="size-5" />
              )}
            </div>

            <h3 className="mt-4 text-sm font-semibold text-foreground">
              {applications.length === 0
                ? "No applications yet"
                : "No matching applications"}
            </h3>

            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              {applications.length === 0
                ? "Add your first opportunity to start building your career pipeline."
                : "Try another search term or clear your stage filters."}
            </p>

            {applications.length === 0 ? (
              <Button
                onClick={openCreateDialog}
                disabled={columns.length === 0}
                className="mt-4 rounded-xl"
                size="sm"
              >
                <Plus className="mr-2 size-4" />
                Add your first application
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="mt-4 rounded-xl"
                onClick={() => {
                  setSearch("");
                  setSelectedStages([]);
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-212.5 border-collapse text-left">
              <thead>
                <tr className="border-b border-border/80 bg-muted/30">
                  <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Company / Position
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Stage
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Location
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Salary
                  </th>
                  <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Last updated
                  </th>
                  <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredApplications.map((application) => {
                  const safeUrl = getSafeExternalUrl(application.jobUrl);

                  return (
                    <tr
                      key={application._id}
                      className="border-b border-border/60 transition-colors last:border-0 hover:bg-muted/20"
                    >
                      <td className="max-w-75 px-5 py-4">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {application.company}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {application.position}
                          </p>

                          {application.tags &&
                            application.tags.length > 0 && (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {application.tags.slice(0, 3).map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-md border border-primary/15 bg-primary/5 px-1.5 py-0.5 text-[10px] font-medium text-primary"
                                  >
                                    {tag}
                                  </span>
                                ))}
                                {application.tags.length > 3 && (
                                  <span className="px-1 py-0.5 text-[10px] text-muted-foreground">
                                    +{application.tags.length - 3}
                                  </span>
                                )}
                              </div>
                            )}
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <select
                          aria-label={`Stage for ${application.company}`}
                          value={application.columnId}
                          onChange={(event) =>
                            handleStageChange(
                              application,
                              event.target.value,
                            )
                          }
                          className="max-w-40 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {columns.map((column) => (
                            <option key={column._id} value={column._id}>
                              {column.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-4">
                        {application.location ? (
                          <span className="flex max-w-36 items-center gap-1.5 truncate text-xs text-muted-foreground">
                            <MapPin className="size-3.5 shrink-0" />
                            {application.location}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            —
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <span className="text-xs text-muted-foreground">
                          {application.salary || "—"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span className="whitespace-nowrap text-xs text-muted-foreground">
                          {formatDate(application.updatedAt)}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {safeUrl && (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${application.company} job listing`}
                              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                              <ExternalLink className="size-4" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => openEditDialog(application)}
                            aria-label={`Edit ${application.company} application`}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                          >
                            <Pencil className="size-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(application)}
                            aria-label={`Delete ${application.company} application`}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-4 sm:p-6">
          <DialogHeader className="border-b border-border pb-3">
            <DialogTitle className="text-xl font-bold text-foreground">
              Add application
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Capture a new opportunity in your career pipeline.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-5 pt-2" onSubmit={handleCreate}>
            {ApplicationFormFields()}

            <DialogFooter className="flex-col gap-2 border-t border-border pt-4 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setIsCreateOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || columns.length === 0}
                className="w-full font-semibold sm:w-auto"
              >
                {isSubmitting ? "Adding..." : "Add application"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isEditOpen}
        onOpenChange={(open) => {
          setIsEditOpen(open);
          if (!open) setEditingApplication(null);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-4 sm:p-6">
          <DialogHeader className="border-b border-border pb-3">
            <DialogTitle className="text-xl font-bold text-foreground">
              Edit application
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              Update the opportunity details and pipeline stage.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-5 pt-2" onSubmit={handleUpdate}>
            {ApplicationFormFields()}

            <DialogFooter className="flex-col gap-2 border-t border-border pt-4 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setIsEditOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full font-semibold sm:w-auto"
              >
                {isSubmitting ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
