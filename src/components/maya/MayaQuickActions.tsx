import React from 'react';
import {
  BookOpen,
  Compass,
  HelpCircle,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  Zap,
} from 'lucide-react';
import { MayaMode } from '../../types/maya';

interface MayaQuickActionsProps {
  onTriggerAction: (prompt: string, targetMode?: MayaMode) => void;
  onOpenRoadmapModal: () => void;
  hasLessonContext: boolean;
  lessonTitle?: string;
}

export const MayaQuickActions: React.FC<MayaQuickActionsProps> = ({
  onTriggerAction,
  onOpenRoadmapModal,
  hasLessonContext,
  lessonTitle,
}) => {
  const actions = [
    {
      id: 'explain-lesson',
      title: hasLessonContext ? 'Explain Current Lesson' : 'Explain My Lesson',
      subtitle: hasLessonContext
        ? `Step-by-step breakdown of "${lessonTitle}"`
        : 'Break down any AI topic simply with examples',
      icon: BookOpen,
      mode: 'teach' as MayaMode,
      color: 'from-emerald-500/10 to-teal-500/10 border-emerald-500/20 hover:border-emerald-500/40 text-emerald-700 dark:text-emerald-300',
      iconColor: 'text-emerald-600 dark:text-emerald-400',
      action: () => {
        if (hasLessonContext && lessonTitle) {
          onTriggerAction(`Please explain the lesson "${lessonTitle}" in simple step-by-step terms with a practical real-world example.`, 'teach');
        } else {
          onTriggerAction('Please explain how Large Language Models like GPT-4 and Gemini work in simple terms with a real-world example.', 'teach');
        }
      },
    },
    {
      id: 'learning-plan',
      title: 'Create Learning Plan',
      subtitle: 'Build a personalized 4-week structured AI roadmap',
      icon: Compass,
      mode: 'mentor' as MayaMode,
      color: 'from-indigo-500/10 to-purple-500/10 border-indigo-500/20 hover:border-indigo-500/40 text-indigo-700 dark:text-indigo-300',
      iconColor: 'text-indigo-600 dark:text-indigo-400',
      action: onOpenRoadmapModal,
    },
    {
      id: 'practice-quiz',
      title: 'Practice with Quiz',
      subtitle: 'Test your understanding with 1-by-1 quiz questions',
      icon: CheckCircle2,
      mode: 'practice' as MayaMode,
      color: 'from-amber-500/10 to-orange-500/10 border-amber-500/20 hover:border-amber-500/40 text-amber-700 dark:text-amber-300',
      iconColor: 'text-amber-600 dark:text-amber-400',
      action: () => {
        onTriggerAction('I am ready for a practice question! Please test my understanding with a multiple-choice question.', 'practice');
      },
    },
    {
      id: 'recommend-course',
      title: 'Recommend Next Course',
      subtitle: 'Discover the next skill to level up your career',
      icon: GraduationCap,
      mode: 'mentor' as MayaMode,
      color: 'from-blue-500/10 to-cyan-500/10 border-blue-500/20 hover:border-blue-500/40 text-blue-700 dark:text-blue-300',
      iconColor: 'text-blue-600 dark:text-blue-400',
      action: () => {
        onTriggerAction('Which course in Unovia AI Academy should I study next to boost my practical AI skillset and career?', 'mentor');
      },
    },
    {
      id: 'improve-prompt',
      title: 'Improve My Prompt',
      subtitle: 'Turn a basic prompt into a high-yield master prompt',
      icon: Zap,
      mode: 'teach' as MayaMode,
      color: 'from-violet-500/10 to-fuchsia-500/10 border-violet-500/20 hover:border-violet-500/40 text-violet-700 dark:text-violet-300',
      iconColor: 'text-violet-600 dark:text-violet-400',
      action: () => {
        onTriggerAction('How can I structure a high-performing Master Prompt using the RCTF (Role, Context, Task, Format) framework?', 'teach');
      },
    },
    {
      id: 'ask-question',
      title: 'Ask Anything About AI',
      subtitle: 'Clarify any doubt, tool, or concept with zero judgment',
      icon: HelpCircle,
      mode: 'teach' as MayaMode,
      color: 'from-rose-500/10 to-pink-500/10 border-rose-500/20 hover:border-rose-500/40 text-rose-700 dark:text-rose-300',
      iconColor: 'text-rose-600 dark:text-rose-400',
      action: () => {
        onTriggerAction('What is the difference between AI Automation (Make/Zapier) and building custom AI Agents with LLMs?', 'teach');
      },
    },
  ];

  return (
    <div className="py-3 px-2">
      <div className="flex items-center gap-1.5 mb-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
        <span>Quick Starter Activities</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              onClick={act.action}
              className={`flex items-start gap-3 p-3 rounded-xl border bg-gradient-to-br ${act.color} text-left transition-all duration-150 hover:shadow-sm hover:scale-[1.01] active:scale-[0.99]`}
            >
              <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-800/80 shadow-xs flex-shrink-0">
                <Icon className={`w-4 h-4 ${act.iconColor}`} />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs sm:text-sm font-bold truncate">{act.title}</h4>
                <p className="text-[11px] opacity-75 line-clamp-2 mt-0.5">{act.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
