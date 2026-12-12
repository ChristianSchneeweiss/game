import { useId, useRef, useState, type ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useIsMobile } from "@/hooks/use-mobile";
import "@/styles/inventory.css";

type InventoryEntry = {
  id: string;
  title: string;
  icon: ReactNode;
  metadata: ReactNode;
  trailing: ReactNode;
  label?: string;
};

export function InventoryBrowser({
  entries,
  selectedId,
  onSelect,
  label,
  detailLabel,
  description,
  children,
}: {
  entries: InventoryEntry[];
  selectedId: string;
  onSelect: (id: string) => void;
  label: string;
  detailLabel: string;
  description: string;
  children: ReactNode;
}) {
  const [detailOpen, setDetailOpen] = useState(false);
  const indexId = useId();
  const selectedButton = useRef<HTMLButtonElement | null>(null);
  const isMobile = useIsMobile();
  const selected = entries.find((entry) => entry.id === selectedId);

  return (
    <Dialog open={isMobile && detailOpen} onOpenChange={setDetailOpen}>
      <div className="inventory-layout">
        <div className="inventory-index" role="group" aria-label={label}>
          {entries.map((entry) => {
            const metadataId = `${indexId}-${entry.id}`;
            const inspect = (
              <button
                type="button"
                aria-label={entry.label ?? `Inspect ${entry.title}`}
                aria-describedby={metadataId}
                aria-pressed={entry.id === selectedId}
                onClick={(event) => {
                  onSelect(entry.id);
                  selectedButton.current = event.currentTarget;
                }}
              >
                <strong>{entry.title}</strong>
              </button>
            );
            return (
              <div
                key={entry.id}
                className="inventory-row"
                data-selected={entry.id === selectedId}
              >
                {entry.icon}
                <div className="inventory-row-copy">
                  {isMobile ? (
                    <DialogTrigger asChild>{inspect}</DialogTrigger>
                  ) : (
                    inspect
                  )}
                  <span id={metadataId}>{entry.metadata}</span>
                </div>
                {entry.trailing}
              </div>
            );
          })}
        </div>
        {!isMobile && (
          <aside className="inventory-reading" aria-label={detailLabel}>
            {children}
          </aside>
        )}
      </div>
      {isMobile && (
        <DialogContent
          className="inventory-dialog"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            selectedButton.current?.focus();
          }}
        >
          <DialogTitle className="sr-only">{selected?.title}</DialogTitle>
          <DialogDescription className="sr-only">
            {description}
          </DialogDescription>
          {children}
        </DialogContent>
      )}
    </Dialog>
  );
}
