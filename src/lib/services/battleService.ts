import { supabase } from '@/lib/supabase/client'
import type { Battle, User, BattleStatus, Question } from '@/lib/types/battle'

export class BattleService {
  // Join matchmaking queue
  static async joinQueue(userId: string, userRating: number) {
    try {
      console.log('Joining queue for user:', userId)
      
      // First, get user's database ID from clerk_id
      const { data: user } = await supabase
        .from('users')
        .select('id, rating')
        .eq('clerk_id', userId)
        .single()

      if (!user) {
        console.error('User not found for clerk_id:', userId)
        throw new Error('User not found in database')
      }

      console.log('Found user database ID:', user.id)

      // Add to queue
      const { error } = await supabase
        .from('battle_queue')
        .upsert({
          user_id: user.id,
          user_rating: userRating,
          joined_at: new Date().toISOString()
        }, {
          onConflict: 'user_id'
        })

      if (error) {
        console.error('Error adding to queue:', error)
        throw error
      }

      // Update user status
      await supabase
        .from('users')
        .update({ current_status: 'searching' })
        .eq('id', user.id)

      console.log('Successfully joined queue')
      return { success: true }
    } catch (error) {
      console.error('Error joining queue:', error)
      return { success: false, error }
    }
  }

  // Leave matchmaking queue
  static async leaveQueue(userId: string) {
    try {
      console.log('Leaving queue for user:', userId)
      
      const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('clerk_id', userId)
        .single()

      if (user) {
        await supabase
          .from('battle_queue')
          .delete()
          .eq('user_id', user.id)

        await supabase
          .from('users')
          .update({ current_status: 'online' })
          .eq('id', user.id)
        
        console.log('Successfully left queue')
      }

      return { success: true }
    } catch (error) {
      console.error('Error leaving queue:', error)
      return { success: false, error }
    }
  }

  // Create a new battle (accepts DATABASE IDs, not Clerk IDs)
  static async createBattle(player1DbId: string, player2DbId: string) {
    console.log('🚀 Creating battle between database IDs:', player1DbId, player2DbId)
    
    try {
      // STEP 1: Get both users
      const { data: player1, error: player1Error } = await supabase
        .from('users')
        .select('*')
        .eq('id', player1DbId)
        .single()

      if (player1Error) {
        console.error('❌ Error fetching player1:', player1Error)
        throw new Error(`Failed to fetch player1: ${player1Error.message}`)
      }

      const { data: player2, error: player2Error } = await supabase
        .from('users')
        .select('*')
        .eq('id', player2DbId)
        .single()

      if (player2Error) {
        console.error('❌ Error fetching player2:', player2Error)
        throw new Error(`Failed to fetch player2: ${player2Error.message}`)
      }

      if (!player1 || !player2) {
        console.error('❌ Players not found:', { player1DbId, player2DbId })
        throw new Error('One or both players not found in database')
      }

      console.log('✅ Found players:', player1.username, 'vs', player2.username)

      // STEP 2: Get questions (AWAIT the promise!)
      const selectedQuestions = await this.selectRandomQuestions(10) // <-- ADDED AWAIT
      console.log('📚 Selected', selectedQuestions.length, 'questions')
      
      if (!selectedQuestions || selectedQuestions.length === 0) {
        throw new Error('No questions available for battle')
      }

      // STEP 3: Prepare battle data
      const battleData = {
        player1_id: player1.id,
        player2_id: player2.id,
        status: 'waiting',
        questions: selectedQuestions,
        current_question: 0,
        scores: { player1: 0, player2: 0 },
        answers: { player1: [], player2: [] },
        time_per_question: 30,
        started_at: new Date().toISOString()
      }

      console.log('💾 Attempting to insert battle data...')

      // STEP 4: Create battle
      const { data: battle, error: battleError } = await supabase
        .from('battles')
        .insert([battleData])  // Use array insert
        .select()
        .single()

      if (battleError) {
        console.error('❌ Database error creating battle:', {
          message: battleError.message,
          details: battleError.details,
          hint: battleError.hint,
          code: battleError.code
        })
        throw battleError
      }

      console.log('✅ Battle created in database:', battle.id)

      // STEP 5: Clean up queue
      const { error: deleteError } = await supabase
        .from('battle_queue')
        .delete()
        .in('user_id', [player1.id, player2.id])

      if (deleteError) {
        console.error('⚠️ Error removing from queue:', deleteError)
      } else {
        console.log('✅ Removed players from queue')
      }

      // STEP 6: Update user status
      const { error: updateError } = await supabase
        .from('users')
        .update({ current_status: 'in_battle' })
        .in('id', [player1.id, player2.id])

      if (updateError) {
        console.error('⚠️ Error updating user status:', updateError)
      } else {
        console.log('✅ Updated user status to in_battle')
      }

      // STEP 7: Prepare response
      const player1User: User = {
        id: player1.clerk_id,
        username: player1.username,
        avatar_url: player1.avatar_url,
        rating: player1.rating,
        wins: player1.wins,
        losses: player1.losses,
        streak: player1.streak
      }

      const player2User: User = {
        id: player2.clerk_id,
        username: player2.username,
        avatar_url: player2.avatar_url,
        rating: player2.rating,
        wins: player2.wins,
        losses: player2.losses,
        streak: player2.streak
      }

      const battleResponse: Battle = {
        id: battle.id,
        player1: player1User,
        player2: player2User,
        status: battle.status as BattleStatus,
        questions: battle.questions,
        currentQuestionIndex: battle.current_question,
        scores: battle.scores,
        answers: battle.answers,
        timeRemaining: battle.time_per_question,
        startedAt: battle.started_at ? new Date(battle.started_at) : undefined,
        finishedAt: battle.finished_at ? new Date(battle.finished_at) : undefined
      }
      
      console.log('✅ Battle created successfully:', battle.id);
      console.log('📋 Battle details:', {
      player1: player1User.username,
      player2: player2User.username,
      questions: selectedQuestions.length,
      status: battle.status
    });

      console.log('🎉 Battle response prepared successfully')
      return { 
        success: true, 
        battle: battleResponse 
      }
    } catch (error: any) {
      console.error('💥 CRITICAL Error creating battle:', {error: error.message, stack: error.stack, player1DbId, player2DbId});
      return { 
        success: false, 
        error: error?.message || 'Unknown error creating battle' 
      }
    }
  }

  // Submit answer
  static async submitAnswer(
    battleId: string,
    userId: string,
    questionIndex: number,
    selectedOption: number,
    responseTime: number
  ) {
    try {
      const { data: battle } = await supabase
        .from('battles')
        .select('*')
        .eq('id', battleId)
        .single()

      if (!battle) throw new Error('Battle not found')

      const question = battle.questions[questionIndex]
      if (!question) throw new Error('Question not found')

      const isCorrect = selectedOption === question.correct_answer
      const baseScore = isCorrect ? 100 : 0
      const timeBonus = Math.max(0, 50 - Math.floor(responseTime / 1000))

      // Update scores
      const isPlayer1 = await this.isPlayer1(battleId, userId)
      const scoreKey = isPlayer1 ? 'player1' : 'player2'
      const answerKey = isPlayer1 ? 'player1' : 'player2'

      const newScores = { ...battle.scores }
      newScores[scoreKey] += baseScore + timeBonus

      const newAnswers = { ...battle.answers }
      newAnswers[answerKey] = [...newAnswers[answerKey], selectedOption]

      // Check if battle should continue or finish
      const isLastQuestion = questionIndex >= battle.questions.length - 1
      const newCurrentQuestion = isLastQuestion ? questionIndex : questionIndex + 1
      
      let newStatus = battle.status
      if (isLastQuestion) {
        // Check if both players have answered all questions
        if (newAnswers.player1.length === battle.questions.length && 
            newAnswers.player2.length === battle.questions.length) {
          newStatus = 'finished'
        }
      }

      const { error } = await supabase
        .from('battles')
        .update({
          scores: newScores,
          answers: newAnswers,
          current_question: newCurrentQuestion,
          status: newStatus,
          ...(newStatus === 'finished' && { finished_at: new Date().toISOString() })
        })
        .eq('id', battleId)

      if (error) throw error

      // Determine winner if battle is finished
      let winnerId: string | undefined
      if (newStatus === 'finished') {
        // Determine winner based on scores
        if (newScores.player1 > newScores.player2) {
          const { data: player1 } = await supabase
            .from('battles')
            .select('player1_id')
            .eq('id', battleId)
            .single()
          
          if (player1) {
            const { data: user } = await supabase
              .from('users')
              .select('clerk_id')
              .eq('id', player1.player1_id)
              .single()
            
            winnerId = user?.clerk_id
          }
        } else if (newScores.player2 > newScores.player1) {
          const { data: player2 } = await supabase
            .from('battles')
            .select('player2_id')
            .eq('id', battleId)
            .single()
          
          if (player2) {
            const { data: user } = await supabase
              .from('users')
              .select('clerk_id')
              .eq('id', player2.player2_id)
              .single()
            
            winnerId = user?.clerk_id
          }
        }
        
        // Update user stats
        if (winnerId) {
          await this.updateBattleResults(battleId, winnerId)
        }
      }

      return { 
        success: true, 
        isCorrect, 
        score: baseScore + timeBonus,
        battleFinished: newStatus === 'finished',
        winnerId
      }
    } catch (error) {
      console.error('Error submitting answer:', error)
      return { success: false, error }
    }
  }

  // Finish battle
  static async finishBattle(battleId: string, winnerId?: string) {
    try {
      const updates: any = {
        status: 'finished',
        finished_at: new Date().toISOString()
      }

      if (winnerId) {
        updates.winner_id = winnerId
        await this.updateBattleResults(battleId, winnerId)
      }

      const { error } = await supabase
        .from('battles')
        .update(updates)
        .eq('id', battleId)

      if (error) throw error

      return { success: true }
    } catch (error) {
      console.error('Error finishing battle:', error)
      return { success: false, error }
    }
  }

  // Helper: Update user stats after battle
  private static async updateBattleResults(battleId: string, winnerId: string) {
    try {
      const { data: battle } = await supabase
        .from('battles')
        .select('player1_id, player2_id, scores')
        .eq('id', battleId)
        .single()

      if (!battle) return

      // Get user IDs
      const { data: winnerUser } = await supabase
        .from('users')
        .select('id, wins, rating, streak')
        .eq('clerk_id', winnerId)
        .single()

      const loserId = battle.player1_id === winnerUser?.id ? battle.player2_id : battle.player1_id
      const { data: loserUser } = await supabase
        .from('users')
        .select('id, losses, rating')
        .eq('id', loserId)
        .single()

      if (winnerUser) {
        // Update winner stats
        await supabase
          .from('users')
          .update({
            wins: winnerUser.wins + 1,
            rating: winnerUser.rating + 25,
            streak: winnerUser.streak + 1,
            current_status: 'online',
            updated_at: new Date().toISOString()
          })
          .eq('id', winnerUser.id)
      }

      if (loserUser) {
        // Update loser stats
        await supabase
          .from('users')
          .update({
            losses: (loserUser.losses || 0) + 1,
            rating: Math.max(loserUser.rating - 15, 0),
            streak: 0,
            current_status: 'online',
            updated_at: new Date().toISOString()
          })
          .eq('id', loserUser.id)
      }
    } catch (error) {
      console.error('Error updating battle results:', error)
    }
  }

  // Select random questions from database or fallback
  private static async selectRandomQuestions(count: number): Promise<any[]> {
    try {
      // Try to get questions from database
      const { data: questions, error } = await supabase
        .from('questions')
        .select('*')
        .eq('is_active', true)
        .limit(count * 2) // Get more than needed for randomization
        .order('random()') // PostgreSQL random() function

      if (!error && questions && questions.length >= count) {
        // Return formatted questions
        return questions.slice(0, count).map(q => ({
          id: q.id,
          content: q.content,
          type: q.type,
          category: q.category,
          difficulty: q.difficulty,
          options: q.options,
          correct_answer: q.correct_answer,
          explanation: q.explanation,
          // Include optional fields if they exist
          ...(q.subcategory && { subcategory: q.subcategory }),
          ...(q.image_url && { image_url: q.image_url }),
          ...(q.second_content && { second_content: q.second_content }),
          ...(q.second_image_url && { second_image_url: q.second_image_url }),
          ...(q.tags && { tags: q.tags }),
        }))
      }

      // Fallback to sample questions if database is empty
      console.warn('Using fallback questions - database might be empty')
      return this.getFallbackQuestions().slice(0, count)
    } catch (error) {
      console.error('Error fetching questions:', error)
      return this.getFallbackQuestions().slice(0, count)
    }
  }

  // Get fallback questions
  private static getFallbackQuestions() {
    console.log('🔄 Using fallback questions')
    return [
      {
        id: '1',
        content: 'If x + 3 = 7, what is the value of x?',
        type: 'math',
        category: 'Algebra',
        difficulty: 1,
        options: ['3', '4', '5', '6'],
        correct_answer: 1,
        explanation: 'Subtract 3 from both sides: x = 7 - 3 = 4'
      },
      {
        id: '2',
        content: 'What is the capital of France?',
        type: 'verbal',
        category: 'Geography',
        difficulty: 1,
        options: ['London', 'Berlin', 'Paris', 'Madrid'],
        correct_answer: 2,
        explanation: 'Paris is the capital of France'
      },
      {
        id: '3',
        content: 'Solve: 5 × (2 + 3)',
        type: 'math',
        category: 'Arithmetic',
        difficulty: 1,
        options: ['10', '15', '20', '25'],
        correct_answer: 3,
        explanation: '5 × 5 = 25'
      }
    ]
  }

  // Check if user is player1 in battle
  private static async isPlayer1(battleId: string, userId: string) {
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_id', userId)
      .single()

    const { data: battle } = await supabase
      .from('battles')
      .select('player1_id')
      .eq('id', battleId)
      .single()

    return battle && user && battle.player1_id === user.id
  }
}