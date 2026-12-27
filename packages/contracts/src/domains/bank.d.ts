import type { Action, Empty, Time } from '../basics.js';
import type { Chat, Message } from './messages.js';

export interface Bill {
  id: string;
  /** Of the service it is from. */
  number: string;
  reason: string;
  amount: number;
  issuedAt: Time;
  /** Fines can't be refused. */
  isFine: boolean;
}

export interface BankActivity {
  id: string;
  kind: 'transfer' | 'paycheck' | 'atm' | 'bill' | 'purchase';
  /** The other person or service. */
  number?: string;
  /** What to show without a number, such as "ATM". */
  title: string;
  /** Negative when money went out. */
  amount: number;
  at: Time;
  note?: string;
  /** Of the action it comes from. */
  requestId?: string;
}

export interface BankDomain {
  snapshot: {
    balance: number;
    /** The open ones. */
    bills: Bill[];
    /** The newest first, at most 50. */
    activity: BankActivity[];
    hasMore: boolean;
  };
  actions: {
    loadActivity: Action<{ before: string }, { activity: BankActivity[]; hasMore: boolean }>;
    /** Note: at most 100 characters. */
    sendMoney: Action<
      {
        number: string;
        amount: number;
        note?: string;
        /**
         * Also puts it into the chat with that person. The data resource does that once the money
         * went; the adapter never sees this field.
         */
        isInChat?: boolean;
      },
      {
        balance: number;
        activity: BankActivity;
        /**
         * With `isInChat`, also from the data resource. Left out if the money went but the message
         * could not be saved. The id of the message is the `requestId`, so a second try makes no
         * second one.
         */
        chat?: { chat: Chat; message: Message };
      },
      'not-enough-money' | 'unknown-number'
    >;
    payBill: Action<
      { billId: string },
      { balance: number; activity: BankActivity },
      'not-enough-money' | 'bill-gone'
    >;
    refuseBill: Action<{ billId: string }, Empty, 'bill-gone' | 'is-fine'>;
  };
  events: {
    /** Any other movement of money, also a paycheck or a purchase in another app. */
    booked: { balance: number; activity: BankActivity };
    billReceived: { bill: Bill };
    /** Paid or taken back somewhere else. */
    billGone: { billId: string };
  };
}
