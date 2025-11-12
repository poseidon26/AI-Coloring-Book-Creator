import React from 'react';
import { useTranslations } from '../i18n';

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useTranslations();

  const buttonStyle = "px-3 py-1 text-sm font-bold rounded-full transition-colors duration-300";
  const activeStyle = "bg-pink-500 text-white";
  const inactiveStyle = "bg-white/50 text-gray-600 hover:bg-white";

  return (
    <div className="absolute top-0 right-0 p-2 sm:p-4">
        <div className="flex space-x-2 bg-gray-200/50 rounded-full p-1">
            <button
                onClick={() => setLanguage('en')}
                className={`${buttonStyle} ${language === 'en' ? activeStyle : inactiveStyle}`}
            >
                EN
            </button>
            <button
                onClick={() => setLanguage('tr')}
                className={`${buttonStyle} ${language === 'tr' ? activeStyle : inactiveStyle}`}
            >
                TR
            </button>
        </div>
    </div>
  );
};
