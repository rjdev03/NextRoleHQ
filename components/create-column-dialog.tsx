
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";

import type { Column } from "@/lib/models/models.types";
import type { CreateColumnInput } from "@/lib/validation/column";
import { COLUMN_COLORS } from "@/lib/column-colors";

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

type ColumnColor = NonNullable<CreateColumnInput["color"]>;

interface CreateColumnDialogProps {
  onAddColumn: (
    name: string,
    color: ColumnColor,
  ) => Promise<{ error?: string; data?: Column }>;
}

export default function CreateColumnDialog({
  onAddColumn,
}: CreateColumnDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [selectedColor, setSelectedColor] =
    useState<ColumnColor>("indigo");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Please enter a column name");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Adding column...");

    try {
      const res = await onAddColumn(name.trim(), selectedColor);

      if (res.error) {
        toast.error(res.error, { id: toastId });
      } else {
        toast.success(`Column "${name.trim()}" created!`, {
          id: toastId,
        });
        setName("");
        setSelectedColor("indigo");
        setOpen(false);
      }
    } catch {
      toast.error("Failed to add column", { id: toastId });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-card/70 px-4 font-semibold text-foreground shadow-xs transition-all hover:border-primary/50 hover:bg-accent sm:w-auto"
          >
            <Plus className="h-4 w-4 shrink-0 text-primary" />
            <span>Add Column</span>
          </Button>
        }
      />

      <DialogContent className="w-[calc(100%-2rem)] max-w-md p-4 sm:p-6">
        <DialogHeader className="border-b border-border pb-2">
          <DialogTitle className="text-lg font-bold text-foreground">
            Add New Column
          </DialogTitle>

          <DialogDescription className="text-xs text-muted-foreground">
            Create a custom stage for your job search pipeline
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label
              htmlFor="column-name"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Column Name *
            </Label>

            <Input
              id="column-name"
              placeholder="e.g. Technical Screen, Follow-up"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-10 border-border text-sm"
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Theme Color
            </Label>

            <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
              {Object.values(COLUMN_COLORS).map((colorItem) => {
                const isSelected = selectedColor === colorItem.id;

                return (
                  <button
                    type="button"
                    key={colorItem.id}
                    aria-pressed={isSelected}
                    disabled={loading}
                    onClick={() =>
                      setSelectedColor(colorItem.id as ColumnColor)
                    }
                    className={`flex min-w-0 items-center gap-2 rounded-lg border p-2 text-xs font-medium text-foreground transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                      isSelected
                        ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                        : "border-border bg-card hover:border-primary/50 hover:bg-accent"
                    }`}
                  >
                    <span
                      className={`h-3.5 w-3.5 shrink-0 rounded-full ${colorItem.previewBg}`}
                    />
                    <span className="truncate">{colorItem.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <DialogFooter className="flex-col gap-2 border-t border-border pt-4 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="w-full text-sm sm:w-auto"
              disabled={loading}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-sm font-semibold sm:w-auto"
            >
              {loading ? "Creating..." : "Create Column"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
