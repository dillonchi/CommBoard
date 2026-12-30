import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Save, Upload } from 'lucide-react';

/**
 * A board's only "save" is a plain .json file (there's no account or
 * server) — this gives that a plainer name ("backup file") and a single
 * entry point instead of two easy-to-miss toolbar buttons.
 */
export function BackupModal({
  open,
  onOpenChange,
  onSaveBackup,
  onImportBackup,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveBackup: () => void;
  onImportBackup: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Backup</DialogTitle>
          <DialogDescription>
            Save this board to a file you keep yourself, or load one back in. There's no account or server — a backup
            file (and your share link) are the only copies of your work.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <button
            className="flex items-center gap-3 rounded-lg border p-3 text-left hover:bg-accent transition-colors"
            onClick={() => {
              onSaveBackup();
              onOpenChange(false);
            }}
          >
            <Save className="h-5 w-5 text-primary shrink-0" />
            <div>
              <div className="text-sm font-semibold">Save backup file</div>
              <div className="text-xs text-muted-foreground">Download this board as a file</div>
            </div>
          </button>
          <button
            className="flex items-center gap-3 rounded-lg border p-3 text-left hover:bg-accent transition-colors"
            onClick={() => {
              onImportBackup();
              onOpenChange(false);
            }}
          >
            <Upload className="h-5 w-5 text-primary shrink-0" />
            <div>
              <div className="text-sm font-semibold">Import backup file</div>
              <div className="text-xs text-muted-foreground">Replace this board with one from a file</div>
            </div>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
