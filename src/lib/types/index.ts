export interface User {
  id: string
  email: string
  username: string
  avatar_url?: string
  rating: number
  wins: number
  losses: number
  streak: number
  created_at: string
}

export interface Question {
  id: string
  content: string
  type: 'math' | 'verbal'
  category: string
  difficulty: number
  options: string[]
  correct_answer: number
  explanation: string
}

export interface Battle {
  id: string
  player1_id: string
  player2_id: string
  status: 'waiting' | 'active' | 'finished'
  winner_id?: string
  questions: string[] // Question IDs
  scores: {
    player1: number
    player2: number
  }
  current_question: number
  started_at?: string
  finished_at?: string
}

export interface Answer {
  battle_id: string
  user_id: string
  question_id: string
  selected_option: number
  is_correct: boolean
  response_time: number
}