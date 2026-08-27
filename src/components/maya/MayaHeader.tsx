import React from 'react';
import { Bot, Sparkles, Volume2, VolumeX, RotateCcw, ShieldCheck, Flame } from 'lucide-react';
import { MayaMode, MayaLanguage, MAYA_LANGUAGES } from '../../types/maya';
import { VoiceState } from '../../services/mayaVoiceService';

interface MayaHeaderProps {
  mode: MayaMode;
  language: MayaLanguage;
  voiceState: VoiceState;
  onResetConversation: () => void;
  onStopVoice: () => void;
  hasActiveContext?: boolean;
  contextCourseTitle?: string;
  contextLessonTitle?: string;
  onClearContext?: () => void;
}

export const MayaHeader: React.FC<MayaHeaderProps> = ({
  mode,
  language,
  voiceState,
  onResetConversation,
  onStopVoice,
  hasActiveContext,
  contextCourseTitle,
  contextLessonTitle,
  onClearContext,
}) => {
  const currentLang = MAYA_LANGUAGES.find((l) => l.code === language) || MAYA_LANGUAGES[0];

  const getModeLabel = (m: MayaMode) => {
    switch (m) {
      case 'teach':
        return { label: 'Teach Mode', color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' };
      case 'mentor':
        return { label: 'Mentor Mode', color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20' };
      case 'practice':
        return { label: 'Practice Mode', color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' };
    }
  };

  const modeBadge = getModeLabel(mode);

  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 transition-colors">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Tutor Identity */}
        <div className="flex items-center gap-3.5">
          <div className="relative flex-shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-md shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center text-white overflow-hidden relative">
                <span className="text-2xl font-bold bg-gradient-to-br from-indigo-200 via-pink-200 to-white bg-clip-text text-transparent">
                  M
                </span>
                <Sparkles className="w-3.5 h-3.5 text-amber-300 absolute top-1 right-1 animate-pulse" />
              </div>
            </div>
            {/* Status indicator */}
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                MAYA
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                  AI Tutor
                </span>
              </h1>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${modeBadge.color}`}>
                {modeBadge.label}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span>Your Personal AI Tutor</span>
              <span>•</span>
              <span className="font-medium text-indigo-600 dark:text-indigo-400">Powered by Unovia AI Academy Pro</span>
            </p>
          </div>
        </div>

        {/* Status Actions */}
        <div className="flex items-center gap-2 self-end md:self-auto flex-wrap">
          {voiceState === 'speaking' && (
            <button
              onClick={onStopVoice}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-200 dark:border-rose-800 hover:bg-rose-100 transition-colors animate-pulse"
              title="Stop speaking"
            >
              <VolumeX className="w-3.5 h-3.5" />
              <span>Speaking (Stop)</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
            <span>{currentLang.flag}</span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{currentLang.nativeLabel}</span>
          </div>

          <button
            onClick={onResetConversation}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-slate-200 dark:border-slate-700"
            title="Start fresh conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>
      </div>

      {/* Lesson Context Banner if learning context is attached */}
      {hasActiveContext && (
        <div className="max-w-6xl mx-auto mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 truncate">
            <span className="font-semibold bg-indigo-100 dark:bg-indigo-900/60 px-2 py-0.5 rounded-md text-[11px]">
              Active Lesson Context
            </span>
            <span className="truncate font-medium">
              {contextCourseTitle} {contextLessonTitle ? `→ ${contextLessonTitle}` : ''}
            </span>
          </div>
          {onClearContext && (
            <button
              onClick={onClearContext}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-[11px] underline flex-shrink-0"
            >
              Clear context
            </button>
          )}
        </div>
      )}
    </div>
  );
};
