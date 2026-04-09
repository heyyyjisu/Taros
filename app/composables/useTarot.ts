import { cards } from "@/lib/cards";

interface CardPosition {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  zIndex: number;
}

const usedCards = ref<string[]>([]);

export const useTarot = () => {
  // manages the seesion state
  // (which phase, which cards drawn, conversation history)

  function pickRandoms() {
    const remaining = cards.filter(
      (card) => !usedCards.value.includes(card.cardId),
    );
    const shuffled = [...remaining];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = shuffled[i]!;
      shuffled[i] = shuffled[j]!;
      shuffled[j] = temp;
    }
    return shuffled.slice(0, 7);
  }

  function getFanPositions(
    count: number,
    canvasW: number,
    canvasH: number,
  ): CardPosition[] {
    const radius = Math.min(canvasW, canvasH) * 0.32;
    const startAngle = -70;
    const endAngle = 70;
    return Array.from({ length: count }, (_, i) => {
      const angle = startAngle + (i / (count - 1)) * (endAngle - startAngle);
      const rad = (angle * Math.PI) / 180;
      return {
        x: Math.sin(rad) * radius,
        y: -Math.cos(rad) * radius * 0.3 + radius * 0.1,
        rotate: angle,
        scale: 1,
        zIndex: i,
      };
    });
  }

  const selectedCard = ref<string | null>(null);
  const cardDirection = ref<boolean | null>(null);

  function onPickCard(cardId: string) {
    selectedCard.value = cardId;
    cardDirection.value = Math.random() < 0.5;
  }

  return {
    pickRandoms,
    getFanPositions,
    onPickCard,
    selectedCard,
    cardDirection,
    usedCards,
  };
};
