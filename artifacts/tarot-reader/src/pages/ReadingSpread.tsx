import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { drawCards, meaningFor, DrawnCard } from "../data/cards";
import { useInterpretReading } from "@workspace/api-client-react";
import { TarotCard } from "../components/TarotCard";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft } from "lucide-react";

const POSITION_LABELS = ["Past", "Present", "Future"];
const POSITION_KEYS = ["past", "present", "future"] as const;

type SpotlightStage = "overview" | "past" | "present" | "future" | "done";

export function ReadingSpread() {
  const [step, setStep] = useState<"intro" | "drawing" | "revealing" | "interpreting" | "spotlight" | "result">("intro");
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const [revealed, setRevealed] = useState<boolean[]>([false, false, false]);
  const [hint, setHint] = useState<{ index: number; text: string } | null>(null);
  const [spotlightStage, setSpotlightStage] = useState<SpotlightStage>("overview");
  const interpret = useInterpretReading();

  const runInterpretation = (cards: DrawnCard[]) => {
    setStep("interpreting");
    interpret.mutate({
      data: {
        readingType: "past-present-future",
        cards: cards.map((c, i) => ({
          name: c.card.name,
          arcana: c.card.arcana,
          orientation: c.orientation,
          position: i === 0 ? "past" : i === 1 ? "present" : "future",
          keywords: meaningFor(c).keywords,
          summary: meaningFor(c).summary
        }))
      }
    }, {
      onSuccess: () => {
        setSpotlightStage("overview");
        setStep("spotlight");
      },
      onError: () => setStep("result")
    });
  };

  const startDraw = () => {
    setStep("drawing");
    const cards = drawCards(3);

    setTimeout(() => {
      setDrawn(cards);
      setRevealed([false, false, false]);
      setStep("revealing");
    }, 1000);
  };

  const handleCardTap = (index: number) => {
    console.log("[tarot-debug] handleCardTap", { index, step, revealed });
    if (step !== "revealing" || revealed[index]) return;

    if (index === 1 && !revealed[0]) {
      setHint({ index, text: "Be patient. Look at your past first" });
      return;
    }
    if (index === 2 && !revealed[1]) {
      setHint({ index, text: "Be patient. Look at your present first" });
      return;
    }

    setHint(null);
    const next = [...revealed];
    next[index] = true;
    setRevealed(next);
    console.log("[tarot-debug] revealed updated", next);

    if (next.every(Boolean)) {
      console.log("[tarot-debug] all revealed, scheduling interpretation");
      setTimeout(() => runInterpretation(drawn), 1200);
    }
  };

  const cardReadingFor = (position: (typeof POSITION_KEYS)[number]) =>
    interpret.data?.cardReadings?.find((c) => c.position === position)?.reading;

  const spotlightIndex =
    step === "spotlight"
      ? spotlightStage === "past"
        ? 0
        : spotlightStage === "present"
          ? 1
          : spotlightStage === "future"
            ? 2
            : null
      : null;

  const glowIndex =
    step === "spotlight"
      ? spotlightStage === "overview"
        ? 0
        : spotlightStage === "past"
          ? 1
          : spotlightStage === "present"
            ? 2
            : null
      : null;

  const advanceSpotlight = () => {
    if (spotlightStage === "overview") setSpotlightStage("past");
    else if (spotlightStage === "past") setSpotlightStage("present");
    else if (spotlightStage === "present") setSpotlightStage("future");
    else if (spotlightStage === "future") {
      setSpotlightStage("done");
      setStep("result");
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start px-4 py-12 md:py-24 max-w-5xl mx-auto">
      <div className="w-full mb-12">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors font-serif text-lg">
          <ArrowLeft className="w-4 h-4 mr-2" /> Return
        </Link>
      </div>

      <AnimatePresence mode="wait">
        {step === "intro" && (
          <motion.div 
            key="intro"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center w-full max-w-2xl mx-auto space-y-8"
          >
            <h1 className="text-4xl md:text-5xl font-serif text-primary">Life Energy Spread</h1>
            <p className="text-muted-foreground text-lg">
              A general reading seeking guidance on your broader life path. The cards will reveal the foundation of your past, the reality of your present, and the direction of your future.
            </p>
            
            <div className="pt-6">
              <Button 
                onClick={startDraw}
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-serif text-xl px-12 py-6 rounded-full"
              >
                Draw Three Cards
              </Button>
            </div>
          </motion.div>
        )}

        {(step === "drawing" || step === "revealing" || step === "interpreting" || step === "spotlight" || step === "result") && (
          <motion.div 
            key="reading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col items-center gap-16"
          >
            {step === "revealing" && (
              <p className="text-muted-foreground font-serif text-lg text-center -mb-8">
                Tap each card to reveal it, one at a time — past, then present, then future.
              </p>
            )}

            <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 lg:gap-12 w-full mt-4">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  layout
                  transition={{ type: "spring", stiffness: 120, damping: 18 }}
                  className="flex flex-col items-center gap-4"
                  animate={{
                    scale: spotlightIndex === i ? 1.25 : spotlightIndex !== null ? 0.85 : 1,
                    opacity: spotlightIndex !== null && spotlightIndex !== i ? 0.35 : 1,
                    y: spotlightIndex === i ? -10 : 0,
                  }}
                  style={{ zIndex: spotlightIndex === i ? 20 : 1 }}
                >
                  <span className="text-sm font-serif uppercase tracking-widest text-primary/60">
                    {POSITION_LABELS[i]}
                  </span>
                  <div className={glowIndex === i ? "golden-aura" : undefined}>
                    <TarotCard
                      drawnCard={drawn[i]}
                      isFlipped={step === "drawing" ? false : step === "revealing" ? revealed[i] : true}
                      delay={step === "drawing" ? 0 : i * 0.1}
                      onClick={step === "revealing" ? () => handleCardTap(i) : undefined}
                    />
                  </div>
                  <AnimatePresence>
                    {hint?.index === i && (
                      <motion.p
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-secondary font-serif text-sm text-center not-italic max-w-[200px]"
                      >
                        {hint.text}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {step === "spotlight" && spotlightIndex === i && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-w-sm text-center space-y-4 pt-2"
                    >
                      <p className="text-muted-foreground leading-relaxed">
                        {cardReadingFor(POSITION_KEYS[i])}
                      </p>
                      <Button
                        onClick={advanceSpotlight}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-serif rounded-full px-8"
                      >
                        {i < 2 ? `Show me my ${POSITION_LABELS[i + 1].toLowerCase()}` : "Reveal my full reading"}
                      </Button>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>

            {step === "interpreting" && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                className="text-center space-y-4 text-primary"
              >
                <Loader2 className="w-8 h-8 animate-spin mx-auto opacity-70" />
                <p className="font-serif text-lg animate-pulse">Deciphering the energies...</p>
              </motion.div>
            )}

            {step === "spotlight" && spotlightStage === "overview" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-2xl text-center space-y-6"
              >
                <h2 className="text-2xl font-serif text-primary">Your Reading</h2>
                <p className="text-muted-foreground leading-relaxed text-[1.1rem]">
                  {interpret.data?.overview}
                </p>
                <Button
                  onClick={advanceSpotlight}
                  size="lg"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground font-serif text-lg px-10 py-6 rounded-full"
                >
                  Show me my past
                </Button>
              </motion.div>
            )}

            {step === "result" && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="w-full max-w-3xl prose prose-invert prose-p:text-muted-foreground prose-headings:text-foreground prose-headings:font-serif max-w-none"
              >
                {interpret.error ? (
                  <div className="text-destructive text-center">
                    <p>The connection was lost. Please try again.</p>
                    <Button variant="outline" onClick={startDraw} className="mt-4">Redraw</Button>
                  </div>
                ) : (
                  <div className="space-y-6 border-t border-border pt-8 mt-8">
                    <h2 className="text-2xl font-serif text-center mb-8 text-primary">Your Reading</h2>
                    <div className="whitespace-pre-wrap leading-relaxed text-[1.1rem]">
                      {interpret.data?.interpretation}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
