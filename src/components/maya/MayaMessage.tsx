import React, { useState } from 'react';
import {
  Sparkles,
  User,
  Copy,
  Check,
  Volume2,
  VolumeX,
  BookOpen,
  Compass,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { MayaMessage as MayaMessageType, MayaMode } from '../../types/maya';
import { VoiceState } from '../../services/mayaVoiceService';

interface MayaMessageProps {
  message: MayaMessageType;
  userName?: string;
  isSpeakingThis: boolean;
  onSpeak: (text: string) => void;
  onStopVoice: () => void;
  onQuickReply?: (reply: string) => void;
}

export const MayaMessage: React.FC<MayaMessageProps> = ({
  message,
  userName = 'Learner',
  isSpeakingThis,
  onSpeak,
  onStopVoice,
  onQuickReply,
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const isMaya = message.sender === 'maya';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Simple and safe text parser for formatting bullet points, bolding, numbered steps, and code blocks
  const renderFormattedText = (rawText: string) => {
    // Split into paragraphs / code blocks
    const lines = rawText.split('\n');

    let inCodeBlock = false;
    let codeContent: string[] = [];

    const elements: React.ReactNode[] = [];

    lines.forEach((line, index) => {
      // Check for code block backticks
      if (line.trim().startsWith('```')) {
        if (inCodeBlock) {
          // close code block
          elements.push(
            <pre
              key={`code-${index}`}
              className="my-2.5 p-3 rounded-xl bg-slate-900 text-emerald-400 font-mono text-xs overflow-x-auto border border-slate-800"
            >
              <code>{codeContent.join('\n')}</code>
            </pre>
          );
          codeContent = [];
          inCodeBlock = false;
        } else {
          inCodeBlock = true;
        }
        return;
      }

      if (inCodeBlock) {
        codeContent.push(line);
        return;
      }

      // Check for headings
      if (line.startsWith('### ')) {
        elements.push(
          <h4 key={index} className="text-sm font-bold text-slate-900 dark:text-white mt-2 mb-1">
            {formatInlineText(line.replace('### ', ''))}
          </h4>
        );
        return;
      }
      if (line.startsWith('## ')) {
        elements.push(
          <h3 key={index} className="text-base font-bold text-slate-900 dark:text-white mt-2.5 mb-1.5">
            {formatInlineText(line.replace('## ', ''))}
          </h3>
        );
        return;
      }
      if (line.startsWith('# ')) {
        elements.push(
          <h2 key={index} className="text-lg font-bold text-slate-900 dark:text-white mt-3 mb-2">
            {formatInlineText(line.replace('# ', ''))}
          </h2>
        );
        return;
      }

      // Check for bullet lists
      if (line.trim().startsWith('• ') || line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        const bulletText = line.trim().replace(/^[•\-\*]\s*/, '');
        elements.push(
          <div key={index} className="flex items-start gap-2 my-1 text-xs sm:text-sm pl-1">
            <span className="text-indigo-500 font-bold leading-relaxed">•</span>
            <span className="flex-1 leading-relaxed">{formatInlineText(bulletText)}</span>
          </div>
        );
        return;
      }

      // Check for numbered steps (e.g., 1. Simple explanation)
      const numMatch = line.match(/^(\d+)\.\s*(.+)$/);
      if (numMatch) {
        elements.push(
          <div key={index} className="flex items-start gap-2.5 my-1.5 text-xs sm:text-sm p-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold text-[11px] flex items-center justify-center">
              {numMatch[1]}
            </span>
            <span className="flex-1 leading-relaxed font-medium">{formatInlineText(numMatch[2])}</span>
          </div>
        );
        return;
      }

      // Empty lines
      if (!line.trim()) {
        elements.push(<div key={index} className="h-1.5" />);
        return;
      }

      // Standard text line
      elements.push(
        <p key={index} className="my-1 text-xs sm:text-sm leading-relaxed">
          {formatInlineText(line)}
        </p>
      );
    });

    return elements;
  };

  // Inline formatting for **bold**, `code`, and *italics*
  const formatInlineText = (text: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    let remaining = text;

    let keyCounter = 0;
    while (remaining.length > 0) {
      // Find matches for `code`, **bold**, *italic*
      const boldIndex = remaining.indexOf('**');
      const codeIndex = remaining.indexOf('`');

      let nextIndex = -1;
      let matchType: 'bold' | 'code' | null = null;

      if (boldIndex !== -1 && (codeIndex === -1 || boldIndex < codeIndex)) {
        nextIndex = boldIndex;
        matchType = 'bold';
      } else if (codeIndex !== -1) {
        nextIndex = codeIndex;
        matchType = 'code';
      }

      if (nextIndex === -1) {
        parts.push(remaining);
        break;
      }

      // Push text before match
      if (nextIndex > 0) {
        parts.push(remaining.substring(0, nextIndex));
      }

      if (matchType === 'bold') {
        const closingIndex = remaining.indexOf('**', nextIndex + 2);
        if (closingIndex !== -1) {
          const boldText = remaining.substring(nextIndex + 2, closingIndex);
          parts.push(
            <strong key={keyCounter++} className="font-semibold text-slate-900 dark:text-white">
              {boldText}
            </strong>
          );
          remaining = remaining.substring(closingIndex + 2);
        } else {
          parts.push(remaining.substring(nextIndex));
          break;
        }
      } else if (matchType === 'code') {
        const closingIndex = remaining.indexOf('`', nextIndex + 1);
        if (closingIndex !== -1) {
          const codeText = remaining.substring(nextIndex + 1, closingIndex);
          parts.push(
            <code
              key={keyCounter++}
              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-mono text-[11px] sm:text-xs border border-slate-200 dark:border-slate-700"
            >
              {codeText}
            </code>
          );
          remaining = remaining.substring(closingIndex + 1);
        } else {
          parts.push(remaining.substring(nextIndex));
          break;
        }
      }
    }

    return parts;
  };

  return (
    <div
      className={`flex items-start gap-3 my-3 group transition-opacity ${
        isMaya ? 'flex-row' : 'flex-row-reverse'
      }`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 mt-0.5">
        {isMaya ? (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 p-0.5 shadow-sm">
            <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center text-white">
              <span className="text-xs font-bold bg-gradient-to-br from-indigo-200 to-pink-200 bg-clip-text text-transparent">
                M
              </span>
            </div>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 text-xs font-bold shadow-xs">
            <User className="w-4 h-4" />
          </div>
        )}
      </div>

      {/* Message Bubble Container */}
      <div
        className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-3.5 sm:p-4 text-slate-800 dark:text-slate-200 shadow-xs border ${
          isMaya
            ? 'bg-white dark:bg-slate-800/95 border-slate-200 dark:border-slate-700/80 rounded-tl-sm'
            : 'bg-indigo-600 text-white border-indigo-600 rounded-tr-sm'
        }`}
      >
        {/* Header line inside bubble */}
        <div
          className={`flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b text-[11px] ${
            isMaya
              ? 'border-slate-100 dark:border-slate-700/60 text-slate-400 dark:text-slate-500'
              : 'border-indigo-500/50 text-indigo-100'
          }`}
        >
          <span className="font-semibold">{isMaya ? 'Maya • AI Tutor' : userName}</span>
          <div className="flex items-center gap-1.5">
            {message.mode && isMaya && (
              <span className="capitalize px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300">
                {message.mode}
              </span>
            )}
            <span>{message.timestamp}</span>
          </div>
        </div>

        {/* Content Body */}
        <div className={isMaya ? 'text-slate-800 dark:text-slate-200' : 'text-white'}>
          {renderFormattedText(message.text)}
        </div>

        {/* Action toolbar for Maya messages */}
        {isMaya && (
          <div className="flex items-center justify-between gap-2 mt-3 pt-2 border-t border-slate-100 dark:border-slate-700/50 text-xs">
            <div className="flex items-center gap-1">
              {/* Voice Read Aloud Button */}
              <button
                onClick={() => (isSpeakingThis ? onStopVoice() : onSpeak(message.text))}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md transition-colors ${
                  isSpeakingThis
                    ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 font-medium'
                    : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50'
                }`}
                title={isSpeakingThis ? 'Stop voice' : 'Listen with Maya voice'}
              >
                {isSpeakingThis ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5 animate-pulse text-rose-500" />
                    <span className="text-[11px]">Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Listen</span>
                  </>
                )}
              </button>

              {/* Copy Button */}
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
                title="Copy text"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-[11px] text-emerald-600 dark:text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Micro badge */}
            <span className="text-[10px] text-slate-400 dark:text-slate-500 italic">
              Unovia AI Tutor
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
