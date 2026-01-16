"use client";

import { useState, useEffect, useRef } from "react";
import { useBattle } from "@/hooks/useBattle";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Timer } from "@/components/battle/Timer";
import { QuestionDisplay } from "@/components/battle/QuestionDisplay";
import { PlayerInfo } from "@/components/battle/PlayerInfo";
import {
  Search,
  Swords,
  AlertCircle,
  LogIn,
  ArrowRight,
  Clock,
  Target,
  Users,
  X,
  Trophy,
  Flame,
} from "lucide-react";
import Link from "next/link";
import type { Battle, BattleStatus, User, Question } from "@/lib/types/battle";

export default function BattlePage() {
  const router = useRouter();
  const { isSignedIn, isLoaded, user } = useUser();

  console.log("🔍 [BattlePage] Component rendered");
  console.log("📊 [BattlePage] User state:", {
    isSignedIn,
    isLoaded,
    userId: user?.id,
    username: user?.username,
  });

  // Use the real battle hook with proper typing
  const {
    currentBattle,
    isSearching,
    queuePosition,
    battleError,
    startMatchmaking,
    cancelMatchmaking,
    submitAnswer,
    finishBattle,
    loadBattle,
  } = useBattle();

  console.log("🔍 [BattlePage] useBattle state:", {
    currentBattle: currentBattle
      ? {
          id: currentBattle.id,
          status: currentBattle.status,
          player1: currentBattle.player1?.username,
          player2: currentBattle.player2?.username,
        }
      : null,
    isSearching,
    queuePosition,
    battleError,
  });

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [answerStartTime, setAnswerStartTime] = useState<number>(0);
  const [localBattle, setLocalBattle] = useState<Battle | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);
  const hasAttemptedLoad = useRef(false);

  // Sync local state with hook state - ALWAYS RUNS
  useEffect(() => {
    if (currentBattle) {
      setLocalBattle(currentBattle);
      setIsInitialized(true);
      setIsLoading(false);
    } else if (
      !currentBattle &&
      isLoaded &&
      isSignedIn &&
      !hasAttemptedLoad.current
    ) {
      // User is signed in but no battle loaded yet
      // This is normal - user hasn't started a battle yet
      setIsInitialized(true);
      setIsLoading(false);
      hasAttemptedLoad.current = true;
    }
  }, [currentBattle, isLoaded, isSignedIn]);

  // Initialize answer timer when question changes - ALWAYS RUNS
  useEffect(() => {
    if (localBattle?.status === "active" && !isAnswered) {
      setAnswerStartTime(Date.now());
    }
  }, [localBattle?.currentQuestionIndex, localBattle?.status, isAnswered]);

  // Handle answer selection with real-time submission
  const handleSelectAnswer = async (index: number) => {
    if (isAnswered || !localBattle || localBattle.status !== "active") return;

    const responseTime = Date.now() - answerStartTime;
    setSelectedAnswer(index);
    setIsAnswered(true);

    try {
      // Submit answer to server
      const result = await submitAnswer(
        localBattle.id,
        localBattle.currentQuestionIndex,
        index,
        responseTime
      );

      // Type guard to check if result has success property
      if (!result || typeof result !== "object" || !("success" in result)) {
        throw new Error("Invalid response from server");
      }

      if (result.success) {
        // Check if it's the success response with isCorrect and score
        const successResult = result as {
          success: true;
          isCorrect: boolean;
          score: number;
          battleFinished?: boolean;
          winnerId?: string;
        };

        // If battle is finished via this answer, handle it
        if (successResult.battleFinished && successResult.winnerId) {
          if (finishBattle) {
            finishBattle(localBattle.id, successResult.winnerId);
          }
          setTimeout(() => {
            router.push(`/battle/results/${localBattle.id}`);
          }, 1500);
          return;
        }

        // Wait before moving to next question
        setTimeout(() => {
          if (
            localBattle.currentQuestionIndex <
            localBattle.questions.length - 1
          ) {
            // Reset for next question
            setSelectedAnswer(null);
            setIsAnswered(false);
            setAnswerStartTime(Date.now());
          } else {
            // This is the last question, but battle might not be finished yet
            // Wait for opponent to finish
            console.log("Last question answered, waiting for opponent...");
          }
        }, 2000);
      } else {
        // Handle error response
        const errorResult = result as { success: false; error: unknown };
        console.error("Failed to submit answer:", errorResult.error);
        setIsAnswered(false);
        setSelectedAnswer(null);

        // Show error to user if needed
        if (typeof errorResult.error === "string") {
          console.error("Submission error:", errorResult.error);
        }
      }
    } catch (error) {
      console.error("Error submitting answer:", error);
      setIsAnswered(false);
      setSelectedAnswer(null);
    }
  };

  // Handle time up
  const handleTimeUp = () => {
    if (!isAnswered && localBattle && localBattle.status === "active") {
      handleSelectAnswer(-1); // -1 means no answer selected (timeout)
    }
  };

  // Start real matchmaking
  const startRealMatchmaking = async () => {
    try {
      setLocalError(null);
      await startMatchmaking();
    } catch (error) {
      console.error("Matchmaking error:", error);
      setLocalError("Failed to start matchmaking. Please try again.");
    }
  };

  // Handle cancel matchmaking/battle
  // Handle cancel matchmaking/battle
  const handleCancel = async () => {
    try {
      await cancelMatchmaking();
      // Reset local state
      setLocalBattle(null);
      setLocalError(null);
      // isSearching will be automatically updated by the hook
    } catch (error) {
      console.error("Failed to cancel:", error);
      setLocalError("Failed to cancel. Please refresh the page.");
    }
  };

  // Show loading while Clerk is initializing
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Once Clerk is loaded, check if user is signed in
  if (!isSignedIn) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="text-center">
          <div className="inline-block p-4 bg-linear-to-br from-blue-100 to-purple-100 rounded-2xl mb-6">
            <Swords className="h-16 w-16 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Authentication Required</h1>
          <p className="text-gray-600 mb-8">
            You need to sign in to participate in SAT battles. This helps us
            track your progress, save your stats, and ensure fair competition
            for all students.
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="battle-card text-left">
              <h3 className="font-bold mb-3 flex items-center">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-blue-600 font-bold">✓</span>
                </div>
                Why Sign In?
              </h3>
              <ul className="text-gray-600 space-y-2">
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Track your progress over time
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                  Compete on global leaderboards
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                  Earn achievements & titles
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  Challenge friends & join clans
                </li>
              </ul>
            </div>

            <div className="battle-card text-left">
              <h3 className="font-bold mb-3 flex items-center">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-purple-600 font-bold">⚡</span>
                </div>
                Get Started Instantly
              </h3>
              <ul className="text-gray-600 space-y-2">
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Sign up with Google or email
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                  First 10 battles completely free
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                  No credit card required
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                  Start battling in 30 seconds
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/sign-up"
              className="btn-primary text-lg px-8 py-4 inline-flex items-center justify-center group"
            >
              <LogIn className="mr-2 h-5 w-5" />
              Sign Up & Start Battling
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/sign-in"
              className="bg-white text-gray-800 border-2 border-gray-200 hover:border-blue-300 font-bold py-4 px-8 rounded-lg text-lg transition-all inline-flex items-center justify-center"
            >
              Already have an account? Sign In
            </Link>
          </div>

          <div className="mt-8 text-sm text-gray-500">
            <p>
              SAT Royale is completely free for basic features. Premium features
              unlock at higher levels.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Matchmaking screen (waiting for opponent) - USER HAS NO BATTLE YET
  if (!localBattle && isSearching) {
    const queuePercent = queuePosition ? Math.min(queuePosition * 20, 100) : 0;

    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="text-center">
          <div className="inline-block p-4 bg-linear-to-br from-blue-100 to-purple-100 rounded-2xl mb-6">
            <Swords className="h-16 w-16 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Finding Your Opponent</h1>

          {queuePosition && queuePosition > 0 && (
            <div className="mb-6">
              <div className="text-lg font-bold text-blue-600 mb-2">
                Position in queue: #{queuePosition}
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden max-w-md mx-auto">
                <div
                  className="h-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${queuePercent}%` }}
                />
              </div>
            </div>
          )}

          <div className="mb-8">
            <div className="text-gray-600 animate-pulse">
              Searching for opponent with similar skill...
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleCancel}
              className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors inline-flex items-center justify-center"
            >
              <X className="mr-2 h-5 w-5" />
              Cancel Search
            </button>
          </div>

          {(battleError || localError) && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 max-w-md mx-auto">
              {battleError || localError}
            </div>
          )}

          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 battle-card">
              <Clock className="h-8 w-8 text-blue-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-blue-600 mb-2">30s</div>
              <div className="text-gray-600">Per Question</div>
            </div>
            <div className="text-center p-6 battle-card">
              <Target className="h-8 w-8 text-purple-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-purple-600 mb-2">10</div>
              <div className="text-gray-600">Questions</div>
            </div>
            <div className="text-center p-6 battle-card">
              <Users className="h-8 w-8 text-green-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-green-600 mb-2">
                {queuePosition ? queuePosition + 1 : "1000+"}
              </div>
              <div className="text-gray-600">In Queue</div>
            </div>
          </div>

          {/* Tips while waiting */}
          <div className="mt-8 battle-card max-w-md mx-auto">
            <h3 className="font-bold mb-3 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 text-blue-500" />
              Tips While Waiting
            </h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Matchmaking takes 10-30 seconds on average
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                You'll be matched with someone at your skill level
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                Stay on this page - browser must be open
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // Matchmaking screen (waiting for opponent) - BATTLE EXISTS BUT NO PLAYER2
  if (
    localBattle?.status === "waiting" ||
    (localBattle && !localBattle.player2)
  ) {
    const queuePercent = queuePosition ? Math.min(queuePosition * 20, 100) : 0;

    return (
      <div className="max-w-2xl mx-auto py-12">
        <div className="text-center">
          <div className="inline-block p-4 bg-linear-to-br from-blue-100 to-purple-100 rounded-2xl mb-6">
            <Swords className="h-16 w-16 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold mb-4">Ready to Battle</h1>

          <div className="mb-8">
            <div className="text-gray-600">
              Your battle is ready! Waiting for opponent to join...
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={handleCancel}
              className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors inline-flex items-center justify-center"
            >
              <X className="mr-2 h-5 w-5" />
              Cancel Battle
            </button>
          </div>

          {(battleError || localError) && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 max-w-md mx-auto">
              {battleError || localError}
            </div>
          )}

          <div className="mt-12 grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 battle-card">
              <Clock className="h-8 w-8 text-blue-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-blue-600 mb-2">30s</div>
              <div className="text-gray-600">Per Question</div>
            </div>
            <div className="text-center p-6 battle-card">
              <Target className="h-8 w-8 text-purple-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-purple-600 mb-2">10</div>
              <div className="text-gray-600">Questions</div>
            </div>
            <div className="text-center p-6 battle-card">
              <Users className="h-8 w-8 text-green-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-green-600 mb-2">1</div>
              <div className="text-gray-600">Player Connected</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active or finished battle screen
  if (
    localBattle &&
    (localBattle.status === "active" || localBattle.status === "finished")
  ) {
    const currentQuestion =
      localBattle.questions[localBattle.currentQuestionIndex];

    // Calculate accuracy safely
    const calculateAccuracy = () => {
      if (
        !localBattle.currentQuestionIndex ||
        localBattle.currentQuestionIndex === 0
      ) {
        return 0;
      }

      // Check if answers exist for the current player
      const playerAnswers = localBattle.answers.player1;
      if (!playerAnswers || playerAnswers.length === 0) {
        return 0;
      }

      let correctCount = 0;
      for (
        let i = 0;
        i < localBattle.currentQuestionIndex && i < playerAnswers.length;
        i++
      ) {
        const answer = playerAnswers[i];
        const question = localBattle.questions[i];
        if (
          question &&
          answer !== undefined &&
          answer === question.correct_answer
        ) {
          correctCount++;
        }
      }

      return Math.round(
        (correctCount / localBattle.currentQuestionIndex) * 100
      );
    };

    return (
      <div className="max-w-6xl mx-auto py-8">
        {/* Battle Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">
              {localBattle.status === "finished"
                ? "Battle Complete"
                : "SAT Battle"}
            </h1>
            <p className="text-gray-600">
              {localBattle.status === "finished"
                ? "Results are in!"
                : `Question ${localBattle.currentQuestionIndex + 1} of ${localBattle.questions.length}`}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {localBattle.scores.player1} - {localBattle.scores.player2 || 0}
            </div>
            <div className="text-sm text-gray-500">Score</div>
          </div>
        </div>

        {/* Main Battle Layout */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Current Player */}
          <div>
            <PlayerInfo
              player={localBattle.player1}
              isCurrentPlayer
              score={localBattle.scores.player1}
            />
          </div>

          {/* Center: Battle Arena */}
          <div className="lg:col-span-1 space-y-8">
            {localBattle.status === "active" && (
              <>
                {/* Timer */}
                <Timer
                  initialTime={30}
                  onTimeUp={handleTimeUp}
                  isRunning={localBattle.status === "active" && !isAnswered}
                />

                {/* Question */}
                {currentQuestion && (
                  <QuestionDisplay
                    question={currentQuestion}
                    selectedAnswer={selectedAnswer}
                    onSelectAnswer={handleSelectAnswer}
                    isAnswered={isAnswered}
                  />
                )}

                {/* Battle Controls */}
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={handleCancel}
                    className="px-6 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Surrender
                  </button>
                  <button
                    onClick={() => {
                      if (isAnswered) {
                        // Force next question (if somehow stuck)
                        setSelectedAnswer(null);
                        setIsAnswered(false);
                      }
                    }}
                    disabled={!isAnswered}
                    className={`px-6 py-2 rounded-lg transition-colors ${
                      isAnswered
                        ? "btn-primary"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    Next Question
                  </button>
                </div>
              </>
            )}

            {localBattle.status === "finished" && (
              <div className="text-center py-12">
                <div className="inline-block p-6 bg-linear-to-br from-green-100 to-teal-100 rounded-2xl mb-6">
                  <Trophy className="h-16 w-16 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-4">Battle Complete!</h2>
                <p className="text-gray-600 mb-8">
                  {localBattle.winner === localBattle.player1.id
                    ? `Congratulations ${localBattle.player1.username}! You won!`
                    : `Great effort ${localBattle.player1.username}! Better luck next time.`}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href={`/battle/results/${localBattle.id}`}
                    className="btn-primary px-6 py-3 inline-flex items-center justify-center"
                  >
                    <Trophy className="mr-2 h-5 w-5" />
                    View Detailed Results
                  </Link>
                  <Link
                    href="/battle"
                    className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors inline-flex items-center justify-center"
                  >
                    <Swords className="mr-2 h-5 w-5" />
                    Battle Again
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right: Opponent */}
          <div>
            {localBattle.player2 ? (
              <PlayerInfo
                player={localBattle.player2}
                score={localBattle.scores.player2 || 0}
              />
            ) : (
              <div className="battle-card">
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="font-bold mb-2">Waiting for Opponent</h3>
                  <p className="text-gray-600 text-sm">
                    Your opponent is joining the battle...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Battle Info */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="battle-card">
            <h3 className="font-bold mb-2 flex items-center">
              <AlertCircle className="h-4 w-4 mr-2 text-blue-500" />
              Battle Rules
            </h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• 30 seconds per question</li>
              <li>• Points for speed & accuracy</li>
              <li>• Tie goes to sudden death</li>
              <li>• Win streak bonus: +10% points</li>
            </ul>
          </div>

          <div className="battle-card">
            <h3 className="font-bold mb-2 flex items-center">
              <Target className="h-4 w-4 mr-2 text-green-500" />
              Your Performance
            </h3>
            <div className="text-sm text-gray-600">
              <div className="flex justify-between mb-1">
                <span>Current Accuracy:</span>
                <span className="font-bold">{calculateAccuracy()}%</span>
              </div>
              <div className="flex justify-between">
                <span>Questions Remaining:</span>
                <span className="font-bold">
                  {localBattle.questions.length -
                    localBattle.currentQuestionIndex}
                </span>
              </div>
            </div>
          </div>

          <div className="battle-card">
            <h3 className="font-bold mb-2 flex items-center">
              <Flame className="h-4 w-4 mr-2 text-orange-500" />
              Rewards
            </h3>
            <div className="text-sm text-gray-600">
              <div className="flex justify-between">
                <span>Win XP:</span>
                <span className="font-bold text-green-600">+150</span>
              </div>
              <div className="flex justify-between">
                <span>Current Streak:</span>
                <span className="font-bold text-orange-600">
                  ×{localBattle.player1.streak || 1}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Rating Change:</span>
                <span className="font-bold text-blue-600">
                  {localBattle.status === "finished"
                    ? localBattle.winner === localBattle.player1.id
                      ? "+25"
                      : "-15"
                    : "Pending"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Display */}
        {(battleError || localError) && (
          <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <span className="text-red-700">{battleError || localError}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  // DEFAULT STATE: User is signed in but has no active battle and is not searching
  // This is the initial state for authorized users
  return (
    <div className="max-w-2xl mx-auto py-12">
      <div className="text-center">
        <div className="inline-block p-4 bg-linear-to-br from-blue-100 to-purple-100 rounded-2xl mb-6">
          <Swords className="h-16 w-16 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold mb-4">Ready to Battle?</h1>
        <p className="text-gray-600 mb-8">
          Test your SAT skills against other students in real-time battles.
          Answer questions faster and more accurately than your opponent to win!
        </p>
        // Add this in your default state section (where "Ready to Battle?" is
        shown)
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-bold text-yellow-800 mb-2">Debug Panel</h3>
          <div className="space-y-2">
            <button
              onClick={() => {
                console.log("🔍 Manually checking battle state...");
                console.log("useBattle currentBattle:", currentBattle);
                console.log("localBattle:", localBattle);
                console.log("isSearching:", isSearching);
                if (loadBattle) {
                  console.log("🔄 Calling loadBattle()");
                  loadBattle();
                }
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm"
            >
              Check Battle State
            </button>
            <button
              onClick={() => {
                console.log("🔄 Manually refreshing page");
                window.location.reload();
              }}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm ml-2"
            >
              Refresh Page
            </button>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="text-center p-6 battle-card">
            <Clock className="h-8 w-8 text-blue-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-blue-600 mb-2">30s</div>
            <div className="text-gray-600">Per Question</div>
          </div>
          <div className="text-center p-6 battle-card">
            <Target className="h-8 w-8 text-purple-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-purple-600 mb-2">10</div>
            <div className="text-gray-600">Questions</div>
          </div>
          <div className="text-center p-6 battle-card">
            <Trophy className="h-8 w-8 text-green-600 mx-auto mb-3" />
            <div className="text-2xl font-bold text-green-600 mb-2">+25</div>
            <div className="text-gray-600">Rating per Win</div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={startRealMatchmaking}
            className="btn-primary text-lg px-10 py-4 inline-flex items-center justify-center mx-auto"
          >
            <Search className="mr-2 h-5 w-5" />
            Start Battle
          </button>
        </div>
        {(battleError || localError) && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 max-w-md mx-auto">
            {battleError || localError}
          </div>
        )}
        <div className="mt-12 battle-card max-w-md mx-auto">
          <h3 className="font-bold mb-3 flex items-center">
            <AlertCircle className="h-4 w-4 mr-2 text-blue-500" />
            How It Works
          </h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              Click "Start Battle" to enter matchmaking
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
              You'll be matched with a similar skill opponent
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
              Answer 10 SAT questions in 30 seconds each
            </li>
            <li className="flex items-center">
              <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
              Win by having higher score at the end
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
