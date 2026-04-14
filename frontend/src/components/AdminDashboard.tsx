import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Trophy, Activity, Clock } from 'lucide-react';
import { LEVELS } from '../levels';

interface UserProgress {
  uid: string;
  displayName: string;
  email: string;
  completedLevels: number[];
  lastLogin: string;
  lastAction?: string;
  rollNo?: string;
  batch?: string;
  commandLog?: string[];
}

interface AdminDashboardProps {
  users: UserProgress[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ users }) => {
  const [selectedUser, setSelectedUser] = React.useState<UserProgress | null>(null);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-4xl font-black italic text-cyber-blue uppercase tracking-tighter">Command Center</h2>
        <div className="flex gap-4">
          <div className="bg-cyber-blue/10 border border-cyber-blue/20 px-4 py-2 rounded-lg flex items-center gap-2">
            <Users size={18} className="text-cyber-blue" />
            <span className="text-sm font-bold">{users.length} Initiates</span>
          </div>
          <div className="bg-cyber-pink/10 border border-cyber-pink/20 px-4 py-2 rounded-lg flex items-center gap-2">
            <Trophy size={18} className="text-cyber-pink" />
            <span className="text-sm font-bold">Avg. Progress: {Math.round(users.reduce((acc, u) => acc + u.completedLevels.length, 0) / (users.length || 1))} Levels</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {users.map((user, i) => (
          <motion.div 
            key={user.uid}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-black/40 border border-cyber-blue/20 p-6 rounded-lg flex flex-col xl:flex-row items-center justify-between gap-6 hover:border-cyber-blue/60 transition-colors cursor-pointer"
            onClick={() => setSelectedUser(user)}
          >
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 rounded-full bg-cyber-blue/20 flex items-center justify-center border border-cyber-blue/40">
                <span className="text-xl font-bold text-cyber-blue">{user.displayName[0]}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-white">{user.displayName}</span>
                <span className="text-xs text-gray-500 font-mono">{user.email}</span>
                <div className="flex gap-2 mt-1">
                  {user.rollNo && <span className="text-[10px] bg-cyber-blue/10 text-cyber-blue px-2 py-0.5 rounded border border-cyber-blue/20">ROLL: {user.rollNo}</span>}
                  {user.batch && <span className="text-[10px] bg-cyber-pink/10 text-cyber-pink px-2 py-0.5 rounded border border-cyber-pink/20">BATCH: {user.batch}</span>}
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center flex-1">
              <span className="text-[10px] uppercase tracking-widest text-cyber-blue font-bold mb-2">Progress Matrix</span>
              <div className="flex gap-1">
                {LEVELS.map((_, lvl) => (
                  <div 
                    key={lvl}
                    className={`w-8 h-2 rounded-sm ${user.completedLevels.includes(lvl) ? 'bg-cyber-green shadow-[0_0_10px_rgba(0,255,102,0.5)]' : 'bg-gray-800'}`}
                    title={`Level ${lvl}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 flex-1 justify-end w-full md:w-auto flex-wrap sm:flex-nowrap">
              <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 whitespace-nowrap">Last Action</span>
                <div className="text-[10px] text-cyber-yellow font-mono truncate max-w-[100px] sm:max-w-[120px]">
                  {user.lastAction || 'N/A'}
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-1 whitespace-nowrap">Last Activity</span>
                <div className="flex items-center gap-2 text-sm text-cyber-blue font-mono whitespace-nowrap">
                  <Clock size={14} />
                  {user.lastLogin.split('T')[0]}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedUser && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-cyber-bg border border-cyber-blue/40 p-8 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col shadow-[0_0_50px_rgba(0,255,255,0.15)]"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-2xl font-bold text-cyber-blue uppercase tracking-tighter">{selectedUser.displayName}</h3>
                  <p className="text-gray-500 font-mono text-sm">{selectedUser.email}</p>
                </div>
                <button 
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-500 hover:text-white transition-colors"
                >
                  CLOSE [X]
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-black/40 p-4 rounded-lg border border-cyber-blue/10">
                  <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Roll Number</span>
                  <span className="text-cyber-blue font-mono">{selectedUser.rollNo || 'NOT SET'}</span>
                </div>
                <div className="bg-black/40 p-4 rounded-lg border border-cyber-blue/10">
                  <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Batch</span>
                  <span className="text-cyber-pink font-mono">{selectedUser.batch || 'NOT SET'}</span>
                </div>
              </div>

              <div className="flex-1 overflow-hidden flex flex-col">
                <h4 className="text-sm font-bold text-cyber-yellow uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Activity size={16} /> Command History
                </h4>
                <div className="flex-1 bg-black/60 rounded-lg p-4 font-mono text-xs overflow-y-auto border border-cyber-yellow/20">
                  {selectedUser.commandLog && selectedUser.commandLog.length > 0 ? (
                    selectedUser.commandLog.map((log, i) => (
                      <div key={i} className="mb-1 text-gray-400">
                        <span className="text-cyber-yellow/50 mr-2">[{i}]</span>
                        {log}
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-600 italic">No commands logged yet.</div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
