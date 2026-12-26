/** Unix time in milliseconds. */
export type Time = number;
export type Empty = Record<string, never>;

export type AppColor =
  'yellow' | 'orange' | 'red' | 'pink' | 'blue' | 'teal' | 'green' | 'graphite' | 'paper';

/** The name of a Lucide icon that core has, such as `siren`. The list comes with the foundation. */
export type IconName = string;

export interface Position {
  x: number;
  y: number;
  z: number;
}

export interface Place {
  id: string;
  /** At most 30 characters if a player names it. */
  name: string;
  area?: string;
  /** Left out if it isn't known. */
  position?: Position;
}

/**
 * What an action takes, what it answers with, and how it can fail. An id in a payload has at most 64
 * characters. An answer has to stay below 64 KiB; for a snapshot there is no such limit, as core
 * sends it in parts.
 *
 * The error `full`, which several actions have, means that a limit of the data resource is reached.
 */
export interface Action<Payload = Empty, Data = Empty, Failure extends string = never> {
  payload: Payload;
  data: Data;
  error: Failure;
}

/** What core itself answers. `too-many-requests`: the player asked too often in a short time. */
export type CoreError = 'no-provider' | 'invalid' | 'failed' | 'timeout' | 'too-many-requests';

export type Result<Data, Failure extends string> =
  { ok: true; data: Data } | { ok: false; error: Failure };

/** Who asks. From core, so it can be trusted. */
export interface PhonePlayer {
  source: number;
  characterId: string;
  number: string;
}
