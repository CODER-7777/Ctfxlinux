import React from 'react';
import { motion } from 'motion/react';
import { MatrixRain } from './MatrixRain';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-cyber-bg relative overflow-hidden selection:bg-cyber-pink selection:text-white">
      <MatrixRain />
      
      {/* Scanlines Overlay */}
      <div className="scanlines opacity-30 z-0" />
      
      {/* Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyber-blue/10 blur-[120px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyber-pink/10 blur-[120px] rounded-full pointer-events-none z-0" />

      {/* Main Content */}
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 container mx-auto px-4 py-8 pb-24"
      >
        {children}
      </motion.main>

      {/* Footer */}
      <footer className="fixed bottom-4 left-0 right-0 z-20 flex justify-center pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="bg-black/60 backdrop-blur-md border border-cyber-blue/30 px-6 py-2 rounded-full shadow-[0_0_15px_rgba(0,255,255,0.2)]"
        >
          <p className="text-[10px] font-mono text-gray-400 uppercase tracking-[0.2em]">
            Made by <span className="text-cyber-blue font-bold drop-shadow-[0_0_5px_rgba(0,255,255,0.8)]">M.VIVEKANANDA</span> @<span className="text-cyber-pink font-bold drop-shadow-[0_0_5px_rgba(255,0,128,0.8)]">ARIITK</span>
          </p>
        </motion.div>
      </footer>

      {/* CRT Flicker Effect */}
      <div className="fixed inset-0 pointer-events-none crt-flicker opacity-[0.05] z-[10000]" />
    </div>
  );
};
