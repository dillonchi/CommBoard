import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Link as LinkIcon, Check } from 'lucide-react';

/**
 * Pops right after exporting a PDF or printing, since that's exactly the
 * moment someone might assume their work is now "saved" somewhere — it
 * isn't. Nothing here is stored on a server; the editable board only lives
 * in this browser (autosaved) or in a link/bookmark the person keeps
 * themselves.
 */
export function SaveLinkModal({
  open,
  onOpenChange,
  reason,
  onCopyLink,
  copied,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason: 'pdf' | 'print';
  onCopyLink: () => void;
  copied: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Don't lose this board</DialogTitle>
          <DialogDescription>
            {reason === 'pdf'
              ? "The PDF you just saved is a snapshot — it won't update as you keep editing, and it isn't connected back to this editable board."
              : 'What you just printed is a snapshot — it won\'t update as you keep editing, and it isn\'t connected back to this editable board.'}
            {' '}This page auto-saves to this browser, but the surest way to find your way back (on this device or any other) is to bookmark this page or copy its link now. Every change after that needs a fresh bookmark or link to stay saved.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-between">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Got it
          </Button>
          <Button onClick={onCopyLink}>
            {copied ? <Check className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy link now'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
