import React, { createContext, useContext, useEffect, useState } from 'react';
import { SUPPORTED_LOCALES, UI_TRANSLATIONS, type LocaleCode, type UIStrings } from '../i18n/translations';

export interface QuizAttempt {
  id: string;
  quizTitle: string;
  score: number;
  total: number;
  difficulty: string;
  timestamp: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
}

interface UserContextValue {
  user: UserProfile | null;
  bookmarks: string[];
  completedAlgorithms: string[];
  recentlyViewed: string[];
  notes: Record<string, string>;
  quizAttempts: QuizAttempt[];
  languageMode: LocaleCode;
  t: UIStrings;
  setLanguageMode: (lang: LocaleCode) => void;
  toggleBookmark: (algorithmId: string) => void;
  markCompleted: (algorithmId: string) => void;
  recordView: (algorithmId: string) => void;
  saveNote: (algorithmId: string, note: string) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>) => void;
  loginDemo: (email: string, name: string, role?: 'student' | 'teacher' | 'admin') => void;
  logout: () => void;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

const STORAGE_KEY = 'sutra_user_state_v1';

interface PersistedState {
  user: UserProfile | null;
  bookmarks: string[];
  completedAlgorithms: string[];
  recentlyViewed: string[];
  notes: Record<string, string>;
  quizAttempts: QuizAttempt[];
  languageMode: LocaleCode;
}

const DEFAULT_STATE: PersistedState = {
  user: null,
  bookmarks: ['bubble-sort', 'binary-search'],
  completedAlgorithms: [],
  recentlyViewed: [],
  notes: {},
  quizAttempts: [],
  languageMode: 'en',
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => {
    if (typeof window === 'undefined') return DEFAULT_STATE;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_STATE;
      return { ...DEFAULT_STATE, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_STATE;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const meta = SUPPORTED_LOCALES.find((l) => l.code === state.languageMode);
      document.documentElement.lang = state.languageMode;
      document.documentElement.dir = meta?.rtl ? 'rtl' : 'ltr';
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const toggleBookmark = (algorithmId: string) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(algorithmId);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((id) => id !== algorithmId)
          : [...prev.bookmarks, algorithmId],
      };
    });
  };

  const markCompleted = (algorithmId: string) => {
    setState((prev) => {
      if (prev.completedAlgorithms.includes(algorithmId)) return prev;
      return {
        ...prev,
        completedAlgorithms: [...prev.completedAlgorithms, algorithmId],
      };
    });
  };

  const recordView = (algorithmId: string) => {
    setState((prev) => {
      const filtered = prev.recentlyViewed.filter((id) => id !== algorithmId);
      return {
        ...prev,
        recentlyViewed: [algorithmId, ...filtered].slice(0, 10),
      };
    });
  };

  const saveNote = (algorithmId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      notes: { ...prev.notes, [algorithmId]: note },
    }));
  };

  const recordQuizAttempt = (attempt: Omit<QuizAttempt, 'id' | 'timestamp'>) => {
    setState((prev) => ({
      ...prev,
      quizAttempts: [
        {
          ...attempt,
          id: `qa_${Date.now()}`,
          timestamp: new Date().toISOString(),
        },
        ...prev.quizAttempts,
      ].slice(0, 50),
    }));
  };

  const setLanguageMode = (languageMode: LocaleCode) => {
    setState((prev) => ({ ...prev, languageMode }));
  };

  const loginDemo = (email: string, name: string, role: 'student' | 'teacher' | 'admin' = 'student') => {
    setState((prev) => ({
      ...prev,
      user: {
        uid: `usr_${Date.now()}`,
        name: name.trim() || email.split('@')[0],
        email: email.trim(),
        role,
      },
    }));
  };

  const logout = () => {
    setState((prev) => ({ ...prev, user: null }));
  };

  return (
    <UserContext.Provider
      value={{
        ...state,
        t: UI_TRANSLATIONS[state.languageMode] ?? UI_TRANSLATIONS.en,
        setLanguageMode,
        toggleBookmark,
        markCompleted,
        recordView,
        saveNote,
        recordQuizAttempt,
        loginDemo,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
