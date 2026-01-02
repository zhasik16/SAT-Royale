export type BattleStatus = 'waiting' | 'active' | 'finished'
export type QuestionType = 'math' | 'verbal'

export interface User {
  id: string
  username: string
  avatar_url?: string
  rating: number
  wins: number
  losses: number
  streak: number
}

export interface Question {
  id: string
  content: string
  type: QuestionType
  category: string
  difficulty: number
  options: string[]
  correct_answer: number
  explanation: string
  subcategory?: string 
  image_url?: string
  second_content?: string
  second_image_url?: string
  tags?: string[]
}

export interface Battle {
  id: string
  player1: User
  player2?: User
  status: BattleStatus
  questions: Question[]
  currentQuestionIndex: number
  scores: {
    player1: number
    player2: number
  }
  answers: {
    player1: number[]
    player2: number[]
  }
  timeRemaining: number
  winner?: string
  startedAt?: Date
  finishedAt?: Date
}

// ADD THIS NEW INTERFACE:
export interface BattleResult {
  id: string;
  player1: User;
  player2: User;
  scores: { player1: number; player2: number };
  winner: string;
  startedAt: Date;
  finishedAt: Date;
}