// lib/auth/syncUser.ts
import { supabase } from '../supabase/client'
import type { User } from '@/lib/types/battle'

// User synchronization functions
export async function syncClerkUserToDatabase(
  clerkUserId: string,
  email: string,
  username: string,
  avatarUrl?: string
) {
  try {
    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_id', clerkUserId)
      .single()

    if (existingUser) {
      // Update existing user
      const { error } = await supabase
        .from('users')
        .update({
          email,
          username,
          avatar_url: avatarUrl,
          updated_at: new Date().toISOString()
        })
        .eq('clerk_id', clerkUserId)

      if (error) throw error
      return { success: true, action: 'updated' }
    } else {
      // Create new user
      const { error } = await supabase
        .from('users')
        .insert({
          clerk_id: clerkUserId,
          email,
          username,
          avatar_url: avatarUrl,
          rating: 1000, // Starting rating
          wins: 0,
          losses: 0,
          streak: 0,
          created_at: new Date().toISOString()
        })

      if (error) throw error
      return { success: true, action: 'created' }
    }
  } catch (error) {
    console.error('Error syncing Clerk user to database:', error)
    return { success: false, error }
  }
}

export async function getUserStats(clerkUserId: string) {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', clerkUserId)
      .single()

    if (error) throw error
    return { success: true, data }
  } catch (error) {
    console.error('Error fetching user stats:', error)
    return { success: false, error }
  }
}

// Battle answer submission function
export async function submitBattleAnswer(
  battleId: string,
  questionIndex: number,
  selectedAnswer: number,
  responseTime: number,
  userId: string
) {
  try {
    // 1. Get the battle
    const { data: battle, error: battleError } = await supabase
      .from('battles')
      .select('*')
      .eq('id', battleId)
      .single()

    if (battleError) throw battleError
    if (!battle) throw new Error('Battle not found')

    // Check if battle is active
    if (battle.status !== 'active') {
      throw new Error('Battle is not active')
    }

    // 2. Get the current question
    const currentQuestion = battle.questions[questionIndex]
    if (!currentQuestion) throw new Error('Question not found')

    // 3. Check if answer is correct
    const isCorrect = selectedAnswer === currentQuestion.correct_answer
    
    // 4. Calculate score (faster answers get more points)
    let score = 0
    if (isCorrect) {
      const timeBonus = Math.max(0, 30 - (responseTime / 1000)) // 30 seconds max
      score = Math.floor(100 + (timeBonus * 10)) // Base 100 + time bonus
    }

    // 5. Determine if current user is player1 or player2
    const isPlayer1 = battle.player1.id === userId
    const playerKey = isPlayer1 ? 'player1' : 'player2'
    const opponentKey = isPlayer1 ? 'player2' : 'player1'

    // 6. Update battle state
    const updatedScores = {
      player1: battle.scores.player1 + (isPlayer1 ? score : 0),
      player2: battle.scores.player2 + (!isPlayer1 ? score : 0)
    }

    // Update answers array
    const updatedAnswers = { ...battle.answers }
    updatedAnswers[playerKey] = [...updatedAnswers[playerKey], selectedAnswer]
    
    // If opponent hasn't answered yet, add null placeholder
    if (updatedAnswers[opponentKey].length <= questionIndex) {
      updatedAnswers[opponentKey] = [...updatedAnswers[opponentKey], null]
    }

    // 7. Check if battle should continue or finish
    const isLastQuestion = questionIndex >= battle.questions.length - 1
    const opponentAnswered = updatedAnswers[opponentKey][questionIndex] !== null
    
    let updatedStatus = battle.status
    let winner = battle.winner
    
    if (isLastQuestion && opponentAnswered) {
      // Both players have answered the last question
      updatedStatus = 'finished'
      winner = updatedScores.player1 > updatedScores.player2 
        ? battle.player1.id 
        : battle.player2.id
      
      // Update user stats for winner and loser
      if (winner === battle.player1.id) {
        await updateUserStats(battle.player1.id, true)
        await updateUserStats(battle.player2.id, false)
      } else {
        await updateUserStats(battle.player1.id, false)
        await updateUserStats(battle.player2.id, true)
      }
    }

    // 8. Update battle in database
    const { error: updateError } = await supabase
      .from('battles')
      .update({
        scores: updatedScores,
        answers: updatedAnswers,
        currentQuestionIndex: isLastQuestion ? questionIndex : questionIndex + 1,
        status: updatedStatus,
        winner: winner,
        updated_at: new Date().toISOString(),
        ...(updatedStatus === 'finished' && { finishedAt: new Date().toISOString() })
      })
      .eq('id', battleId)

    if (updateError) throw updateError

    return { 
      success: true, 
      isCorrect, 
      score,
      battleStatus: updatedStatus,
      isFinished: updatedStatus === 'finished'
    }

  } catch (error) {
    console.error('Error submitting battle answer:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

// Helper function to update user stats (wins/losses/streak)
async function updateUserStats(userId: string, isWin: boolean) {
  try {
    // Get current user stats
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('wins, losses, streak, rating')
      .eq('id', userId)
      .single()

    if (fetchError) throw fetchError

    // Calculate new stats
    const newWins = user.wins + (isWin ? 1 : 0)
    const newLosses = user.losses + (isWin ? 0 : 1)
    const newStreak = isWin ? user.streak + 1 : 0
    
    // Simple ELO rating calculation
    const ratingChange = isWin ? 25 : -15
    const newRating = Math.max(0, user.rating + ratingChange)

    // Update user stats
    const { error: updateError } = await supabase
      .from('users')
      .update({
        wins: newWins,
        losses: newLosses,
        streak: newStreak,
        rating: newRating,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)

    if (updateError) throw updateError

  } catch (error) {
    console.error('Error updating user stats:', error)
  }
}

// Function to find or create a battle
export async function findOrCreateBattle(userId: string, userData: User) {
  try {
    // First, check for available opponents in matchmaking queue
    const { data: availableOpponents, error: queueError } = await supabase
      .from('matchmaking_queue')
      .select('user_id, user_data')
      .neq('user_id', userId)
      .limit(1)

    if (queueError) throw queueError

    if (availableOpponents && availableOpponents.length > 0) {
      // Found an opponent - create a battle
      const opponent = availableOpponents[0]
      
      // Remove both users from matchmaking queue
      await supabase
        .from('matchmaking_queue')
        .delete()
        .in('user_id', [userId, opponent.user_id])

      // Create a new battle
      const battleData = await createNewBattle(userData, opponent.user_data)
      return { success: true, battle: battleData, action: 'matched' }
    } else {
      // No opponent found - join matchmaking queue
      const { error: insertError } = await supabase
        .from('matchmaking_queue')
        .insert({
          user_id: userId,
          user_data: userData,
          created_at: new Date().toISOString()
        })
        .select()
        .single()

      if (insertError) throw insertError
      return { success: true, action: 'queued', queuePosition: 1 }
    }
  } catch (error) {
    console.error('Error finding or creating battle:', error)
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

// Helper function to create a new battle
async function createNewBattle(player1: User, player2Data: any) {
  try {
    // Get questions for the battle
    const questions = await generateBattleQuestions()
    
    const battleData = {
      player1: player1,
      player2: player2Data,
      status: 'active' as const,
      questions: questions,
      currentQuestionIndex: 0,
      scores: { player1: 0, player2: 0 },
      answers: { player1: [], player2: [] },
      timeRemaining: 30,
      startedAt: new Date().toISOString()
    }

    const { data, error } = await supabase
      .from('battles')
      .insert(battleData)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    throw error
  }
}

// Helper function to generate battle questions
async function generateBattleQuestions() {
  // In a real app, you would fetch questions from your database
  // For now, return mock questions
  return [
    {
      id: '1',
      content: 'If x + 3 = 7, what is the value of x?',
      type: 'math' as const,
      category: 'Algebra',
      difficulty: 1,
      options: ['3', '4', '5', '6'],
      correct_answer: 1,
      explanation: 'Subtract 3 from both sides: x = 7 - 3 = 4'
    },
    {
      id: '2',
      content: 'The synonym of "abundant" is:',
      type: 'verbal' as const,
      category: 'Vocabulary',
      difficulty: 2,
      options: ['Scarce', 'Plentiful', 'Limited', 'Rare'],
      correct_answer: 1,
      explanation: 'Abundant means existing or available in large quantities; plentiful.'
    }
    // Add more questions as needed
  ]
}

// Function to get user's current battle
export async function getUserCurrentBattle(userId: string) {
  try {
    const { data, error } = await supabase
      .from('battles')
      .select('*')
      .or(`player1.id.eq.${userId},player2.id.eq.${userId}`)
      .in('status', ['active', 'waiting'])
      .limit(1)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw error
    }

    return { success: true, battle: data }
  } catch (error) {
    console.error('Error fetching user battle:', error)
    return { success: false, error }
  }
}

// Function to cancel matchmaking
export async function cancelMatchmaking(userId: string) {
  try {
    const { error } = await supabase
      .from('matchmaking_queue')
      .delete()
      .eq('user_id', userId)

    if (error) throw error
    return { success: true }
  } catch (error) {
    console.error('Error canceling matchmaking:', error)
    return { success: false, error }
  }
}