"use client";

import { Question } from "../../lib/types/battle";

interface QuestionDisplayProps {
  question: Question;
  selectedAnswer: number | null;
  onSelectAnswer: (index: number) => void;
  isAnswered: boolean;
}

export function QuestionDisplay({
  question,
  selectedAnswer,
  onSelectAnswer,
  isAnswered,
}: QuestionDisplayProps) {
  const getAnswerColor = (index: number) => {
    if (!isAnswered) {
      return selectedAnswer === index
        ? "bg-blue-100 border-blue-500"
        : "bg-gray-50 hover:bg-gray-100 border-gray-200";
    }

    // After answering
    if (index === question.correct_answer) {
      return "bg-green-100 border-green-500";
    }
    if (index === selectedAnswer && index !== question.correct_answer) {
      return "bg-red-100 border-red-500";
    }
    return "bg-gray-50 border-gray-200";
  };

  return (
    <div className="space-y-6">
      {/* Question Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <span
            className={`px-3 py-1 rounded-full text-sm font-bold ${
              question.type === "math"
                ? "bg-blue-100 text-blue-700"
                : "bg-purple-100 text-purple-700"
            }`}
          >
            {question.type.toUpperCase()}
          </span>
          <span className="text-sm text-gray-500">
            {question.category} • Difficulty: {"★".repeat(question.difficulty)}
          </span>
        </div>
      </div>

      {/* Question Content */}
      <div className="bg-white rounded-xl p-6 border-2 border-gray-100">
        <h3 className="text-xl font-bold mb-6">{question.content}</h3>

        {/* Answer Options */}
        <div className="space-y-3">
          {question.options.map((option, index) => {
            const optionLabels = ["A", "B", "C", "D"];
            return (
              <button
                key={index}
                onClick={() => onSelectAnswer(index)}
                disabled={isAnswered}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${getAnswerColor(index)} 
                  ${!isAnswered ? "cursor-pointer hover:shadow-md" : "cursor-default"}`}
              >
                <div className="flex items-center">
                  <div
                    className={`w-8 h-8 flex items-center justify-center rounded-full mr-4 font-bold
                    ${selectedAnswer === index ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-700"}`}
                  >
                    {optionLabels[index]}
                  </div>
                  <span className="text-lg">{option}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Explanation (shown after answering) */}
      {isAnswered && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <h4 className="font-bold text-blue-800 mb-2">Explanation:</h4>
          <p className="text-blue-700">{question.explanation}</p>
        </div>
      )}
    </div>
  );
}
