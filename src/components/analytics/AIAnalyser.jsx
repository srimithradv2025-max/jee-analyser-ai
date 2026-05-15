import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Sparkles, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function AIAnalyser({ results = [] }) {
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  const runAnalysis = async () => {
    setLoading(true);
    setAnalysis("");

    const subjectStats = ['mathematics', 'physics', 'chemistry'].map((sub) => {
      const subResults = results.filter((r) => r.subject === sub);

      if (subResults.length === 0) {
        return {
          subject: sub,
          tests: 0,
          avgAccuracy: 0,
          avgScore: 0,
          chapterBreakdown: {}
        };
      }

      const avgAcc = Math.round(
        subResults.reduce(
          (s, r) => s + (r.correct / (r.total_questions || 1)) * 100,
          0
        ) / subResults.length
      );

      const avgScore = Math.round(
        subResults.reduce((s, r) => s + (r.score || 0), 0) / subResults.length
      );

      const chapterBreakdown = {};

      subResults.forEach((r) => {
        if (r.chapter && r.chapter !== 'Mixed') {
          if (!chapterBreakdown[r.chapter]) {
            chapterBreakdown[r.chapter] = { correct: 0, total: 0 };
          }

          chapterBreakdown[r.chapter].correct += r.correct || 0;
          chapterBreakdown[r.chapter].total += r.total_questions || 0;
        }
      });

      return {
        subject: sub,
        tests: subResults.length,
        avgAccuracy: avgAcc,
        avgScore,
        chapterBreakdown
      };
    });

    const totalTests = results.length;

    const overallAcc =
      totalTests > 0
        ? Math.round(
            results.reduce(
              (s, r) => s + (r.correct / (r.total_questions || 1)) * 100,
              0
            ) / totalTests
          )
        : 0;

    const prompt = `
You are an expert JEE coach.

Total tests: ${totalTests}
Overall accuracy: ${overallAcc}%

Subject breakdown:
${subjectStats
  .map((s) => {
    if (s.tests === 0) return `- ${s.subject}: No tests taken`;

    const ch = Object.entries(s.chapterBreakdown || {})
      .map(([c, d]) => {
        const percent =
          d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
        return `  • ${c}: ${percent}%`;
      })
      .join('\n');

    return `- ${s.subject}: ${s.tests} tests, ${s.avgAccuracy}% accuracy\n${ch}`;
  })
  .join('\n')}

Recent tests:
${results
  .slice(0, 5)
  .map(
    (r, i) =>
      `Test ${i + 1}: ${r.subject} | ${r.chapter || 'Mixed'} | ${r.correct}/${r.total_questions}`
  )
  .join('\n')}
`;

    try {
      const response = await fetch("http://localhost:5000/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });

      const data = await response.json();
      setAnalysis(data.result || "No response from server");
    } catch (err) {
      setAnalysis("Error: Backend not running or API failed");
    }

    setLoading(false);
  };

  if (!results || results.length === 0) {
    return (
      <Card className="p-8 text-center border-dashed">
        <Sparkles className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
        <p>No test data available</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="p-5">
        <Button onClick={runAnalysis} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Analysing...
            </>
          ) : (
            "Analyse Progress"
          )}
        </Button>

        {analysis && (
          <div className="mt-4 prose prose-sm max-w-none">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        )}
      </div>
    </Card>
  );
}