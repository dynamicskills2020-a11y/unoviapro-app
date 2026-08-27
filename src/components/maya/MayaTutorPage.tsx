import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  MayaMode,
  MayaLanguage,
  MayaMessage,
  MayaConversation,
  MayaLearningContext,
  MayaLearningPlan,
} from '../../types/maya';
import { MayaApiService } from '../../services/mayaApiService';
import { MayaVoiceService, VoiceState } from '../../services/mayaVoiceService';
import { MayaConversationService } from '../../services/mayaConversationService';
import { MayaHeader } from './MayaHeader';
import { MayaModeSelector } from './MayaModeSelector';
import { MayaLanguageSelector } from './MayaLanguageSelector';
import { MayaChat } from './MayaChat';
import { MayaInput } from './MayaInput';
import { MayaLearningPlanModal } from './MayaLearningPlanModal';

export const MayaTutorPage: React.FC = () => {
  const {
    user,
    activePlayingCourse,
    activePlayingLessonId,
    addXp,
    triggerConfetti,
  } = useApp();

  const [activeMode, setActiveMode] = useState<MayaMode>('teach');
  const [currentLanguage, setCurrentLanguage] = useState<MayaLanguage>('en');
  const [messages, setMessages] = useState<MayaMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string>(`conv-${Date.now()}`);

  // Voice State
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  // Roadmap Modal State
  const [isRoadmapModalOpen, setIsRoadmapModalOpen] = useState(false);

  // Lesson Context
  const [lessonContext, setLessonContext] = useState<{
    courseId?: string;
    courseTitle?: string;
    lessonId?: string;
    lessonTitle?: string;
    lessonSummary?: string;
  } | null>(null);

  // Initialize Maya session & load any active conversation
  useEffect(() => {
    // Determine if active playing course exists for initial context
    if (activePlayingCourse) {
      const currentLesson = activePlayingCourse.modules
        .flatMap((m) => m.lessons)
        .find((l) => l.id === activePlayingLessonId) || activePlayingCourse.modules[0]?.lessons[0];

      setLessonContext({
        courseId: activePlayingCourse.id,
        courseTitle: activePlayingCourse.title,
        lessonId: currentLesson?.id,
        lessonTitle: currentLesson?.title,
        lessonSummary: currentLesson?.summary || activePlayingCourse.summary,
      });
    }

    // Set up voice event handlers
    MayaVoiceService.setHandlers({
      onStateChange: (state: VoiceState) => {
        setVoiceState(state);
        if (state === 'idle') {
          setSpeakingMessageId(null);
        }
      },
    });

    // Load active conversation from service
    MayaConversationService.loadActiveConversation(activeMode, currentLanguage)
      .then((conv) => {
        if (conv && conv.messages && conv.messages.length > 0) {
          setMessages(conv.messages);
          setActiveConversationId(conv.id);
          if (conv.mode) setActiveMode(conv.mode);
          if (conv.language) setCurrentLanguage(conv.language);
        } else {
          // Initialize with friendly welcome greeting
          initializeWelcomeMessage();
        }
      })
      .catch(() => {
        initializeWelcomeMessage();
      });

    return () => {
      MayaVoiceService.stop();
    };
  }, []);

  const initializeWelcomeMessage = () => {
    const welcomeMsg: MayaMessage = {
      id: `welcome-${Date.now()}`,
      sender: 'maya',
      text: `👋 Hello ${user.name}! I am **Maya**, your Personal AI Tutor at **Unovia AI Academy Pro**.

I'm here to help you understand AI concepts simply, guide your learning roadmap, and practice real-world prompts.

How can I help accelerate your learning today?
• 👩‍🏫 **Teach Mode**: Ask me to break down any lesson or AI tool step by step
• 🤝 **Mentor Mode**: Get a personalized 4-week roadmap or course recommendations
• 📝 **Practice Mode**: Test your understanding with interactive 1-by-1 quiz questions`,
      timestamp: 'Just now',
      mode: activeMode,
      language: currentLanguage,
    };
    setMessages([welcomeMsg]);
  };

  const handleSendMessage = async (textToSend: string, overrideMode?: MayaMode) => {
    if (!textToSend.trim() || isLoading) return;

    const targetMode = overrideMode || activeMode;
    const userMsg: MayaMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: targetMode,
      language: currentLanguage,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setIsLoading(true);

    // Stop voice if speaking
    MayaVoiceService.stop();

    try {
      const studentContext: MayaLearningContext = {
        studentName: user.name,
        currentCourseId: lessonContext?.courseId,
        currentCourseTitle: lessonContext?.courseTitle,
        currentLessonId: lessonContext?.lessonId,
        currentLessonTitle: lessonContext?.lessonTitle,
        lessonSummary: lessonContext?.lessonSummary,
        progressPercent: lessonContext?.courseId ? 50 : 0,
        selectedLanguage: currentLanguage,
        userGoal: 'Master practical AI skills for high-income opportunities',
        userLevel: `Level ${user.level} (${user.levelTitle})`,
      };

      const history = nextMessages.slice(-10).map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('maya' as const),
        content: m.text,
      }));

      const res = await MayaApiService.sendChat({
        message: textToSend,
        mode: targetMode,
        language: currentLanguage,
        history,
        context: studentContext,
      });

      const mayaMsg: MayaMessage = {
        id: `maya-${Date.now()}`,
        sender: 'maya',
        text: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: res.mode || targetMode,
        language: res.language || currentLanguage,
      };

      const updatedMessages = [...nextMessages, mayaMsg];
      setMessages(updatedMessages);

      // Award learning XP for interacting with Maya
      addXp(20, 'Consulted Maya AI Tutor');

      // Persist conversation
      const conversationToSave: MayaConversation = {
        id: activeConversationId,
        userId: user.id,
        messages: updatedMessages,
        language: currentLanguage,
        mode: targetMode,
        courseId: lessonContext?.courseId,
        courseTitle: lessonContext?.courseTitle,
        lessonId: lessonContext?.lessonId,
        lessonTitle: lessonContext?.lessonTitle,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      MayaConversationService.saveConversation(conversationToSave);
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeakMessage = (messageId: string, text: string) => {
    setSpeakingMessageId(messageId);
    MayaVoiceService.speak(text, currentLanguage);
  };

  const handleStopVoice = () => {
    MayaVoiceService.stop();
    setSpeakingMessageId(null);
  };

  const handleResetConversation = () => {
    MayaVoiceService.stop();
    MayaConversationService.clearActiveConversation();
    setActiveConversationId(`conv-${Date.now()}`);
    initializeWelcomeMessage();
  };

  const handleSelectMode = (newMode: MayaMode) => {
    setActiveMode(newMode);
    // Send gentle mode guidance in chat if switched
    if (newMode === 'practice') {
      handleSendMessage('Please start a quick practice quiz on AI skills!', 'practice');
    }
  };

  const handleSelectLanguage = (newLang: MayaLanguage) => {
    setCurrentLanguage(newLang);
  };

  const handleSendPlanToChat = (plan: MayaLearningPlan) => {
    const summaryText = `I just generated a 4-week learning plan for **${plan.goal}** (${plan.userLevel}). Can you guide me on the first steps to take this week?`;
    handleSendMessage(summaryText, 'mentor');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-h-[100vh] bg-slate-100/70 dark:bg-slate-950">
      {/* Header */}
      <MayaHeader
        mode={activeMode}
        language={currentLanguage}
        voiceState={voiceState}
        onResetConversation={handleResetConversation}
        onStopVoice={handleStopVoice}
        hasActiveContext={Boolean(lessonContext?.courseTitle)}
        contextCourseTitle={lessonContext?.courseTitle}
        contextLessonTitle={lessonContext?.lessonTitle}
        onClearContext={() => setLessonContext(null)}
      />

      {/* Mode Selector */}
      <MayaModeSelector
        activeMode={activeMode}
        onSelectMode={handleSelectMode}
      />

      {/* Language Bar */}
      <div className="bg-white/60 dark:bg-slate-900/60 px-4 sm:px-6 py-1.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
        <div className="max-w-6xl mx-auto w-full flex items-center justify-between gap-2">
          <MayaLanguageSelector
            currentLanguage={currentLanguage}
            onSelectLanguage={handleSelectLanguage}
          />
        </div>
      </div>

      {/* Chat Messages Stream */}
      <MayaChat
        messages={messages}
        isLoading={isLoading}
        activeMode={activeMode}
        currentLanguage={currentLanguage}
        userName={user.name}
        voiceState={voiceState}
        speakingMessageId={speakingMessageId}
        onSpeakMessage={handleSpeakMessage}
        onStopVoice={handleStopVoice}
        onTriggerQuickAction={(prompt, targetMode) => handleSendMessage(prompt, targetMode)}
        onOpenRoadmapModal={() => setIsRoadmapModalOpen(true)}
        hasLessonContext={Boolean(lessonContext?.lessonTitle)}
        lessonTitle={lessonContext?.lessonTitle}
      />

      {/* Input Bar */}
      <MayaInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        activeMode={activeMode}
        currentLanguage={currentLanguage}
        voiceState={voiceState}
        onStopSpeaking={handleStopVoice}
      />

      {/* Learning Plan Modal */}
      <MayaLearningPlanModal
        isOpen={isRoadmapModalOpen}
        onClose={() => setIsRoadmapModalOpen(false)}
        language={currentLanguage}
        onSendPlanToChat={handleSendPlanToChat}
      />
    </div>
  );
};
