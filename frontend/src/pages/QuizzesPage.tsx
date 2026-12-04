import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useUser } from '../context/UserContext';

interface QuizQuestion {
  id: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  type: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    difficulty: 'Beginner',
    type: 'Complexity Analysis',
    prompt: 'What is the best-case time complexity of Bubble Sort when using the `swapped` early-exit flag?',
    options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'],
    correctIndex: 1,
    explanation:
      'On an already sorted array, Bubble Sort completes one full pass of n - 1 comparisons with zero swaps and terminates early in O(n) time.',
  },
  {
    id: 'q2',
    difficulty: 'Beginner',
    type: 'Predict the Next Step',
    prompt: 'Given the array [29, 10, 14, 37, 13] in Selection Sort, what happens at the end of Pass 1 (i = 0)?',
    options: [
      '29 and 10 are swapped -> [10, 29, 14, 37, 13]',
      '29 and 13 are swapped -> [13, 10, 14, 37, 29]',
      '10 and 14 are swapped -> [29, 14, 10, 37, 13]',
      'No swap occurs',
    ],
    correctIndex: 0,
    explanation:
      'Selection Sort scans [29, 10, 14, 37, 13], finds the minimum 10 at index 1, and swaps it with index 0.',
  },
  {
    id: 'q3',
    difficulty: 'Beginner',
    type: 'Preconditions',
    prompt: 'Which precondition MUST be satisfied before running Binary Search on an array?',
    options: [
      'All values must be positive integers',
      'The array must have an even length',
      'The array must be sorted',
      'The array must contain no duplicates',
    ],
    correctIndex: 2,
    explanation:
      'Binary Search relies on comparing the middle element to discard half of the search space, which is only valid when the array is sorted.',
  },
  {
    id: 'q4',
    difficulty: 'Intermediate',
    type: 'Identify Incorrect Code',
    prompt: 'In C/Java Binary Search, why is `mid = low + (high - low) / 2` preferred over `(low + high) / 2`?',
    options: [
      'It runs faster on 64-bit CPUs',
      'It prevents signed integer overflow when low + high exceeds INT_MAX',
      'It handles unsorted arrays automatically',
      'It avoids division by zero',
    ],
    correctIndex: 1,
    explanation:
      'If low and high are both large positive 32-bit integers, low + high can overflow into a negative number. Subtracting first prevents overflow.',
  },
  {
    id: 'q5',
    difficulty: 'Intermediate',
    type: 'Algorithm Selection',
    prompt: 'Which sorting algorithm guarantees O(n log n) worst-case time AND is stable?',
    options: ['Quick Sort', 'Selection Sort', 'Merge Sort', 'Insertion Sort'],
    correctIndex: 2,
    explanation:
      'Merge Sort always runs in O(n log n) time and preserves the relative order of equal elements (stable) when using `<=` during merge.',
  },
  {
    id: 'q6',
    difficulty: 'Advanced',
    type: 'Complexity & Tradeoffs',
    prompt: 'When does Lomuto-partition Quick Sort degrade to O(n²) time complexity?',
    options: [
      'When all elements are distinct and randomly shuffled',
      'When the array is already sorted or reverse-sorted and the last element is always picked as pivot',
      'When the array length is a power of 2',
      'Never; Quick Sort is always O(n log n)',
    ],
    correctIndex: 1,
    explanation:
      'Choosing the last element on an already-sorted or reverse-sorted array produces partitions of size n - 1 and 0 on every call, leading to O(n²).',
  },
];

export const QuizzesPage: React.FC = () => {
  const { quizAttempts, recordQuizAttempt } = useUser();
  const [difficulty, setDifficulty] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const visibleQuestions = QUESTIONS.filter(
    (q) => difficulty === 'All' || q.difficulty === difficulty
  );

  const score = visibleQuestions.reduce(
    (acc, q) => (answers[q.id] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleSubmit = () => {
    setSubmitted(true);
    recordQuizAttempt({
      quizTitle: `DSA Practice (${difficulty})`,
      score,
      total: visibleQuestions.length,
      difficulty,
    });
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-[#172B4D] dark:text-white">
              Practice & Quizzes
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Original questions covering complexity, step prediction, and bug identification.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setDifficulty(lvl);
                  setAnswers({});
                  setSubmitted(false);
                }}
                className={`rounded px-3 py-1.5 text-xs font-medium ${
                  difficulty === lvl
                    ? 'bg-[#172B4D] text-white dark:bg-[#2563EB]'
                    : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {submitted && (
          <div className="mt-5 flex items-center justify-between rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="text-sm font-bold text-[#172B4D] dark:text-white">
                Score: {score} / {visibleQuestions.length} (
                {Math.round((score / Math.max(1, visibleQuestions.length)) * 100)}%)
              </div>
              <div className="text-xs text-slate-500">
                Attempt saved to your learning dashboard.
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        <div className="mt-6 space-y-4">
          {visibleQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                  <span>
                    Question {idx + 1} · {q.type}
                  </span>
                  <span>{q.difficulty}</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                  {q.prompt}
                </p>

                <div className="mt-3 space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let borderClass = 'border-slate-200 dark:border-slate-800';
                    if (submitted) {
                      if (isCorrect) borderClass = 'border-[#16A34A] bg-green-50 dark:bg-green-950/30';
                      else if (isSelected && !isCorrect)
                        borderClass = 'border-[#DC2626] bg-red-50 dark:bg-red-950/30';
                    } else if (isSelected) {
                      borderClass = 'border-[#2563EB] bg-blue-50/50 dark:bg-blue-950/30';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`flex w-full items-center justify-between rounded border px-3 py-2 text-left text-xs transition-colors ${borderClass}`}
                      >
                        <span>{opt}</span>
                        {submitted && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" />
                        )}
                        {submitted && isSelected && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <p className="mt-3 rounded bg-slate-50 p-2.5 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {!submitted && (
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Submit Quiz
            </button>
          </div>
        )}

        {quizAttempts.length > 0 && (
          <div className="mt-10 rounded-md border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#172B4D] dark:text-white">
              Recent Attempt History
            </h2>
            <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {quizAttempts.slice(0, 5).map((att) => (
                <div key={att.id} className="flex items-center justify-between py-2">
                  <span>{att.quizTitle}</span>
                  <span className="font-mono font-semibold">
                    {att.score}/{att.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
