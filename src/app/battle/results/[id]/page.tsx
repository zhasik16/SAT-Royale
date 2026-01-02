"use client";

import { useParams, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import type { BattleResult } from "../../../../lib/types/battle";
import {
  Trophy,
  Crown,
  Zap,
  Target,
  ArrowRight,
  Share2,
  Repeat,
  Award,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";

export default function BattleResultsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useUser();
  const [result, setResult] = useState<BattleResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [userIsWinner, setUserIsWinner] = useState(false);

  useEffect(() => {
    loadBattleResult();
  }, [params.id]);

  const loadBattleResult = async () => {
    try {
      const { data: battle, error } = await supabase
        .from("battles")
        .select(
          `
          *,
          player1:users!battles_player1_id_fkey(id, username, rating, wins, losses, streak),
          player2:users!battles_player2_fkey(id, username, rating, wins, losses, streak)
        `
        )
        .eq("id", params.id)
        .single();

      if (error) throw error;

      const battleResult: BattleResult = {
        id: battle.id,
        player1: {
          id: battle.player1.id,
          username: battle.player1.username,
          rating: battle.player1.rating,
          wins: battle.player1.wins || 0,
          losses: battle.player1.losses || 0,
          streak: battle.player1.streak || 0,
        },
        player2: {
          id: battle.player2.id,
          username: battle.player2.username,
          rating: battle.player2.rating,
          wins: battle.player2.wins || 0,
          losses: battle.player2.losses || 0,
          streak: battle.player2.streak || 0,
        },
        scores: battle.scores,
        winner: battle.winner_id,
        startedAt: new Date(battle.started_at),
        finishedAt: new Date(battle.finished_at),
      };

      setResult(battleResult);

      // Check if current user is winner
      if (user?.id) {
        const { data: userData } = await supabase
          .from("users")
          .select("id")
          .eq("clerk_id", user.id)
          .single();

        if (userData && userData.id === battle.winner_id) {
          setUserIsWinner(true);
        }
      }

      setLoading(false);
    } catch (error) {
      console.error("Error loading battle result:", error);
      setLoading(false);
    }
  };

  const shareResults = () => {
    if (result) {
      const text = `I just ${userIsWinner ? "won" : "played"} a SAT battle on SAT Royale! Score: ${result.scores.player1}-${result.scores.player2}`;
      navigator.clipboard.writeText(text);
      alert("Results copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading battle results...</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">Battle Not Found</h1>
        <p className="text-gray-600 mb-8">
          The battle results you're looking for don't exist.
        </p>
        <Link href="/battle" className="btn-primary inline-flex items-center">
          <ArrowRight className="mr-2 h-4 w-4" />
          Start New Battle
        </Link>
      </div>
    );
  }

  const isPlayer1Winner = result.winner === result.player1.id;
  const duration = Math.floor(
    (result.finishedAt.getTime() - result.startedAt.getTime()) / 1000 / 60
  );

  return (
    <div className="max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div
          className={`inline-block p-4 rounded-2xl mb-6 ${
            userIsWinner
              ? "bg-linear-to-br from-yellow-100 to-orange-100"
              : "bg-linear-to-br from-blue-100 to-purple-100"
          }`}
        >
          {userIsWinner ? (
            <Crown className="h-16 w-16 text-yellow-600" />
          ) : (
            <Trophy className="h-16 w-16 text-blue-600" />
          )}
        </div>
        <h1 className="text-4xl font-bold mb-4">
          {userIsWinner ? "Victory!" : "Battle Complete"}
        </h1>
        <p className="text-gray-600 mb-8">
          {userIsWinner
            ? "Congratulations on your win! Your rating has increased."
            : "Great battle! Analyze your performance to improve next time."}
        </p>
      </div>

      {/* Score Summary */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <div className="battle-card text-center">
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-2">
              {result.player1.username}
            </h3>
            <div
              className={`text-5xl font-bold ${
                isPlayer1Winner ? "text-green-600" : "text-gray-600"
              }`}
            >
              {result.scores.player1}
            </div>
            {isPlayer1Winner && (
              <div className="inline-flex items-center mt-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                <Crown className="h-3 w-3 mr-1" />
                Winner
              </div>
            )}
          </div>
          <div className="text-sm text-gray-500">
            Rating: {result.player1.rating} ({isPlayer1Winner ? "+25" : "-15"})
          </div>
        </div>

        <div className="battle-card text-center">
          <div className="mb-6">
            <h3 className="text-xl font-bold mb-2">
              {result.player2.username}
            </h3>
            <div
              className={`text-5xl font-bold ${
                !isPlayer1Winner ? "text-green-600" : "text-gray-600"
              }`}
            >
              {result.scores.player2}
            </div>
            {!isPlayer1Winner && (
              <div className="inline-flex items-center mt-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-bold">
                <Crown className="h-3 w-3 mr-1" />
                Winner
              </div>
            )}
          </div>
          <div className="text-sm text-gray-500">
            Rating: {result.player2.rating} ({!isPlayer1Winner ? "+25" : "-15"})
          </div>
        </div>
      </div>

      {/* Battle Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <div className="battle-card text-center">
          <div className="p-3 bg-blue-100 rounded-lg inline-block mb-4">
            <Zap className="h-6 w-6 text-blue-600" />
          </div>
          <div className="text-2xl font-bold mb-1">{duration} min</div>
          <div className="text-sm text-gray-500">Battle Duration</div>
        </div>

        <div className="battle-card text-center">
          <div className="p-3 bg-purple-100 rounded-lg inline-block mb-4">
            <Target className="h-6 w-6 text-purple-600" />
          </div>
          <div className="text-2xl font-bold mb-1">
            {Math.max(result.scores.player1, result.scores.player2)}
          </div>
          <div className="text-sm text-gray-500">High Score</div>
        </div>

        <div className="battle-card text-center">
          <div className="p-3 bg-green-100 rounded-lg inline-block mb-4">
            <TrendingUp className="h-6 w-6 text-green-600" />
          </div>
          <div className="text-2xl font-bold mb-1">
            {Math.abs(result.scores.player1 - result.scores.player2)}
          </div>
          <div className="text-sm text-gray-500">Point Difference</div>
        </div>
      </div>

      {/* Actions */}
      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <button
          onClick={shareResults}
          className="battle-card text-center hover:shadow-xl transition-shadow group"
        >
          <div className="p-3 bg-blue-100 rounded-lg inline-block mb-4 group-hover:scale-110 transition-transform">
            <Share2 className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="font-bold mb-2">Share Results</h3>
          <p className="text-sm text-gray-500">Share with friends</p>
        </button>

        <Link
          href="/battle"
          className="battle-card text-center hover:shadow-xl transition-shadow group"
        >
          <div className="p-3 bg-purple-100 rounded-lg inline-block mb-4 group-hover:scale-110 transition-transform">
            <Repeat className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="font-bold mb-2">Rematch</h3>
          <p className="text-sm text-gray-500">Challenge again</p>
        </Link>

        <Link
          href="/dashboard"
          className="battle-card text-center hover:shadow-xl transition-shadow group"
        >
          <div className="p-3 bg-green-100 rounded-lg inline-block mb-4 group-hover:scale-110 transition-transform">
            <BarChart3 className="h-6 w-6 text-green-600" />
          </div>
          <h3 className="font-bold mb-2">Dashboard</h3>
          <p className="text-sm text-gray-500">View stats</p>
        </Link>
      </div>

      {/* CTA */}
      <div className="text-center">
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
          <Link
            href="/battle"
            className="btn-primary text-lg px-8 py-4 inline-flex items-center justify-center group"
          >
            <Repeat className="mr-2 h-5 w-5" />
            Battle Again
            <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/leaderboard"
            className="bg-white text-gray-800 border-2 border-gray-200 hover:border-purple-300 font-bold py-4 px-8 rounded-lg text-lg transition-all inline-flex items-center justify-center"
          >
            <Trophy className="mr-2 h-5 w-5" />
            View Leaderboard
          </Link>
        </div>
        <p className="text-sm text-gray-500">
          Your rating has been updated. Keep battling to climb higher!
        </p>
      </div>
    </div>
  );
}
