import { motion } from "framer-motion";
import { DrawnCard } from "../data/cards";
import { Moon, Star, Sun, Droplets, Swords, Wand2, CircleDollarSign } from "lucide-react";

interface TarotCardProps {
  drawnCard?: DrawnCard;
  isFlipped: boolean;
  delay?: number;
}

export function TarotCard({ drawnCard, isFlipped, delay = 0 }: TarotCardProps) {
  const getSuitIcon = () => {
    if (!drawnCard) return <Star className="w-12 h-12 text-primary opacity-50" />;
    
    switch (drawnCard.card.suit) {
      case "Cups": return <Droplets className="w-12 h-12 text-primary" strokeWidth={1} />;
      case "Swords": return <Swords className="w-12 h-12 text-primary" strokeWidth={1} />;
      case "Wands": return <Wand2 className="w-12 h-12 text-primary" strokeWidth={1} />;
      case "Pentacles": return <CircleDollarSign className="w-12 h-12 text-primary" strokeWidth={1} />;
      default: return <Sun className="w-16 h-16 text-primary" strokeWidth={1} />; // Major Arcana
    }
  };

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
          className="absolute inset-0 w-full h-full backface-hidden rounded-xl border border-primary/50 bg-card flex flex-col items-center p-4 rotate-y-180 shadow-xl overflow-hidden"
          style={{ transform: `rotateY(180deg)` }} // keep face always oriented correctly relative to the wrapper
        >
          {drawnCard && (
            <div className={`relative w-full h-full flex flex-col items-center justify-between border border-primary/30 p-4 rounded-lg transition-transform duration-700 ${isReversed ? 'rotate-180' : ''}`}>
              <div className="text-primary text-center font-serif flex flex-col items-center">
                <span className="text-xs uppercase tracking-[0.2em] opacity-80 mb-1">
                  {drawnCard.card.arcana === "Major" ? "Major Arcana" : drawnCard.card.suit}
                </span>
                <span className="text-xl leading-tight border-b border-primary/30 pb-2 px-4">
                  {drawnCard.card.name}
                </span>
              </div>
              
              <div className="flex-1 flex items-center justify-center">
                <div className="relative">
                  <div className="absolute inset-0 blur-xl bg-primary/10 rounded-full scale-150" />
                  {getSuitIcon()}
                </div>
              </div>
              
              <div className="text-primary/60 text-sm font-serif italic text-center px-2">
                {drawnCard.card.number > 0 ? drawnCard.card.number : "∞"}
              </div>

              <div className="absolute inset-0 border-2 border-primary/10 rounded-lg m-1 pointer-events-none" />
            </div>
          )}

          {drawnCard && (
            <span
              className={`absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.25em] px-3 py-1 rounded-full border ${
                isReversed
                  ? "border-secondary/50 text-secondary bg-secondary/10"
                  : "border-primary/50 text-primary bg-primary/10"
              }`}
            >
              {isReversed ? "Reversed" : "Upright"}
            </span>
          )}
        </div>
      </motion.div>
    </div>
  );
}
