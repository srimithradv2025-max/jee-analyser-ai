import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, MinusCircle, Clock, RotateCcw, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function TestResults({ result, questions, answers, onRetry }) {
  const percentage = Math.round((result.correct / result.total_questions) * 100);
  const maxScore = result.total_questions * 4;

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}m ${sec}s`;
  };

  return (
    <div>
      {/* Score Card */}
      <Card className="p-6 mb-6 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-10 h-10 text-primary" />
        </div>
        <h2 className="font-heading font-bold text-2xl mb-1">Test Complete!</h2>
        <p className="text-4xl font-bold text-primary mb-1">{result.score} / {maxScore}</p>
        <p className="text-sm text-muted-foreground">{percentage}% accuracy</p>

        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="p-3 rounded-xl bg-green-50">
            <CheckCircle2 className="w-5 h-5 text-green-600 mx-auto mb-1" />
            <p className="text-lg font-bold text-green-700">{result.correct}</p>
            <p className="text-xs text-green-600">Correct</p>
          </div>
          <div className="p-3 rounded-xl bg-red-50">
            <XCircle className="w-5 h-5 text-red-600 mx-auto mb-1" />
            <p className="text-lg font-bold text-red-700">{result.incorrect}</p>
            <p className="text-xs text-red-600">Incorrect</p>
          </div>
          <div className="p-3 rounded-xl bg-gray-50">
            <MinusCircle className="w-5 h-5 text-gray-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-gray-700">{result.unattempted}</p>
            <p className="text-xs text-gray-500">Skipped</p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-4 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          Time: {formatTime(result.time_taken_seconds)}
        </div>

        <Button onClick={onRetry} className="mt-6 gap-2">
          <RotateCcw className="w-4 h-4" />
          Take Another Test
        </Button>
      </Card>

      {/* Question Review */}
      <h3 className="font-heading font-semibold text-lg mb-4">Review Answers</h3>
      <div className="space-y-3">
        {questions.map((q, i) => {
          const selected = answers[q.id];
          const isCorrect = selected === q.correct_answer;
          const isUnanswered = !selected;
          return (
            <Card key={q.id} className="p-4">
              <div className="flex items-start gap-3">
                <div className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                  isUnanswered ? "bg-gray-100" :
                  isCorrect ? "bg-green-100" : "bg-red-100"
                )}>
                  {isUnanswered ? <MinusCircle className="w-4 h-4 text-gray-400" /> :
                   isCorrect ? <CheckCircle2 className="w-4 h-4 text-green-600" /> :
                   <XCircle className="w-4 h-4 text-red-600" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm mb-2">
                    <span className="font-medium text-muted-foreground">Q{i + 1}.</span>{' '}
                    {q.question_text}
                  </p>
                  {q.options?.map((opt, j) => {
                    const letter = String.fromCharCode(65 + j);
                    const isSelectedOpt = letter === selected;
                    const isCorrectOpt = letter === q.correct_answer;
                    return (
                      <div key={j} className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs mb-1",
                        isCorrectOpt ? "bg-green-50 text-green-800" :
                        isSelectedOpt ? "bg-red-50 text-red-800" : ""
                      )}>
                        <span className="font-medium w-4">{letter}.</span>
                        <span>{opt}</span>
                        {isCorrectOpt && <CheckCircle2 className="w-3 h-3 ml-auto text-green-600" />}
                        {isSelectedOpt && !isCorrectOpt && <XCircle className="w-3 h-3 ml-auto text-red-500" />}
                      </div>
                    );
                  })}
                  {q.explanation && (
                    <p className="mt-2 text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">
                      <span className="font-medium">Explanation:</span> {q.explanation}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}