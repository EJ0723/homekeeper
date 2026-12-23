import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/src/components/ui/empty";
import type { ChoreView } from "../types";
import { IconClipboardOff } from "@tabler/icons-react";
import { CreateChoreCTA } from "./create-chore-cta";
import { ChoreItem } from "./chore-item";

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
        <ChoreItem key={chore.id} chore={chore} />
      ))}
    </ul>
  );
}
