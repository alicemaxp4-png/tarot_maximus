import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { InterpretReadingBody, InterpretReadingResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const READING_TYPE_LABEL: Record<string, string> = {
  day: "Card of the Day",
  question: "Ask a Question (Past / Present / Future)",
  "past-present-future": "Past, Present, Future",
};

router.post("/readings/interpret", async (req, res): Promise<void> => {
  const parsed = InterpretReadingBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.message }, "Invalid reading request");
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { readingType, question, cards } = parsed.data;

  const cardBlock = cards
    .map((card, index) => {
      const label = card.position !== "day" ? ` (${card.position})` : "";
      return `${index + 1}. ${card.name}${label} — ${card.orientation}\n   Keywords: ${card.keywords.join(", ")}\n   Meaning: ${card.summary}`;
    })
    .join("\n\n");

  const isPastPresentFuture =
    readingType === "past-present-future" &&
    cards.some((c) => c.position === "past") &&
    cards.some((c) => c.position === "present") &&
    cards.some((c) => c.position === "future");

  if (isPastPresentFuture) {
    const systemPrompt = [
      "You are a warm, insightful tarot reader writing a personal past/present/future reading.",
      "You must base your interpretation ONLY on the card meanings explicitly provided below.",
      "Do not invent additional card symbolism, mystical claims, or meanings not present in the supplied text.",
      "Do not make deterministic predictions, medical, legal, or financial claims. Frame guidance as reflection and possibility, not certainty.",
      "Speak directly to the person ('you'). Keep a mystical but grounded, encouraging tone. Do not use markdown headers.",
      "Respond with ONLY a JSON object with exactly these string keys: overview, past, present, future.",
      "\"overview\" is a short 2-3 sentence framing of the overall energy connecting all three cards.",
      "\"past\", \"present\", and \"future\" are each a focused 2-3 sentence reading for that single card, referencing its name and orientation.",
    ].join(" ");

    const userPrompt = [
      `Reading type: ${READING_TYPE_LABEL[readingType] ?? readingType}`,
      question ? `Question asked: "${question}"` : null,
      "",
      "Cards drawn:",
      cardBlock,
    ]
      .filter((line) => line !== null)
      .join("\n");

    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.9,
        max_tokens: 900,
        response_format: { type: "json_object" },
      });

      const raw = completion.choices[0]?.message?.content?.trim();
      if (!raw) {
        req.log.error({ completion }, "OpenAI returned an empty interpretation");
        res.status(502).json({ error: "Failed to generate a reading. Please try again." });
        return;
      }

      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(raw);
      } catch (parseErr) {
        req.log.error({ parseErr, raw }, "Failed to parse structured reading JSON");
        res.status(502).json({ error: "Failed to generate a reading. Please try again." });
        return;
      }

      const { overview, past, present, future } = parsedJson as Record<string, unknown>;
      if (
        typeof overview !== "string" ||
        typeof past !== "string" ||
        typeof present !== "string" ||
        typeof future !== "string"
      ) {
        req.log.error({ parsedJson }, "Structured reading JSON missing expected fields");
        res.status(502).json({ error: "Failed to generate a reading. Please try again." });
        return;
      }

      const interpretation = [overview, past, present, future].join("\n\n");

      res.json(
        InterpretReadingResponse.parse({
          interpretation,
          overview,
          cardReadings: [
            { position: "past", reading: past },
            { position: "present", reading: present },
            { position: "future", reading: future },
          ],
        }),
      );
    } catch (err) {
      req.log.error({ err }, "Failed to generate tarot interpretation");
      res.status(502).json({ error: "Failed to generate a reading. Please try again." });
    }
    return;
  }

  const systemPrompt = [
    "You are a warm, insightful tarot reader writing a short personal reading.",
    "You must base your interpretation ONLY on the card meanings explicitly provided below.",
    "Do not invent additional card symbolism, mystical claims, or meanings not present in the supplied text.",
    "Do not make deterministic predictions, medical, legal, or financial claims. Frame guidance as reflection and possibility, not certainty.",
    "Write 3-5 short paragraphs: acknowledge the reading type/question, weave the cards together into one cohesive narrative referencing their orientation, and close with a gentle, actionable reflection.",
    "Speak directly to the person ('you'). Keep a mystical but grounded, encouraging tone. Do not use markdown headers.",
  ].join(" ");

  const userPrompt = [
    `Reading type: ${READING_TYPE_LABEL[readingType] ?? readingType}`,
    question ? `Question asked: "${question}"` : null,
    "",
    "Cards drawn:",
    cardBlock,
  ]
    .filter((line) => line !== null)
    .join("\n");

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.9,
      max_tokens: 700,
    });

    const interpretation = completion.choices[0]?.message?.content?.trim();

    if (!interpretation) {
      req.log.error({ completion }, "OpenAI returned an empty interpretation");
      res.status(502).json({ error: "Failed to generate a reading. Please try again." });
      return;
    }

    res.json(InterpretReadingResponse.parse({ interpretation }));
  } catch (err) {
    req.log.error({ err }, "Failed to generate tarot interpretation");
    res.status(502).json({ error: "Failed to generate a reading. Please try again." });
  }
});

export default router;
