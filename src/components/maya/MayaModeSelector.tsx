import React from 'react';
import { BookOpen, Compass, CheckCircle2, Sparkles, HelpCircle } from 'lucide-react';
import { MayaMode } from '../../types/maya';

interface MayaModeSelectorProps {
  activeMode: MayaMode;
  onSelectMode: (mode: MayaMode) => void;
}

export const MayaModeSelector: React.FC<MayaModeSelectorProps> = ({
  activeMode,
  onSelectMode,
}) => {
  const modes: Array<{
    id: MayaMode;
    title: string;
    tagline: string;
    icon: React.FC<{ className?: string }>;
    accentColor: string;
    activeBg: string;
    activeBorder: string;
    description: string;
  }> = [
    {
      id: 'teach',
      title: 'Teach',
      tagline: 'Explain and teach me',
      icon: BookOpen,
      accentColor: 'text-emerald-600 dark:text-emerald-400',
      activeBg: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100',
      activeBorder: 'border-emerald-500 ring-2 ring-emerald-500/20',
      description: 'Step-by-step simple explanations, real-world examples, and foundational lessons.',
    },
    {
      id: 'mentor',
      title: 'Mentor',
      tagline: 'Guide my journey',
      icon: Compass,
      accentColor: 'text-indigo-600 dark:text-indigo-400',
      activeBg: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-100',
      activeBorder: 'border-indigo-500 ring-2 ring-indigo-500/20',
      description: 'Personalized course recommendations, 4-week roadmaps, project ideas, and career guidance.',
    },
    {
      id: 'practice',
      title: 'Practice',
      tagline: 'Test understanding',
      icon: CheckCircle2,
      accentColor: 'text-amber-600 dark:text-amber-400',
      activeBg: 'bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-100',
      activeBorder: 'border-amber-500 ring-2 ring-amber-500/20',
      description: '1-question-at-a-time quizzes, prompt engineering drills, and instant feedback.',
    },
  ];

  return (
    <div className="w-full bg-slate-50/80 dark:bg-slate-900/60 p-3 sm:p-4 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            Select Maya Learning Mode
          </span>
          <span className="text-[11px] text-slate-400">
            {activeMode === 'teach' && '👩‍🏫 Step-by-step simplified coaching'}
            {activeMode === 'mentor' && '🤝 Career roadmap & course strategy'}
            {activeMode === 'practice' && '📝 Interactive knowledge checkpoints'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {modes.map((m) => {
            const Icon = m.icon;
            const isSelected = activeMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => onSelectMode(m.id)}
                className={`relative flex items-start gap-3 p-3 rounded-xl border text-left transition-all duration-200 ${
                  isSelected
                    ? `${m.activeBg} ${m.activeBorder} shadow-sm`
                    : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-100/50 dark:hover:bg-slate-800'
                }`}
              >
                <div
                  className={`p-2 rounded-lg flex-shrink-0 ${
                    isSelected ? 'bg-white dark:bg-slate-900 shadow-sm' : 'bg-slate-100 dark:bg-slate-700/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${m.accentColor}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold truncate">{m.title} Mode</span>
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-current"></span>
                    )}
                  </div>
                  <p className="text-xs opacity-80 font-medium truncate mt-0.5">{m.tagline}</p>
                  <p className="text-[11px] opacity-60 line-clamp-1 mt-0.5 hidden lg:block">{m.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
