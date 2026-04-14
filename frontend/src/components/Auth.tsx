import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, LogOut, User as UserIcon } from 'lucide-react';

interface AuthProps {
  user: any;
  onLogin: () => void;
  onLogout: () => void;
}

export const Auth: React.FC<AuthProps> = ({ user, onLogin, onLogout }) => {
  return (
    <div className="fixed top-4 right-4 z-50">
      <AnimatePresence mode="wait">
        {user ? (
          <motion.div 
            key="user-profile"
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="flex items-center gap-4 bg-black/60 border border-cyber-pink/30 p-2 pl-4 rounded-full backdrop-blur-md shadow-[0_0_20px_rgba(255,0,128,0.2)]"
          >
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-cyber-pink uppercase tracking-tighter">{user.displayName}</span>
              <span className="text-[8px] text-gray-500 font-mono">ID: {user.uid.slice(0, 8)}...</span>
            </div>
            <motion.button 
              whileHover={{ scale: 1.1, rotate: 10 }}
              whileTap={{ scale: 0.9 }}
              onClick={onLogout}
              className="p-2 bg-cyber-pink/10 hover:bg-cyber-pink/20 text-cyber-pink rounded-full transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </motion.button>
          </motion.div>
        ) : (
          <motion.button 
            key="login-btn"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(0, 255, 255, 0.4)" }}
            whileTap={{ scale: 0.95 }}
            onClick={onLogin}
            className="cyber-button flex items-center gap-2"
          >
            <LogIn size={18} />
            <span>Authenticate</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
