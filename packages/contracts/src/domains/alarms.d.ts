import type { Action, Empty, Time } from '../basics.js';

export interface Alarm {
  id: string;
  /** At most 30 characters. */
  label: string;
  clock: 'real' | 'city';
  minuteOfDay: number;
  ringsAt: Time;
}

export interface AlarmsDomain {
  snapshot: { alarms: Alarm[]; timerEndsAt?: Time };
  actions: {
    save: Action<{ alarm: Alarm }, Empty, 'full'>;
    remove: Action<{ id: string }>;
    /** Without a time the timer is off. */
    setTimer: Action<{ endsAt?: Time }>;
  };
  events: Empty;
}
