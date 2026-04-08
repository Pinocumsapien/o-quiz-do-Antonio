/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import * as Icons from 'lucide-react';
import { useStorage } from './hooks/useStorage';
import { SubjectId, Question, Subject } from './types';
import { NeonButton } from './components/NeonButton';
import { SubjectCard } from './components/SubjectCard';
import { ProgressBar } from './components/ProgressBar';
import { NeonParticles } from './components/NeonParticles';
import { SuccessParticles } from './components/SuccessParticles';
import { LevelUpModal } from './components/LevelUpModal';
import { CorrectAnswerBurst } from './components/CorrectAnswerBurst';
import { LevelUpNotification } from './components/LevelUpNotification';
import questionsData from './data/perguntas_6ano_app_temas_pontos.json';

type Screen = 'home' | 'subjects' | 'themes' | 'quiz' | 'results' | 'stats' | 'profile' | 'settings' | 'review';

export default function App() {
  const { stats, settings, addPoints, saveSettings, completeSet, isSetCompletedToday, resetProgress, updateStreak, isLoaded } = useStorage();
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedTema, setSelectedTema] = useState<string | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [sessionScore, setSessionScore] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [correctTrigger, setCorrectTrigger] = useState(0);
  const [levelUpTrigger, setLevelUpTrigger] = useState(0);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showLevelUpModal, setShowLevelUpModal] = useState(false);
  const [showWrongModal, setShowWrongModal] = useState(false);
  const [lastLevel, setLastLevel] = useState(1);

  // Watch for level up
  React.useEffect(() => {
    if (isLoaded) {
      if (stats.nivel > lastLevel) {
        setLevelUpTrigger(prev => prev + 1);
        setShowLevelUpModal(true);
        playAudio('levelup');
        setLastLevel(stats.nivel);
      } else if (stats.nivel < lastLevel) {
        // Handle reset
        setLastLevel(stats.nivel);
      }
    }
  }, [stats.nivel, isLoaded, lastLevel]);

  // Navigation helpers
  const goTo = (screen: Screen) => setCurrentScreen(screen);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const startReview = () => {
    updateStreak();
    const filtered = questionsData.perguntas.filter(
      (q: any) => stats.errosParaRever.includes(q.id)
    ) as Question[];
    
    if (filtered.length > 0) {
      const shuffledQuestions = filtered.map(q => ({
        ...q,
        opcoes: shuffleArray(q.opcoes)
      }));
      setQuizQuestions(shuffledQuestions);
      setCurrentQuestionIdx(0);
      setSessionScore(0);
      setSessionCorrect(0);
      setIsAnswered(false);
      setSelectedAnswer(null);
      setSelectedTema("Revisão de Erros");
      goTo('quiz');
    } else {
      alert("Não tens erros para rever! Bom trabalho!");
    }
  };

  const startQuiz = (subject: Subject, tema: string) => {
    updateStreak();
    
    const filtered = questionsData.perguntas.filter(
      (q: any) => q.disciplina === subject.nome && 
                 q.tema === tema && 
                 !(stats.correctToday || []).includes(q.id)
    ) as Question[];
    
    if (filtered.length > 0) {
      const shuffledQuestions = filtered.map(q => ({
        ...q,
        opcoes: shuffleArray(q.opcoes)
      }));
      setQuizQuestions(shuffledQuestions);
      setCurrentQuestionIdx(0);
      setSessionScore(0);
      setSessionCorrect(0);
      setIsAnswered(false);
      setSelectedAnswer(null);
      goTo('quiz');
    } else {
      if ((stats.correctToday || []).some((id: string) => {
        const q = questionsData.perguntas.find((p: any) => p.id === id);
        return q && q.disciplina === subject.nome && q.tema === tema;
      })) {
        alert("Já acertaste em todas as perguntas deste tema hoje! Volta amanhã.");
      } else {
        alert("Ainda não temos perguntas para este tema!");
      }
    }
  };

  const playAudio = (type: 'correct' | 'wrong' | 'levelup' | 'success') => {
    if (!settings.sons) return;
    let url = '';
    if (type === 'correct') url = 'https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3';
    else if (type === 'wrong') url = 'https://assets.mixkit.co/active_storage/sfx/2573/2573-preview.mp3';
    else if (type === 'levelup') url = 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3';
    else if (type === 'success') url = 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3';

    const audio = new Audio(url);
    audio.volume = 0.5;
    audio.play().catch(() => {});
  };

  const handleAnswer = (answer: string) => {
    if (isAnswered) return;
    setSelectedAnswer(answer);
    setIsAnswered(true);
    
    const currentQ = quizQuestions[currentQuestionIdx];
    const isCorrect = answer === currentQ.resposta_certa;
    
    if (isCorrect) {
      playAudio('correct');
      setCorrectTrigger(prev => prev + 1);
      setSessionScore(prev => prev + 10);
      setSessionCorrect(prev => prev + 1);
      addPoints(10, true, currentQ.id, currentQ.disciplina);
    } else {
      playAudio('wrong');
      setSessionScore(prev => prev - 10);
      addPoints(-10, false, currentQ.id, currentQ.disciplina);
      setShowWrongModal(true);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIdx + 1 < quizQuestions.length) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      if (selectedSubject && selectedTema && selectedTema !== "Revisão de Erros") {
        completeSet(selectedSubject.nome, selectedTema);
      }
      playAudio('success');
      goTo('results');
    }
  };

  const screenVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.3, ease: "easeInOut" }
  };

  if (!isLoaded) return <div className="min-h-screen bg-background-dark flex items-center justify-center text-neon-blue font-bold">CARREGANDO...</div>;

  return (
    <div className="min-h-screen bg-background-dark text-white max-w-md mx-auto relative overflow-hidden shadow-2xl border-x border-white/5">
      <NeonParticles trigger={correctTrigger} count={15} color="#00E5FF" />
      <NeonParticles trigger={levelUpTrigger} count={50} color="#FFD700" />
      <LevelUpNotification level={stats.nivel} trigger={levelUpTrigger} />
      
      <LevelUpModal 
        level={stats.nivel} 
        isOpen={showLevelUpModal} 
        onClose={() => setShowLevelUpModal(false)} 
        studentName={settings.nomeAluno}
      />

      {/* Modal de Erro Detalhado */}
      <AnimatePresence>
        {showWrongModal && quizQuestions[currentQuestionIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-background-dark/90 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-background-card border-2 border-neon-red w-full max-w-sm rounded-3xl p-6 shadow-[0_0_30px_rgba(255,46,99,0.3)]"
            >
              <div className="flex items-center gap-3 mb-6 text-neon-red">
                <Icons.AlertCircle size={32} />
                <h3 className="text-2xl font-black uppercase tracking-tight">Ups! Erraste</h3>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest mb-2">Resposta Certa</h4>
                  <div className="bg-neon-green/10 border border-neon-green/30 p-4 rounded-xl text-neon-green font-bold text-lg">
                    {quizQuestions[currentQuestionIdx].resposta_certa}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-black text-text-secondary uppercase tracking-widest mb-2">Explicação</h4>
                  <p className="text-sm leading-relaxed text-white/90">
                    {quizQuestions[currentQuestionIdx].explicacao_muito_detalhada || quizQuestions[currentQuestionIdx].explicacao}
                  </p>
                </div>

                {quizQuestions[currentQuestionIdx].dica_memorizacao && (
                  <div className="bg-neon-blue/5 border border-neon-blue/20 p-4 rounded-xl">
                    <h4 className="text-[10px] font-black text-neon-blue uppercase tracking-widest mb-1 flex items-center gap-1">
                      <Icons.Lightbulb size={12} /> Dica de Memorização
                    </h4>
                    <p className="text-xs italic text-neon-blue/80">
                      {quizQuestions[currentQuestionIdx].dica_memorizacao}
                    </p>
                  </div>
                )}

                <NeonButton 
                  className="w-full" 
                  color="red" 
                  onClick={() => setShowWrongModal(false)}
                >
                  ENTENDI!
                </NeonButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {currentScreen === 'home' && (
          <motion.div 
            key="home"
            {...screenVariants}
            className="p-8 flex flex-col items-center justify-center min-h-screen text-center"
          >
            <div className="w-32 h-32 bg-neon-purple/20 rounded-full flex items-center justify-center mb-8 border-4 border-neon-purple neon-glow-purple">
              <Icons.Gamepad2 size={64} className="text-neon-purple" />
            </div>
            <h1 className="text-4xl font-black mb-2 tracking-tighter">
              QUIZ DO <span className="text-neon-blue neon-text-blue">{settings.nomeAluno.toUpperCase()}</span>
            </h1>
            <p className="text-text-secondary mb-12 font-medium">Estuda com estilo e sobe de nível!</p>
            
            <div className="w-full space-y-4">
              <NeonButton size="xl" className="w-full" color="blue" onClick={() => goTo('subjects')}>
                JOGAR AGORA
              </NeonButton>
              <div className="grid grid-cols-2 gap-4">
                <NeonButton variant="secondary" className="w-full" color="purple" onClick={() => goTo('stats')}>
                  <Icons.BarChart2 size={20} /> RESULTADOS
                </NeonButton>
                <NeonButton variant="secondary" className="w-full" color="green" onClick={startReview}>
                  <Icons.RotateCcw size={20} /> REVER ERROS
                </NeonButton>
              </div>
              <NeonButton variant="outline" className="w-full" color="pink" onClick={() => goTo('settings')}>
                <Icons.Settings size={20} /> DEFINIÇÕES
              </NeonButton>
            </div>

            <div className="mt-8 w-full">
              <div className="bg-background-card p-6 rounded-3xl border border-white/10 relative overflow-hidden">
                <div className="absolute -top-6 -right-6 text-neon-blue/5">
                  <Icons.Zap size={120} />
                </div>
                
                <div className="flex items-center gap-6 relative z-10">
                  <div className="flex flex-col gap-2">
                    <div className="w-20 h-20 bg-neon-blue/20 rounded-2xl flex flex-col items-center justify-center border-2 border-neon-blue neon-glow-blue">
                      <span className="text-[10px] font-black text-neon-blue uppercase leading-none mb-1">Nível</span>
                      <span className="text-4xl font-black text-white leading-none">{stats.nivel}</span>
                    </div>
                    <div className="bg-neon-pink/20 rounded-xl px-2 py-1 border border-neon-pink flex items-center justify-center gap-1">
                      <Icons.Flame size={14} className="text-neon-pink" />
                      <span className="text-xs font-black text-white">{stats.streak} DIAS</span>
                    </div>
                  </div>
                  
                  <div className="flex-1 text-left">
                    <div className="flex justify-between items-end mb-2">
                      <div>
                        <h3 className="text-xs font-black text-text-secondary uppercase tracking-widest">Progresso Global</h3>
                        <p className="text-lg font-black text-white leading-none">{settings.nomeAluno}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xl font-black text-neon-blue">{stats.xp}</span>
                        <span className="text-[10px] font-bold text-text-secondary">/100 XP</span>
                      </div>
                    </div>
                    <ProgressBar current={stats.xp} total={100} color="var(--color-neon-blue)" height={8} />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/5">
                  <div className="text-center">
                    <div className="text-lg font-black text-neon-yellow">{stats.pontosTotais}</div>
                    <div className="text-[8px] font-bold text-text-secondary uppercase">Pontos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-black text-neon-green">{stats.acertos}</div>
                    <div className="text-[8px] font-bold text-text-secondary uppercase">Acertos</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-black text-neon-red">{stats.erros}</div>
                    <div className="text-[8px] font-bold text-text-secondary uppercase">Erros</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {currentScreen === 'subjects' && (
          <motion.div 
            key="subjects"
            {...screenVariants}
            className="p-6 min-h-screen"
          >
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => goTo('home')} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Icons.ChevronLeft size={24} />
              </button>
              <h2 className="text-2xl font-black uppercase tracking-tight">Disciplinas</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {questionsData.disciplinas.map((sub: any) => {
                const count = questionsData.perguntas.filter((q: any) => q.disciplina === sub.nome).length;
                return (
                  <SubjectCard 
                    key={sub.id} 
                    subject={sub} 
                    questionCount={count}
                    onClick={() => {
                      setSelectedSubject(sub);
                      goTo('themes');
                    }} 
                  />
                );
              })}
            </div>
          </motion.div>
        )}

        {currentScreen === 'themes' && selectedSubject && (
          <motion.div 
            key="themes"
            {...screenVariants}
            className="p-6 min-h-screen"
          >
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => goTo('subjects')} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Icons.ChevronLeft size={24} />
              </button>
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tight">{selectedSubject.nome}</h2>
                <p className="text-text-secondary text-sm">Escolhe um tema para praticar</p>
              </div>
            </div>

            <div className="space-y-4">
              {(questionsData.temas as any)[selectedSubject.id].map((tema: string) => {
                const themeQuestions = questionsData.perguntas.filter(
                  (q: any) => q.disciplina === selectedSubject.nome && q.tema === tema
                );
                const correctInTheme = themeQuestions.filter((q: any) => 
                  (stats.correctToday || []).includes(q.id)
                ).length;
                
                const completed = themeQuestions.length > 0 && correctInTheme === themeQuestions.length;
                
                return (
                  <motion.div
                    key={tema}
                    whileHover={!completed ? { scale: 1.02, x: 5 } : {}}
                    whileTap={!completed ? { scale: 0.98 } : {}}
                    onClick={() => {
                      if (!completed) {
                        setSelectedTema(tema);
                        startQuiz(selectedSubject, tema);
                      }
                    }}
                    className={`bg-background-card border border-white/10 p-5 rounded-2xl flex items-center justify-between cursor-pointer group ${completed ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
                  >
                    <div className="flex flex-col">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-lg">{tema}</span>
                        {completed && <Icons.CheckCircle2 size={16} className="text-neon-green" />}
                      </div>
                      <div className="text-[10px] font-bold text-text-secondary uppercase mt-1">
                        {correctInTheme} / {themeQuestions.length} PERGUNTAS HOJE
                      </div>
                    </div>
                    <div className={`w-10 h-10 rounded-full bg-white/5 flex items-center justify-center transition-colors ${!completed ? 'group-hover:bg-neon-blue/20' : ''}`}>
                      {completed ? (
                        <Icons.Lock size={20} className="text-text-secondary" />
                      ) : (
                        <Icons.Play size={20} className="text-white group-hover:text-neon-blue" />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {currentScreen === 'quiz' && quizQuestions.length > 0 && (
          <motion.div 
            key="quiz"
            {...screenVariants}
            className="p-6 min-h-screen flex flex-col"
          >
            <SuccessParticles trigger={correctTrigger} />
            <CorrectAnswerBurst trigger={correctTrigger} color={selectedSubject?.cor} />
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-neon-purple/20 flex items-center justify-center text-neon-purple border border-neon-purple">
                  <Icons.Trophy size={16} />
                </div>
                <span className="font-black text-xl">{sessionScore}</span>
              </div>
              <div className="text-xs font-black bg-white/5 px-3 py-1 rounded-full border border-white/10">
                {currentQuestionIdx + 1} / {quizQuestions.length}
              </div>
              <button onClick={() => goTo('home')} className="text-text-secondary hover:text-white">
                <Icons.X size={24} />
              </button>
            </div>

            <ProgressBar 
              current={currentQuestionIdx + 1} 
              total={quizQuestions.length} 
              color={selectedSubject?.cor || 'var(--color-neon-blue)'} 
            />

            <div className="mt-8 flex-1">
              <motion.div
                key={currentQuestionIdx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-background-card border border-white/10 p-6 rounded-3xl mb-8"
              >
                <span className="text-xs font-bold text-neon-blue uppercase tracking-widest mb-2 block">
                  {selectedTema}
                </span>
                <h3 className="text-xl font-bold leading-tight">
                  {quizQuestions[currentQuestionIdx].pergunta}
                </h3>
              </motion.div>

              <div className="space-y-3">
                {quizQuestions[currentQuestionIdx].opcoes.map((opcao) => {
                  const isSelected = selectedAnswer === opcao;
                  const isCorrect = opcao === quizQuestions[currentQuestionIdx].resposta_certa;
                  
                  let borderColor = 'border-white/10';
                  let bgColor = 'bg-background-card';
                  let textColor = 'text-white';
                  let glowClass = '';

                  if (isAnswered) {
                    if (isCorrect) {
                      borderColor = 'border-neon-green';
                      bgColor = 'bg-neon-green/10';
                      textColor = 'text-neon-green';
                      glowClass = 'neon-glow-green';
                    } else if (isSelected) {
                      borderColor = 'border-neon-red';
                      bgColor = 'bg-neon-red/10';
                      textColor = 'text-neon-red';
                      glowClass = 'neon-glow-red';
                    }
                  } else if (isSelected) {
                    borderColor = 'border-neon-blue';
                    bgColor = 'bg-neon-blue/5';
                  }

                  return (
                    <motion.button
                      key={opcao}
                      whileTap={{ scale: 0.98 }}
                      animate={isAnswered && isSelected ? (isCorrect ? { scale: [1, 1.05, 1] } : { x: [-5, 5, -5, 5, 0] }) : {}}
                      transition={{ duration: isAnswered && isSelected && !isCorrect ? 0.4 : 0.3 }}
                      onClick={() => handleAnswer(opcao)}
                      disabled={isAnswered}
                      className={`w-full p-5 rounded-2xl border-2 text-left font-bold transition-all duration-300 flex items-center justify-between ${borderColor} ${bgColor} ${textColor} ${glowClass}`}
                    >
                      <span>{opcao}</span>
                      {isAnswered && isCorrect && <Icons.CheckCircle2 size={20} />}
                      {isAnswered && isSelected && !isCorrect && <Icons.XCircle size={20} />}
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {isAnswered && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8"
              >
                <NeonButton 
                  className="w-full" 
                  size="lg" 
                  color="blue" 
                  onClick={nextQuestion}
                >
                  {currentQuestionIdx + 1 === quizQuestions.length ? 'VER RESULTADOS' : 'PRÓXIMA PERGUNTA'}
                </NeonButton>
              </motion.div>
            )}
          </motion.div>
        )}

        {currentScreen === 'results' && (
          <motion.div 
            key="results"
            {...screenVariants}
            className="p-8 min-h-screen flex flex-col items-center justify-center text-center"
          >
            {sessionCorrect / quizQuestions.length >= 0.7 && <SuccessParticles trigger={1} />}
            <div className="w-24 h-24 bg-neon-yellow/20 rounded-full flex items-center justify-center mb-6 border-4 border-neon-yellow neon-glow-yellow">
              <Icons.Star size={48} className="text-neon-yellow" />
            </div>
            <h2 className="text-3xl font-black mb-2 uppercase italic">Fantástico!</h2>
            <p className="text-text-secondary mb-8">Concluíste o quiz de {selectedTema}</p>

            <div className="grid grid-cols-2 gap-4 w-full mb-8">
              <div className="bg-background-card p-4 rounded-2xl border border-white/5">
                <div className="text-3xl font-black text-neon-blue">{sessionScore}</div>
                <div className="text-xs font-bold text-text-secondary uppercase">Pontos</div>
              </div>
              <div className="bg-background-card p-4 rounded-2xl border border-white/5">
                <div className="text-3xl font-black text-neon-green">{Math.round((sessionCorrect / quizQuestions.length) * 100)}%</div>
                <div className="text-xs font-bold text-text-secondary uppercase">Acerto</div>
              </div>
            </div>

            <div className="w-full space-y-3">
              <NeonButton className="w-full" color="blue" onClick={() => goTo('subjects')}>
                OUTRA DISCIPLINA
              </NeonButton>
              <NeonButton variant="secondary" className="w-full" color="purple" onClick={() => goTo('home')}>
                VOLTAR AO INÍCIO
              </NeonButton>
            </div>
          </motion.div>
        )}

        {currentScreen === 'stats' && (
          <motion.div 
            key="stats"
            {...screenVariants}
            className="p-6 min-h-screen"
          >
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => goTo('home')} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Icons.ChevronLeft size={24} />
              </button>
              <h2 className="text-2xl font-black uppercase tracking-tight">Estatísticas</h2>
            </div>

            <div className="space-y-4">
              <div className="bg-background-card p-6 rounded-3xl border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-text-secondary text-xs font-bold uppercase mb-1">Pontos Totais</div>
                  <div className="text-4xl font-black text-neon-yellow">{stats.pontosTotais}</div>
                </div>
                <Icons.Trophy size={48} className="text-neon-yellow opacity-20" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-background-card p-4 rounded-2xl border border-white/5">
                  <div className="text-2xl font-black text-neon-green">{stats.acertos}</div>
                  <div className="text-xs font-bold text-text-secondary uppercase">Acertos</div>
                </div>
                <div className="bg-background-card p-4 rounded-2xl border border-white/5">
                  <div className="text-2xl font-black text-neon-red">{stats.erros}</div>
                  <div className="text-xs font-bold text-text-secondary uppercase">Erros</div>
                </div>
              </div>

              <div className="bg-background-card p-6 rounded-3xl border border-white/10">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Icons.Zap size={18} className="text-neon-blue" /> Nível do Jogador
                </h3>
                <div className="flex items-center gap-4">
                  <div className="text-5xl font-black text-neon-blue">{stats.nivel}</div>
                  <div className="flex-1">
                    <ProgressBar current={stats.xp} total={100} color="var(--color-neon-blue)" label="XP para o próximo nível" />
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-4">
                <h3 className="font-bold text-sm text-text-secondary uppercase tracking-widest px-2">Por Disciplina</h3>
                {questionsData.disciplinas.map((sub: any) => {
                  const subStats = stats.statsPorDisciplina[sub.nome] || { pontos: 0, acertos: 0, erros: 0 };
                  const Icon = (Icons as any)[sub.icone] || Icons.Book;
                  
                  return (
                    <div key={sub.id} className="bg-background-card p-4 rounded-2xl border border-white/5 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${sub.cor}20`, color: sub.cor, border: `1px solid ${sub.cor}` }}>
                        <Icon size={24} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <div className="font-bold text-sm">{sub.nome}</div>
                          <div className="text-[10px] font-black px-1.5 py-0.5 rounded bg-white/10" style={{ color: sub.cor }}>
                            LVL {subStats.nivel}
                          </div>
                        </div>
                        
                        <div className="mb-2">
                          <div className="flex justify-between text-[8px] font-bold text-text-secondary mb-0.5 uppercase">
                            <span>XP PROGRESSO</span>
                            <span>{subStats.xp}/100</span>
                          </div>
                          <ProgressBar current={subStats.xp} total={100} color={sub.cor} height={4} />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div className="text-[10px] font-bold">
                            <div className="text-text-secondary uppercase">Pontos</div>
                            <div className="text-neon-yellow">{subStats.pontos}</div>
                          </div>
                          <div className="text-[10px] font-bold">
                            <div className="text-text-secondary uppercase">Acertos</div>
                            <div className="text-neon-green">{subStats.acertos}</div>
                          </div>
                          <div className="text-[10px] font-bold">
                            <div className="text-text-secondary uppercase">Erros</div>
                            <div className="text-neon-red">{subStats.erros}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {currentScreen === 'settings' && (
          <motion.div 
            key="settings"
            {...screenVariants}
            className="p-6 min-h-screen"
          >
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => goTo('home')} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                <Icons.ChevronLeft size={24} />
              </button>
              <h2 className="text-2xl font-black uppercase tracking-tight">Definições</h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-text-secondary uppercase px-2">Nome do Aluno</label>
                <input 
                  type="text" 
                  value={settings.nomeAluno}
                  onChange={(e) => saveSettings({ ...settings, nomeAluno: e.target.value })}
                  className="w-full bg-background-card border border-white/10 p-4 rounded-2xl font-bold focus:border-neon-blue outline-none transition-colors"
                />
              </div>

              <div className="bg-background-card rounded-2xl border border-white/5 overflow-hidden">
                <div className="p-4 flex items-center justify-between border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <Icons.Volume2 size={20} className="text-neon-purple" />
                    <span className="font-bold">Sons da App</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.sons}
                    onChange={(e) => saveSettings({ ...settings, sons: e.target.checked })}
                    className="w-6 h-6 accent-neon-purple"
                  />
                </div>
                <div className="p-4 flex items-center justify-between border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <Icons.Zap size={20} className="text-neon-blue" />
                    <span className="font-bold">Animações</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.animacoes}
                    onChange={(e) => saveSettings({ ...settings, animacoes: e.target.checked })}
                    className="w-6 h-6 accent-neon-blue"
                  />
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Icons.Moon size={20} className="text-neon-yellow" />
                    <span className="font-bold">Modo Escuro</span>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={settings.modoEscuro}
                    onChange={(e) => saveSettings({ ...settings, modoEscuro: e.target.checked })}
                    className="w-6 h-6 accent-neon-yellow"
                  />
                </div>
              </div>

              {!showResetConfirm ? (
                <NeonButton 
                  variant="danger" 
                  className="w-full" 
                  onClick={() => setShowResetConfirm(true)}
                >
                  RESETAR PROGRESSO
                </NeonButton>
              ) : (
                <div className="space-y-3 p-4 bg-neon-red/5 border border-neon-red/20 rounded-2xl">
                  <p className="text-center font-bold text-neon-red text-sm mb-2">
                    Tens a certeza? Isto vai apagar TUDO!
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <NeonButton 
                      variant="danger" 
                      className="w-full" 
                      onClick={() => {
                        localStorage.clear();
                        window.location.reload();
                      }}
                    >
                      SIM, APAGAR
                    </NeonButton>
                    <NeonButton 
                      variant="secondary" 
                      className="w-full" 
                      color="blue"
                      onClick={() => setShowResetConfirm(false)}
                    >
                      CANCELAR
                    </NeonButton>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
