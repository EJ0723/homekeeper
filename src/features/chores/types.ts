export const INTERVAL_UNITS = ["day", "week", "month"] as const;
export type IntervalUnit = (typeof INTERVAL_UNITS)[number];

export type ChoreView = {
  id: string;
  title: string;
  intervalValue: number;
  intervalUnit: IntervalUnit;
  lastCompletedAt: Date | null;
  nextDueAt: Date;
  updatedAt: Date;
};

export type ChoreActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<
    Record<
      "title" | "intervalValue" | "intervalUnit" | "lastCompletedAt" | "nextDueAt",
      string[]
    >
  >;
};

export type DeleteChoreState = {
  status: "idle" | "error" | "success";
  message?: string;
};
