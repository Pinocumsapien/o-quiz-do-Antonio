import { LucideIcon } from 'lucide-react';

export type SubjectId = 'portugues' | 'matematica' | 'ingles' | 'hgp' | 'ciencias' | 'visual' | 'tecnologica' | 'musical' | 'fisica' | 'cidadania' | 'emrc';

export interface Question {
  id: string;
  numero: number;
  disciplina: string;
  tema: string;
  pergunta: string;
  opcoes: string[];
  resposta_certa: string;
  pontos_certa: number;
  pontos_errada: number;
  explicacao?: string;
  explicacao_muito_detalhada?: string;
  dica_memorizacao?: string;
  dificuldade?: string;
  embaralhar?: boolean;
}

export interface Subject {
  id: SubjectId;
  nome: string;
  cor: string;
  icone: string;
}

export interface SubjectStats {
  pontos: number;
  acertos: number;
  erros: number;
  nivel: number;
  xp: number;
}

export interface UserStats {
  pontosTotais: number;
  nivel: number;
  xp: number;
  perguntasRespondidas: number;
  acertos: number;
  erros: number;
  streak: number;
  ultimaSessao: string | null;
  errosParaRever: string[]; // IDs das perguntas
  completadosHoje: { [key: string]: string }; // "disciplina:tema" -> "YYYY-MM-DD"
  statsPorDisciplina: { [subjectName: string]: SubjectStats };
  correctToday: string[]; // IDs das perguntas acertadas hoje
  wrongToday: string[]; // IDs das perguntas erradas hoje
}

export interface AppSettings {
  nomeAluno: string;
  sons: boolean;
  animacoes: boolean;
  modoEscuro: boolean;
}

export interface QuizState {
  currentQuestionIndex: number;
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  answeredQuestions: { questionIndex: number; isCorrect: boolean; selectedAnswer: string }[];
}
