import type { Action, AppColor, IconName, Place, Time } from '../basics.js';
import type { Detail } from './config.js';

export type MailAction =
  | { type: 'waypoint'; label: string; place: Place; at: Time }
  | { type: 'save-contact'; name: string; number: string };

export interface Mail {
  id: string;
  sender: string;
  icon: IconName;
  color: AppColor;
  subject: string;
  receivedAt: Time;
  text: string;
  details: Detail[];
  action?: MailAction;
  isRead: boolean;
  isDone: boolean;
}

export interface MailDomain {
  /** The newest first, none older than 14 days. */
  snapshot: { mails: Mail[] };
  actions: {
    markRead: Action<{ id: string }>;
    markDone: Action<{ id: string }>;
    remove: Action<{ id: string }>;
  };
  events: { mailReceived: { mail: Mail } };
}
