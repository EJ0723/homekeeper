"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { Button } from "@/src/components/ui/button";
import { Calendar } from "@/src/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/src/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { editChoreAction } from "../actions";
import type { ChoreActionState, ChoreView, IntervalUnit } from "../types";
import { CompleteChoreCTA } from "./complete-chore-cta";
import { DeleteChoreCTA } from "./delete-chore-cta";

type Draft = {
  title: string;
  nextDueAt: Date;
  intervalValue: string;
  intervalUnit: IntervalUnit;
};

type ActiveField = "title" | "intervalValue" | null;

const initialState: ChoreActionState = { status: "idle" };

const unitOptions = [
  { label: "Days", value: "day" },
  { label: "Weeks", value: "week" },
  { label: "Months", value: "month" },
] as const satisfies ReadonlyArray<{ label: string; value: IntervalUnit }>;

const unitLabels: Record<IntervalUnit, string> = {
  day: "day",
  week: "week",
  month: "month",
};

const editableText =
  "m-0 cursor-text rounded-sm border-0 bg-transparent p-0 text-inherit outline-none transition-shadow [field-sizing:content] hover:ring-1 hover:ring-input focus:ring-1 focus:ring-ring";

const editableTrigger =
  "m-0 inline cursor-pointer rounded-sm border-0 bg-transparent p-0 text-inherit outline-none transition-shadow hover:ring-1 hover:ring-input focus-visible:ring-1 focus-visible:ring-ring aria-expanded:ring-1 aria-expanded:ring-ring";

function draftFromChore(chore: ChoreView): Draft {
  return {
    title: chore.title,
    nextDueAt: chore.nextDueAt,
    intervalValue: String(chore.intervalValue),
    intervalUnit: chore.intervalUnit,
  };
}

function formatDue(date: Date) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

function formatUnit(value: number, unit: IntervalUnit) {
  const label = unitLabels[unit] ?? "day";
  return value > 1 ? `${label}s` : label;
}

function toDateKey(date: Date) {
  return [date.getFullYear(), date.getMonth(), date.getDate()].join("-");
}

export function ChoreItem({ chore }: { chore: ChoreView }) {
  const [draft, setDraft] = useState<Draft>(() => draftFromChore(chore));
  const [activeField, setActiveField] = useState<ActiveField>(null);
  const [dateOpen, setDateOpen] = useState(false);
  const [unitOpen, setUnitOpen] = useState(false);
  const [error, setError] = useState<ChoreActionState>(initialState);
  const [pending, startTransition] = useTransition();

  const dirty =
    draft.title.trim() !== chore.title.trim() ||
    Number(draft.intervalValue) !== chore.intervalValue ||
    draft.intervalUnit !== chore.intervalUnit ||
    toDateKey(draft.nextDueAt) !== toDateKey(chore.nextDueAt);

  const active = activeField !== null || dateOpen || unitOpen;
  const showActions = active || dirty;

  const fieldError = Object.values(error.fieldErrors ?? {})
    .flat()
    .find((message): message is string => Boolean(message));
  const errorMessage = error.message ?? fieldError;

  function cancelEditing() {
    setDraft(draftFromChore(chore));
    setActiveField(null);
    setDateOpen(false);
    setUnitOpen(false);
    setError(initialState);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || pending) return;

    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const result = await editChoreAction(chore.id, error, formData);

      if (result.status === "success") {
        setActiveField(null);
        setDateOpen(false);
        setUnitOpen(false);
        setError(initialState);
      } else {
        setError(result);
      }
    });
  }

  return (
    <li className="rounded-md border border-gray-200 px-3 py-2">
      <form
        onSubmit={handleSubmit}
        aria-label={`Edit ${chore.title}`}
        onKeyDown={(event) => {
          if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            !dateOpen &&
            !unitOpen &&
            !pending
          ) {
            event.preventDefault();
            cancelEditing();
          }
        }}
      >
        <input
          type="hidden"
          name="expectedUpdatedAt"
          value={chore.updatedAt.toISOString()}
        />
        <input
          type="hidden"
          name="nextDueAt"
          value={draft.nextDueAt.toISOString()}
        />

        <input
          name="choreTitle"
          aria-label="Chore title"
          value={draft.title}
          onChange={(event) =>
            setDraft((current) => ({ ...current, title: event.target.value }))
          }
          onFocus={() => setActiveField("title")}
          onBlur={() => setActiveField(null)}
          required
          maxLength={100}
          autoComplete="off"
          className={`${editableText} max-w-full font-medium`}
        />

        <p className="text-sm text-gray-600">
          Due{" "}
          <Popover open={dateOpen} onOpenChange={setDateOpen}>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  className={editableTrigger}
                  aria-label="Edit due date"
                >
                  {formatDue(draft.nextDueAt)}
                </button>
              }
            />
            <PopoverContent className="w-auto overflow-hidden p-0" align="start">
              <Calendar
                mode="single"
                selected={draft.nextDueAt}
                onSelect={(date) => {
                  if (!date) return;
                  setDraft((current) => ({ ...current, nextDueAt: date }));
                  setDateOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
          {" · every "}
          <input
            name="intervalValue"
            aria-label="Interval value"
            type="number"
            min={1}
            max={365}
            inputMode="numeric"
            value={draft.intervalValue}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                intervalValue: event.target.value,
              }))
            }
            onFocus={() => setActiveField("intervalValue")}
            onBlur={() => setActiveField(null)}
            required
            className={`${editableText} w-auto align-baseline [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`}
          />{" "}
          <Select
            name="intervalUnit"
            items={unitOptions}
            value={draft.intervalUnit}
            open={unitOpen}
            onOpenChange={setUnitOpen}
            onValueChange={(value) => {
              if (value) {
                setDraft((current) => ({
                  ...current,
                  intervalUnit: value as IntervalUnit,
                }));
              }
            }}
          >
            <SelectTrigger
              aria-label="Interval unit"
              className={`${editableTrigger} inline-flex h-auto w-auto items-center gap-0 bg-transparent p-0 text-sm data-[size=default]:h-auto data-[size=sm]:h-auto [&_svg]:hidden`}
            >
              <SelectValue>
                {(value) =>
                  formatUnit(
                    Number(draft.intervalValue),
                    (value ?? draft.intervalUnit) as IntervalUnit
                  )
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {unitOptions.map((unit) => (
                  <SelectItem key={unit.value} value={unit.value}>
                    {unit.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </p>

        {error.status === "error" && errorMessage && (
          <p role="alert" className="mt-1 text-xs text-destructive">
            {errorMessage}
          </p>
        )}

        {showActions && (
          <div className="mt-2 flex items-center gap-2">
            <Button type="submit" size="sm" disabled={!dirty || pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={cancelEditing}
              disabled={pending}
            >
              Cancel
            </Button>
          </div>
        )}
      </form>

      <CompleteChoreCTA choreId={chore.id} nextDueAt={chore.nextDueAt} />
      <DeleteChoreCTA choreId={chore.id} title={chore.title} />
    </li>
  );
}
