export function SaveBanner({ message, tone }: { message: string; tone: 'default' | 'success' }) {
  return (
    <div
      className={
        'no-print flex items-center justify-center gap-2 px-4 py-2 text-sm text-center ' +
        (tone === 'success' ? 'bg-green-100 text-green-900' : 'bg-amber-100 text-amber-900')
      }
    >
      <span>{message}</span>
    </div>
  );
}
