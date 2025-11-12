
export enum MessageAuthor {
  USER,
  BOT,
}

export interface ChatMessage {
  author: MessageAuthor;
  text: string;
}
