import React from 'react';
import { Sparkles, Terminal, FileText, BrainCircuit } from 'lucide-react';

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectPrompt }) => {
  const suggestions = [
    {
      title: "Explain artificial intelligence",
      desc: "Brief history, neural networks, and modern LLMs",
      icon: BrainCircuit,
      color: "text-blue-400 border-blue-500/20 bg-blue-500/5",
    },
    {
      title: "Help me learn Python",
      desc: "Syntax basics, structures, and coding principles",
      icon: Terminal,
      color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
    },
    {
      title: "Write a professional email",
      desc: "Drafting follow-ups, updates, or request drafts",
      icon: FileText,
      color: "text-amber-400 border-amber-500/20 bg-amber-500/5",
    },
    {
      title: "Explain this concept simply",
      desc: "Break down complex topics for easy comprehension",
      icon: Sparkles,
      color: "text-indigo-400 border-indigo-500/20 bg-indigo-500/5",
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto px-4 text-center select-none">
      <div className="mb-6 flex items-center justify-center h-16 w-16 rounded-2xl bg-chatBrand-primary/10 border border-chatBrand-primary/30 animate-pulse">
        <Sparkles className="h-8 w-8 text-chatBrand-primary" />
      </div>
      
      <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
        How can I help you today?
      </h2>
      
      <p className="mt-2 text-slate-400 text-sm sm:text-base max-w-md">
        Ask a question, practice coding, write content, or learn something new with SmartAI.
      </p>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full text-left">
        {suggestions.map((sug, i) => {
          const Icon = sug.icon;
          return (
            <button
              key={i}
              onClick={() => onSelectPrompt(sug.title)}
              aria-label={`Suggested prompt: ${sug.title}`}
              className={`group flex items-start gap-4 p-4 rounded-xl border border-chatBg-border glass-panel hover:border-slate-700 hover:bg-slate-800/40 hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-chatBrand-primary/50 text-left`}
            >
              <div className={`mt-0.5 p-2 rounded-lg border ${sug.color} group-hover:scale-105 transition-transform`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-[15px] font-semibold text-slate-200 group-hover:text-white transition-colors truncate">
                  {sug.title}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 group-hover:text-slate-300 transition-colors line-clamp-2">
                  {sug.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
