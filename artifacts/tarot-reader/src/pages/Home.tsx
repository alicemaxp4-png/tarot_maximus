import { Link } from "wouter";
import { motion } from "framer-motion";
import { Sparkles, History, AlignJustify } from "lucide-react";

export function Home() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center mb-16 space-y-6"
      >
        <h1 className="text-5xl md:text-7xl font-serif text-primary tracking-tight">
          Midnight Tarot
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto text-lg leading-relaxed">
          A quiet, reflective space to consult the cards. Choose a reading type below and allow the answers to unfold.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        <ReadingOption 
          href="/reading/day"
          icon={<Sparkles className="w-6 h-6 text-primary" />}
          title="Card of the Day"
          description="A single draw to focus your energy and set intentions for the hours ahead."
          delay={0.1}
        />
        <ReadingOption 
          href="/reading/question"
          icon={<AlignJustify className="w-6 h-6 text-primary" />}
          title="Ask a Question"
          description="Focus on a specific inquiry. Three cards will illuminate the past, present, and future of the matter."
          delay={0.2}
        />
        <ReadingOption 
          href="/reading/past-present-future"
          icon={<History className="w-6 h-6 text-primary" />}
          title="Life Energy Spread"
          description="A general three-card reading exploring the trajectory of your current life path."
          delay={0.3}
        />
      </div>
    </div>
  );
}

function ReadingOption({ href, icon, title, description, delay }: { href: string, icon: React.ReactNode, title: string, description: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, ease: "easeOut" }}
    >
      <Link href={href} className="block h-full group">
        <div className="relative h-full p-8 rounded-2xl border border-border bg-card hover:bg-card/80 transition-colors flex flex-col items-center text-center gap-4 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
            {icon}
          </div>
          <h2 className="text-2xl font-serif text-foreground">{title}</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
