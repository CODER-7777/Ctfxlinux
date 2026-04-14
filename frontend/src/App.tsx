import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Layout } from './components/Layout';
import { Terminal } from './components/Terminal';
import { Auth as AuthComponent } from './components/Auth';
import { AdminDashboard } from './components/AdminDashboard';
import { Leaderboard } from './components/Leaderboard';
import { Manual } from './components/Manual';
import { Shield, Lock, Cpu, Database, Zap, LayoutDashboard, Terminal as TerminalIcon, Trophy, Activity, Users, BookOpen } from 'lucide-react';
import { auth, db, googleProvider } from './firebase';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, onSnapshot, setDoc, getDoc, collection, query, getDocFromServer } from 'firebase/firestore';
import { useGame } from './hooks/useGame';
import { useFileSystem } from './hooks/useFileSystem';
import { LEVELS } from './levels';
import { playSuccessSound } from './utils/audio';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: any[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function App() {
  const [user, setUser] = React.useState<User | null>(null);
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [view, setView] = React.useState<'game' | 'admin' | 'leaderboard' | 'manual'>('game');
  const [allUsers, setAllUsers] = React.useState<any[]>([]);
  const [userProgress, setUserProgress] = React.useState<any>({ currentLevel: 0, completedLevels: [], rollNo: '', batch: '', commandLog: [] });
  const [isGlitching, setIsGlitching] = React.useState(false);
  const [showCelebration, setShowCelebration] = React.useState(false);
  const [showRegistration, setShowRegistration] = React.useState(false);
  const [regData, setRegData] = React.useState({ rollNo: '', batch: '' });
  const [history, setHistory] = React.useState<string[]>([
    "WELCOME TO CTF ARIITK v1.0",
    "---------------------------",
    "AERIAL ROBOTICS IITK - SECURITY CHALLENGE",
    "TYPE 'get started' TO BEGIN YOUR JOURNEY.",
    "LOGIN REQUIRED TO ACCESS CHALLENGES.",
  ]);

  const fs = useFileSystem();

  React.useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  const { currentLevel, currentLevelData, completedLevels, submitFlag } = useGame(userProgress, async (state) => {
    if (user) {
      const path = `users/${user.uid}`;
      try {
        await setDoc(doc(db, path), {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          completedLevels: state.completedLevels,
          lastLogin: new Date().toISOString(),
          lastAction: state.lastAction || 'SYSTEM_SYNC',
          role: isAdmin ? 'admin' : 'user',
          rollNo: userProgress.rollNo,
          batch: userProgress.batch,
          commandLog: userProgress.commandLog || []
        }, { merge: true });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }
  });

  // Level-specific side effects — these are intentional "decoy" clues
  // that lead players to discover flags via non-terminal methods
  React.useEffect(() => {
    // Decoy: Players might check localStorage but this won't help with Level 2
    localStorage.setItem('cyber_bandit_hint', 'LOOK_CLOSER_AT_THE_FILES');
    
    if (currentLevel === 4) {
      // Hint: Network tab shows heartbeat requests, encouraging players
      // to explore the /api/v1/heartbeat endpoint for clues
      const interval = setInterval(() => {
        fetch('/api/v1/heartbeat', {
          headers: {
            'X-System-Hint': 'CHECK_THE_RESPONSE',
            'X-Security-Level': 'Alpha'
          }
         }).catch(() => {});
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [currentLevel]);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setHistory(prev => [...prev, `AUTHENTICATION SUCCESSFUL. WELCOME, ${currentUser.displayName?.toUpperCase()}.`]);
        
        // Check if admin
        const adminEmail = "vivekanandamansoju@gmail.com";
        const isUserAdmin = currentUser.email === adminEmail;
        if (isUserAdmin) {
          setIsAdmin(true);
        }

        // Load progress
        const path = `users/${currentUser.uid}`;
        try {
          const userDoc = await getDoc(doc(db, path));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUserProgress({ 
              currentLevel: data.completedLevels.length, 
              completedLevels: data.completedLevels,
              rollNo: data.rollNo || '',
              batch: data.batch || '',
              commandLog: data.commandLog || []
            });
            if (data.role === 'admin') setIsAdmin(true);
            
            if (!isUserAdmin && (!data.rollNo || !data.batch)) {
              setShowRegistration(true);
            }
          } else {
            // Initial save
            const initialData = {
              uid: currentUser.uid,
              displayName: currentUser.displayName,
              email: currentUser.email,
              completedLevels: [],
              lastLogin: new Date().toISOString(),
              role: isUserAdmin ? 'admin' : 'user',
              rollNo: '',
              batch: '',
              commandLog: []
            };
            await setDoc(doc(db, path), initialData);
            setUserProgress({
              currentLevel: 0,
              completedLevels: [],
              rollNo: '',
              batch: '',
              commandLog: []
            });
            if (!isUserAdmin) setShowRegistration(true);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, path);
        }
      } else {
        setIsAdmin(false);
        setUserProgress({ currentLevel: 0, completedLevels: [], rollNo: '', batch: '', commandLog: [] });
      }
    });
    return () => unsubscribe();
  }, []);

  // Admin: Subscribe to all users
  React.useEffect(() => {
    if (isAdmin && view === 'admin') {
      const path = 'users';
      const q = query(collection(db, path));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const users = snapshot.docs.map(doc => doc.data());
        setAllUsers(users);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      });
      return () => unsubscribe();
    }
  }, [isAdmin, view]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setHistory(prev => [...prev, `LOGIN FAILED: ${error instanceof Error ? error.message : 'Unknown error'}`]);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setHistory(prev => [...prev, "SESSION TERMINATED."]);
      setView('game');
    } catch (error) {
      console.error(error);
    }
  };

  const logCommand = async (cmd: string) => {
    if (user) {
      const newLog = [...(userProgress.commandLog || []), `${new Date().toISOString()} | ${cmd}`].slice(-100);
      setUserProgress(prev => ({ ...prev, commandLog: newLog }));
      
      // 1. Log to Firebase
      const path = `users/${user.uid}`;
      try {
        setDoc(doc(db, path), { commandLog: newLog, lastAction: cmd }, { merge: true }).catch(() => {});
      } catch (error) {
        // Silent fail for logging
      }

      // 2. Log to MongoDB (Backend)
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        fetch(`${apiUrl}/api/logs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.uid,
            action: cmd
          })
        });
      } catch (error) {
        // Silent fail if MongoDB is not connected yet
      }
    }
  };

  const handleCommand = async (cmd: string) => {
    const fullCmd = cmd.trim();
    
    // Handle pipe: 'sort file | uniq -u' -> sortUniq(file, true)
    if (fullCmd.includes('|')) {
      setHistory(prev => [...prev, `guest@ctf-ariitk:${fs.currentPath}$ ${fullCmd}`]);
      logCommand(fullCmd); // non-blocking
      
      if (!user) {
        setHistory(prev => [...prev, "ACCESS DENIED. PLEASE LOGIN FIRST."]);
        return;
      }
      
      const pipeParts = fullCmd.split('|').map(s => s.trim());
      const leftParts = pipeParts[0].split(/\s+/);
      const rightParts = pipeParts[1].split(/\s+/);
      
      // Support: sort FILE | uniq [-u]
      if (leftParts[0] === 'sort' && rightParts[0] === 'uniq') {
        const file = leftParts[1];
        const uniqueOnly = rightParts.includes('-u');
        if (!file) {
          setHistory(prev => [...prev, "sort: missing file operand"]);
        } else {
          const results = fs.sortUniq(file, uniqueOnly);
          setHistory(prev => [...prev, ...results]);
        }
      } else {
        setHistory(prev => [...prev, `Piping '${leftParts[0]}' to '${rightParts[0]}' is not supported.`]);
      }
      return;
    }
    
    // Parse command, but handle quoted arguments for filenames with spaces
    const args: string[] = [];
    let current = '';
    let inQuotes = false;
    let quoteChar = '';
    const cmdWithoutCommand = fullCmd.substring(fullCmd.indexOf(' ') + 1);
    const commandWord = fullCmd.split(/\s+/)[0];
    
    if (fullCmd.includes(' ')) {
      for (let i = 0; i < cmdWithoutCommand.length; i++) {
        const ch = cmdWithoutCommand[i];
        if ((ch === '"' || ch === "'") && !inQuotes) {
          inQuotes = true;
          quoteChar = ch;
        } else if (ch === quoteChar && inQuotes) {
          inQuotes = false;
          quoteChar = '';
        } else if (ch === ' ' && !inQuotes) {
          if (current.length > 0) { args.push(current); current = ''; }
        } else {
          current += ch;
        }
      }
      if (current.length > 0) args.push(current);
    }
    
    const command = commandWord.toLowerCase();
    
    setHistory(prev => [...prev, `guest@ctf-ariitk:${fs.currentPath}$ ${fullCmd}`]);
    logCommand(fullCmd); // non-blocking

    if (!user && command !== 'login' && command !== 'help' && command !== 'about' && command !== 'clear') {
      setHistory(prev => [...prev, "ACCESS DENIED. PLEASE LOGIN FIRST."]);
      return;
    }

    if (command === 'submit') {
      const flag = args[0];
      const result = await submitFlag(flag);
      setHistory(prev => [...prev, result.message]);
      if (result.success) {
        playSuccessSound();
        setIsGlitching(true);
        setShowCelebration(true);
        setTimeout(() => {
          setIsGlitching(false);
          setShowCelebration(false);
        }, 4000);
      }
      return;
    }

    switch (command) {
      case 'get':
        if (args[0] === 'started') {
          setHistory(prev => [...prev, 
            "SYSTEM INITIALIZED. WELCOME INITIATE.",
            "YOUR JOURNEY BEGINS AT LEVEL 0.",
            "TYPE 'status' TO SEE YOUR CURRENT OBJECTIVE.",
            "TYPE 'help' FOR A LIST OF COMMANDS.",
            "---------------------------",
            "STARTER GUIDE:",
            "1. Use 'ls' to see files in your current directory.",
            "2. Use 'cat [filename]' to read a file.",
            "3. Use 'cd [directory]' to move around.",
            "4. Find the 'flag' (e.g., CB_LEVEL_X_...) and submit it using 'submit [flag]'.",
            "5. If you get stuck, use 'hint'."
          ]);
        } else {
          setHistory(prev => [...prev, `get: unknown argument ${args[0]}`]);
        }
        break;
      case 'help':
        setHistory(prev => [...prev, 
          "AVAILABLE COMMANDS:",
          "  ls [-a] [-l] [-R] [path] - List directory contents",
          "  cd [path]               - Change directory",
          "  cat [file]              - Display file content",
          "  mkdir [dir]             - Create directory",
          "  nano [file] [content]   - Create/edit file",
          "  grep [pattern] [file]   - Search for pattern",
          "  base64 [-d] [file]      - Base64 encode/decode",
          "  sort [file]             - Sort lines of text",
          "  uniq [-u] [file]        - Report or omit repeated lines",
          "  strings [file]          - Find printable strings in binary",
          "  tr [set1] [set2] [file] - Translate characters",
          "  file [file]             - Determine file type",
          "  find [path] [criteria]  - Search for files",
          "  status                  - Check your current progress",
          "  clear                   - Clear terminal history",
          "  about                   - Information about the challenge",
          "  hint                    - Get a hint for the current level",
          "  submit [flag]           - Submit a flag to advance",
          "  login                   - Authenticate with System",
          "  get started             - Quick start guide"
        ]);
        if (isAdmin) {
          setHistory(prev => [...prev, "  solution      - Show solution for current level (ADMIN ONLY)"]);
        }
        break;
      case 'solution':
      case 'solutions':
        if (isAdmin) {
          setHistory(prev => [...prev, `ADMIN SOLUTION: ${currentLevelData.solution}`]);
        } else {
          setHistory(prev => [...prev, "ACCESS DENIED. ADMIN PRIVILEGES REQUIRED."]);
        }
        break;
      case 'ls': {
        const showHidden = args.some(a => a.includes('a'));
        const long = args.some(a => a.includes('l'));
        const recursive = args.some(a => a.includes('R'));
        const path = args.find(a => !a.startsWith('-')) || '.';
        const result = fs.ls(path, { showHidden, long, recursive });
        if (long || recursive) {
          setHistory(prev => [...prev, ...result]);
        } else {
          setHistory(prev => [...prev, result.join('  ')]);
        }
        break;
      }
      case 'mkdir': {
        const path = args[0];
        if (!path) {
          setHistory(prev => [...prev, "mkdir: missing operand"]);
        } else {
          const error = fs.mkdir(path);
          if (error) setHistory(prev => [...prev, error]);
        }
        break;
      }
      case 'nano': {
        const path = args[0];
        const content = args.slice(1).join(' ');
        if (!path) {
          setHistory(prev => [...prev, "nano: missing file operand"]);
        } else {
          const error = fs.writeFile(path, content);
          if (error) setHistory(prev => [...prev, error]);
          else setHistory(prev => [...prev, `File '${path}' saved.`]);
        }
        break;
      }
      case 'grep': {
        const pattern = args[0];
        const path = args[1];
        if (!pattern || !path) {
          setHistory(prev => [...prev, "grep: usage: grep [pattern] [file]"]);
        } else {
          const results = fs.grep(pattern, path);
          setHistory(prev => [...prev, ...results]);
        }
        break;
      }
      case 'base64': {
        const decode = args.includes('-d');
        const path = args.find(a => !a.startsWith('-'));
        if (!path) {
          setHistory(prev => [...prev, "base64: missing file operand"]);
        } else {
          setHistory(prev => [...prev, fs.base64(path, decode)]);
        }
        break;
      }
      case 'sort': {
        const path = args[0];
        if (!path) {
          setHistory(prev => [...prev, "sort: missing file operand"]);
        } else {
          setHistory(prev => [...prev, ...fs.sort(path)]);
        }
        break;
      }
      case 'uniq': {
        const uniqueOnly = args.includes('-u');
        const path = args.find(a => !a.startsWith('-'));
        if (!path) {
          setHistory(prev => [...prev, "uniq: missing file operand"]);
        } else {
          setHistory(prev => [...prev, ...fs.uniq(path, uniqueOnly)]);
        }
        break;
      }
      case 'strings': {
        const path = args[0];
        if (!path) {
          setHistory(prev => [...prev, "strings: missing file operand"]);
        } else {
          setHistory(prev => [...prev, ...fs.strings(path)]);
        }
        break;
      }
      case 'tr': {
        const set1 = args[0];
        const set2 = args[1];
        const path = args[2];
        if (!set1 || !set2 || !path) {
          setHistory(prev => [...prev, "tr: usage: tr [set1] [set2] [file]"]);
        } else {
          setHistory(prev => [...prev, fs.tr(path, set1, set2)]);
        }
        break;
      }
      case 'cd': {
        const path = args[0] || '~';
        const error = fs.cd(path);
        if (error) setHistory(prev => [...prev, error]);
        break;
      }
      case 'cat': {
        const path = args[0];
        if (!path) {
          setHistory(prev => [...prev, "cat: missing operand"]);
        } else {
          const content = fs.cat(path);
          setHistory(prev => [...prev, content]);
        }
        break;
      }
      case 'file': {
        const path = args[0];
        if (!path) {
          setHistory(prev => [...prev, "file: missing operand"]);
        } else {
          const result = fs.fileCmd(path);
          setHistory(prev => [...prev, result]);
        }
        break;
      }
      case 'find': {
        const path = args[0] || '.';
        const criteria: any = {};
        for (let i = 1; i < args.length; i++) {
          if (args[i] === '-size') criteria.size = args[++i];
          if (args[i] === '-user') criteria.user = args[++i];
          if (args[i] === '-group') criteria.group = args[++i];
        }
        const results = fs.find(path, criteria);
        setHistory(prev => [...prev, ...results]);
        break;
      }
      case 'clear':
        setHistory([]);
        break;
      case 'about':
        setHistory(prev => [...prev, 
          "CTF ARIITK is a security training platform.",
          "Inspired by OverTheWire, built for Aerial Robotics IITK.",
          "Your goal is to find the 'flag' in each level to advance."
        ]);
        break;
      case 'status':
        setHistory(prev => [...prev, 
          `CURRENT LEVEL: ${currentLevel}`,
          `LEVEL TITLE: ${currentLevelData.title}`,
          `DESCRIPTION: ${currentLevelData.description}`,
          `COMPLETED: ${completedLevels.length}/${LEVELS.length}`
        ]);
        break;
      case 'hint':
        setHistory(prev => [...prev, `HINT: ${currentLevelData.hint}`]);
        break;
      case 'login':
        handleLogin();
        break;
      default:
        setHistory(prev => [...prev, `COMMAND NOT FOUND: ${command}`]);
    }
  };

  return (
    <Layout>
      {isGlitching && (
        <div className="fixed inset-0 z-[100] pointer-events-none bg-cyber-pink/20 screen-glitch mix-blend-overlay" />
      )}
      
      <AnimatePresence>
        {showCelebration && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] pointer-events-none flex items-center justify-center overflow-hidden"
          >
            {/* Expanding Shockwaves */}
            {[1, 2, 3].map((ring) => (
              <motion.div
                key={`ring-${ring}`}
                initial={{ scale: 0, opacity: 1, borderWidth: '10px' }}
                animate={{ scale: 4, opacity: 0, borderWidth: '1px' }}
                transition={{ duration: 1.5, delay: ring * 0.2, ease: "easeOut" }}
                className="absolute rounded-full border-cyber-green"
                style={{ width: '200px', height: '200px' }}
              />
            ))}

            {/* Particle Explosion */}
            {Array.from({ length: 80 }).map((_, i) => (
              <motion.div
                key={`particle-${i}`}
                initial={{ 
                  x: 0, 
                  y: 0, 
                  rotate: 0,
                  scale: 0 
                }}
                animate={{ 
                  x: (Math.random() - 0.5) * window.innerWidth * 1.5, 
                  y: (Math.random() - 0.5) * window.innerHeight * 1.5,
                  rotate: Math.random() * 720,
                  scale: [0, Math.random() * 1.5 + 0.5, 0]
                }}
                transition={{ 
                  duration: 2.5, 
                  ease: "easeOut",
                  delay: Math.random() * 0.2
                }}
                className={`absolute w-3 h-3 ${['bg-cyber-blue', 'bg-cyber-pink', 'bg-cyber-yellow', 'bg-cyber-green'][Math.floor(Math.random() * 4)]} rounded-sm shadow-[0_0_15px_currentColor]`}
              />
            ))}

            {/* Main Celebration Box */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.5, opacity: 0, filter: 'blur(10px)' }}
              transition={{ type: "spring", damping: 15, stiffness: 200 }}
              className="bg-black/90 border-4 border-cyber-green p-12 rounded-2xl backdrop-blur-xl z-[120] shadow-[0_0_100px_rgba(0,255,102,0.4)] relative overflow-hidden"
            >
              {/* Glitch overlay inside box */}
              <motion.div 
                animate={{ x: [-5, 5, -5, 5, 0], opacity: [0, 0.5, 0, 0.5, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
                className="absolute inset-0 bg-cyber-green/20 mix-blend-overlay pointer-events-none"
              />
              
              <h2 className="text-6xl font-black italic text-cyber-green uppercase tracking-tighter drop-shadow-[0_0_10px_rgba(0,255,102,0.8)]">
                LEVEL COMPLETED
              </h2>
              <div className="mt-6 flex items-center justify-center gap-4">
                <div className="h-px bg-cyber-blue flex-1" />
                <p className="text-center text-cyber-blue font-mono tracking-[0.3em] font-bold">SYSTEM ACCESS GRANTED</p>
                <div className="h-px bg-cyber-blue flex-1" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {showRegistration && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-cyber-bg border border-cyber-pink/40 p-8 rounded-2xl max-w-md w-full shadow-[0_0_50px_rgba(255,0,128,0.2)]"
          >
            <h3 className="text-3xl font-black italic text-cyber-pink uppercase tracking-tighter mb-2">Initiate Registration</h3>
            <p className="text-gray-500 text-sm mb-8 font-mono">Complete your profile to access the secure perimeter.</p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">Roll Number</label>
                <input 
                  type="text"
                  value={regData.rollNo}
                  onChange={(e) => setRegData(prev => ({ ...prev, rollNo: e.target.value }))}
                  className="w-full bg-black/40 border border-cyber-pink/20 rounded-lg px-4 py-3 text-white font-mono focus:border-cyber-pink outline-none transition-colors"
                  placeholder="e.g. 210001"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-gray-500 font-bold mb-2">Batch</label>
                <input 
                  type="text"
                  value={regData.batch}
                  onChange={(e) => setRegData(prev => ({ ...prev, batch: e.target.value }))}
                  className="w-full bg-black/40 border border-cyber-pink/20 rounded-lg px-4 py-3 text-white font-mono focus:border-cyber-pink outline-none transition-colors"
                  placeholder="e.g. Y21"
                />
              </div>
              <button 
                onClick={async () => {
                  if (regData.rollNo && regData.batch && user) {
                    const path = `users/${user.uid}`;
                    try {
                      await setDoc(doc(db, path), {
                        rollNo: regData.rollNo,
                        batch: regData.batch
                      }, { merge: true });
                      setUserProgress(prev => ({ ...prev, rollNo: regData.rollNo, batch: regData.batch }));
                      setShowRegistration(false);
                    } catch (error) {
                      console.error(error);
                    }
                  }
                }}
                disabled={!regData.rollNo || !regData.batch}
                className="w-full cyber-button py-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                COMPLETE INITIALIZATION
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <AuthComponent user={user} onLogin={handleLogin} onLogout={handleLogout} />

      <div className="w-full max-w-7xl px-4 lg:px-8 mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-8">
          <motion.div 
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex-1"
          >
            <div className="flex items-center gap-6 mb-4">
              <div className="w-24 h-24 flex flex-shrink-0 items-center justify-center bg-black border-2 border-cyber-pink shadow-[0_0_15px_rgba(255,0,128,0.5)] rounded-lg overflow-hidden">
                <img src="/ariitk-logo.png" alt="ARIITK" className="w-full h-full object-contain p-1" />
              </div>
              <h1 className="text-6xl font-black tracking-tighter italic">
                CTF <span className="text-cyber-pink">ARIITK</span>
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <p className="text-cyber-blue font-mono text-lg max-w-md border-l-4 border-cyber-blue pl-4">
                SECURE THE PERIMETER. 
                <br />
                HACK THE SYSTEM.
                <br />
                JOIN THE ELITE.
              </p>
              {user && (
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setView(view === 'game' ? 'manual' : 'game')}
                      className={`flex flex-1 items-center justify-center gap-2 px-4 py-2 border rounded-lg transition-all ${view === 'manual' ? 'bg-cyber-green text-black border-cyber-green' : 'border-cyber-green/30 text-cyber-green hover:bg-cyber-green/10'}`}
                    >
                      {view === 'game' ? <BookOpen size={18} /> : <TerminalIcon size={18} />}
                      <span className="text-xs font-bold uppercase tracking-widest">{view === 'game' ? 'Manual & Rules' : 'Back to Game'}</span>
                    </button>
                    
                    <button 
                      onClick={() => setView(view === 'game' ? 'leaderboard' : 'game')}
                      className={`flex flex-1 items-center justify-center gap-2 px-4 py-2 border rounded-lg transition-all ${view === 'leaderboard' ? 'bg-cyber-yellow text-black border-cyber-yellow' : 'border-cyber-yellow/30 text-cyber-yellow hover:bg-cyber-yellow/10'}`}
                    >
                      {view === 'game' ? <Users size={18} /> : <TerminalIcon size={18} />}
                      <span className="text-xs font-bold uppercase tracking-widest">{view === 'game' ? 'Leaderboard' : 'Back to Game'}</span>
                    </button>
                  </div>
                  {isAdmin && (
                    <button 
                      onClick={() => setView(view === 'game' ? 'admin' : 'game')}
                      className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-all ${view === 'admin' ? 'bg-cyber-blue text-cyber-bg border-cyber-blue' : 'border-cyber-blue/30 text-cyber-blue hover:bg-cyber-blue/10'}`}
                    >
                      {view === 'game' ? <LayoutDashboard size={18} /> : <TerminalIcon size={18} />}
                      <span className="text-xs font-bold uppercase tracking-widest">{view === 'game' ? 'Admin Panel' : 'Back to Game'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>

          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="grid grid-cols-2 gap-4"
          >
            {[
              { icon: Shield, label: "SECURE", color: "text-cyber-blue" },
              { icon: Lock, label: "ENCRYPT", color: "text-cyber-pink" },
              { icon: Cpu, label: "PROCESS", color: "text-cyber-yellow" },
              { icon: Zap, label: "EXECUTE", color: "text-cyber-green" }
            ].map((item, i) => (
              <div key={i} className="bg-black/40 border border-cyber-blue/20 p-4 flex flex-col items-center gap-2 rounded-lg hover:border-cyber-blue/60 transition-colors">
                <item.icon className={item.color} size={24} />
                <span className="text-[10px] font-bold tracking-widest uppercase">{item.label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <motion.div
            key={view}
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3"
          >
            {view === 'admin' ? (
              <AdminDashboard users={allUsers} />
            ) : view === 'leaderboard' ? (
              <Leaderboard onClose={() => setView('game')} />
            ) : view === 'manual' ? (
              <Manual onClose={() => setView('game')} />
            ) : (
              <Terminal history={history} onCommand={handleCommand} currentPath={fs.currentPath} />
            )}
          </motion.div>

          {/* Sidebar Info */}
          <motion.div
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Progress Card */}
            <div className="bg-black/40 border border-cyber-blue/20 p-6 rounded-lg">
              <h3 className="text-cyber-blue font-bold mb-4 uppercase tracking-widest flex items-center gap-2">
                <Trophy size={18} /> Progress Matrix
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-gray-500">
                  <span>Completion</span>
                  <span>{Math.round((completedLevels.length / LEVELS.length) * 100)}%</span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden border border-cyber-blue/10">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(completedLevels.length / LEVELS.length) * 100}%` }}
                    className="h-full bg-gradient-to-r from-cyber-blue to-cyber-pink shadow-[0_0_15px_rgba(0,255,255,0.5)]"
                  />
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {LEVELS.map((lvl, i) => (
                    <div 
                      key={i}
                      className={`h-1 rounded-full ${completedLevels.includes(i) ? 'bg-cyber-green shadow-[0_0_10px_rgba(0,255,102,0.5)]' : 'bg-gray-800'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* System Status Card */}
            <div className="bg-black/40 border border-cyber-pink/20 p-6 rounded-lg">
              <h3 className="text-cyber-pink font-bold mb-4 uppercase tracking-widest flex items-center gap-2">
                <Shield size={18} /> System Status
              </h3>
              <div className="space-y-3 font-mono text-[10px]">
                <div className="flex justify-between">
                  <span className="text-gray-500">UPLINK:</span>
                  <span className="text-cyber-green">STABLE</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">ENCRYPTION:</span>
                  <span className="text-cyber-blue">AES-256</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">FIREWALL:</span>
                  <span className="text-cyber-yellow">ACTIVE</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">NODE:</span>
                  <span className="text-cyber-pink">IITK-AR-01</span>
                </div>
              </div>
            </div>

            {/* Recent Activity Card */}
            <div className="bg-black/40 border border-cyber-yellow/20 p-6 rounded-lg">
              <h3 className="text-cyber-yellow font-bold mb-4 uppercase tracking-widest flex items-center gap-2">
                <Activity size={18} /> Recent Logs
              </h3>
              <div className="space-y-2 font-mono text-[9px] text-gray-500">
                <div className="border-l-2 border-cyber-yellow/30 pl-2 py-1">
                  [10:12:42] INITIATE_LOGIN_SUCCESS
                </div>
                <div className="border-l-2 border-cyber-blue/30 pl-2 py-1">
                  [10:12:45] HANDSHAKE_COMPLETE
                </div>
                <div className="border-l-2 border-cyber-pink/30 pl-2 py-1">
                  [10:12:50] SYNC_PROGRESS_NODE_01
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-cyber-blue/5 border border-cyber-blue/10 p-6 rounded-lg">
            <h3 className="text-cyber-blue font-bold mb-2 flex items-center gap-2 uppercase tracking-wider">
              <Database size={18} /> Data Integrity
            </h3>
            <p className="text-sm text-gray-400 font-mono">All progress is encrypted and stored in the central node.</p>
          </div>
          <div className="bg-cyber-pink/5 border border-cyber-pink/10 p-6 rounded-lg">
            <h3 className="text-cyber-pink font-bold mb-2 flex items-center gap-2 uppercase tracking-wider">
              <Shield size={18} /> Protocol
            </h3>
            <p className="text-sm text-gray-400 font-mono">Follow the rules of engagement. No brute forcing the gateway.</p>
          </div>
          <div className="bg-cyber-yellow/5 border border-cyber-yellow/10 p-6 rounded-lg">
            <h3 className="text-cyber-yellow font-bold mb-2 flex items-center gap-2 uppercase tracking-wider">
              <Cpu size={18} /> Hardware
            </h3>
            <p className="text-sm text-gray-400 font-mono">Optimized for high-performance neural links.</p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
