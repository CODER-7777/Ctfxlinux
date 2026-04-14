import React from 'react';
import { LEVELS } from '../levels';

interface GameState {
  currentLevel: number;
  completedLevels: number[];
  lastAction?: string;
}

export const useGame = (initialState: GameState, onUpdate?: (state: GameState) => void) => {
  const [state, setState] = React.useState<GameState>(initialState);

  // Sync state with initial state if it changes (e.g. after login)
  React.useEffect(() => {
    setState(initialState);
  }, [initialState.currentLevel, initialState.completedLevels.length]);

  const currentLevelData = LEVELS.find(l => l.id === state.currentLevel) || LEVELS[0];

  const submitFlag = async (flag: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch('/api/v1/verify-flag', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ levelId: state.currentLevel, flag })
      });
      
      const data = await response.json();
      
      if (data.success) {
        const nextLevel = state.currentLevel + 1;
        const newCompleted = [...new Set([...state.completedLevels, state.currentLevel])];
        
        const newState = {
          currentLevel: nextLevel < LEVELS.length ? nextLevel : state.currentLevel,
          completedLevels: newCompleted,
          lastAction: `LEVEL_${state.currentLevel}_COMPLETED`
        };

        setState(newState);
        if (onUpdate) onUpdate(newState);

        return { 
          success: true, 
          message: nextLevel < LEVELS.length 
            ? `ACCESS GRANTED. LEVEL ${nextLevel} UNLOCKED.` 
            : "CONGRATULATIONS. ALL LEVELS COMPLETED. YOU ARE NOW AN ELITE BANDIT."
        };
      }
    } catch (e) {
      console.error('Flag verification connection failed', e);
    }
    return { success: false, message: "INVALID FLAG. ACCESS DENIED." };
  };

  return {
    currentLevel: state.currentLevel,
    currentLevelData,
    completedLevels: state.completedLevels,
    submitFlag
  };
};
