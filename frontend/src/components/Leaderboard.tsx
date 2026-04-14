import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Shield, Users } from 'lucide-react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { LEVELS } from '../levels';

interface LeaderboardProps {
  onClose: () => void;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ onClose }) => {
  const [players, setPlayers] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    // Only fetch non-admin users if we have a role field, but for now we fetch all and sort
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data());
      // Filter out admins (vivekanandamansoju@gmail.com) and sort by level completed then last login
      const initiates = usersData
        .filter(u => u.email !== "vivekanandamansoju@gmail.com")
        .sort((a, b) => {
          const aLen = a.completedLevels?.length || 0;
          const bLen = b.completedLevels?.length || 0;
          if (bLen !== aLen) return bLen - aLen;
          return new Date(b).getTime() - new Date(a).getTime();
        });
      setPlayers(initiates);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      className="bg-black/60 border border-cyber-pink/50 rounded-xl p-8 backdrop-blur-xl shadow-[0_0_50px_rgba(255,0,128,0.2)] max-w-4xl mx-auto my-8 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyber-pink to-transparent" />
      
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-4xl font-black italic text-cyber-pink uppercase tracking-tighter flex items-center gap-3">
          <Trophy size={32} className="text-cyber-yellow" />
          Global Leaderboard
        </h2>
        <button onClick={onClose} className="cyber-button px-4 py-2 text-xs">EXIT [X]</button>
      </div>

      <div className="flex gap-4 mb-6 text-cyber-blue font-mono text-sm border-b border-cyber-blue/20 pb-4">
        <div className="flex items-center gap-2"><Users size={16}/> Total Initiates: {players.length}</div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12 text-cyber-blue font-mono animate-pulse">Syncing matrix data...</div>
      ) : (
        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
          {players.map((player, index) => (
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              key={player.uid || index}
              className={`flex items-center justify-between p-4 rounded-lg border ${index === 0 ? 'bg-cyber-yellow/10 border-cyber-yellow/50' : index === 1 ? 'bg-gray-300/10 border-gray-400' : index === 2 ? 'bg-amber-700/10 border-amber-700/50' : 'bg-black/40 border-cyber-blue/20 hover:border-cyber-blue/50'} transition-colors`}
            >
              <div className="flex items-center gap-6">
                <span className={`text-2xl font-black italic w-8 text-center ${index === 0 ? 'text-cyber-yellow drop-shadow-[0_0_8px_rgba(255,255,0,0.8)]' : index === 1 ? 'text-gray-300' : index === 2 ? 'text-amber-600' : 'text-cyber-blue/50'}`}>
                  #{index + 1}
                </span>
                <div>
                  <div className="font-bold text-lg text-white flex items-center gap-2">
                    {player.displayName}
                    {index === 0 && <Shield size={16} className="text-cyber-yellow" />}
                  </div>
                  <div className="text-xs font-mono text-gray-500 mt-1 flex gap-2">
                    {player.rollNo && <span className="bg-cyber-blue/10 px-1 rounded text-cyber-blue border border-cyber-blue/20">{player.rollNo}</span>}
                    {player.batch && <span className="bg-cyber-pink/10 px-1 rounded text-cyber-pink border border-cyber-pink/20">{player.batch}</span>}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-widest mb-1">Levels Hacked</span>
                <span className="text-3xl font-black text-cyber-green drop-shadow-[0_0_10px_rgba(0,255,102,0.5)]">
                  {player.completedLevels ? player.completedLevels.length : 0}
                </span>
              </div>
            </motion.div>
          ))}
          {players.length === 0 && <div className="text-center text-gray-500 py-8 font-mono">No initiates found on the network.</div>}
        </div>
      )}
    </motion.div>
  );
};
