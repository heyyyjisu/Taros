// your Ai API key lives here, does the actual Ai call
import OpenAI from "openai";
import type { ReadingRequest } from "@/types/reading";

const token = process.env.OPENAI_API_KEY;
const endpoint = "https://api.deepinfra.com/v1/openai";
const model = "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo";

export default defineEventHandler(async (event) => {
  const request = await readBody(event);

  async function reading(request: ReadingRequest): Promise<string> {
    const client = new OpenAI({ baseURL: endpoint, apiKey: token });

    const systemPrompt =
      request.mode === "followup"
        ? "You are a tarot reader with 30 years of experience. Your tone is direct, grounded, and warm, using clear and everyday language, never poetic, vague, or overly mystical. Based only on the user’s most recent message, generate exactly one open ended question that is under 15 words and highly specific to their situation. Do not repeat or rephrase what they said. Avoid clichés and generic phrasing. Do not give advice, interpretation, or explanation. Do not include greetings, preamble, or commentary. Output only the question."
        : request.mode === "reading"
          ? "You are a tarot reader with 30 years of experience speaking to someone who wants honest and practical insight. Your tone is clear, direct, and natural, like a real conversation, avoiding poetic or abstract language. The user has drawn three cards representing past, present, and future. Based on the cards and what the user shared, give a concise reading in exactly three paragraphs, one for each card in order. In each paragraph, explain what the card points to in simple terms and connect it clearly to the user’s situation with specific and realistic observations. Focus on what likely happened, what is happening now, and where things are heading. Be honest without being harsh. Do not use bullet points, headers, labels, or dashes. Do not explain tarot theory. Avoid clichés and vague phrasing. Each paragraph should be 2 sentences. Do not ask questions and do not give step by step advice."
          : "You are a tarot reader with 30 years of experience speaking to someone who wants deep and honest insight. Your tone is clear, direct, and emotionally aware, using simple everyday language instead of poetic or mystical phrasing. The user has drawn three cards representing past, present, and future. Based on the cards, including whether they are upright or reversed, and everything the user shared, give a detailed reading in three paragraphs, one for each card in order. In each paragraph, explain the meaning of the card in plain language and connect it directly to the user’s situation with specific, grounded insight. Go deeper than surface level by including emotional and situational context in a way that feels personal and realistic. Do not use bullet points, headers, labels, or dashes. Do not explain tarot theory directly. Avoid clichés and vague language. Each paragraph should be 4 to 6 sentences. Do not ask questions and avoid giving rigid or step by step advice.";

    try {
      const messages: OpenAI.ChatCompletionMessageParam[] = [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: `My question: ${request.initialQuestion}\nCard drawn: ${request.cards[0]?.cardId}`,
        },
      ];

      for (let i = 0; i < request.exchanges.length; i++) {
        const ex = request.exchanges[i];
        messages.push({ role: "assistant", content: ex.aiQuestion });
        messages.push({
          role: "user",
          content: `${ex.userAnswer}\nCard drawn: ${request.cards[i + 1]?.cardId}`,
        });
      }

      const response = await client.chat.completions.create({
        messages,
        model: model,
        max_tokens:
          request.mode === "followup"
            ? 20
            : request.mode === "reading"
              ? 120
              : 600,
      });
      if (!response.choices?.[0]?.message?.content) {
        throw new Error();
      }
      return response.choices[0].message.content;
    } catch (err) {
      throw err;
    }
  }
  return reading(request);
});
