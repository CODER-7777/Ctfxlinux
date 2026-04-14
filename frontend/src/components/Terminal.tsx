import React from 'react';
import { motion } from 'motion/react';
import { Terminal as TerminalIcon, ChevronRight } from 'lucide-react';

interface TerminalProps {
  history: string[];
  onCommand: (cmd: string) => void;
  currentPath?: string;
  loading?: boolean;
}

export const Terminal: React.FC<TerminalProps> = ({ history, onCommand, currentPath = "~", loading }) => {
  const [input, setInput] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [booting, setBooting] = React.useState(true);
  const [bootText, setBootText] = React.useState<string[]>([]);

  React.useEffect(() => {
    const bootSequence = [
      "INITIATING KERNEL...",
      "MOUNTING ENCRYPTED VOLUMES...",
      "ESTABLISHING NEURAL LINK...",
      "BYPASSING SECURITY FIREWALL [NODE-01]...",
      "ACCESS GRANTED."
    ];
    let i = 0;
    const interval = setInterval(() => {
      setBootText(prev => [...prev, bootSequence[i]]);
      i++;
      if (i >= bootSequence.length) {
        clearInterval(interval);
        setTimeout(() => setBooting(false), 500);
      }
    }, 400);
    return () => clearInterval(interval);
  }, []);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, bootText]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !booting) {
      onCommand(input.trim());
      setInput("");
    }
  };

  return (
    <div 
      className="bg-black/80 border border-cyber-green/30 rounded-lg overflow-hidden shadow-[0_0_30px_rgba(0,255,65,0.1)] flex flex-col h-[600px] font-mono relative"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-50 mix-blend-overlay opacity-50" />
      
      <div className="bg-cyber-green/10 border-b border-cyber-green/20 px-4 py-2 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <TerminalIcon size={16} className="text-cyber-green" />
          <span className="text-xs text-cyber-green uppercase tracking-widest font-bold drop-shadow-[0_0_5px_rgba(0,255,65,0.8)]">System Terminal v2.0.4</span>
        </div>
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-cyber-red/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-cyber-yellow/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-cyber-green/80 shadow-[0_0_8px_rgba(0,255,65,0.8)]" />
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar z-10 crt-flicker">
        {booting ? (
          bootText.map((line, i) => (
            <div key={i} className="text-cyber-green/90 leading-relaxed drop-shadow-[0_0_2px_rgba(0,255,65,0.5)]">
              {line}
            </div>
          ))
        ) : (
          history.map((line, i) => {
            const isPrompt = line.includes('guest@ctf-ariitk:');
            if (isPrompt) {
              const [prompt, ...rest] = line.split('$ ');
              return (
                <div key={i} className="text-cyber-green/90 leading-relaxed break-words mt-4">
                  <span className="text-cyber-green font-bold drop-shadow-[0_0_5px_rgba(0,255,65,0.8)]">{prompt}$</span>
                  <span className="text-white ml-2 drop-shadow-[0_0_2px_rgba(255,255,255,0.8)]">{rest.join('$ ')}</span>
                </div>
              );
            }
            return (
              <motion.div 
                key={i} 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.1 }}
                className="text-cyber-green/80 leading-relaxed break-words"
              >
                {line.startsWith(">") ? (
                  <span className="text-cyber-pink font-bold drop-shadow-[0_0_5px_rgba(255,0,128,0.8)]">{line}</span>
                ) : (
                  line
                )}
              </motion.div>
            );
          })
        )}
        {loading && !booting && (
          <div className="text-cyber-green animate-pulse">Processing...</div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-4 bg-black/40 border-t border-cyber-green/20 flex items-center gap-2 z-10">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-cyber-green font-bold drop-shadow-[0_0_4px_rgba(0,255,65,0.5)]">guest@ctf-ariitk</span>
          <span className="text-white">:</span>
          <span className="text-cyber-blue font-bold drop-shadow-[0_0_4px_rgba(0,255,255,0.5)]">{currentPath}</span>
          <span className="text-white">$</span>
          <ChevronRight size={16} className="text-cyber-green animate-pulse" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-cyber-green caret-cyber-green font-mono"
          autoFocus
          disabled={loading || booting}
        />
      </form>
    </div>
  );
};
