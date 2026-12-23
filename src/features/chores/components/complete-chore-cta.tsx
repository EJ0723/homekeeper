"use client"

import { Button } from "@/src/components/ui/button";
import type { ChoreActionState } from "../types"
import { completeChoreAction } from "../actions";
import { useActionState } from "react";

const initialState: ChoreActionState = { status: "idle" };

export function CompleteChoreCTA({
  choreId,
  nextDueAt
}: {
    choreId: string,
    nextDueAt: Date
  }) {
  const [state, formAction, pending] = useActionState(
    completeChoreAction.bind(null, choreId),
    initialState
  );

  return (
    <form action={formAction} className="flex flex-col items-start gap-1">
      <input
        type="hidden"
        name="expectedNextDueAt"
        value={nextDueAt.toISOString()}
      />
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        {pending ? "Completing…" : "Complete"}
      </Button>
      {state.status === "error" && state.message && (
        <p className="text-xs text-destructive" aria-live="polite">
          {state.message}
        </p>
      )}
    </form>
  );
}
