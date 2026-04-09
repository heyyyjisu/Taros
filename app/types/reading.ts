export interface Exchange {
  userAnswer: string;
  cardId: string;
  aiQuestion?: string;
  isReversed: boolean;
}

export interface ReadingRequest {
  mode: "followup" | "reading" | "readingDetailed";
  initialQuestion: string;
  cards: string[];
  exchanges: Exchange[];
}

export interface Card {
  cardId: string;
  isReversed: boolean;
}

export interface Payment {
  orderId: string;
  email: string;
  hasAccess: boolean;
  paidAt?: string;
}
