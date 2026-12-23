"use client"

import { Button } from "@/src/components/ui/button";
import { deleteChoreAction } from "../actions";
import type { DeleteChoreState } from "../types";
import { useActionState, useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/src/components/ui/dialog";

const initialState: DeleteChoreState = { status: "idle" };

export function DeleteChoreCTA({
  choreId,
  title
}: {
    choreId: string,
    title: string
  }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(
    async () => {
      const result = await deleteChoreAction(choreId);
      if (result.status === "success") {
        setOpen(false);
      }
      return result;
    },
    initialState
  );
  
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            size="sm"
            aria-label={`Delete ${title}?`}
          >
            Delete
          </Button>
      }
      />
      <DialogContent>
        <form action={formAction}>
          <DialogHeader>
            <DialogTitle>Delete &ldquo;{title}&rdquo;?</DialogTitle>
            <DialogDescription>
              This permanently removes the chore and its schedule. This action can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>

          {state.status === "error" && state.message && (
            <p className="mt-2 text-sm text-destructive" aria-live="polite">
              {state.message}
            </p>
          )}

          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline" disabled={pending}>
                  Cancel
                </Button>
              }
            />
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Deleting…" : "Delete chore"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
