let counter = 0;

export function nextId(): string {
  counter += 1;
  return 'id' + counter + Math.random().toString(36).slice(2, 7);
}
