'use client'

import { useEffect, useState, useCallback } from 'react'
import { useUser } from '@clerk/nextjs'
import { supabase } from '@/lib/supabase/client'
import { BattleService } from '@/lib/services/battleService'
import type { Battle, User } from '@/lib/types/battle'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js';

export function useBattle() {
  const { user } = useUser()
  const [currentBattle, setCurrentBattle] = useState<Battle | null>(null)
  const [isSearching, setIsSearching] = useState(false)
  const [queuePosition, setQueuePosition] = useState<number | null>(null)
  const [battleError, setBattleError] = useState<string | null>(null)
  const [currentUserDbId, setCurrentUserDbId] = useState<string | null>(null)

  // Get current user's database ID
  useEffect(() => {
    const getCurrentUserDbId = async () => {
      if (!user?.id) return
      
      try {
        const { data: dbUser } = await supabase
          .from('users')
          .select('id')
          .eq('clerk_id', user.id)
          .single()
        
        if (dbUser) {
          setCurrentUserDbId(dbUser.id)
        }
      } catch (error) {
        console.error('Error getting user database ID:', error)
      }
    }
    
    getCurrentUserDbId()
  }, [user?.id])

  // Subscribe to battle updates
  useEffect(() => {
    if (!currentUserDbId) return

    const channel = supabase
      .channel(`battle-updates-${currentUserDbId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'battles',
          filter: `player1_id=eq.${currentUserDbId} OR player2_id=eq.${currentUserDbId}`
        },
        (payload: RealtimePostgresChangesPayload<any>) => {
          console.log('Battle update received:', payload)
          if (payload.new) {
            loadBattle(payload.new.id)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUserDbId])

  // Load a specific battle
  const loadBattle = useCallback(async (battleId: string) => {
    try {
      const { data: battleData, error } = await supabase
        .from('battles')
        .select(`
          *,
          player1:users!battles_player1_id_fkey(*),
          player2:users!battles_player2_id_fkey(*)
        `)
        .eq('id', battleId)
        .single()

      if (error) throw error

      // Transform to our Battle type
      const battle: Battle = {
        id: battleData.id,
        player1: {
          id: battleData.player1.clerk_id,
          username: battleData.player1.username,
          avatar_url: battleData.player1.avatar_url,
          rating: battleData.player1.rating,
          wins: battleData.player1.wins,
          losses: battleData.player1.losses,
          streak: battleData.player1.streak
        },
        player2: battleData.player2 ? {
          id: battleData.player2.clerk_id,
          username: battleData.player2.username,
          avatar_url: battleData.player2.avatar_url,
          rating: battleData.player2.rating,
          wins: battleData.player2.wins,
          losses: battleData.player2.losses,
          streak: battleData.player2.streak
        } : undefined,
        status: battleData.status,
        questions: battleData.questions,
        currentQuestionIndex: battleData.current_question,
        scores: battleData.scores,
        answers: battleData.answers,
        timeRemaining: battleData.time_per_question,
        winner: battleData.winner_id,
        startedAt: battleData.started_at ? new Date(battleData.started_at) : undefined,
        finishedAt: battleData.finished_at ? new Date(battleData.finished_at) : undefined
      }

      console.log('Loaded battle:', battle)
      setCurrentBattle(battle)
      setBattleError(null)
    } catch (error) {
      console.error('Error loading battle:', error)
      setBattleError('Failed to load battle')
    }
  }, [])

  // Start searching for opponent
  const startMatchmaking = useCallback(async () => {
    if (!user?.id) {
      setBattleError('You must be logged in to battle')
      return
    }

    setIsSearching(true)
    setBattleError(null)

    try {
      // Join queue
      const result = await BattleService.joinQueue(user.id, 1500)
      
      if (!result.success) {
        throw new Error('Failed to join matchmaking queue')
      }

      console.log('Joined queue successfully')

      // Get current user's database ID for queue position
      const { data: currentUser } = await supabase
        .from('users')
        .select('id')
        .eq('clerk_id', user.id)
        .single()

      if (!currentUser) {
        throw new Error('User not found in database')
      }

      // Check initial queue position
      const checkQueuePosition = async () => {
        try {
          const { data: queue } = await supabase
            .from('battle_queue')
            .select('*')
            .order('joined_at', { ascending: true })

          if (queue) {
            const pos = queue.findIndex(q => q.user_id === currentUser.id)
            setQueuePosition(pos >= 0 ? pos + 1 : null)
            console.log('Queue position:', pos + 1, 'Queue size:', queue.length)
            
            // Try to match players when there are at least 2 DIFFERENT users
            if (queue.length >= 2) {
              const player1 = queue[0]
              const player2 = queue[1]
              
              // Check that we're not trying to match with ourselves
              if (player1.user_id !== player2.user_id) {
                console.log('Found potential match:', player1.user_id, 'vs', player2.user_id)
                
                // Create battle with DATABASE IDs
                const battleResult = await BattleService.createBattle(
                  player1.user_id, // DATABASE ID
                  player2.user_id  // DATABASE ID
                )
                
                if (battleResult.success && battleResult.battle) {
                  console.log('Battle created successfully:', battleResult.battle.id)
                  // The battle will be loaded via the real-time subscription
                } else {
                  console.error('Failed to create battle:', battleResult)
                }
              }
            }
          }
        } catch (error) {
          console.error('Error checking queue:', error)
        }
      }

      // Check immediately
      await checkQueuePosition()

      // Subscribe to queue updates
      const queueChannel = supabase
        .channel(`queue-${currentUser.id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'battle_queue'
          },
          checkQueuePosition
        )
        .subscribe()

      // Store channel for cleanup
      return () => {
        supabase.removeChannel(queueChannel)
      }
    } catch (error) {
      console.error('Matchmaking error:', error)
      setBattleError('Failed to start matchmaking')
      setIsSearching(false)
    }
  }, [user?.id])

  // Cancel matchmaking
  const cancelMatchmaking = useCallback(async () => {
    if (!user?.id) return

    try {
      await BattleService.leaveQueue(user.id)
      setIsSearching(false)
      setQueuePosition(null)
      setBattleError(null)
      console.log('Cancelled matchmaking')
    } catch (error) {
      console.error('Error canceling matchmaking:', error)
      setBattleError('Failed to cancel matchmaking')
    }
  }, [user?.id])

  // Submit answer with proper typing
  const submitAnswer = useCallback(async (
    battleId: string,
    questionIndex: number,
    selectedOption: number,
    responseTime: number
  ) => {
    if (!user?.id) return { success: false, error: 'User not authenticated' }

    try {
      const result = await BattleService.submitAnswer(
        battleId,
        user.id,
        questionIndex,
        selectedOption,
        responseTime
      )

      // Ensure proper typing of the result
      if (result.success) {
        return { 
          success: true, 
          isCorrect: result.isCorrect || false, 
          score: result.score || 0,
          battleFinished: result.battleFinished || false,
          winnerId: result.winnerId
        } as const
      } else {
        return { 
          success: false, 
          error: result.error || 'Unknown error' 
        } as const
      }
    } catch (error) {
      console.error('Error submitting answer:', error)
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      } as const
    }
  }, [user?.id])

  // Finish battle
  const finishBattle = useCallback(async (battleId: string, winnerId?: string) => {
    try {
      const result = await BattleService.finishBattle(battleId, winnerId)
      return result
    } catch (error) {
      console.error('Error finishing battle:', error)
      return { success: false, error }
    }
  }, [])

  return {
    currentBattle,
    isSearching,
    queuePosition,
    battleError,
    startMatchmaking,
    cancelMatchmaking,
    submitAnswer,
    finishBattle,
    loadBattle
  }
}