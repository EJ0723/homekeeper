"use server";

import { revalidatePath } from "next/cache";
import { completeChore, createChore, deleteChore } from "./data";
import { INTERVAL_UNITS, type ChoreActionState, type DeleteChoreState } from "./types";
import z from "zod";

const createChoreSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100),
  intervalValue: z.coerce.number().int().min(1).max(365),
  intervalUnit: z.enum(INTERVAL_UNITS),
  lastCompletedAt: z.preprocess(
    (v) => (v === "" || v == null ? undefined : v),
    z.coerce.date().optional()
  ),
});

const choreIdSchema = z.string().trim().min(1, "Chore id is required");

const completeChoreSchema = z.object({
  choreId: choreIdSchema,
  expectedNextDueAt: z.coerce.date(),
});

export async function createChoreAction(
  _prevState: ChoreActionState,
  formData: FormData
): Promise<ChoreActionState> {
  const parsed = createChoreSchema.safeParse({
      title: formData.get("choreTitle"),
      intervalValue: formData.get("intervalValue"),
      intervalUnit: formData.get("intervalUnit"),
      lastCompletedAt: formData.get("lastCompletedAt"),
    });

    if (!parsed.success) {
      return {
        status: "error",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      };
    }

  try {
    await createChore({
      ...parsed.data,
      lastCompletedAt: parsed.data.lastCompletedAt ?? null,
    });

    revalidatePath("/");
    return { status: "success", "message": "Chore created." };
  } catch {
    return { status: "error", message: "Could not create the chore." };
  }
}

export async function deleteChoreAction(
  choreId: string
): Promise<DeleteChoreState> {
  const parsed = choreIdSchema.safeParse(choreId);

  if (!parsed.success) {
    return { status: "error", message: "Invalid chore." }
  }
  
  try {
    const result = await deleteChore(parsed.data);
    revalidatePath("/");
    
    return {
      status: "success",
      message:
        result.status === "deleted"
          ? "Chore deleted."
          : "Chore was already deleted.",
    };
  } catch (error) {
    console.error("deleteChoreAction failed", {
      choreId: parsed.data,
      error,
    });
    return { status: "error", message: "Could not delete the chore." };
  }
}

export async function completeChoreAction(
  choreId: string,
  _prevState: ChoreActionState,
  formData: FormData
): Promise<ChoreActionState> {
  const parsed = completeChoreSchema.safeParse({
    choreId,
    expectedNextDueAt: formData.get("expectedNextDueAt"),
  });

  if (!parsed.success) {
    return { status: "error", message: "Could not complete the chore." };
  }

  try {
    const result = await completeChore(
      parsed.data.choreId,
      parsed.data.expectedNextDueAt
    );

    switch (result.status) {
      case "completed":
        revalidatePath("/");
        return { status: "success", message: "Chore completed." };
      case "not_found":
        return { status: "error", message: "Chore not found." };
      case "conflict":
        // Refresh so the stale schedule the user was looking at is replaced.
        revalidatePath("/");
        return {
          status: "error",
          message: "This chore was already updated. Try again.",
        };
    }
  } catch {
    return { status: "error", message: "Could not complete the chore." };
  }
}
