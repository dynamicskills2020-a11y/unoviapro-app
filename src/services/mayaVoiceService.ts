import { MayaLanguage } from '../types/maya';

export type VoiceState = 'idle' | 'loading' | 'speaking' | 'listening' | 'error';

export interface VoiceEventHandlers {
  onStateChange?: (state: VoiceState) => void;
  onTranscript?: (text: string, isFinal: boolean) => void;
  onError?: (errorMessage: string) => void;
}

const LANGUAGE_VOICE_MAP: Record<MayaLanguage, { bcp47: string; nameKeywords: string[] }> = {
  en: { bcp47: 'en-US', nameKeywords: ['female', 'google', 'samantha', 'zira', 'kore', 'english'] },
  hi: { bcp47: 'hi-IN', nameKeywords: ['hindi', 'hi-in', 'leena', 'swara', 'google'] },
  kn: { bcp47: 'kn-IN', nameKeywords: ['kannada', 'kn-in', 'google'] },
  te: { bcp47: 'te-IN', nameKeywords: ['telugu', 'te-in', 'google'] },
  ta: { bcp47: 'ta-IN', nameKeywords: ['tamil', 'ta-in', 'google'] },
};

class MayaVoiceServiceImpl {
  private currentState: VoiceState = 'idle';
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentAudioElement: HTMLAudioElement | null = null;
  private recognition: any = null;
  private handlers: VoiceEventHandlers = {};
  private isConfigured: boolean = false;

  constructor() {
    this.checkConfiguration();
  }

  public checkConfiguration(): { isVoiceAvailable: boolean; hasCustomBackend: boolean } {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env || {};
    const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
    const hasCustomBackend = Boolean(metaEnv.VITE_MAYA_VOICE_API_URL || metaEnv.VITE_MAYA_VOICE_API_KEY);
    this.isConfigured = hasWebSpeech || hasCustomBackend;
    return {
      isVoiceAvailable: this.isConfigured,
      hasCustomBackend,
    };
  }

  public setHandlers(handlers: VoiceEventHandlers) {
    this.handlers = { ...this.handlers, ...handlers };
  }

  public getState(): VoiceState {
    return this.currentState;
  }

  private setState(state: VoiceState) {
    this.currentState = state;
    if (this.handlers.onStateChange) {
      this.handlers.onStateChange(state);
    }
  }

  /**
   * Cleans markdown formatting characters before sending to TTS engine for natural spoken output.
   */
  private cleanTextForSpeech(markdownText: string): string {
    return markdownText
      .replace(/```[\s\S]*?```/g, 'Code block omitted.')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[#*_~>]/g, '')
      .replace(/\n+/g, ' ')
      .trim();
  }

  /**
   * Converts text to speech and plays audio.
   * Checks server-side voice endpoint first (or custom API), falls back to browser Web Speech API smoothly.
   */
  public async speak(text: string, language: MayaLanguage = 'en'): Promise<void> {
    this.stop();

    if (!text || text.trim().length === 0) return;
    const cleanText = this.cleanTextForSpeech(text);
    if (!cleanText) return;

    this.setState('loading');

    // Attempt optional server-side/custom TTS first if configured
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> }).env || {};
    const customVoiceUrl = metaEnv.VITE_MAYA_VOICE_API_URL;
    if (customVoiceUrl) {
      try {
        const response = await fetch(customVoiceUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(metaEnv.VITE_MAYA_VOICE_API_KEY ? { 'Authorization': `Bearer ${metaEnv.VITE_MAYA_VOICE_API_KEY}` } : {}),
          },
          body: JSON.stringify({
            text: cleanText,
            voiceId: metaEnv.VITE_MAYA_VOICE_ID || 'maya-friendly-female',
            language,
          }),
        });

        if (response.ok) {
          const audioBlob = await response.blob();
          const audioUrl = URL.createObjectURL(audioBlob);
          const audio = new Audio(audioUrl);
          this.currentAudioElement = audio;

          audio.onplay = () => this.setState('speaking');
          audio.onended = () => {
            this.setState('idle');
            URL.revokeObjectURL(audioUrl);
            this.currentAudioElement = null;
          };
          audio.onerror = () => {
            this.playWithWebSpeech(cleanText, language);
          };

          await audio.play();
          return;
        }
      } catch (err) {
        console.warn('[MayaVoiceService] Custom TTS server failed, falling back to Web Speech:', err);
      }
    }

    // Standard Browser Web Speech Synthesis fallback
    this.playWithWebSpeech(cleanText, language);
  }

  private playWithWebSpeech(cleanText: string, language: MayaLanguage) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.setState('error');
      if (this.handlers.onError) {
        this.handlers.onError('Voice synthesis is not supported on this browser.');
      }
      setTimeout(() => this.setState('idle'), 2000);
      return;
    }

    try {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      this.currentUtterance = utterance;

      const langInfo = LANGUAGE_VOICE_MAP[language] || LANGUAGE_VOICE_MAP.en;
      utterance.lang = langInfo.bcp47;
      utterance.rate = 1.0;
      utterance.pitch = 1.05; // Slightly warm and cheerful tone

      // Try selecting a matching voice
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const matchedVoice = voices.find((v) =>
          v.lang.toLowerCase().startsWith(langInfo.bcp47.toLowerCase().slice(0, 2)) &&
          langInfo.nameKeywords.some((kw) => v.name.toLowerCase().includes(kw))
        ) || voices.find((v) => v.lang.toLowerCase().startsWith(langInfo.bcp47.toLowerCase().slice(0, 2)));

        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
      }

      utterance.onstart = () => {
        this.setState('speaking');
      };

      utterance.onend = () => {
        this.setState('idle');
        this.currentUtterance = null;
      };

      utterance.onerror = (e) => {
        if (e.error !== 'canceled') {
          console.warn('[MayaVoiceService] Web Speech error:', e);
        }
        this.setState('idle');
        this.currentUtterance = null;
      };

      window.speechSynthesis.speak(utterance);
    } catch (err: any) {
      console.warn('[MayaVoiceService] Speech execution failed:', err);
      this.setState('idle');
    }
  }

  /**
   * Stops any currently playing audio or speech synthesis immediately.
   */
  public stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.currentAudioElement) {
      this.currentAudioElement.pause();
      this.currentAudioElement.currentTime = 0;
      this.currentAudioElement = null;
    }
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    this.currentUtterance = null;
    this.setState('idle');
  }

  /**
   * Starts speech-to-text recording from user microphone.
   */
  public startListening(language: MayaLanguage = 'en'): boolean {
    this.stop();

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      if (this.handlers.onError) {
        this.handlers.onError('Voice recognition is not supported in this browser. Please type your message.');
      }
      return false;
    }

    try {
      const recognition = new SpeechRecognition();
      this.recognition = recognition;
      const langInfo = LANGUAGE_VOICE_MAP[language] || LANGUAGE_VOICE_MAP.en;

      recognition.lang = langInfo.bcp47;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        this.setState('listening');
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        let isFinal = false;

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            isFinal = true;
          }
        }

        if (this.handlers.onTranscript) {
          this.handlers.onTranscript(transcript, isFinal);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('[MayaVoiceService] SpeechRecognition error:', event.error);
        this.setState('idle');
        if (this.handlers.onError) {
          this.handlers.onError(`Mic input error: ${event.error}`);
        }
      };

      recognition.onend = () => {
        this.setState('idle');
        this.recognition = null;
      };

      recognition.start();
      return true;
    } catch (err: any) {
      console.warn('[MayaVoiceService] Failed to start speech recognition:', err);
      this.setState('idle');
      if (this.handlers.onError) {
        this.handlers.onError('Could not activate microphone.');
      }
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    this.setState('idle');
  }
}

export const MayaVoiceService = new MayaVoiceServiceImpl();
