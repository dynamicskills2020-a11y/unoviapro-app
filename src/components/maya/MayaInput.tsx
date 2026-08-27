import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, VolumeX, Loader2, Sparkles, CornerDownLeft } from 'lucide-react';
import { MayaLanguage, MayaMode } from '../../types/maya';
import { MayaVoiceService, VoiceState } from '../../services/mayaVoiceService';

interface MayaInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  activeMode: MayaMode;
  currentLanguage: MayaLanguage;
  voiceState: VoiceState;
  onStopSpeaking: () => void;
}

export const MayaInput: React.FC<MayaInputProps> = ({
  onSendMessage,
  isLoading,
  activeMode,
  currentLanguage,
  voiceState,
  onStopSpeaking,
}) => {
  const [inputText, setInputText] = useState('');
  const [isMicActive, setIsMicActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Set up voice listener handlers
  useEffect(() => {
    MayaVoiceService.setHandlers({
      onTranscript: (transcript: string, isFinal: boolean) => {
        setInputText(transcript);
        if (isFinal && transcript.trim().length > 0) {
          setIsMicActive(false);
        }
      },
      onStateChange: (state: VoiceState) => {
        setIsMicActive(state === 'listening');
      },
    });
  }, [currentLanguage]);

  // Adjust textarea height dynamically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputText]);

  const handleSend = () => {
    if (!inputText.trim() || isLoading) return;
    const textToSend = inputText.trim();
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    onSendMessage(textToSend);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleMicrophone = () => {
    if (isMicActive) {
      MayaVoiceService.stopListening();
      setIsMicActive(false);
    } else {
      const started = MayaVoiceService.startListening(currentLanguage);
      if (started) {
        setIsMicActive(true);
      }
    }
  };

  const getPlaceholder = () => {
    if (isMicActive) return 'Listening to your voice... Speak now!';
    if (activeMode === 'practice') return 'Type your answer or ask for another practice question...';
    if (activeMode === 'mentor') return 'Ask Maya for learning paths, course advice, or career roadmaps...';
    return 'Ask Maya anything about your lesson, concepts, or tools...';
  };

  return (
    <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-3 sm:p-4">
      <div className="max-w-4xl mx-auto">
        {/* Floating Voice Indicator when listening or speaking */}
        {voiceState === 'listening' && (
          <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/80 text-rose-700 dark:text-rose-300 text-xs">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
              <span className="font-medium">Listening to your microphone...</span>
            </div>
            <button
              onClick={toggleMicrophone}
              className="text-[11px] font-semibold underline hover:text-rose-900"
            >
              Done / Stop
            </button>
          </div>
        )}

        {voiceState === 'speaking' && (
          <div className="mb-2 flex items-center justify-between px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 text-xs">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
              </span>
              <span className="font-medium">Maya is speaking aloud...</span>
            </div>
            <button
              onClick={onStopSpeaking}
              className="text-[11px] font-semibold flex items-center gap-1 text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 underline"
            >
              <VolumeX className="w-3 h-3" /> Stop Audio
            </button>
          </div>
        )}

        {/* Input Bar */}
        <div className="relative flex items-end gap-2 bg-slate-50 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700 p-1.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all shadow-inner">
          {/* Microphone Voice Button */}
          <button
            type="button"
            onClick={toggleMicrophone}
            disabled={isLoading}
            className={`p-2.5 rounded-xl transition-all flex-shrink-0 ${
              isMicActive
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30 animate-pulse'
                : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
            title={isMicActive ? 'Stop listening' : 'Speak with microphone'}
          >
            {isMicActive ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            disabled={isLoading}
            className="flex-1 max-h-28 bg-transparent py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none resize-none leading-relaxed"
          />

          {/* Send Button */}
          <button
            type="button"
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading}
            className={`p-2.5 rounded-xl transition-all flex-shrink-0 flex items-center justify-center ${
              inputText.trim() && !isLoading
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700 active:scale-95'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
            }`}
            title="Send to Maya (Enter)"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Footer Hint */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mt-1.5 px-1">
          <div className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>Maya is powered by Gemini 3.7 Flash & Unovia AI Academy Pro</span>
          </div>
          <span className="hidden sm:inline">Press <kbd className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[10px]">Enter</kbd> to send</span>
        </div>
      </div>
    </div>
  );
};
