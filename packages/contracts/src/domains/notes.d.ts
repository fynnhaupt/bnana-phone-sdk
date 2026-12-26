import type { Action, Empty, Time } from '../basics.js';

export interface Note {
  id: string;
  /** The first line is the title. At most 300 characters. */
  text: string;
  changedAt: Time;
  /** From somebody nearby, and not kept yet. */
  isReceived: boolean;
}

export interface NotesDomain {
  snapshot: { notes: Note[] };
  actions: {
    save: Action<{ id: string; text: string }, Empty, 'full'>;
    /** Keeps a received note. */
    keep: Action<{ id: string }>;
    remove: Action<{ id: string }>;
    share: Action<{ id: string }, { count: number }, 'too-soon'>;
  };
  events: { noteReceived: { note: Note } };
}
