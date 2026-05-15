import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useParams } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

const questionsData = {
  mathematics: [
    {
      chapter: 'Calculus',
      question: 'Find the maximum value of x²e⁻ˣ',
      frequency: 'Very High',
    },
    {
      chapter: 'Algebra',
      question: 'Roots of quadratic equations',
      frequency: 'High',
    },
    {
      chapter: 'Coordinate Geometry',
      question: 'Equation of tangent to parabola',
      frequency: 'Medium',
    },
  ],

  physics: [
    {
      chapter: 'Mechanics',
      question: 'Projectile motion on inclined plane',
      frequency: 'Very High',
    },
    {
      chapter: 'Electrostatics',
      question: 'Electric field due to ring',
      frequency: 'High',
    },
    {
      chapter: 'Optics',
      question: 'Young’s double slit experiment',
      frequency: 'Medium',
    },
  ],

  chemistry: [
    {
      chapter: 'Organic Chemistry',
      question: 'SN1 vs SN2 mechanism',
      frequency: 'Very High',
    },
    {
      chapter: 'Physical Chemistry',
      question: 'Electrochemical cell calculations',
      frequency: 'High',
    },
    {
      chapter: 'Inorganic Chemistry',
      question: 'Coordination compounds',
      frequency: 'Medium',
    },
  ],
};

export default function FrequentPage() {
  const { name } = useParams();

  const questions = questionsData[name] || [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-primary" />
          Frequently Asked Questions
        </h2>

        <p className="text-muted-foreground mt-1">
          Most repeated and important JEE questions from previous years
        </p>
      </div>

      <div className="grid gap-4">
        {questions.map((q, index) => (
          <Card key={index} className="p-5">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              
              <div>
                <Badge variant="secondary" className="mb-2">
                  {q.chapter}
                </Badge>

                <h3 className="font-semibold text-base">
                  {q.question}
                </h3>
              </div>

              <Badge
                className={
                  q.frequency === 'Very High'
                    ? 'bg-red-100 text-red-700'
                    : q.frequency === 'High'
                    ? 'bg-yellow-100 text-yellow-700'
                    : 'bg-blue-100 text-blue-700'
                }
              >
                {q.frequency}
              </Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}