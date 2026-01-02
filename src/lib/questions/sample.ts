export const sampleQuestions = [
  {
    id: 'math_1',
    content: 'If 3x + 5 = 20, what is the value of x?',
    type: 'math' as const,
    category: 'Algebra',
    difficulty: 1,
    options: ['5', '6', '7', '8'],
    correct_answer: 0,
    explanation: 'Subtract 5 from both sides: 3x = 15. Divide by 3: x = 5.'
  },
  {
    id: 'math_2',
    content: 'What is the area of a circle with radius 4?',
    type: 'math' as const,
    category: 'Geometry',
    difficulty: 2,
    options: ['8π', '16π', '32π', '64π'],
    correct_answer: 1,
    explanation: 'Area = πr² = π(4)² = 16π'
  },
  {
    id: 'verbal_1',
    content: 'The author\'s tone in the passage is best described as:',
    type: 'verbal' as const,
    category: 'Reading Comprehension',
    difficulty: 2,
    options: ['critical', 'neutral', 'enthusiastic', 'dismissive'],
    correct_answer: 1,
    explanation: 'The author presents facts without obvious bias or emotion.'
  },
  {
    id: 'verbal_2',
    content: 'Choose the word that best completes the sentence: "The data was ____ enough to draw conclusions."',
    type: 'verbal' as const,
    category: 'Vocabulary',
    difficulty: 3,
    options: ['conclusive', 'inconclusive', 'ambiguous', 'vague'],
    correct_answer: 0,
    explanation: '"Conclusive" means serving to prove a case; decisive.'
  }
]