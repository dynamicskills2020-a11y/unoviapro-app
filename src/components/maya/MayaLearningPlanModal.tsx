import React, { useState } from 'react';
import {
  X,
  Compass,
  Sparkles,
  Loader2,
  Calendar,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Download,
  Copy,
  Check,
} from 'lucide-react';
import { MayaLanguage, MayaLearningPlan } from '../../types/maya';
import { MayaApiService } from '../../services/mayaApiService';
import { useApp } from '../../context/AppContext';

interface MayaLearningPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: MayaLanguage;
  onSendPlanToChat?: (plan: MayaLearningPlan) => void;
}

export const MayaLearningPlanModal: React.FC<MayaLearningPlanModalProps> = ({
  isOpen,
  onClose,
  language,
  onSendPlanToChat,
}) => {
  const { user, setCurrentView } = useApp();
  const [goal, setGoal] = useState('Build high-ticket AI automation workflows & agency services');
  const [userLevel, setUserLevel] = useState('Beginner');
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<MayaLearningPlan | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!goal.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      const generated = await MayaApiService.generateLearningPlan(goal, userLevel, language);
      setPlan(generated);
    } catch (err) {
      console.error('Plan generation failed:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyPlan = () => {
    if (!plan) return;
    const text = `🎯 ${plan.goal} (${plan.userLevel})\n${plan.summary}\n\n` +
      plan.weeks.map((w) => `Week ${w.week}: ${w.title}\n• Focus: ${w.focus}\n• Recommended Courses: ${w.recommendedCourses.join(', ')}\n• Exercises: ${w.practicalExercises.join(', ')} (${w.estimatedHours} hrs)`).join('\n\n');
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-50/50 via-purple-50/30 to-pink-50/20 dark:from-slate-800 dark:to-slate-900">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                Maya Personalized AI Learning Plan
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                4-Week structured roadmap tailored to your schedule and goals
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Goal & Level Form */}
          <div className="space-y-3.5 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                What is your primary AI learning goal?
              </label>
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g. Master AI prompting, automate marketing workflows, launch AI SaaS..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Your Current Level:</span>
                {(['Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setUserLevel(lvl)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      userLevel === lvl
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !goal.trim()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-500/20 disabled:opacity-50 transition-all"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Curating with Maya...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate 4-Week Plan</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Generated Plan View */}
          {plan && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-indigo-500" />
                    <span>{plan.goal}</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{plan.summary}</p>
                </div>

                <button
                  onClick={handleCopyPlan}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Weeks list */}
              <div className="space-y-3">
                {plan.weeks.map((week) => (
                  <div
                    key={week.week}
                    className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-xs"
                  >
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-700/60">
                      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                        Week {week.week}: {week.title}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">~{week.estimatedHours} hrs</span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mb-2.5">
                      {week.focus}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl">
                        <span className="font-bold text-[11px] text-slate-500 uppercase flex items-center gap-1 mb-1">
                          <BookOpen className="w-3 h-3 text-indigo-500" /> Courses:
                        </span>
                        <div className="space-y-0.5">
                          {week.recommendedCourses.map((c, i) => (
                            <div key={i} className="text-slate-800 dark:text-slate-200 truncate">
                              • {c}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl">
                        <span className="font-bold text-[11px] text-slate-500 uppercase flex items-center gap-1 mb-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Key Exercises:
                        </span>
                        <div className="space-y-0.5">
                          {week.practicalExercises.map((ex, i) => (
                            <div key={i} className="text-slate-800 dark:text-slate-200 truncate">
                              • {ex}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action */}
              <div className="flex items-center justify-end gap-2 pt-2">
                {onSendPlanToChat && (
                  <button
                    onClick={() => {
                      onSendPlanToChat(plan);
                      onClose();
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    Discuss this plan with Maya in Chat
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
