import type {ISODateString} from '@astryxdesign/core/Calendar';
import {
  BriefcaseBusiness,
  FolderKanban,
  GraduationCap,
  ListTodo,
  type LucideIcon,
} from 'lucide-react';

export type ListTone = 'lime' | 'amber' | 'sky' | 'violet';

const tones: ListTone[] = ['lime', 'amber', 'sky', 'violet'];
const icons: LucideIcon[] = [ListTodo, BriefcaseBusiness, GraduationCap, FolderKanban];

const slot = (id: string) =>
  [...id].reduce((total, character) => total + character.charCodeAt(0), 0) % tones.length;

/** Presentation only: a list keeps the same colour and icon when it is reordered. */
export const toneFor = (id: string): ListTone => tones[slot(id)];
export const iconFor = (id: string): LucideIcon => icons[slot(id)];

/** A deadline is a local calendar day; store it as the end of that day. */
export const dueAtFromDate = (date: ISODateString | undefined | null): string | null =>
  date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T23:59:59`).toISOString() : null;

export const dateFromDueAt = (dueAt: string | null | undefined): ISODateString | undefined => {
  if (!dueAt) return undefined;
  const date = new Date(dueAt);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` as ISODateString;
};
