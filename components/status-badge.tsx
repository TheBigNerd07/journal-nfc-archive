import type { JournalStatus } from "@prisma/client";
import { statusLabel } from "@/lib/journals";

export function StatusBadge({ status }: { status: JournalStatus }) {
  return (
    <span className={`status status-${status.toLowerCase()}`}>
      {statusLabel(status)}
    </span>
  );
}
