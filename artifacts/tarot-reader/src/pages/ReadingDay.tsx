import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { drawCards, meaningFor, DrawnCard } from "../data/cards";
import { useInterpretReading } from "@workspace/api-client-react";
import { TarotCard } from "../components/TarotCard";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft } from "lucide-react";

export function ReadingDay() {
  const [step, setStep] = useState<"intro" | "drawing" | "interpreting" | "result">("intro");
  const [drawn, setDrawn] = useState<DrawnCard[]>([]);
  const interpret = useInterpretReading();

  const startDraw = () => {
    setStep("drawing");
    const cards = drawCards(1);
    
    // Simulate dramatic pause before revealing
    setTimeout(() => {
      setDrawn(cards);
      
      setTimeout(() => {
        setStep("interpreting");
        interpret.mutate({
          data: {
            readingType: "day",
            cards: cards.map(c => ({
              name: c.card.name,
              arcana: c.card.arcana,
              orientation: c.orientation,
              position: "day",
              keywords: meaningFor(c).keywords,
              summary: meaningFor(c).summary
            }))
          }
        }, {
          onSuccess: () => setStep("result"),
          onError: () => setStep("result") // Handle error gracefully in the UI
        });
      }, 1500);
    }, 1000);
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start px-4 py-12 md:py-24 max-w-3xl mx-auto">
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
            className="text-center space-y-8 mt-12"
          >
            <h1 className="text-4xl md:text-5xl font-serif text-primary">Card of the Day</h1>
            <p className="text-muted-foreground text-lg max-w-md mx-auto">
              Take a deep breath. Clear your mind. When you feel ready, draw your card to discover what energy surrounds you today.
            </p>
            <Button 
              onClick={startDraw}
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-serif text-xl px-12 py-6 rounded-full"
            >
              Draw Card
            </Button>
          </motion.div>
        )}

        {(step === "drawing" || step === "interpreting" || step === "result") && (
          <motion.div 
            key="reading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full flex flex-col items-center gap-12"
          >
            <div className="flex justify-center">
              <TarotCard 
                drawnCard={drawn[0]} 
                isFlipped={drawn.length > 0} 
              />
            </div>

            {step === "interpreting" && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} 
                className="text-center space-y-4 text-primary"
              >
                <Loader2 className="w-8 h-8 animate-spin mx-auto opacity-70" />
                <p className="font-serif text-lg animate-pulse">Consulting the ether...</p>
              </motion.div>
            )}

            {step === "result" && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="w-full prose prose-invert prose-p:text-muted-foreground prose-headings:text-foreground prose-headings:font-serif max-w-none text-center"
              >
                {interpret.error ? (
                  <div className="text-destructive">
                    <p>The connection was lost. Please try again.</p>
                    <Button variant="outline" onClick={startDraw} className="mt-4">Redraw</Button>
                  </div>
                ) : (
                  <div className="space-y-6 text-left border-t border-border pt-8 mt-4 max-w-2xl mx-auto">
                    <h2 className="text-2xl font-serif text-center mb-6">Your Interpretation</h2>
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
