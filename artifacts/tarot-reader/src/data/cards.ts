import rawDeck from "./cards.json";

export type Arcana = "Major" | "Minor";
export type Suit = "Cups" | "Pentacles" | "Wands" | "Swords";
export type Orientation = "upright" | "reversed";

export interface CardMeaning {
  keywords: string[];
  summary: string;
}

export interface TarotCard {
  id: number;
  name: string;
  arcana: Arcana;
  suit: Suit | null;
  number: number;
  upright: CardMeaning;
  reversed: CardMeaning;
}

export const DECK: TarotCard[] = rawDeck as TarotCard[];

export function imageForCard(card: TarotCard): string {
  return `${import.meta.env.BASE_URL}cards/${card.id}.webp`;
}

export interface DrawnCard {
  card: TarotCard;
  orientation: Orientation;
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function drawCards(count: number): DrawnCard[] {
  const shuffled = shuffle(DECK);
  return shuffled.slice(0, count).map((card) => ({
    card,
    orientation: Math.random() < 0.5 ? "upright" : "reversed",
  }));
}

export function meaningFor(drawn: DrawnCard): CardMeaning {
  return drawn.orientation === "upright" ? drawn.card.upright : drawn.card.reversed;
}
