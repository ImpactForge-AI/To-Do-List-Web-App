/** Reorder one id while returning the complete array the RPC expects. */
export const moveId = (ids: string[], id: string, toIndex: number) => {
  const next = ids.filter(current => current !== id);
  next.splice(Math.max(0, Math.min(toIndex, next.length)), 0, id);
  return next;
};

export const nextPosition = (items: {position: number}[]) =>
  items.reduce((max, item) => Math.max(max, item.position), 0) + 1;
