import React, { useRef, useEffect } from 'react';
import { Bot, Sparkles, Loader2 } from 'lucide-react';
import { MayaMessage as MayaMessageType, MayaMode, MayaLanguage } from '../../types/maya';
import { MayaMessage } from './MayaMessage';
import { MayaQuickActions } from './MayaQuickActions';
import { VoiceState } from '../../services/mayaVoiceService';

interface MayaChatProps {
  messages: MayaMessageType[];
  isLoading: boolean;
  activeMode: MayaMode;
  currentLanguage: MayaLanguage;
  userName: string;
  voiceState: VoiceState;
  speakingMessageId: string | null;
  onSpeakMessage: (messageId: string, text: string) => void;
  onStopVoice: () => void;
  onTriggerQuickAction: (prompt: string, targetMode?: MayaMode) => void;
  onOpenRoadmapModal: () => void;
  hasLessonContext: boolean;
  lessonTitle?: string;
}

export const MayaChat: React.FC<MayaChatProps> = ({
  messages,
  isLoading,
  activeMode,
  currentLanguage,
  userName,
  voiceState,
  speakingMessageId,
  onSpeakMessage,
  onStopVoice,
  onTriggerQuickAction,
  onOpenRoadmapModal,
  hasLessonContext,
  lessonTitle,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* If conversation has 0 messages, show Maya's initial welcome card and quick actions */}
        {messages.length === 0 && (
          <div className="py-6 text-center space-y-4">
            <div className="inline-flex p-3 rounded-3xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 shadow-xl shadow-indigo-500/20 text-white animate-bounce-short">
              <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center relative">
                <span className="text-3xl font-bold bg-gradient-to-br from-indigo-200 via-pink-200 to-white bg-clip-text text-transparent">
                  M
                </span>
                <Sparkles className="w-4 h-4 text-amber-300 absolute top-1.5 right-1.5 animate-pulse" />
              </div>
            </div>

            <div className="max-w-xl mx-auto space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Meet <span className="bg-gradient-to-r from-indigo-600 to-pink-500 bg-clip-text text-transparent">Maya</span>, Your Personal AI Tutor
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Powered by Unovia AI Academy Pro. Ask questions, get step-by-step explanations, practice quizzes, or craft personalized learning roadmaps.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="pt-2 text-left">
              <MayaQuickActions
                onTriggerAction={onTriggerQuickAction}
                onOpenRoadmapModal={onOpenRoadmapModal}
                hasLessonContext={hasLessonContext}
                lessonTitle={lessonTitle}
              />
            </div>
          </div>
        )}

        {/* Render Messages */}
        {messages.map((msg) => (
          <MayaMessage
            key={msg.id}
            message={msg}
            userName={userName}
            isSpeakingThis={speakingMessageId === msg.id && voiceState === 'speaking'}
            onSpeak={(text) => onSpeakMessage(msg.id, text)}
            onStopVoice={onStopVoice}
          />
        ))}

        {/* Loading / Thinking Indicator */}
        {isLoading && (
          <div className="flex items-start gap-3 my-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 p-0.5 shadow-sm flex-shrink-0 animate-pulse">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center text-white text-xs font-bold">
                M
              </div>
            </div>

            <div className="p-3.5 rounded-2xl rounded-tl-sm bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-xs flex items-center gap-2.5 text-xs text-indigo-600 dark:text-indigo-400 font-medium">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
              <span>Maya is formulating your answer...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};
