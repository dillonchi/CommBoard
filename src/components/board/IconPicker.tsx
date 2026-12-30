import { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ICONS, ICON_CATEGORIES } from '@/lib/icons';
import { IconGlyph } from './IconGlyph';
import { cn } from '@/lib/utils';

export function IconPicker({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (icon: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const keys = useMemo(() => {
    let k = category === 'All' ? Object.keys(ICONS) : ICON_CATEGORIES[category] || [];
    const q = query.trim().toLowerCase();
    if (q) k = k.filter((x) => x.includes(q));
    return k;
  }, [query, category]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col p-0 gap-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle>Choose an icon</DialogTitle>
          <Input
            autoFocus
            placeholder="Search icons…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </DialogHeader>
        <div className="flex flex-wrap gap-1.5 p-3 border-b overflow-x-auto">
          <Badge
            variant={category === 'All' ? 'default' : 'outline'}
            className="cursor-pointer select-none"
            onClick={() => setCategory('All')}
          >
            All
          </Badge>
          {Object.keys(ICON_CATEGORIES).map((cat) => (
            <Badge
              key={cat}
              variant={category === cat ? 'default' : 'outline'}
              className="cursor-pointer select-none whitespace-nowrap"
              onClick={() => setCategory(cat)}
            >
              {cat}
            </Badge>
          ))}
        </div>
        <div className="p-3 overflow-y-auto grid gap-2 grid-cols-[repeat(auto-fill,minmax(52px,1fr))]">
          {keys.map((key) => (
            <button
              key={key}
              title={key}
              className={cn(
                'aspect-square rounded-lg border flex items-center justify-center bg-white hover:bg-accent hover:border-primary transition-colors',
              )}
              onClick={() => {
                onPick(key);
                onOpenChange(false);
              }}
            >
              <IconGlyph icon={key} size={22} color="#111" />
            </button>
          ))}
          {keys.length === 0 && (
            <div className="col-span-full text-sm text-muted-foreground text-center py-8">
              No icons match "{query}".
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
