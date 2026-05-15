import { useEffect, useMemo, useState } from 'react';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

import {
  Trophy,
  Target,
  Clock,
  TrendingUp,
  Brain,
  Flame,
  BookOpen,
} from 'lucide-react';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export default function Analytics() {

  const [results, setResults] = useState([]);

  // LIVE UPDATE
  useEffect(() => {

    const loadResults = () => {
      const saved =
        JSON.parse(
          localStorage.getItem('jee-test-results')
        ) || [];

      setResults(saved.reverse());
    };

    loadResults();

    window.addEventListener('storage', loadResults);

    return () => {
      window.removeEventListener('storage', loadResults);
    };

  }, []);

  // BASIC STATS
  const totalTests = results.length;

  const totalCorrect = results.reduce(
    (s, r) => s + (r.correct || 0),
    0
  );

  const avgAccuracy =
    totalTests > 0
      ? Math.round(
          results.reduce(
            (s, r) => s + (r.accuracy || 0),
            0
          ) / totalTests
        )
      : 0;

  const totalTime = results.reduce(
    (s, r) => s + (r.time_taken_seconds || 0),
    0
  );

  // SUBJECT ANALYSIS
  const subjectData = ['mathematics', 'physics', 'chemistry']
    .map(sub => {

      const subResults = results.filter(
        r => r.subject === sub
      );

      const avg =
        subResults.length > 0
          ? Math.round(
              subResults.reduce(
                (s, r) => s + r.accuracy,
                0
              ) / subResults.length
            )
          : 0;

      return {
        subject:
          sub.charAt(0).toUpperCase() +
          sub.slice(1),

        accuracy: avg,
      };
    });

  // WEAK SUBJECT
  const weakSubjects = [...subjectData]
    .sort((a, b) => a.accuracy - b.accuracy);

  // CHAPTER ANALYSIS
  const chapterStats = {};

  results.forEach(r => {

    if (!chapterStats[r.chapter]) {
      chapterStats[r.chapter] = {
        total: 0,
        accuracy: 0,
      };
    }

    chapterStats[r.chapter].total += 1;
    chapterStats[r.chapter].accuracy += r.accuracy;

  });

  const weakChapters = Object.entries(chapterStats)
    .map(([chapter, data]) => ({
      chapter,
      accuracy: Math.round(
        data.accuracy / data.total
      ),
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  // GRAPH DATA
  const graphData = results
    .slice()
    .reverse()
    .map((r, i) => ({
      test: `T${i + 1}`,
      accuracy: r.accuracy,
      score: r.score,
    }));

  // CONSISTENCY
  const consistency =
    results.length >= 5
      ? 'Excellent'
      : results.length >= 3
      ? 'Good'
      : results.length >= 1
      ? 'Needs Improvement'
      : 'No Activity';

  // AI ANALYSIS
  const aiSuggestion = useMemo(() => {

    if (results.length === 0) {
      return `
Take a few tests to unlock personalized AI recommendations.

The analytics system will monitor:
• Weak subjects
• Weak chapters
• Speed
• Accuracy trends
• Practice consistency
      `;
    }

    const weakest = weakSubjects[0];
    const weakChapter = weakChapters[0];

    if (avgAccuracy < 40) {

      return `
Your accuracy is currently low.

Focus Areas:
• Revise theory thoroughly
• Solve easier PYQs first
• Avoid random guessing

Priority Subject:
${weakest.subject}

Weakest Chapter:
${weakChapter?.chapter || 'N/A'}

Target:
Reach 60%+ consistency before attempting advanced tests.
      `;
    }

    if (avgAccuracy < 70) {

      return `
You are improving steadily.

Suggestions:
• Increase timed practice
• Focus on reducing silly mistakes
• Revise weak chapters daily

Weak Subject:
${weakest.subject}

Weak Chapter:
${weakChapter?.chapter || 'N/A'}

Target:
Push accuracy above 75%.
      `;
    }

    return `
Excellent performance.

You are performing at a strong JEE level.

Next Steps:
• Attempt mixed full syllabus mocks
• Improve speed under pressure
• Focus on advanced-level questions

Current Strength:
${subjectData.sort((a,b)=>b.accuracy-a.accuracy)[0]?.subject}
      `;

  }, [results]);

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>

        <h1 className="text-3xl font-bold">
          Performance Analytics
        </h1>

        <p className="text-muted-foreground">
          AI-powered progress tracking dashboard
        </p>

      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

        <Card className="p-5">
          <Target className="w-5 h-5 mb-2 text-primary" />
          <h2 className="text-2xl font-bold">
            {totalTests}
          </h2>
          <p className="text-sm text-muted-foreground">
            Tests Taken
          </p>
        </Card>

        <Card className="p-5">
          <TrendingUp className="w-5 h-5 mb-2 text-green-600" />
          <h2 className="text-2xl font-bold">
            {avgAccuracy}%
          </h2>
          <p className="text-sm text-muted-foreground">
            Average Accuracy
          </p>
        </Card>

        <Card className="p-5">
          <Trophy className="w-5 h-5 mb-2 text-yellow-500" />
          <h2 className="text-2xl font-bold">
            {totalCorrect}
          </h2>
          <p className="text-sm text-muted-foreground">
            Correct Answers
          </p>
        </Card>

        <Card className="p-5">
          <Clock className="w-5 h-5 mb-2 text-blue-500" />
          <h2 className="text-2xl font-bold">
            {Math.round(totalTime / 60)}m
          </h2>
          <p className="text-sm text-muted-foreground">
            Study Time
          </p>
        </Card>

      </div>

      {/* AI INSIGHTS */}
      <Card className="p-6 border-primary/20">

        <div className="flex items-start gap-3">

          <Brain className="w-6 h-6 text-primary mt-1" />

          <div>

            <h3 className="font-semibold mb-3">
              AI Recommendation
            </h3>

            <div className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
              {aiSuggestion}
            </div>

          </div>

        </div>

      </Card>

      {/* EXTRA INSIGHTS */}
      <div className="grid lg:grid-cols-2 gap-4">

        <Card className="p-5">

          <div className="flex items-center gap-2 mb-3">
            <Flame className="w-5 h-5 text-orange-500" />
            <h3 className="font-semibold">
              Practice Consistency
            </h3>
          </div>

          <Badge>
            {consistency}
          </Badge>

        </Card>

        <Card className="p-5">

          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold">
              Weakest Chapter
            </h3>
          </div>

          <Badge variant="secondary">
            {weakChapters[0]?.chapter || 'N/A'}
          </Badge>

        </Card>

      </div>

      {/* ACCURACY GRAPH */}
      <Card className="p-5">

        <h3 className="font-semibold mb-4">
          Accuracy Trend
        </h3>

        <ResponsiveContainer width="100%" height={300}>

          <LineChart data={graphData}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="test" />

            <YAxis domain={[0, 100]} />

            <Tooltip />

            <Line
              type="monotone"
              dataKey="accuracy"
              strokeWidth={3}
              dot={{ r: 4 }}
            />

          </LineChart>

        </ResponsiveContainer>

      </Card>

      {/* SUBJECT GRAPH */}
      <Card className="p-5">

        <h3 className="font-semibold mb-4">
          Subject-wise Accuracy
        </h3>

        <ResponsiveContainer width="100%" height={300}>

          <BarChart data={subjectData}>

            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="subject" />

            <YAxis domain={[0, 100]} />

            <Tooltip />

            <Bar
              dataKey="accuracy"
              radius={[8, 8, 0, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </Card>

      {/* RECENT TESTS */}
      <Card className="p-5">

        <h3 className="font-semibold mb-4">
          Recent Tests
        </h3>

        <div className="space-y-3">

          {results.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No tests attempted yet.
            </p>
          )}

          {results.slice(0, 10).map((r, i) => (

            <div
              key={i}
              className="flex items-center justify-between p-4 rounded-xl border"
            >

              <div>

                <p className="font-medium capitalize">
                  {r.subject}
                </p>

                <p className="text-xs text-muted-foreground">
                  {r.chapter}
                </p>

              </div>

              <div className="flex items-center gap-3">

                <Badge>
                  {r.score} pts
                </Badge>

                <Badge variant="secondary">
                  {r.accuracy}%
                </Badge>

              </div>

            </div>

          ))}

        </div>

      </Card>

    </div>
  );
}