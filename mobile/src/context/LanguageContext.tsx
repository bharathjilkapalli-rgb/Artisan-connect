import React, { createContext, useContext, useState, ReactNode } from 'react';
import { translations, LanguageCode } from '../translations';

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<LanguageCode>('en');

  const t = (key: string): string => {
    const langStrings = translations[language];
    if (langStrings && (langStrings as any)[key]) {
      return (langStrings as any)[key];
    }
    const enStrings = translations['en'];
    if (enStrings && (enStrings as any)[key]) {
      return (enStrings as any)[key];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
