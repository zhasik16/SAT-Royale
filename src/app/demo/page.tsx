"use client";

import { useState } from "react";
import Link from "next/link";
import { Timer } from "@/components/battle/Timer";
import { QuestionDisplay } from "@/components/battle/QuestionDisplay";
import { sampleQuestions } from "../../lib/questions/sample";
import { Swords, LogIn, Trophy } from "lucide-react";

export default function DemoPage() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = sampleQuestions[currentQuestionIndex];

  const handleSelectAnswer = (index: number) => {
    if (isAnswered) return;

    setSelectedAnswer(index);
    setIsAnswered(true);

    const isCorrect = index === currentQuestion.correct_answer;
    const timeBonus = 50;
    const baseScore = isCorrect ? 100 : 0;

    setScore((prev) => prev + baseScore + timeBonus);

    setTimeout(() => {
      if (currentQuestionIndex < sampleQuestions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
        setSelectedAnswer(null);
        setIsAnswered(false);
      }
    }, 2000);
  };

  const handleTimeUp = () => {
    if (!isAnswered) {
      handleSelectAnswer(-1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">SAT Royale Demo</h1>
        <p className="text-gray-600 mb-6">
          Try a single-player demo to experience the thrill of SAT battles. Sign
          up to battle real opponents!
        </p>
        <div className="flex justify-center space-x-4 mb-8">
          <Link
            href="/sign-up"
            className="btn-primary inline-flex items-center"
          >
            <LogIn className="mr-2 h-4 w-4" />
            Sign Up for Full Access
          </Link>
          <Link
            href="/"
            className="bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg inline-flex items-center"
          >
            Back to Home
          </Link>
        </div>
      </div>

      <div className="battle-card mb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold">Demo Battle</h2>
            <p className="text-gray-600">
              Question {currentQuestionIndex + 1} of {sampleQuestions.length}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">{score}</div>
            <div className="text-sm text-gray-500">Score</div>
          </div>
        </div>

        <Timer
          initialTime={30}
          onTimeUp={handleTimeUp}
          isRunning={!isAnswered}
        />

        <div className="mt-6">
          {currentQuestion && (
            <QuestionDisplay
              question={currentQuestion}
              selectedAnswer={selectedAnswer}
              onSelectAnswer={handleSelectAnswer}
              isAnswered={isAnswered}
            />
          )}
        </div>

        <div className="mt-8 pt-6 border-t">
          <div className="text-center">
            <p className="text-gray-600 mb-4">
              This is a single-player demo. Sign up to:
            </p>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <Swords className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <div className="font-bold">1v1 Battles</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <Trophy className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                <div className="font-bold">Leaderboards</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="h-6 w-6 bg-linear-to-r from-green-500 to-teal-500 rounded-full mx-auto mb-2 flex items-center justify-center">
                  <span className="text-white text-sm font-bold">24</span>
                </div>
                <div className="font-bold">Progress Tracking</div>
              </div>
            </div>

            <Link
              href="/sign-up"
              className="btn-primary inline-block px-8 py-3"
            >
              Unlock Full Experience
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
