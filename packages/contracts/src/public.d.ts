import type { CustomApp } from './apps.js';
import type { PhonePlayer, Result } from './basics.js';
import type { PhoneNews } from './core.js';
import type { CalendarEvent } from './domains/calendar.js';
import type { Mail } from './domains/mail.js';
import type { MessageContent } from './domains/messages.js';

/**
 * `id` is the one of what was made. `full`: a limit of the data resource is reached, such as too many
 * entries in the calendar.
 */
export type Sent = Result<
  { id: string },
  'unknown-character' | 'unknown-number' | 'invalid' | 'full'
>;

export interface PublicExports extends Pick<PhoneNews, 'notify' | 'findPlayer'> {
  /**
   * Adds an app to the phone. Its resource calls this when it starts, and again when
   * `bnana-phone-data` does. Returns `false` if it is refused, and prints why. The data resource finds
   * out `resource` and `version` of a `RegisteredApp` itself, and ignores them if an app passes them.
   */
  registerApp(this: void, app: CustomApp): boolean;

  /** `player` is left out if the character isn't on the server. */
  findNumber(this: void, number: string): { characterId: string; player?: PhonePlayer } | undefined;
  /** The number of a character, which gets one if it has none. */
  getNumber(this: void, characterId: string): string;

  sendMail(
    this: void,
    characterId: string,
    mail: Omit<Mail, 'id' | 'receivedAt' | 'isRead' | 'isDone'>
  ): Sent;
  /** `from` is the number of a service or business, or any other that no character has. */
  sendMessage(this: void, message: { from: string; to: string; content: MessageContent }): Sent;
  /** Without `myAnswer` it is just an entry, with `invited` the player is asked. */
  addEvent(this: void, characterId: string, event: Omit<CalendarEvent, 'id' | 'isCancelled'>): Sent;
  cancelEvent(this: void, characterId: string, id: string): void;
}

export interface PublicEvents {
  /** Somebody wrote to a number of `services` in `config`, such as 911. */
  'bnana-phone-data:serviceMessage': (
    this: void,
    message: { serviceId: string; from: PhonePlayer; content: MessageContent }
  ) => void;
  /** The same for a call. The script says who takes it with `routeCall`. */
  'bnana-phone-data:serviceCall': (
    this: void,
    call: { id: string; serviceId: string; from: PhonePlayer }
  ) => void;
}

export interface ServiceExports {
  /** Rings with this player. `false` if the call is gone or the player can't take it. */
  routeCall(this: void, callId: string, target: number): boolean;
}
