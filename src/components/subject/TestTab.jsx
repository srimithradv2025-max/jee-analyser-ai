import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { ClipboardCheck, Clock, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Loader2, Play, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import TestResults from './TestResults';

const chaptersBySubject = {
  mathematics: ['Algebra', 'Calculus', 'Coordinate Geometry', 'Trigonometry', 'Vectors & 3D', 'Probability & Statistics', 'Matrices & Determinants', 'Complex Numbers', 'Sequences & Series', 'Differential Equations'],
  physics: ['Mechanics', 'Electrostatics', 'Current Electricity', 'Magnetism', 'Optics', 'Modern Physics', 'Thermodynamics', 'Waves & Sound', 'Rotational Motion', 'Gravitation'],
  chemistry: ['Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry', 'Chemical Bonding', 'Equilibrium', 'Electrochemistry', 'Solutions', 'Chemical Kinetics', 'Coordination Compounds', 'Polymers'],
};

export default function TestTab({ subject }) {
  const [testState, setTestState] = useState('setup'); // setup | running | finished
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [questionCount, setQuestionCount] = useState('10');
  const [testQuestions, setTestQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);
  const queryClient = useQueryClient();

  const chapters = chaptersBySubject[subject] || [];

  const { data: allQuestions = [], isLoading } = useQuery({
    queryKey: ['test-questions', subject],
    queryFn: () => base44.entities.Question.filter({ subject }),
  });

  const saveResult = useMutation({
    mutationFn: (data) => base44.entities.TestResult.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['test-results'] }),
  });

  useEffect(() => {
    if (testState === 'running') {
      timerRef.current = setInterval(() => setTimeElapsed(t => t + 1), 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [testState]);

  const startTest = () => {
    let pool = allQuestions;
    if (selectedChapter !== 'all') {
      pool = pool.filter(q => q.chapter === selectedChapter);
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Number(questionCount));
    if (selected.length === 0) return;
    setTestQuestions(selected);
    setAnswers({});
    setTimeElapsed(0);
    setCurrentIdx(0);
    setResult(null);
    setTestState('running');
  };

  const submitTest = () => {
    clearInterval(timerRef.current);
    let correct = 0, incorrect = 0, unattempted = 0;
    const answerDetails = testQuestions.map(q => {
      const selected = answers[q.id];
      const isCorrect = selected === q.correct_answer;
      if (!selected) { unattempted++; }
      else if (isCorrect) { correct++; }
      else { incorrect++; }
      return { question_id: q.id, selected: selected || '', correct: q.correct_answer, is_correct: isCorrect };
    });
    const score = correct * 4 - incorrect * 1;
    const res = {
      subject,
      chapter: selectedChapter === 'all' ? 'Mixed' : selectedChapter,
      total_questions: testQuestions.length,
      correct,
      incorrect,
      unattempted,
      score,
      time_taken_seconds: timeElapsed,
      answers: answerDetails,
    };
    setResult(res);
    saveResult.mutate(res);
    setTestState('finished');
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (testState === 'finished' && result) {
    return (
      <TestResults
        result={result}
        questions={testQuestions}
        answers={answers}
        onRetry={() => setTestState('setup')}
      />
    );
  }

  if (testState === 'running') {
    const q = testQuestions[currentIdx];
    return (
      <div>
        {/* Test Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="text-xs gap-1">
              <ClipboardCheck className="w-3 h-3" />
              {currentIdx + 1} / {testQuestions.length}
            </Badge>
            <Badge variant="outline" className="text-xs gap-1 font-mono">
              <Clock className="w-3 h-3" />
              {formatTime(timeElapsed)}
            </Badge>
          </div>
          <Button size="sm" variant="destructive" onClick={submitTest}>
            Submit Test
          </Button>
        </div>

        <Progress value={((currentIdx + 1) / testQuestions.length) * 100} className="mb-6 h-1.5" />

        {/* Question */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-medium text-muted-foreground">Q{currentIdx + 1}.</span>
            {q.chapter && <Badge variant="secondary" className="text-xs">{q.chapter}</Badge>}
            {q.difficulty && <Badge variant="outline" className="text-xs">{q.difficulty}</Badge>}
          </div>
          <p className="text-sm leading-relaxed mb-6">{q.question_text}</p>

          {q.options?.length > 0 && (
            <div className="space-y-2 mb-6">
              {q.options.map((opt, i) => {
                const letter = String.fromCharCode(65 + i);
                const selected = answers[q.id] === letter;
                return (
                  <button
                    key={i}
                    onClick={() => setAnswers({ ...answers, [q.id]: letter })}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-left border transition-all",
                      selected
                        ? "bg-primary/10 border-primary/30 text-foreground"
                        : "bg-secondary/30 border-transparent hover:bg-secondary hover:border"
                    )}
                  >
                    <span className={cn(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border",
                      selected ? "bg-primary text-primary-foreground border-primary" : "border"
                    )}>
                      {letter}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(i => i - 1)}
              className="gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>

            {/* Question dots */}
            <div className="hidden sm:flex gap-1 flex-wrap justify-center max-w-xs">
              {testQuestions.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentIdx(i)}
                  className={cn(
                    "w-6 h-6 rounded-full text-xs font-medium transition-all",
                    i === currentIdx ? "bg-primary text-primary-foreground" :
                    answers[testQuestions[i].id] ? "bg-primary/20 text-primary" :
                    "bg-secondary text-muted-foreground"
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            {currentIdx < testQuestions.length - 1 ? (
              <Button size="sm" onClick={() => setCurrentIdx(i => i + 1)} className="gap-1">
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button size="sm" variant="default" onClick={submitTest}>
                Submit
              </Button>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // Setup Screen
  return (
    <div className="max-w-lg mx-auto">
      <Card className="p-6">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
            <ClipboardCheck className="w-7 h-7 text-primary" />
          </div>
          <h2 className="font-heading font-bold text-lg">Start Practice Test</h2>
          <p className="text-sm text-muted-foreground mt-1">
            JEE-style marking: +4 correct, -1 incorrect
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Chapter</label>
            <Select value={selectedChapter} onValueChange={setSelectedChapter}>
              <SelectTrigger>
                <SelectValue placeholder="Select chapter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Chapters (Mixed)</SelectItem>
                {chapters.map(ch => (
                  <SelectItem key={ch} value={ch}>{ch}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Number of Questions</label>
            <Select value={questionCount} onValueChange={setQuestionCount}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5 Questions</SelectItem>
                <SelectItem value="10">10 Questions</SelectItem>
                <SelectItem value="15">15 Questions</SelectItem>
                <SelectItem value="20">20 Questions</SelectItem>
                <SelectItem value="30">30 Questions</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="text-xs text-muted-foreground mb-4 text-center">
          {allQuestions.length} questions available
          {selectedChapter !== 'all' && ` (${allQuestions.filter(q => q.chapter === selectedChapter).length} in ${selectedChapter})`}
        </div>

        <Button
          className="w-full gap-2"
          size="lg"
          onClick={startTest}
          disabled={isLoading || allQuestions.length === 0}
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          Start Test
        </Button>
      </Card>
    </div>
  );
}