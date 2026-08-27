import { collection, doc, setDoc, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { MayaConversation, MayaMessage, MayaMode, MayaLanguage } from '../types/maya';

const LOCAL_STORAGE_KEY = 'unovia_maya_active_conversation';

export const MayaConversationService = {
  async saveConversation(conversation: MayaConversation): Promise<void> {
    // Always persist to localStorage for instant local retrieval
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(conversation));
    } catch {
      // Ignore storage quota errors
    }

    // Persist to Firestore if user is authenticated with Firebase
    const currentUser = auth.currentUser;
    if (currentUser && currentUser.uid) {
      const path = `users/${currentUser.uid}/mayaConversations`;
      try {
        const docRef = doc(db, path, conversation.id);
        await setDoc(docRef, {
          id: conversation.id,
          userId: currentUser.uid,
          language: conversation.language,
          mode: conversation.mode,
          courseId: conversation.courseId || null,
          courseTitle: conversation.courseTitle || null,
          lessonId: conversation.lessonId || null,
          lessonTitle: conversation.lessonTitle || null,
          messages: conversation.messages.slice(-50), // store up to last 50 messages safely
          createdAt: conversation.createdAt,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      } catch (err) {
        console.warn('[MayaConversationService] Firestore save error:', err);
        // Do not throw to user to ensure unbroken chat flow
      }
    }
  },

  async loadActiveConversation(defaultMode: MayaMode = 'teach', defaultLang: MayaLanguage = 'en'): Promise<MayaConversation> {
    const currentUser = auth.currentUser;
    if (currentUser && currentUser.uid) {
      const path = `users/${currentUser.uid}/mayaConversations`;
      try {
        const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(1));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const data = snapshot.docs[0].data() as MayaConversation;
          return data;
        }
      } catch (err) {
        console.warn('[MayaConversationService] Firestore fetch error:', err);
      }
    }

    // Fallback to local storage
    try {
      const local = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local) as MayaConversation;
        return parsed;
      }
    } catch {
      // ignore
    }

    // New default conversation
    const newConv: MayaConversation = {
      id: `conv-${Date.now()}`,
      userId: currentUser?.uid || 'guest',
      messages: [],
      language: defaultLang,
      mode: defaultMode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return newConv;
  },

  clearActiveConversation(): void {
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
};
