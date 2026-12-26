import type { Action, Empty, Place, Time } from '../basics.js';

export type MessageContent =
  | { type: 'text'; text: string }
  | { type: 'location'; place: Place }
  | { type: 'contact'; name: string; number: string }
  | { type: 'photo'; image: string }
  | { type: 'note'; text: string };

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
  /** The numbers of the others in a group. */
  members: string[];
  groupName: string;
  lastMessage?: Message;
  unread: number;
  isMuted: boolean;
}

export interface MessagesDomain {
  snapshot: { chats: Chat[] };
  actions: {
    /** The newest ones, or with `before` those before that message. The oldest first, at most 50. */
    loadMessages: Action<
      { chatId: string; before?: string },
      { messages: Message[]; hasMore: boolean },
      'chat-gone'
    >;
    startChat: Action<{ number: string }, { chat: Chat }>;
    send: Action<
      { chatId: string; id: string; content: MessageContent },
      { message: Message },
      'chat-gone' | 'unknown-number'
    >;
    markRead: Action<{ chatId: string }>;
    setMuted: Action<{ chatId: string; isMuted: boolean }>;
    createGroup: Action<{ id: string; members: string[]; name: string }, { chat: Chat }>;
    renameGroup: Action<{ chatId: string; name: string }, Empty, 'chat-gone'>;
    addMembers: Action<{ chatId: string; numbers: string[] }, { chat: Chat }, 'chat-gone'>;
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
