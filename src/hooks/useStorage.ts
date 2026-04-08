import React, { useState, useEffect } from 'react';
import { UserStats, AppSettings } from '../types';

const STATS_KEY = 'quiz_antonio_stats';
const SETTINGS_KEY = 'quiz_antonio_settings';

const getDefaultStats = (): UserStats => ({
  pontosTotais: 0,
  nivel: 1,
  xp: 0,
  perguntasRespondidas: 0,
  acertos: 0,
  erros: 0,
  streak: 0,
  ultimaSessao: null,
  errosParaRever: [],
  completadosHoje: {},
  statsPorDisciplina: {},
  correctToday: [],
  wrongToday: [],
});

const defaultSettings: AppSettings = {
  nomeAluno: 'António',
  sons: true,
  animacoes: true,
  modoEscuro: true,
};

export function useStorage() {
  const [stats, setStats] = useState<UserStats>(getDefaultStats());
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedStats = localStorage.getItem(STATS_KEY);
    const savedSettings = localStorage.getItem(SETTINGS_KEY);

    if (savedStats) {
      const stats = JSON.parse(savedStats);
      
      // Check if streak is broken on load
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (stats.ultimaSessao) {
        const lastDate = new Date(stats.ultimaSessao);
        lastDate.setHours(0, 0, 0, 0);
        
        const diffTime = Math.abs(today.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays > 1) {
          stats.streak = 0;
        }

        // Daily reset for correctToday and wrongToday
        const todayStr = today.toISOString().split('T')[0];
        if (stats.ultimaSessao !== todayStr) {
          stats.correctToday = [];
          stats.wrongToday = [];
        }
      }
      
      setStats(stats);
    }
    if (savedSettings) setSettings(JSON.parse(savedSettings));
    
    setIsLoaded(true);
  }, []);

  const saveStats = (newStats: UserStats) => {
    setStats(newStats);
    localStorage.setItem(STATS_KEY, JSON.stringify(newStats));
  };

  const saveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));
  };

  const updateStreak = () => {
    setStats(prev => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayStr = today.toISOString().split('T')[0];
      
      if (prev.ultimaSessao === todayStr) return prev;
      
      let newStreak = prev.streak;
      if (!prev.ultimaSessao) {
        newStreak = 1;
      } else {
        const lastDate = new Date(prev.ultimaSessao);
        lastDate.setHours(0, 0, 0, 0);
        
        const diffTime = Math.abs(today.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
      }
      
      const newStats = {
        ...prev,
        streak: newStreak,
        ultimaSessao: todayStr
      };
      
      localStorage.setItem(STATS_KEY, JSON.stringify(newStats));
      return newStats;
    });
  };

  const addPoints = (points: number, isCorrect: boolean, questionId?: string, disciplina?: string) => {
    updateStreak();
    setStats(prev => {
      const newStats = { 
        ...prev,
        errosParaRever: [...prev.errosParaRever],
        completadosHoje: { ...prev.completadosHoje },
        statsPorDisciplina: { ...prev.statsPorDisciplina },
        correctToday: [...(prev.correctToday || [])],
        wrongToday: [...(prev.wrongToday || [])]
      };
      
      newStats.pontosTotais += points;
      newStats.perguntasRespondidas += 1;
      
      if (disciplina) {
        if (!newStats.statsPorDisciplina[disciplina]) {
          newStats.statsPorDisciplina[disciplina] = { pontos: 0, acertos: 0, erros: 0, nivel: 1, xp: 0 };
        }
        // Create a copy of the subject stats to avoid mutation
        newStats.statsPorDisciplina[disciplina] = { ...newStats.statsPorDisciplina[disciplina] };
        newStats.statsPorDisciplina[disciplina].pontos += points;
      }

      if (isCorrect) {
        newStats.acertos += 1;
        newStats.xp += 20;
        if (questionId && !newStats.correctToday.includes(questionId)) {
          newStats.correctToday.push(questionId);
        }
        if (disciplina) {
          newStats.statsPorDisciplina[disciplina].acertos += 1;
          newStats.statsPorDisciplina[disciplina].xp += 20;
          
          // Subject level up logic
          while (newStats.statsPorDisciplina[disciplina].xp >= 100) {
            newStats.statsPorDisciplina[disciplina].xp -= 100;
            newStats.statsPorDisciplina[disciplina].nivel += 1;
          }
        }
      } else {
        newStats.erros += 1;
        if (questionId && !newStats.wrongToday.includes(questionId)) {
          newStats.wrongToday.push(questionId);
        }
        if (disciplina) newStats.statsPorDisciplina[disciplina].erros += 1;
        if (questionId && !newStats.errosParaRever.includes(questionId)) {
          newStats.errosParaRever.push(questionId);
        }
      }

      // Level up logic (every 100 XP)
      while (newStats.xp >= 100) {
        newStats.xp -= 100;
        newStats.nivel += 1;
      }

      localStorage.setItem(STATS_KEY, JSON.stringify(newStats));
      return newStats;
    });
  };

  const completeSet = (disciplina: string, tema: string) => {
    updateStreak();
    setStats(prev => {
      const today = new Date().toISOString().split('T')[0];
      const key = `${disciplina}:${tema}`;
      const newStats = {
        ...prev,
        completadosHoje: {
          ...prev.completadosHoje,
          [key]: today
        }
      };
      localStorage.setItem(STATS_KEY, JSON.stringify(newStats));
      return newStats;
    });
  };

  const isSetCompletedToday = (disciplina: string, tema: string) => {
    const today = new Date().toISOString().split('T')[0];
    const key = `${disciplina}:${tema}`;
    return stats.completadosHoje[key] === today;
  };

  const resetProgress = () => {
    const freshStats = getDefaultStats();
    localStorage.removeItem(STATS_KEY);
    setStats(freshStats);
  };

  return { stats, settings, saveStats, saveSettings, addPoints, completeSet, isSetCompletedToday, resetProgress, updateStreak, isLoaded };
}
