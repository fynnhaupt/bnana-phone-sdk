import type { Action, Empty, Time } from '../basics.js';

export interface CallRecord {
  /** The id of the call. */
  id: string;
  /** Left out for a hidden number. */
  number?: string;
  /** Stands for a hidden caller, to block that person. */
  callerId?: string;
  type: 'incoming' | 'outgoing' | 'missed';
  startedAt: Time;
  endedAt: Time;
  /** How long the two talked, rounded up. */
  minutes: number;
}

export type EndReason =
  | 'ended'
  | 'declined'
  | 'no-answer'
  | 'busy'
  | 'nobody-on-duty'
  | 'does-not-exist'
  | 'airplane-mode';

export interface RunningCall {
  id: string;
  number?: string;
  callerId?: string;
  direction: 'incoming' | 'outgoing';
  status: 'ringing' | 'dialing' | 'active';
  startedAt: Time;
  answeredAt?: Time;
  isMuted: boolean;
  isSpeakerOn: boolean;
  isOwnNumberHidden: boolean;
}

export interface CallsDomain {
  snapshot: {
    /** For a page that was loaded again during a call. */
    call?: RunningCall;
    /** The newest first, at most 100. */
    recents: CallRecord[];
    recentsSeenAt: Time;
  };
  actions: {
    /** If it fails, the data resource saves a record all the same. */
    start: Action<
      { id: string; number: string; isNumberHidden: boolean },
      { call: RunningCall },
      EndReason
    >;
    accept: Action<{ id: string }, Empty, 'call-gone'>;
    /** Without `reason` the player declined it. The other one always sees the same. */
    decline: Action<{ id: string; reason?: 'blocked' | 'filtered' | 'busy' | 'airplane-mode' }>;
    end: Action<{ id: string }>;
    setMuted: Action<{ id: string; isMuted: boolean }>;
    setSpeaker: Action<{ id: string; isSpeakerOn: boolean }>;
    deleteRecord: Action<{ id: string }>;
    markRecentsSeen: Action;
  };
  events: {
    incoming: { call: RunningCall };
    connected: { id: string; answeredAt: Time };
    /** `record` is left out if the call leaves no trace, as one of a blocked number. */
    ended: { id: string; reason: EndReason; record?: CallRecord };
  };
}
