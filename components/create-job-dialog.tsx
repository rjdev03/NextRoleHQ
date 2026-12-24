"use client";

import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { useState } from "react";
import { createJobApplication } from "@/lib/actions/job-applications";

interface CreateJobApplicationDialogProps {
  columnId: string;
  boardId: string;
}

const INITIAL_FORM_DATA = {
  company: "",
  position: "",
  location: "",
  notes: "",
  salary: "",
  jobUrl: "",
  tags: "",
  description: "",
};

export default function CreateJobApplicationDialog({
  columnId,
  boardId,
}: CreateJobApplicationDialogProps) {
  const [open, setOpen] = useState<boolean>(false);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const toastId = toast.loading("Adding job application...");

    try {
      const result = await createJobApplication({
        ...formData,
        columnId,
        boardId,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0),
      });

      if (!result.error) {
        toast.success(`Application for ${formData.company} added!`, {
          id: toastId,
        });
        setFormData(INITIAL_FORM_DATA);
        setOpen(false);
      } else {
        toast.error(result.error ?? "Failed to create job application", {
          id: toastId,
        });
      }
    } catch (err) {
      toast.error("An unexpected error occurred", { id: toastId });
      console.error(err);
    }
  }

  const labelClassName =
    "text-xs font-semibold uppercase tracking-wider text-foreground";

  const inputClassName =
    "h-10 border-border bg-background text-sm text-foreground placeholder:text-muted-foreground";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-border bg-card/70 text-xs font-semibold text-foreground transition-all hover:border-primary/50 hover:bg-accent hover:text-accent-foreground"
          >
            <Plus className="h-3.5 w-3.5 text-primary" />
            Add Job
          </Button>
        }
      />

      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader className="border-b border-border pb-2">
          <DialogTitle className="text-xl font-bold text-foreground">
            Add Job Application
          </DialogTitle>

          <DialogDescription className="text-xs text-muted-foreground">
            Track a new job application in your pipeline
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4 pt-2" onSubmit={handleSubmit}>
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
                    setFormData({ ...formData, company: e.target.value })
                  }
                  required
                  className={inputClassName}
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
                    setFormData({ ...formData, position: e.target.value })
                  }
                  required
                  className={inputClassName}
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
                    setFormData({ ...formData, location: e.target.value })
                  }
                  className={inputClassName}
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
                    setFormData({ ...formData, salary: e.target.value })
                  }
                  className={inputClassName}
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
                  setFormData({ ...formData, jobUrl: e.target.value })
                }
                className={inputClassName}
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
                  setFormData({ ...formData, tags: e.target.value })
                }
                className={inputClassName}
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
                  setFormData({ ...formData, description: e.target.value })
                }
                className="border-border bg-background text-sm text-foreground placeholder:text-muted-foreground"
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
                  setFormData({ ...formData, notes: e.target.value })
                }
                className="border-border bg-background text-sm text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          <DialogFooter className="flex-col gap-2 border-t border-border pt-4 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="w-full text-sm sm:w-auto"
            >
              Cancel
            </Button>

            <Button
              type="submit"
              className="w-full bg-primary text-sm font-semibold sm:w-auto"
            >
              Add Application
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
