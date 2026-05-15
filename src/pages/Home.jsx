import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

import {
  Calculator,
  Atom,
  FlaskConical,
  FileText,
  TrendingUp,
  ClipboardCheck,
  ArrowRight,
  Sparkles
} from 'lucide-react';

import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const subjects = [
  {
    key: 'mathematics',
    label: 'Mathematics',
    icon: Calculator,
    gradient: 'from-blue-500 to-indigo-600',
    chapters: ['Calculus', 'Algebra', 'Coordinate Geometry', 'Trigonometry'],
  },
  {
    key: 'physics',
    label: 'Physics',
    icon: Atom,
    gradient: 'from-orange-500 to-red-500',
    chapters: ['Mechanics', 'Electrostatics', 'Optics', 'Modern Physics'],
  },
  {
    key: 'chemistry',
    label: 'Chemistry',
    icon: FlaskConical,
    gradient: 'from-green-500 to-emerald-600',
    chapters: ['Organic', 'Inorganic', 'Physical Chemistry', 'Equilibrium'],
  },
];

const features = [
  {
    icon: FileText,
    label: 'Previous Year Papers',
    desc: 'Access PYQs from 2015–2024',
  },
  {
    icon: TrendingUp,
    label: 'Frequently Asked',
    desc: 'Chapter-wise important questions',
  },
  {
    icon: ClipboardCheck,
    label: 'Practice Tests',
    desc: 'JEE-style +4/-1 scoring system',
  },
];

export default function Home() {
  return (
    <div className="space-y-12">

      {/* HERO */}
      <motion.section
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-10"
      >
        <Badge
          variant="secondary"
          className="mb-4 gap-1.5 px-4 py-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered JEE Preparation
        </Badge>

        <h1 className="font-heading text-4xl sm:text-5xl font-bold tracking-tight mb-4">
          JEE Analyser
        </h1>

        <p className="text-muted-foreground text-sm sm:text-base max-w-2xl mx-auto">
          Master JEE Main & Advanced using PYQs, frequently asked questions,
          timed mock tests, and AI-driven analytics.
        </p>
      </motion.section>

      {/* FEATURES */}
      <section className="grid sm:grid-cols-3 gap-5">
        {features.map((feature, i) => {
          const Icon = feature.icon;

          return (
            <motion.div
              key={feature.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="p-6 text-center h-full hover:shadow-md transition-all">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-5 h-5 text-primary" />
                </div>

                <h3 className="font-semibold text-sm mb-1">
                  {feature.label}
                </h3>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>
              </Card>
            </motion.div>
          );
        })}
      </section>

      {/* SUBJECTS */}
      <section>
        <h2 className="font-bold text-2xl mb-5">
          Choose a Subject
        </h2>

        <div className="grid gap-5 sm:grid-cols-3">
          {subjects.map((subject, i) => {
            const Icon = subject.icon;

            return (
              <motion.div
                key={subject.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Link to={`/subject/${subject.key}`}>
                  <Card className="overflow-hidden h-full flex flex-col hover:shadow-xl transition-all duration-300 group cursor-pointer">

                    {/* HEADER */}
                    <div className={`bg-gradient-to-r ${subject.gradient} p-6 text-white`}>
                      <Icon className="w-8 h-8 mb-3 opacity-90" />

                      <h3 className="font-bold text-xl">
                        {subject.label}
                      </h3>
                    </div>

                    {/* BODY */}
                    <div className="p-5 flex flex-col flex-1 justify-between">

                      {/* CHAPTERS */}
                      <div className="flex flex-wrap gap-2 mb-5">
                        {subject.chapters.map(chapter => (
                          <Badge
                            key={chapter}
                            variant="secondary"
                            className="text-xs"
                          >
                            {chapter}
                          </Badge>
                        ))}
                      </div>

                      {/* FOOTER */}
                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">

                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            PYQs
                          </span>

                          <span className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            FAQ
                          </span>

                          <span className="flex items-center gap-1">
                            <ClipboardCheck className="w-3 h-3" />
                            Tests
                          </span>
                        </div>

                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />

                      </div>

                    </div>

                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

    </div>
  );
}