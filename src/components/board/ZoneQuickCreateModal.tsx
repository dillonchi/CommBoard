import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { nextId } from '@/lib/id';
import type { Zone } from '@/lib/types';

// Auto-rotated zone colors for the quick "+ New zone" board tile (Simple
// mode has no color picker — see CLAUDE.md Simple-mode scope).
const AUTO_COLORS = ['#111111', '#f59e0b', '#10b981', '#1e3a8a', '#7c2d12', '#6d28d9', '#be123c', '#0f766e'];

export function ZoneQuickCreateModal({
  open,
  onOpenChange,
  languages,
  langName,
  zoneCount,
  onCreate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  languages: string[];
  langName: (code: string) => string;
  zoneCount: number;
  onCreate: (zone: Zone) => void;
}) {
  const [names, setNames] = useState<Record<string, string>>({});

  function create() {
    const primary = languages[0];
    if (!names[primary]?.trim()) return;
    const zone: Zone = {
      id: nextId(),
      label: Object.fromEntries(languages.map((l) => [l, names[l] || ''])),
      color: AUTO_COLORS[zoneCount % AUTO_COLORS.length],
      cards: [],
    };
    onCreate(zone);
    setNames({});
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>New zone</DialogTitle>
        </DialogHeader>
        <div className="space-y-2.5">
          {languages.map((l) => (
            <div key={l}>
              <label className="text-xs font-semibold text-muted-foreground mb-1 block">{langName(l)}</label>
              <Input
                autoFocus={l === languages[0]}
                value={names[l] || ''}
                onChange={(e) => setNames((n) => ({ ...n, [l]: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && create()}
              />
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button onClick={create} disabled={!names[languages[0]]?.trim()}>
            Create zone
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
