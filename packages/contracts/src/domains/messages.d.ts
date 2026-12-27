import type { Action, Empty, Place, Time } from '../basics.js';

export type MessageContent =
  /** At most 500 characters. */
  | { type: 'text'; text: string }
  | { type: 'location'; place: Place }
  | { type: 'contact'; name: string; number: string }
  /** As `image` of a `Photo`. */
  | { type: 'photo'; image: string }
  | { type: 'note'; text: string }
  /**
   * Money that went from the sender to the other one. Only the data resource writes one, after the
   * bank has booked it. Note: at most 100 characters.
   */
  | { type: 'payment'; amount: number; note?: string };

/** What a player or a script can send. A payment only comes from `sendMoney` of `bank`. */
export type SendableContent = Exclude<MessageContent, { type: 'payment' }>;

export interface Message {
  id: string;
  /** The number of the sender, left out for the player. */
  from?: string;
  sentAt: Time;
  content: MessageContent;
}

export interface Chat {
  id: string;
  /** The other person. Left out for a group. */
  number?: string;
  /** The numbers of the others in a group, which has at most 20 members with the player. */
  members: string[];
  /** At most 30 characters. */
  groupName: string;
  lastMessage?: Message;
  unread: number;
  isMuted: boolean;
}

export interface MessagesDomain {
  /**
   * The data resource leaves out messages of blocked numbers: in `lastMessage`, `unread`,
   * `loadMessages`, `search` and the events.
   */
  snapshot: { chats: Chat[] };
  actions: {
    /** The newest ones, or with `before` those before that message. The oldest first, at most 50. */
    loadMessages: Action<
      { chatId: string; before?: string },
      { messages: Message[]; hasMore: boolean },
      'chat-gone'
    >;
    /**
     * Looks in all chats of the player for messages with this text: in texts and notes, and in the
     * name of a contact or place. 2 to 60 characters, upper or lower case. The newest first, at most
     * 20. `before` is the id of the last message found, for the next ones.
     */
    search: Action<
      { text: string; before?: string },
      { results: { chat: Chat; message: Message }[]; hasMore: boolean }
    >;
    startChat: Action<{ number: string }, { chat: Chat }>;
    send: Action<
      { chatId: string; id: string; content: SendableContent },
      { message: Message },
      'chat-gone' | 'unknown-number'
    >;
    markRead: Action<{ chatId: string }>;
    setMuted: Action<{ chatId: string; isMuted: boolean }>;
    /** `full`: the group would have too many members, or somebody would be in too many groups. */
    createGroup: Action<{ id: string; members: string[]; name: string }, { chat: Chat }, 'full'>;
    renameGroup: Action<{ chatId: string; name: string }, Empty, 'chat-gone'>;
    /** `full` as in `createGroup`. */
    addMembers: Action<{ chatId: string; numbers: string[] }, { chat: Chat }, 'chat-gone' | 'full'>;
    leaveGroup: Action<{ chatId: string }>;
    /** Only for this player. */
    deleteChat: Action<{ chatId: string }>;
  };
  events: {
    /** `chat` comes with it, as it may be new to the phone. */
    messageReceived: { chat: Chat; message: Message };
    /** The player was added to a group, or its name or members changed. */
    groupChanged: { chat: Chat };
  };
}
