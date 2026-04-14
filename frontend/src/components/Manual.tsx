import React from 'react';
import { motion } from 'motion/react';
import { BookOpen, ShieldAlert, Cpu, LockKeyhole, Terminal } from 'lucide-react';

interface ManualProps {
  onClose: () => void;
}

export const Manual: React.FC<ManualProps> = ({ onClose }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-black/80 border border-cyber-pink/50 rounded-xl p-8 backdrop-blur-xl shadow-[0_0_50px_rgba(255,0,128,0.2)] max-w-4xl mx-auto my-8 relative overflow-hidden custom-scrollbar max-h-[70vh] overflow-y-auto"
    >
      <div className="flex justify-between items-center mb-8 border-b border-cyber-pink/30 pb-4">
        <h2 className="text-4xl font-black italic text-cyber-pink uppercase tracking-tighter flex items-center gap-3">
          <BookOpen size={32} className="text-cyber-green" />
          Field Manual & Rules
        </h2>
        <button onClick={onClose} className="cyber-button px-4 py-2 text-xs border-cyber-pink text-cyber-pink hover:bg-cyber-pink hover:text-black">
          CLOSE DOCUMENT [X]
        </button>
      </div>

      <div className="space-y-8 font-mono">
        <section>
          <h3 className="text-2xl font-bold text-cyber-green mb-4 flex items-center gap-2">
            <Terminal size={24} /> HOW TO PLAY
          </h3>
          <div className="bg-cyber-green/5 p-6 rounded-lg border border-cyber-green/20 text-gray-300 leading-relaxed text-sm space-y-4">
            <p>Welcome to CTF ARIITK. This is a terminal-based Capture The Flag operation. Your objective is to progress through continuous security levels by uncovering hidden passwords (flags).</p>
            <ul className="list-disc pl-6 space-y-2 text-cyber-green/90">
              <li>Use standard Linux commands (<span className="text-white">ls, cd, cat, grep</span>) to navigate the virtual file system.</li>
              <li>Read hidden files, decode base64 strings, and chain commands using pipes (<span className="text-white">|</span>) where applicable.</li>
              <li>When you find a flag, submit it using the command: <span className="bg-cyber-green/20 px-2 py-1 rounded text-white font-bold">submit CB_LEVEL_X_...</span></li>
              <li>Type <span className="text-white">help</span> at any time to view all available commands.</li>
              <li>If you are hopelessly stuck, type <span className="text-white">hint</span> for a slight nudge in the right direction.</li>
            </ul>
          </div>
        </section>

        <section>
          <h3 className="text-2xl font-bold text-cyber-red mb-4 flex items-center gap-2">
            <ShieldAlert size={24} /> RULES OF ENGAGEMENT
          </h3>
          <div className="bg-cyber-red/5 p-6 rounded-lg border border-cyber-red/20 text-gray-300 leading-relaxed text-sm space-y-4 shadow-[inset_0_0_20px_rgba(255,0,0,0.05)]">
            <p className="text-cyber-red/90 font-bold uppercase tracking-widest border-l-4 border-cyber-red pl-3">Violating these rules will result in immediate disqualification and neural link termination.</p>
            <ol className="list-decimal pl-6 space-y-3">
              <li><strong className="text-white">No DDoS or Automated Tools:</strong> Do not run automated scanners, dirbusters, or brute-force tools against this infrastructure.</li>
              <li><strong className="text-white">Do not share flags:</strong> Intelligence must be gathered independently. Sharing passwords or direct solutions is strictly prohibited.</li>
              <li><strong className="text-white">No cross-site attacks:</strong> The scope of this challenge is strictly limited to the terminal interface and files. Do not attempt to attack other ARIITK endpoints.</li>
              <li><strong className="text-white">Log your actions:</strong> Every command you run is audited. Play fair, and your leaderboard rank will reflect your true skill.</li>
            </ol>
          </div>
        </section>

        <section>
          <h3 className="text-2xl font-bold text-cyber-blue mb-4 flex items-center gap-2">
            <Cpu size={24} /> TIPS & TRICKS
          </h3>
          <div className="bg-cyber-blue/5 p-6 rounded-lg border border-cyber-blue/20 text-gray-300 text-sm grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-white font-bold mb-2 flex items-center gap-2"><LockKeyhole size={14}/> Hidden Files</h4>
              <p>Files starting with a dot (e.g. <span className="text-cyber-pink">.secret</span>) are hidden. Use <span className="text-cyber-blue">ls -a</span> to reveal them.</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-2 flex items-center gap-2"><LockKeyhole size={14}/> Decoding Data</h4>
              <p>Found a string that looks like gibberish ending in '='? Try using the <span className="text-cyber-blue">base64 -d filename</span> command.</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-2 flex items-center gap-2"><LockKeyhole size={14}/> Searching Data</h4>
              <p>If a file has 10,000 lines, you can't read it manually. Use <span className="text-cyber-blue">grep "CB_" filename</span> to search.</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-2 flex items-center gap-2"><LockKeyhole size={14}/> Binary Files</h4>
              <p>Cannot execute a file? Use the <span className="text-cyber-blue">strings filename</span> command to extract readable text.</p>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
};
