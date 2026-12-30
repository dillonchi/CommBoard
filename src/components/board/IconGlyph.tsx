import { ICONS } from '@/lib/icons';

export function IconGlyph({
  icon,
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
}: {
  icon?: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  const inner = (icon && ICONS[icon]) || ICONS['question-mark'];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}
