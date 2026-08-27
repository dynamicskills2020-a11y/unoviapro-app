import React from 'react';
import { Globe, Check } from 'lucide-react';
import { MayaLanguage, MAYA_LANGUAGES } from '../../types/maya';

interface MayaLanguageSelectorProps {
  currentLanguage: MayaLanguage;
  onSelectLanguage: (lang: MayaLanguage) => void;
}

export const MayaLanguageSelector: React.FC<MayaLanguageSelectorProps> = ({
  currentLanguage,
  onSelectLanguage,
}) => {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
      <div className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 flex-shrink-0">
        <Globe className="w-3.5 h-3.5 text-indigo-500" />
        <span>Language:</span>
      </div>
      <div className="flex items-center gap-1.5">
        {MAYA_LANGUAGES.map((lang) => {
          const isSelected = currentLanguage === lang.code;
          return (
            <button
              key={lang.code}
              onClick={() => onSelectLanguage(lang.code)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-sm ring-1 ring-indigo-600'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/80'
              }`}
            >
              <span>{lang.flag}</span>
              <span>{lang.nativeLabel}</span>
              {isSelected && <Check className="w-3 h-3 ml-0.5" />}
            </button>
          );
        })}
      </div>
    </div>
  );
};
