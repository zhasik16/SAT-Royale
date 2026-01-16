import { useState, useEffect, useCallback } from 'react';
import { useUser } from '@clerk/nextjs';
import type { Battle, BattleStatus } from '@/lib/types/battle';

export function useBattle() {
  const { user, isSignedIn } = useUser();
  const [currentBattle, setCurrentBattle] = useState<Battle | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [queuePosition, setQueuePosition] = useState<number | null>(null);
  const [battleError, setBattleError] = useState<string | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  // Load current battle status on mount
  useEffect(() => {
    if (isSignedIn && user) {
      loadBattle();
    }

    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [isSignedIn, user?.id]);

  // Poll for battle updates
  useEffect(() => {
    if (currentBattle && currentBattle.status === 'waiting') {
      console.log('⏰ [useBattle] Starting polling for waiting battle:', currentBattle.id);
      // Poll every 2 seconds for waiting battles
      const interval = setInterval(() => {
        checkBattleStatus();
      }, 2000);
      setPollingInterval(interval);
      
      return () => {
        console.log('⏰ [useBattle] Stopping polling');
        clearInterval(interval);
      };
    } else if (pollingInterval) {
      clearInterval(pollingInterval);
      setPollingInterval(null);
    }
  }, [currentBattle?.id, currentBattle?.status]);

  // Load current battle
  const loadBattle = useCallback(async () => {
    if (!user?.id) {
      console.log('❌ [useBattle] No user ID, skipping loadBattle');
      return;
    }

    try {
      console.log('🔄 [useBattle] Loading battle for user:', user.id);
      const response = await fetch(`/api/battle/status?userId=${user.id}`);
      const data = await response.json();

      console.log('📦 [useBattle] Status API response:', {
        success: data.success,
        hasActiveBattle: data.data?.hasActiveBattle,
        battle: data.data?.battle ? 'YES' : 'NO',
        status: data.data?.status
      });

      if (data.success) {
        console.log('📊 [useBattle] Response data structure:', {
          hasActiveBattle: data.data?.hasActiveBattle,
          hasBattle: !!data.data?.battle,
          battleId: data.data?.battle?.id,
          battleStatus: data.data?.battle?.status,
          battlePlayer1: data.data?.battle?.player1?.username,
          battlePlayer2: data.data?.battle?.player2?.username,
          questionsCount: data.data?.battle?.questions?.length
        });
        
        if (data.data?.hasActiveBattle && data.data?.battle) {
          console.log('🎯 [useBattle] Battle found!', {
            id: data.data.battle.id,
            status: data.data.battle.status,
            player1: data.data.battle.player1?.username,
            player2: data.data.battle.player2?.username
          });
          setCurrentBattle(data.data.battle);
          setIsSearching(data.data.battle?.status === 'waiting');
        } else {
          console.log('❌ [useBattle] No active battle found');
          setCurrentBattle(null);
          setIsSearching(false);
        }
      } else {
        console.error('❌ [useBattle] API returned error:', data.error);
        setCurrentBattle(null);
        setIsSearching(false);
      }
    } catch (error) {
      console.error('❌ [useBattle] Error loading battle:', error);
      setCurrentBattle(null);
      setIsSearching(false);
    }
  }, [user?.id]);

  // Check battle status
  const checkBattleStatus = useCallback(async () => {
    if (!user?.id) {
      console.log('❌ [useBattle] No user ID for checkBattleStatus');
      return;
    }

    if (!currentBattle) {
      console.log('❌ [useBattle] No current battle to check');
      return;
    }

    try {
      console.log('🔄 [useBattle] Checking battle status for:', user.id, 'battle:', currentBattle.id);
      const response = await fetch(`/api/battle/status?userId=${user.id}`);
      const data = await response.json();

      console.log('📊 [useBattle] Check status response:', {
        success: data.success,
        hasActiveBattle: data.data?.hasActiveBattle,
        hasBattle: !!data.data?.battle
      });

      if (data.success && data.data?.hasActiveBattle && data.data?.battle) {
        console.log('🔄 [useBattle] Battle updated:', {
          oldId: currentBattle.id,
          newId: data.data.battle.id,
          status: data.data.battle.status
        });
        setCurrentBattle(data.data.battle);
        setIsSearching(data.data.battle?.status === 'waiting');
      } else {
        console.log('📭 [useBattle] No active battle in check');
      }
    } catch (error) {
      console.error('❌ [useBattle] Error checking battle status:', error);
    }
  }, [user?.id, currentBattle]);

  // Cancel matchmaking
  const cancelMatchmaking = useCallback(async () => {
    if (!user?.id) {
      console.log('❌ [useBattle] No user ID, cannot cancel matchmaking');
      return;
    }

    try {
      console.log('⏹️ [useBattle] Cancelling matchmaking for user:', user.id);
      
      // Call API to leave queue
      const response = await fetch('/api/battle/matchmaking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'leave',
          userId: user.id
        })
      });

      const data = await response.json();

      if (!data.success) {
        console.error('❌ [useBattle] API failed to leave queue:', data.error);
        setBattleError(data.error || 'Failed to cancel matchmaking');
      } else {
        console.log('✅ [useBattle] Successfully left queue');
      }

      // Reset all states
      setIsSearching(false);
      setQueuePosition(null);
      setCurrentBattle(null);
      setBattleError(null);
      
      console.log('✅ [useBattle] Matchmaking cancelled successfully');

    } catch (error: any) {
      console.error('❌ [useBattle] Error cancelling matchmaking:', error);
      setBattleError(error.message || 'Failed to cancel matchmaking');
    }
  }, [user?.id]);

  // Start matchmaking
  const startMatchmaking = useCallback(async () => {
    if (!user?.id) {
      setBattleError('You must be signed in to battle');
      return;
    }

    try {
      console.log('🚀 [useBattle] Starting matchmaking for user:', user.id);
      setBattleError(null);
      setIsSearching(true);
      setQueuePosition(1);

      // Join matchmaking queue
      const response = await fetch('/api/battle/matchmaking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'join',
          userId: user.id,
          userRating: user.publicMetadata?.rating || 1000
        })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to join matchmaking');
      }

      console.log('✅ [useBattle] Joined matchmaking queue');

      // Start polling for battle status and queue updates
      const pollInterval = setInterval(async () => {
        try {
          console.log('🔄 [useBattle] Polling for battle status...');
          
          // Check for battle using status endpoint
          const response = await fetch(`/api/battle/status?userId=${user.id}`);
          const data = await response.json();

          console.log('📊 [useBattle] Poll response:', {
            success: data.success,
            hasActiveBattle: data.data?.hasActiveBattle,
            hasBattleData: !!data.data?.battle
          });

          if (data.success && data.data?.hasActiveBattle && data.data?.battle) {
            // Battle found! Stop polling and load battle
            console.log('🎉 [useBattle] Battle found via polling!', {
              id: data.data.battle.id,
              status: data.data.battle.status,
              player1: data.data.battle.player1?.username,
              player2: data.data.battle.player2?.username
            });
            clearInterval(pollInterval);
            setCurrentBattle(data.data.battle);
            setIsSearching(false);
            return;
          }

          // If no battle, check queue position
          if (data.success && !data.data?.hasActiveBattle) {
            // Check if still in queue
            const queueResponse = await fetch(`/api/battle/matchmaking?userId=${user.id}`);
            const queueData = await queueResponse.json();

            console.log('📊 [useBattle] Queue check response:', {
              success: queueData.success,
              isInQueue: queueData.data?.isInQueue,
              queuePosition: queueData.data?.queuePosition
            });

            if (queueData.success) {
              if (!queueData.data?.isInQueue) {
                // Not in queue anymore
                console.log('📭 [useBattle] Not in queue anymore');
                clearInterval(pollInterval);
                setIsSearching(false);
                return;
              }
              setQueuePosition(queueData.data?.queuePosition || 1);
              console.log(`📊 [useBattle] Queue position: ${queueData.data?.queuePosition}`);
            }
          }
        } catch (error) {
          console.error('❌ [useBattle] Error polling for battle:', error);
        }
      }, 2000); // Poll every 2 seconds

      // Stop polling after 2 minutes
      setTimeout(() => {
        console.log('⏰ [useBattle] Polling timeout reached (2 minutes)');
        clearInterval(pollInterval);
        if (!currentBattle) {
          console.log('⏰ [useBattle] No battle found, timing out');
          setBattleError('Matchmaking timed out. Please try again.');
          setIsSearching(false);
          cancelMatchmaking();
        }
      }, 120000);

    } catch (error: any) {
      console.error('❌ [useBattle] Error starting matchmaking:', error);
      setBattleError(error.message || 'Failed to start matchmaking');
      setIsSearching(false);
      setQueuePosition(null);
    }
  }, [user?.id, currentBattle, cancelMatchmaking]);

  // Submit answer
  const submitAnswer = useCallback(async (
    battleId: string,
    questionIndex: number,
    selectedOption: number,
    responseTime: number
  ) => {
    if (!user?.id) {
      return { success: false, error: 'User not authenticated' };
    }

    try {
      console.log('📝 [useBattle] Submitting answer:', {
        battleId,
        questionIndex,
        selectedOption,
        responseTime
      });

      const response = await fetch('/api/battle/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          battleId,
          userId: user.id,
          questionIndex,
          selectedOption,
          responseTime
        })
      });

      const data = await response.json();
      
      console.log('📝 [useBattle] Submit response:', data);
      
      if (data.success) {
        // Update local battle state
        if (currentBattle && currentBattle.id === battleId) {
          console.log('🔄 [useBattle] Updating local battle state');
          const updatedBattle = { ...currentBattle };
          
          // Add answer
          const isPlayer1 = updatedBattle.player1.id === user.id;
          const answerKey = isPlayer1 ? 'player1' : 'player2';
          updatedBattle.answers[answerKey] = [
            ...updatedBattle.answers[answerKey],
            selectedOption
          ];
          
          // Update score
          updatedBattle.scores[answerKey] += data.score;
          
          // Move to next question if not finished
          if (!data.battleFinished && questionIndex < updatedBattle.questions.length - 1) {
            updatedBattle.currentQuestionIndex = questionIndex + 1;
          }
          
          // Update status if finished
          if (data.battleFinished) {
            updatedBattle.status = 'finished';
            updatedBattle.winner = data.winnerId;
          }
          
          setCurrentBattle(updatedBattle);
          console.log('✅ [useBattle] Local battle state updated');
        }
      }
      
      return data;
    } catch (error: any) {
      console.error('❌ [useBattle] Error submitting answer:', error);
      return { success: false, error: error.message };
    }
  }, [user?.id, currentBattle]);

  // Finish battle
  const finishBattle = useCallback(async (battleId: string, winnerId?: string) => {
    try {
      console.log('🏁 [useBattle] Finishing battle:', battleId, 'winner:', winnerId);
      
      const response = await fetch('/api/battle/finish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ battleId, winnerId })
      });

      const data = await response.json();
      
      console.log('🏁 [useBattle] Finish response:', data);
      
      if (data.success && currentBattle?.id === battleId) {
        const updatedBattle = { ...currentBattle, status: 'finished' as BattleStatus };
        if (winnerId) updatedBattle.winner = winnerId;
        setCurrentBattle(updatedBattle);
        console.log('✅ [useBattle] Battle marked as finished locally');
      }
      
      return data;
    } catch (error: any) {
      console.error('❌ [useBattle] Error finishing battle:', error);
      return { success: false, error: error.message };
    }
  }, [currentBattle]);

  // Manual refresh function for debugging
  const manualRefresh = useCallback(async () => {
    console.log('🔍 [useBattle] MANUAL REFRESH TRIGGERED');
    console.log('Current state:', {
      currentBattle: currentBattle ? {
        id: currentBattle.id,
        status: currentBattle.status,
        player1: currentBattle.player1?.username,
        player2: currentBattle.player2?.username
      } : null,
      isSearching,
      queuePosition,
      battleError,
      userId: user?.id
    });
    await loadBattle();
  }, [currentBattle, isSearching, queuePosition, battleError, user?.id, loadBattle]);

  return {
    currentBattle,
    isSearching,
    queuePosition,
    battleError,
    startMatchmaking,
    cancelMatchmaking,
    submitAnswer,
    finishBattle,
    loadBattle,
    checkBattleStatus,
    manualRefresh // Add this for debugging
  };
}