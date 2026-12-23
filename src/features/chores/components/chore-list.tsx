import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/src/components/ui/empty";
import type { ChoreView } from "../types";
import { DeleteChoreCTA } from "./delete-chore-cta";
import { IconClipboardOff } from "@tabler/icons-react";
import { CreateChoreCTA } from "./create-chore-cta";
import { CompleteChoreCTA } from "./complete-chore-cta";

function formatDue(date: Date) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

export function ChoreList({ chores }: { chores: ChoreView[] }) {
  if (chores.length === 0) {
    // return <p className="text-gray-500">No chores here.</p>;
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <IconClipboardOff />
          </EmptyMedia>
          <EmptyTitle>No Chores Yet</EmptyTitle>
          <EmptyDescription>You haven&apos;t added any chores yet. Get started by adding your first chore.</EmptyDescription>
          <EmptyContent className="justify-center">
            <CreateChoreCTA />
          </EmptyContent>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <ul className="space-y-2">
      {chores.map((chore) => (
        <li
          key={chore.id}
          className="rounded-md border border-gray-200 px-3 py-2"
        >
          <p className="font-medium">{chore.title}</p>
          <p className="text-sm text-gray-600">
            Due {formatDue(chore.nextDueAt)} · every {chore.intervalValue > 1 ? chore.intervalValue+" " : ""}
            {chore.intervalUnit}{chore.intervalValue > 1 ? "s" : ""}
          </p>
          <CompleteChoreCTA choreId={chore.id} nextDueAt={chore.nextDueAt} />
          <DeleteChoreCTA choreId={chore.id} title={chore.title} />
        </li>
      ))}
    </ul>
  );
}
