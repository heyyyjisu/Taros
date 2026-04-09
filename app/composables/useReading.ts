import type { Exchange, ReadingRequest } from "@/types/reading";

export const useReading = () => {
  const response = useState<string>("reading_response", () => "");
  const detailedResponse = useState<string>(
    "reading_detailedResponse",
    () => "",
  );
  const userAnswer = useState<string>("reading_userAnswer", () => "");
  const initialQuestion = useState<string>("reading_initialQuestion", () => "");
  const cards = useState<{ cardId: string; isReversed: boolean }>(
    "reading_cards",
    () => [],
  );
  const exchange = useState<Exchange[]>("reading_exchange", () => []);

  async function cardReading(mode: "followup" | "reading" | "readingDetailed") {
    try {
      const res = await $fetch<string>("/api/reading", {
        method: "POST",
        body: {
          mode,
          initialQuestion: initialQuestion.value,
          cards: cards.value,
          exchanges: exchange.value,
        },
      });

      if (mode === "readingDetailed") {
        detailedResponse.value = res;
      } else {
        response.value = res;
      }
      console.log("response:", res);
    } catch (err) {
      console.error("fetch failed:", err);
    }
  }
  return {
    initialQuestion,
    response,
    detailedResponse,
    cards,
    exchange,
    userAnswer,
    cardReading,
  };
};
