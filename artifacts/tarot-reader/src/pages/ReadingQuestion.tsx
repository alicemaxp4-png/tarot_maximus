import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { drawCards, meaningFor, DrawnCard } from "../data/cards";
import { useInterpretReading } from "@workspace/api-client-react";
import { TarotCard } from "../components/TarotCard";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft } from "lucide-react";

export function ReadingQuestion() {
  const [step, setStep] = useState<"intro" | "drawing" | "interpreting" | "result">("intro");
  const [question, setQuestion] = useState("");
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const interpret = useInterpretReading();

  const startDraw = () => {
    if (!question.trim()) return;
    setStep("drawing");
    const cards = drawCards(3);
    
    // Simulate dramatic pause before revealing
    setTimeout(() => {
      setDrawn(cards);
      
      setTimeout(() => {
        setStep("interpreting");
        interpret.mutate({
          data: {
            readingType: "question",
            question: question.trim(),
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
          onSuccess: () => setStep("result"),
          onError: () => setStep("result")
        });
      }, 2500); // Wait longer for 3 cards to flip
    }, 1000);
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
            className="text-center w-full max-w-xl mx-auto space-y-8"
          >
            <h1 className="text-4xl md:text-5xl font-serif text-primary">Ask a Question</h1>
            <p className="text-muted-foreground text-lg">
              Hold a specific inquiry in your mind. Write it down to focus your intent, then draw three cards to explore its past context, present reality, and future potential.
            </p>
            <p className="text-primary/80 font-serif italic text-base">
              The cards tell you exactly what you've asked. And it's never "yes" or "no". Ask wisely.
            </p>

            <div className="space-y-6 pt-6">
              <Textarea 
                placeholder="What do I need to know about..."
                className="min-h-[120px] bg-card/50 border-primary/20 focus-visible:ring-primary text-lg resize-none p-4"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <Button 
                onClick={startDraw}
                disabled={!question.trim()}
                size="lg" 
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-serif text-xl px-12 py-6 rounded-full w-full"
              >
                Reveal the Path
              </Button>
            </div>
          </motion.div>
        )}

        {(step === "drawing" || step === "interpreting" || step === "result") && (
          <motion.div 
            key="reading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col items-center gap-16"
          >
            <div className="text-center max-w-2xl">
              <p className="text-muted-foreground font-serif text-xl italic mb-2">"{question}"</p>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 lg:gap-12 w-full">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex flex-col items-center gap-4">
                  <span className="text-sm font-serif uppercase tracking-widest text-primary/60">
                    {i === 0 ? "Past" : i === 1 ? "Present" : "Future"}
                  </span>
                  <TarotCard 
                    drawnCard={drawn[i]} 
                    isFlipped={drawn.length > 0} 
                    delay={i * 0.4} 
                  />
                </div>
              ))}
            </div>

            {step === "interpreting" && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                className="text-center space-y-4 text-primary"
              >
                <Loader2 className="w-8 h-8 animate-spin mx-auto opacity-70" />
                <p className="font-serif text-lg animate-pulse">Weaving the narrative...</p>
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
