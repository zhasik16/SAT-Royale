import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';
import { BattleService } from '@/lib/services/battleService';

// Store matchmaking state
let isMatchmakingRunning = false;

// POST /api/battle/matchmaking - Join or leave matchmaking
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, userId, userRating = 1000 } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    if (action === 'join') {
      console.log(`User ${userId} joining matchmaking with rating ${userRating}`);
      
      // Join queue using BattleService
      const result = await BattleService.joinQueue(userId, userRating);
      
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error || 'Failed to join queue' },
          { status: 500 }
        );
      }

      // Start matchmaking process if not already running
      if (!isMatchmakingRunning) {
        startContinuousMatchmaking();
      }

      return NextResponse.json({
        success: true,
        message: 'Joined matchmaking queue',
        queuePosition: await getQueuePosition(userId)
      });

    } else if (action === 'leave') {
      console.log(`User ${userId} leaving matchmaking`);
      
      const result = await BattleService.leaveQueue(userId);
      
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error || 'Failed to leave queue' },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Left matchmaking queue'
      });

    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid action. Use "join" or "leave"' },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error('Error in matchmaking API:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

// GET /api/battle/matchmaking - Get queue status
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    const queuePosition = await getQueuePosition(userId);
    const queueSize = await getQueueSize();
    const hasActiveBattle = await checkActiveBattle(userId);

    return NextResponse.json({
      success: true,
      data: {
        isInQueue: queuePosition > 0 && !hasActiveBattle,
        queuePosition,
        queueSize,
        hasActiveBattle,
        estimatedWaitTime: queuePosition * 10 // 10 seconds per position
      }
    });
  } catch (error: any) {
    console.error('Error getting queue status:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// Start continuous matchmaking
function startContinuousMatchmaking() {
  if (isMatchmakingRunning) return;
  
  isMatchmakingRunning = true;
  console.log('🚀 Starting continuous matchmaking...');
  
  const matchmakingInterval = setInterval(async () => {
    try {
      // Get queue size properly
      const { count: queueCount, error: countError } = await supabase
        .from('battle_queue')
        .select('*', { count: 'exact', head: true });

      if (countError) {
        console.error('Error getting queue count:', countError);
        return;
      }

      const queueSize = queueCount || 0;
      
      if (queueSize < 2) {
        // If queue is empty, stop matchmaking
        const { data: activeQueue, error: queueError } = await supabase
          .from('battle_queue')
          .select('*')
          .limit(1);
        
        if (queueError) {
          console.error('Error checking active queue:', queueError);
          return;
        }
        
        if (!activeQueue || activeQueue.length === 0) {
          console.log('📭 Queue empty, stopping matchmaking');
          clearInterval(matchmakingInterval);
          isMatchmakingRunning = false;
          return;
        }
        
        console.log(`⏳ Waiting for more players... (${queueSize}/2)`);
        return;
      }

      await tryMatchmaking();
    } catch (error) {
      console.error('❌ Error in matchmaking loop:', error);
    }
  }, 5000); // Check every 5 seconds

  // Stop after 10 minutes
  setTimeout(() => {
    clearInterval(matchmakingInterval);
    isMatchmakingRunning = false;
    console.log('⏰ Matchmaking stopped after 10 minutes');
  }, 10 * 60 * 1000);
}

// Helper: Check if user has active battle
async function checkActiveBattle(userId: string): Promise<boolean> {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_id', userId)
      .single();

    if (!user) return false;

    const { data: battle } = await supabase
      .from('battles')
      .select('id')
      .or(`player1_id.eq.${user.id},player2_id.eq.${user.id}`)
      .neq('status', 'finished')
      .limit(1);

    return !!battle && battle.length > 0;
  } catch (error) {
    console.error('Error checking active battle:', error);
    return false;
  }
}

// Helper: Get user's position in queue
async function getQueuePosition(userId: string): Promise<number> {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_id', userId)
      .single();

    if (!user) return 0;

    const { data: queue } = await supabase
      .from('battle_queue')
      .select('user_id, joined_at')
      .order('joined_at', { ascending: true });

    if (!queue) return 0;

    const position = queue.findIndex(item => item.user_id === user.id);
    return position >= 0 ? position + 1 : 0;
  } catch (error) {
    console.error('Error getting queue position:', error);
    return 0;
  }
}

// Helper: Get queue size
async function getQueueSize(): Promise<number> {
  try {
    const { count } = await supabase
      .from('battle_queue')
      .select('*', { count: 'exact', head: true });

    return count || 0;
  } catch (error) {
    console.error('Error getting queue size:', error);
    return 0;
  }
}

// Helper: Try to match users
async function tryMatchmaking() {
  try {
    console.log('🔄 Running matchmaking...');

    const { data: queue, error } = await supabase
      .from('battle_queue')
      .select(`
        user_id,
        user_rating,
        users!inner (
          id,
          username,
          rating
        )
      `)
      .order('user_rating')
      .order('joined_at', { ascending: true })
      .limit(10);

    if (error) {
      console.error('Error fetching queue:', error);
      return;
    }

    if (!queue || queue.length < 2) {
      console.log('⚠️ Not enough players for matchmaking');
      return;
    }

    console.log(`📊 Found ${queue.length} players in queue`);

    // Create an array to track matched users
    const matchedUsers: string[] = [];

    for (let i = 0; i < queue.length - 1; i++) {
      if (matchedUsers.includes(queue[i].user_id)) continue;
      
      const player1 = queue[i];
      const player1User = player1.users?.[0]; // Use optional chaining
      
      for (let j = i + 1; j < queue.length; j++) {
        if (matchedUsers.includes(queue[j].user_id)) continue;
        
        const player2 = queue[j];
        const player2User = player2.users?.[0]; // Use optional chaining
        
        // Check if ratings are within acceptable range
        const ratingDiff = Math.abs(player1.user_rating - player2.user_rating);
        
        if (ratingDiff <= 300) { // Wider range for faster matching
          console.log(`🎯 Match found: ${player1User?.username || player1.user_id} vs ${player2User?.username || player2.user_id}`);
          
          // Create battle
          const battleResult = await BattleService.createBattle(
            player1.user_id,
            player2.user_id
          );

          if (battleResult.success && battleResult.battle) {
            console.log(`✅ Battle created: ${battleResult.battle.id}`);
            
            // Add to matched users
            matchedUsers.push(player1.user_id, player2.user_id);
            
            // Remove from queue
            await supabase
              .from('battle_queue')
              .delete()
              .in('user_id', [player1.user_id, player2.user_id]);
            
            break; // Move to next player
          } else {
            console.error('❌ Failed to create battle:', battleResult.error);
          }
        }
      }
    }

    if (matchedUsers.length === 0) {
      console.log('🔁 No suitable matches found this cycle');
    }
  } catch (error) {
    console.error('❌ Error in matchmaking:', error);
  }
}