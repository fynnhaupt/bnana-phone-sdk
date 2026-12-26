import type { Action, AppColor, Empty, IconName, Place, Time } from '../basics.js';

export type InvitationAnswer = 'invited' | 'going' | 'not-going';

export interface CalendarEvent {
  id: string;
  /** At most 30 characters. */
  title: string;
  icon: IconName;
  color: AppColor;
  startsAt: Time;
  place?: Place;
  /** The number of who made it, also if that is the player. Left out for the city. */
  host?: string;
  /** Left out for an event without invitation. */
  myAnswer?: InvitationAnswer;
  /** Without the host, at most 10. */
  guests: { number: string; answer: InvitationAnswer }[];
  /** In minutes before the start, left out for none. */
  reminder?: number;
  isCancelled: boolean;
}

export interface CalendarDomain {
  /** From 31 days ago on. */
  snapshot: { events: CalendarEvent[] };
  actions: {
    add: Action<
      {
        id: string;
        title: string;
        startsAt: Time;
        place?: Place;
        reminder?: number;
        guests: string[];
      },
      { event: CalendarEvent },
      'full'
    >;
    answer: Action<{ id: string; answer: 'going' | 'not-going' }, Empty, 'event-gone'>;
    setReminder: Action<{ id: string; minutes?: number }>;
    /** Only an event of the player. For the guests it is cancelled. */
    remove: Action<{ id: string }>;
  };
  events: {
    invited: { event: CalendarEvent };
    /**
     * Such as an answer of a guest, or that it was cancelled. The phone may not know the event yet: a
     * resource can add one without an invitation.
     */
    eventChanged: { event: CalendarEvent };
  };
}
