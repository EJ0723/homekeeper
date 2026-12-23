"use client"

import { Button } from "@/src/components/ui/button";
import { deleteChoreAction } from "../actions";
import type { DeleteChoreState } from "../types";
import { useActionState, useState } from "react";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/src/components/ui/alert-dialog";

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
    <AlertDialog>
      <AlertDialogTrigger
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
      <AlertDialogContent>
        <form action={formAction}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{title}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the chore and its schedule. This action can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {state.status === "error" && state.message && (
            <p className="mt-2 text-sm text-destructive" aria-live="polite">
              {state.message}
            </p>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel
              render={
                <Button type="button" variant="outline" disabled={pending}>
                  Cancel
                </Button>
              }
            />
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Deleting…" : "Delete chore"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}
