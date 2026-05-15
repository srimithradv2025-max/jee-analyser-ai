import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { TrendingUp, BookOpen, Loader2, ChevronRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

const chaptersBySubject = {
  mathematics: [
    'Algebra', 'Calculus', 'Coordinate Geometry', 'Trigonometry', 'Vectors & 3D',
    'Probability & Statistics', 'Matrices & Determinants', 'Complex Numbers',
    'Sequences & Series', 'Differential Equations'
  ],
  physics: [
    'Mechanics', 'Electrostatics', 'Current Electricity', 'Magnetism', 'Optics',
    'Modern Physics', 'Thermodynamics', 'Waves & Sound', 'Rotational Motion',
    'Gravitation'
  ],
  chemistry: [
    'Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry',
    'Chemical Bonding', 'Equilibrium', 'Electrochemistry', 'Solutions',
    'Chemical Kinetics', 'Coordination Compounds', 'Polymers'
  ],
};

function QuestionCard({ question }) {
  const [showAnswer, setShowAnswer] = useState(false);

  const difficultyColor = {
    easy: 'bg-green-100 text-green-700',
    medium: 'bg-yellow-100 text-yellow-700',
    hard: 'bg-red-100 text-red-700',
  };

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex gap-2 flex-wrap">
          {question.difficulty && (
            <Badge className={cn("text-xs", difficultyColor[question.difficulty])}>
              {question.difficulty}
            </Badge>
          )}
          {question.year && (
            <Badge variant="outline" className="text-xs">JEE {question.year}</Badge>
          )}
          {question.frequency > 1 && (
            <Badge variant="secondary" className="text-xs gap-1">
              <TrendingUp className="w-3 h-3" />
              Asked {question.frequency}x
            </Badge>
          )}
        </div>
      </div>

      <p className="text-sm leading-relaxed mb-3">{question.question_text}</p>

      {question.options?.length > 0 && (
        <div className="space-y-1.5 mb-3">
          {question.options.map((opt, i) => {
            const letter = String.fromCharCode(65 + i);
            const isCorrect = showAnswer && letter === question.correct_answer;
            return (
              <div
                key={i}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm border transition-colors",
                  isCorrect ? "bg-green-50 border-green-200 text-green-800" : "bg-secondary/50 border-transparent"
                )}
              >
                <span className="font-medium text-muted-foreground w-5">{letter}.</span>
                <span>{opt}</span>
                {isCorrect && <CheckCircle2 className="w-4 h-4 ml-auto text-green-600" />}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="ghost"
          className="text-xs gap-1.5"
          onClick={() => setShowAnswer(!showAnswer)}
        >
          {showAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {showAnswer ? 'Hide Answer' : 'Show Answer'}
        </Button>
      </div>

      {showAnswer && question.explanation && (
        <div className="mt-3 p-3 rounded-lg bg-primary/5 border border-primary/10 text-sm">
          <span className="font-medium text-primary">Explanation:</span>{' '}
          {question.explanation}
        </div>
      )}
    </Card>
  );
}

export default function FrequentTab({ subject }) {
  const [selectedChapter, setSelectedChapter] = useState('all');
  const chapters = chaptersBySubject[subject] || [];

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ['frequent-questions', subject],
    queryFn: () => base44.entities.Question.filter({ subject, is_frequently_asked: true }),
  });

  const grouped = {};
  questions.forEach(q => {
    const ch = q.chapter || 'Uncategorized';
    if (!grouped[ch]) grouped[ch] = [];
    grouped[ch].push(q);
  });

  const chaptersToShow = selectedChapter === 'all'
    ? Object.keys(grouped).sort()
    : [selectedChapter].filter(ch => grouped[ch]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Select value={selectedChapter} onValueChange={setSelectedChapter}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder="Filter by chapter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Chapters</SelectItem>
            {chapters.map(ch => (
              <SelectItem key={ch} value={ch}>{ch}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Badge variant="secondary" className="text-xs">
          {questions.length} questions
        </Badge>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : chaptersToShow.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">No frequently asked questions yet.</p>
          <p className="text-xs text-muted-foreground/60 mt-1">Add questions from the admin panel</p>
        </div>
      ) : (
        <Accordion type="multiple" defaultValue={chaptersToShow} className="space-y-3">
          {chaptersToShow.map(chapter => (
            <AccordionItem key={chapter} value={chapter} className="border rounded-xl px-4 bg-card">
              <AccordionTrigger className="hover:no-underline py-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-left">
                    <span className="font-semibold text-sm">{chapter}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      ({grouped[chapter]?.length || 0} questions)
                    </span>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 pb-2">
                  {grouped[chapter]?.map(q => (
                    <QuestionCard key={q.id} question={q} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}