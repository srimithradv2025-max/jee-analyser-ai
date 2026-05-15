import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import {
  Clock,
  CheckCircle2,
  XCircle,
  Trophy,
} from 'lucide-react';

const questionBank = {
  mathematics: [
    {
      chapter: 'Calculus',
      question: 'Derivative of sin(x)?',
      options: ['cos(x)', '-cos(x)', 'sin(x)', '-sin(x)'],
      answer: 'cos(x)',
    },
    {
      chapter: 'Algebra',
      question: 'Value of determinant of identity matrix?',
      options: ['0', '1', '2', '-1'],
      answer: '1',
    },
    {
      chapter: 'Coordinate Geometry',
      question: 'Equation of x-axis?',
      options: ['x=0', 'y=0', 'x=1', 'y=1'],
      answer: 'y=0',
    },
  ],

  physics: [
    {
      chapter: 'Mechanics',
      question: 'SI unit of force?',
      options: ['Joule', 'Newton', 'Pascal', 'Watt'],
      answer: 'Newton',
    },
    {
      chapter: 'Electrostatics',
      question: 'Unit of electric charge?',
      options: ['Volt', 'Ohm', 'Coulomb', 'Tesla'],
      answer: 'Coulomb',
    },
  ],

  chemistry: [
    {
      chapter: 'Organic',
      question: 'Functional group of alcohol?',
      options: ['-CHO', '-COOH', '-OH', '-NH2'],
      answer: '-OH',
    },
    {
      chapter: 'Physical',
      question: 'pH of neutral solution?',
      options: ['0', '7', '14', '1'],
      answer: '7',
    },
  ],
};

export default function TestPage() {
  const { name } = useParams();

  const allQuestions = questionBank[name] || [];

  const chapters = [...new Set(allQuestions.map(q => q.chapter))];

  const [selectedChapter, setSelectedChapter] = useState('All');
  const [questionCount, setQuestionCount] = useState(5);

  const [started, setStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});

  const filteredQuestions = useMemo(() => {
    let q = allQuestions;

    if (selectedChapter !== 'All') {
      q = q.filter(item => item.chapter === selectedChapter);
    }

    return q.slice(0, questionCount);
  }, [selectedChapter, questionCount, allQuestions]);

  const totalTime = filteredQuestions.length * 60;

  const [timeLeft, setTimeLeft] = useState(totalTime);

  useEffect(() => {
    setTimeLeft(totalTime);
  }, [totalTime]);

  useEffect(() => {
    if (!started || submitted) return;

    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [started, submitted, timeLeft]);

  const currentQuestion = filteredQuestions[current];

  const score = filteredQuestions.reduce((acc, q, i) => {
    if (!answers[i]) return acc;

    if (answers[i] === q.answer) {
      return acc + 4;
    }

    return acc - 1;
  }, 0);

  const correctCount = filteredQuestions.filter(
    (q, i) => answers[i] === q.answer
  ).length;

  const accuracy =
    filteredQuestions.length > 0
      ? Math.round((correctCount / filteredQuestions.length) * 100)
      : 0;

  function handleSubmit() {
    const previousResults =
      JSON.parse(localStorage.getItem('jee-test-results')) || [];

    const newResult = {
      id: Date.now(),
      subject: name,
      chapter: selectedChapter,
      score,
      accuracy,
      correct: correctCount,
      total_questions: filteredQuestions.length,
      time_taken_seconds: totalTime - timeLeft,
      created_date: new Date().toISOString(),
    };

    localStorage.setItem(
      'jee-test-results',
      JSON.stringify([newResult, ...previousResults])
    );

    setSubmitted(true);
  }

  if (!started) {
    return (
      <div className="space-y-6">

        <div>
          <h1 className="text-3xl font-bold">Mock Test</h1>

          <p className="text-muted-foreground">
            Configure your JEE practice test
          </p>
        </div>

        <Card className="p-6 space-y-5 max-w-xl">

          <div>
            <label className="text-sm font-medium mb-2 block">
              Select Chapter
            </label>

            <select
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="w-full border rounded-xl p-3 bg-background"
            >
              <option value="All">All Chapters</option>

              {chapters.map(ch => (
                <option key={ch}>{ch}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Number of Questions
            </label>

            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full border rounded-xl p-3 bg-background"
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
            </select>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-4 h-4" />
            Timer: {Math.floor(totalTime / 60)} minutes
          </div>

          <Button
            onClick={() => setStarted(true)}
            className="w-full"
          >
            Start Test
          </Button>

        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="space-y-6">

        <Card className="p-8 text-center">
          <Trophy className="w-14 h-14 mx-auto mb-4 text-yellow-500" />

          <h2 className="text-3xl font-bold mb-2">
            Test Completed
          </h2>

          <p className="text-muted-foreground mb-5">
            Here is your performance summary
          </p>

          <div className="flex justify-center gap-4 flex-wrap">
            <Badge className="text-sm px-4 py-2">
              Score: {score}
            </Badge>

            <Badge variant="secondary" className="text-sm px-4 py-2">
              Accuracy: {accuracy}%
            </Badge>

            <Badge variant="outline" className="text-sm px-4 py-2">
              Correct: {correctCount}/{filteredQuestions.length}
            </Badge>
          </div>
        </Card>

        <div className="space-y-4">
          {filteredQuestions.map((q, i) => {
            const isCorrect = answers[i] === q.answer;

            return (
              <Card key={i} className="p-5">
                <div className="flex items-start gap-3">

                  {isCorrect ? (
                    <CheckCircle2 className="text-green-600 w-5 h-5 mt-1" />
                  ) : (
                    <XCircle className="text-red-600 w-5 h-5 mt-1" />
                  )}

                  <div>
                    <h3 className="font-semibold mb-2">
                      Q{i + 1}. {q.question}
                    </h3>

                    <p className="text-sm">
                      Your Answer: {answers[i] || 'Not Attempted'}
                    </p>

                    <p className="text-sm text-green-600">
                      Correct Answer: {q.answer}
                    </p>
                  </div>

                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <Badge>
          Question {current + 1}/{filteredQuestions.length}
        </Badge>

        <div className="flex items-center gap-2 text-sm font-medium">
          <Clock className="w-4 h-4" />

          {Math.floor(timeLeft / 60)}:
          {String(timeLeft % 60).padStart(2, '0')}
        </div>
      </div>

      <Card className="p-6">

        <h2 className="text-xl font-semibold mb-6">
          {currentQuestion.question}
        </h2>

        <div className="space-y-3">
          {currentQuestion.options.map(option => (
            <button
              key={option}
              onClick={() =>
                setAnswers({
                  ...answers,
                  [current]: option,
                })
              }
              className={`w-full text-left p-4 rounded-xl border transition-all ${
                answers[current] === option
                  ? 'border-primary bg-primary/10'
                  : 'hover:bg-secondary'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        <div className="flex justify-between mt-6">

          <Button
            variant="outline"
            disabled={current === 0}
            onClick={() => setCurrent(c => c - 1)}
          >
            Previous
          </Button>

          {current === filteredQuestions.length - 1 ? (
            <Button onClick={handleSubmit}>
              Submit Test
            </Button>
          ) : (
            <Button onClick={() => setCurrent(c => c + 1)}>
              Next
            </Button>
          )}

        </div>

      </Card>
    </div>
  );
}