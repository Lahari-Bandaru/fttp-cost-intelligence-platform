import { useState, useEffect } from "react";
import { History, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getHistory, clearHistory, deleteHistoryItem, type EstimationResult, type CurrencyCode, formatCost } from "@/lib/costEngine";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface HistoryPanelProps {
  onSelect: (result: EstimationResult) => void;
  refreshKey: number;
  currency: CurrencyCode;
}

export function HistoryPanel({ onSelect, refreshKey, currency }: HistoryPanelProps) {
  const [history, setHistory] = useState<EstimationResult[]>([]);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  useEffect(() => {
    setHistory(getHistory());
  }, [refreshKey]);

  const handleDeleteOne = (index: number) => {
    deleteHistoryItem(index);
    setHistory(getHistory());
    setDeleteIndex(null);
  };

  if (history.length === 0) return null;

  return (
    <>
      <div className="p-4 rounded-lg bg-card border border-border">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider flex items-center gap-1.5">
            <History className="h-3.5 w-3.5 text-primary" /> History
          </h3>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground hover:text-destructive h-6 px-2"
            onClick={() => { clearHistory(); setHistory([]); }}
          >
            <Trash2 className="h-3 w-3 mr-1" /> Clear All
          </Button>
        </div>
        <div className="space-y-1.5 max-h-[200px] overflow-y-auto">
          {history.slice(0, 10).map((h, i) => (
            <div
              key={i}
              className="group relative w-full text-left p-2 rounded bg-muted/50 hover:bg-muted border border-transparent hover:border-border transition-colors cursor-pointer"
              onClick={() => onSelect(h)}
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-mono text-primary">
                  {formatCost(h.totalCost, currency, 0)}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">
                    {new Date(h.timestamp).toLocaleDateString()}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDeleteIndex(i); }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
                    title="Delete record"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {h.input.locationType} · {h.input.terrain} · {h.input.infrastructure} · {h.input.distance.toFixed(2)}km
              </p>
            </div>
          ))}
        </div>
      </div>

      <AlertDialog open={deleteIndex !== null} onOpenChange={() => setDeleteIndex(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete history record?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove this estimation record. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => deleteIndex !== null && handleDeleteOne(deleteIndex)}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
