"use client";

import { useState } from "react";
import toast from "react-hot-toast";

import type { Column } from "@/lib/models/models.types";
import type { UpdateColumnInput } from "@/lib/validation/column";
import { COLUMN_COLORS } from "@/lib/column-colors";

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

type ColumnColor = NonNullable<UpdateColumnInput["color"]>;

interface EditColumnDialogProps {
  column: Column;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdateColumn: (
    columnId: string,
    updates: UpdateColumnInput
  ) => Promise<{ error?: string; data?: Column }>;
}

export default function EditColumnDialog({
  column,
  open,
  onOpenChange,
  onUpdateColumn,
}: EditColumnDialogProps) {
  const [name, setName] = useState(column.name);
  const [selectedColor, setSelectedColor] = useState<ColumnColor>(
    (column.color || "cyan") as ColumnColor
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SubmitEvent) {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("Column name cannot be empty");
      return;
    }

    setLoading(true);
    const toastId = toast.loading("Saving changes...");

    try {
      const res = await onUpdateColumn(column._id, {
        name: name.trim(),
        color: selectedColor,
      });

      if (res.error) {
        toast.error(res.error, { id: toastId });
      } else {
        toast.success("Column updated successfully!", {
          id: toastId,
        });
        onOpenChange(false);
      }
    } catch {
      toast.error("Failed to update column", { id: toastId });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-4 sm:p-6">
        <DialogHeader className="border-b border-border pb-2">
          <DialogTitle className="text-lg font-bold text-foreground">
            Edit Column
          </DialogTitle>

          <DialogDescription className="text-xs text-muted-foreground">
            Rename this stage or customize its visual header color
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label
              htmlFor="edit-column-name"
              className="text-xs font-semibold uppercase tracking-wider text-foreground"
            >
              Column Name *
            </Label>

            <Input
              id="edit-column-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
              className="h-10 border-border text-sm"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Header Color
            </Label>

            <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
              {Object.values(COLUMN_COLORS).map((colorItem) => {
                const isSelected = selectedColor === colorItem.id;

                return (
                  <button
                    type="button"
                    key={colorItem.id}
                    disabled={loading}
                    aria-pressed={isSelected}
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
              onClick={() => onOpenChange(false)}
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
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
