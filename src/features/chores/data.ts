import "server-only";
import { prisma } from "@/src/lib/prisma";
import { getCurrentUser } from "@/src/lib/session";
import { addInterval } from "./schedule";
import type { ChoreView, IntervalUnit } from "./types";

export async function getChores(): Promise<ChoreView[]> {
  const user = await getCurrentUser();

  return prisma.chore.findMany({
    where: { userId: user.id },
    orderBy: { nextDueAt: "asc" },
    select: {
      id: true,
      title: true,
      intervalValue: true,
      intervalUnit: true,
      lastCompletedAt: true,
      nextDueAt: true,
      updatedAt: true,
    },
  });
}

type CreateChoreInput = {
  title: string;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  lastCompletedAt: Date | null;
};

export async function createChore(input: CreateChoreInput) {
  const user = await getCurrentUser();
  const base = input.lastCompletedAt ?? new Date();

  return prisma.chore.create({
    data: {
      userId: user.id,
      title: input.title,
      intervalValue: input.intervalValue,
      intervalUnit: input.intervalUnit,
      lastCompletedAt: input.lastCompletedAt,
      nextDueAt: addInterval(base, input.intervalValue, input.intervalUnit),
    },
  });
}

type DeleteChoreResult =
  | { status: "deleted" }
  | { status: "not_found" };


export async function deleteChore(choreId: string): Promise<DeleteChoreResult> {
  const user = await getCurrentUser();

  const { count } = await prisma.chore.deleteMany({
    where: { id: choreId, userId: user.id },
  });

  return count > 0 ? { status: "deleted" } : { status: "not_found" };
}

type CompleteChoreResult =
  | { status: "completed"; lastCompletedAt: Date; nextDueAt: Date }
  | { status: "not_found" }
  | { status: "conflict" };

export async function completeChore(
  choreId: string,
  expectedNextDueAt: Date
): Promise<CompleteChoreResult> {
  const user = await getCurrentUser();
  const now = new Date();

  return await prisma.$transaction(async (tx) => {
    const chore = await tx.chore.findFirst({
      where: { id: choreId, userId: user.id },
      select: { intervalValue: true, intervalUnit: true },
    });

    if (!chore) return { status: "not_found" } as const;

    const base = now > expectedNextDueAt ? now : expectedNextDueAt;
    const nextDueAt = addInterval(base, chore.intervalValue, chore.intervalUnit);

    const { count } = await tx.chore.updateMany({
      where: {
        id: choreId,
        userId: user.id,
        nextDueAt: expectedNextDueAt,
      },
      data: { lastCompletedAt: now, nextDueAt, updatedAt: now },
    });

    if (count === 0) return { status: "conflict" } as const;

    return { status: "completed", lastCompletedAt: now, nextDueAt } as const;
  });
}

type EditChoreInput = {
  title: string;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  nextDueAt: Date;
}

type EditChoreResult =
| { status: "saved" }
| { status: "not_found" }
| { status: "conflict" };

export async function editChore(
  choreId: string,
  input: EditChoreInput,
  expectedUpdatedAt: Date
): Promise<EditChoreResult> {
  const user = await getCurrentUser();
  const now = new Date();

  const { count } = await prisma.chore.updateMany({
    where: {
      id: choreId,
      userId: user.id,
      updatedAt: expectedUpdatedAt,
    },
    data: {
      title: input.title,
      intervalValue: input.intervalValue,
      intervalUnit: input.intervalUnit,
      nextDueAt: input.nextDueAt,
      updatedAt: now,
    }
  });

  if (count === 1) {
    return { status: "saved" };
  }

  const existing = await prisma.chore.findFirst({
    where: { id: choreId, userId: user.id },
    select: { id: true },
  });

  return existing ? { status: "conflict" } : { status: "not_found" };
}
