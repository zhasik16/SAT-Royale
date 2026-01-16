import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase/client';

// GET /api/battle/status - Get user's current battle status
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    console.log('🔍 Checking battle status for user:', userId);

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get user's database ID
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id, current_status')
      .eq('clerk_id', userId)
      .single();

    if (userError || !user) {
      console.log('❌ User not found:', userId);
      return NextResponse.json({
        success: true,
        data: {
          hasActiveBattle: false,
          status: 'offline'
        }
      });
    }

    console.log('✅ Found user in database:', user.id);

    // Check if user has an active battle
    const { data: activeBattle, error: battleError } = await supabase
      .from('battles')
      .select('*')
      .or(`player1_id.eq.${user.id},player2_id.eq.${user.id}`)
      .neq('status', 'finished')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(); // Use maybeSingle instead of single

    if (battleError) {
      console.error('❌ Error fetching battle:', battleError);
    }

    if (activeBattle) {
      console.log('🎯 Active battle found:', activeBattle.id);
      console.log('📊 Battle status:', activeBattle.status);
      console.log('👥 Player1:', activeBattle.player1_id, 'Player2:', activeBattle.player2_id);
      
      // Format battle data
      const battle = await formatBattleData(activeBattle);
      
      return NextResponse.json({
        success: true,
        data: {
          hasActiveBattle: true,
          battle,
          status: activeBattle.status
        }
      });
    }

    console.log('📭 No active battle found for user');
    return NextResponse.json({
      success: true,
      data: {
        hasActiveBattle: false,
        status: user.current_status || 'offline'
      }
    });
  } catch (error: any) {
    console.error('❌ Error getting battle status:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// Helper: Format battle data
async function formatBattleData(battle: any) {
  console.log('🔍 Formatting battle:', battle.id);
  console.log('📋 Battle raw data:', {
    status: battle.status,
    current_question: battle.current_question,
    player1_answers: battle.player1_answers,
    player2_answers: battle.player2_answers,
    player1_score: battle.player1_score,
    player2_score: battle.player2_score
  });

  // Get player 1 data
  const { data: player1Data } = await supabase
    .from('users')
    .select('clerk_id, username, avatar_url, rating, wins, losses, streak')
    .eq('id', battle.player1_id)
    .maybeSingle();

  const player1 = player1Data ? {
    id: player1Data.clerk_id,
    username: player1Data.username || 'Player 1',
    avatar_url: player1Data.avatar_url,
    rating: player1Data.rating || 1000,
    wins: player1Data.wins || 0,
    losses: player1Data.losses || 0,
    streak: player1Data.streak || 0
  } : null;

  // Get player 2 data if exists
  let player2 = null;
  if (battle.player2_id) {
    const { data: player2Data } = await supabase
      .from('users')
      .select('clerk_id, username, avatar_url, rating, wins, losses, streak')
      .eq('id', battle.player2_id)
      .maybeSingle();
    
    if (player2Data) {
      player2 = {
        id: player2Data.clerk_id,
        username: player2Data.username || 'Player 2',
        avatar_url: player2Data.avatar_url,
        rating: player2Data.rating || 1000,
        wins: player2Data.wins || 0,
        losses: player2Data.losses || 0,
        streak: player2Data.streak || 0
      };
    }
  }

  // 🔴 CRITICAL FIX: Fetch actual questions from battle_questions table
  let questions: any[] = [];
  
  if (battle.questions && Array.isArray(battle.questions) && battle.questions.length > 0) {
    // If questions are stored directly in battles table
    questions = battle.questions;
    console.log('📚 Using questions from battles table:', questions.length);
  } else {
    // Try to fetch from battle_questions table
    console.log('🔍 Fetching questions from battle_questions table for battle:', battle.id);
    const { data: battleQuestions, error: questionsError } = await supabase
      .from('battle_questions')
      .select(`
        question_order,
        question:questions(*)
      `)
      .eq('battle_id', battle.id)
      .order('question_order', { ascending: true });

    if (questionsError) {
      console.error('❌ Error fetching battle questions:', questionsError);
    }

    if (battleQuestions && battleQuestions.length > 0) {
      questions = battleQuestions.map(bq => ({
        ...bq.question,
        order: bq.question_order
      }));
      console.log('📚 Fetched questions from battle_questions:', questions.length);
    } else {
      console.log('⚠️ No questions found in battle_questions table for battle:', battle.id);
      
      // Check if there are questions in the battles table (JSON column)
      if (battle.questions_data) {
        try {
          const parsedQuestions = JSON.parse(battle.questions_data);
          if (Array.isArray(parsedQuestions) && parsedQuestions.length > 0) {
            questions = parsedQuestions;
            console.log('📚 Parsed questions from questions_data column:', questions.length);
          }
        } catch (e) {
          console.error('❌ Error parsing questions_data:', e);
        }
      }
      
      // If still no questions, use fallback
      if (questions.length === 0) {
        console.log('⚠️ Using fallback questions');
        questions = getFallbackQuestions();
      }
    }
  }

  // Format answers and scores
  const answers = {
    player1: Array.isArray(battle.player1_answers) ? battle.player1_answers : [],
    player2: Array.isArray(battle.player2_answers) ? battle.player2_answers : []
  };

  const scores = {
    player1: typeof battle.player1_score === 'number' ? battle.player1_score : 0,
    player2: typeof battle.player2_score === 'number' ? battle.player2_score : 0
  };

  const formattedBattle = {
    id: battle.id,
    player1,
    player2,
    status: battle.status || 'waiting',
    questions: questions,
    currentQuestionIndex: typeof battle.current_question === 'number' ? battle.current_question : 0,
    scores: scores,
    answers: answers,
    timeRemaining: typeof battle.time_per_question === 'number' ? battle.time_per_question : 30,
    startedAt: battle.started_at,
    finishedAt: battle.finished_at
  };

  console.log('✅ Formatted battle:', {
    id: formattedBattle.id,
    status: formattedBattle.status,
    questions: formattedBattle.questions.length,
    hasPlayer1: !!formattedBattle.player1,
    hasPlayer2: !!formattedBattle.player2,
    currentQuestionIndex: formattedBattle.currentQuestionIndex
  });

  return formattedBattle;
}

// Fallback questions for testing
function getFallbackQuestions() {
  return [
    {
      id: 'fallback-1',
      question: "If 2x + 3 = 11, what is the value of x?",
      options: ["2", "3", "4", "5"],
      correct_answer: 2, // index 2 = "4"
      category: "math",
      difficulty: "medium",
      explanation: "Subtract 3 from both sides: 2x = 8, then divide by 2: x = 4"
    },
    {
      id: 'fallback-2',
      question: "Which word is most similar to 'ephemeral'?",
      options: ["Permanent", "Temporary", "Ancient", "Enduring"],
      correct_answer: 1, // index 1 = "Temporary"
      category: "reading",
      difficulty: "medium",
      explanation: "Ephemeral means lasting for a very short time, similar to temporary."
    },
    {
      id: 'fallback-3',
      question: "The author's tone in the passage is primarily:",
      options: ["Sarcastic", "Nostalgic", "Indifferent", "Critical"],
      correct_answer: 3, // index 3 = "Critical"
      category: "writing",
      difficulty: "hard",
      explanation: "The passage criticizes modern society's dependence on technology."
    },
    {
      id: 'fallback-4',
      question: "Solve for y: 3(y - 2) = 12",
      options: ["2", "4", "6", "8"],
      correct_answer: 2, // index 2 = "6"
      category: "math",
      difficulty: "medium",
      explanation: "Divide both sides by 3: y - 2 = 4, then add 2: y = 6"
    },
    {
      id: 'fallback-5',
      question: "Choose the correct sentence:",
      options: [
        "The team are playing well.",
        "The team is playing well.",
        "The team were playing well.",
        "The team am playing well."
      ],
      correct_answer: 1, // index 1 = "The team is playing well."
      category: "writing",
      difficulty: "easy",
      explanation: "'Team' is a collective noun that takes a singular verb."
    }
  ];
}