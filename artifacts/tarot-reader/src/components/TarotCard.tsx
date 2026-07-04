import { motion } from "framer-motion";
import { DrawnCard, imageForCard } from "../data/cards";
import { Moon, Star } from "lucide-react";

interface TarotCardProps {
  drawnCard?: DrawnCard;
  isFlipped: boolean;
  delay?: number;
}

export function TarotCard({ drawnCard, isFlipped, delay = 0 }: TarotCardProps) {
  const isReversed = drawnCard?.orientation === "reversed";

  return (
    <div className="relative w-[220px] h-[360px] perspective-1000 group">
      <motion.div
        className="w-full h-full relative preserve-3d cursor-pointer"
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ 
          duration: 0.8, 
          type: "spring", 
          stiffness: 60, 
          damping: 15,
          delay 
        }}
      >
        {/* Card Back */}
        <div className="absolute inset-0 w-full h-full backface-hidden rounded-xl border border-primary/30 bg-card overflow-hidden flex flex-col items-center justify-center p-4 shadow-lg">
          <div className="absolute inset-2 border border-primary/20 rounded-lg flex flex-col items-center justify-center gap-8">
            <Moon className="w-6 h-6 text-primary/40" />
            <Star className="w-12 h-12 text-primary/60" />
            <Moon className="w-6 h-6 text-primary/40 rotate-180" />
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.05)_0%,transparent_70%)] pointer-events-none" />
        </div>

        {/* Card Front */}
        <div
          className="absolute inset-0 w-full h-full backface-hidden rounded-xl border border-primary/50 bg-card flex flex-col items-center p-2 rotate-y-180 shadow-xl overflow-hidden"
          style={{ transform: `rotateY(180deg)` }} // keep face always oriented correctly relative to the wrapper
        >
          {drawnCard && (
            <div className="relative w-full h-full rounded-lg overflow-hidden">
              <img
                src={imageForCard(drawnCard.card)}
                alt={`${drawnCard.card.name} (${isReversed ? "reversed" : "upright"})`}
                className={`w-full h-full object-cover transition-transform duration-700 ${isReversed ? "rotate-180" : ""}`}
                draggable={false}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent pointer-events-none" />

              <div className="absolute inset-x-0 bottom-0 p-2 flex flex-col items-center gap-1">
                <span className="text-white text-sm font-serif leading-tight text-center drop-shadow">
                  {drawnCard.card.name}
                </span>
                <span
                  className={`text-[10px] uppercase tracking-[0.25em] px-3 py-1 rounded-full border ${
                    isReversed
                      ? "border-secondary/50 text-secondary bg-secondary/10"
                      : "border-primary/50 text-primary bg-primary/10"
                  }`}
                >
                  {isReversed ? "Reversed" : "Upright"}
                </span>
              </div>

              <div className="absolute inset-0 border-2 border-primary/20 rounded-lg pointer-events-none" />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
