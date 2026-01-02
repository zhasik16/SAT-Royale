"use client";

import { User as UserType } from "../../lib/types/battle";
import { Trophy, Flame, Target } from "lucide-react";

interface PlayerInfoProps {
  player: UserType;
  isCurrentPlayer?: boolean;
  score: number;
  isReady?: boolean;
}

export function PlayerInfo({
  player,
  isCurrentPlayer,
  score,
  isReady,
}: PlayerInfoProps) {
  return (
    <div
      className={`battle-card ${isCurrentPlayer ? "ring-2 ring-blue-500" : ""}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-linear-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
            {player.username?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <h3 className="font-bold text-lg">{player.username}</h3>
            <p className="text-sm text-gray-500">Rating: {player.rating}</p>
          </div>
        </div>

        {isReady && (
          <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold">
            Ready
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-4 text-center">
        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <Trophy className="h-4 w-4 text-yellow-500" />
          </div>
          <div className="text-2xl font-bold">{score}</div>
          <div className="text-xs text-gray-500">Score</div>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <Target className="h-4 w-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold">{player.wins}</div>
          <div className="text-xs text-gray-500">Wins</div>
        </div>

        <div className="bg-gray-50 p-3 rounded-lg">
          <div className="flex items-center justify-center mb-1">
            <Flame className="h-4 w-4 text-orange-500" />
          </div>
          <div className="text-2xl font-bold">{player.streak}</div>
          <div className="text-xs text-gray-500">Streak</div>
        </div>
      </div>
    </div>
  );
}
