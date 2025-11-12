
import React, { createContext, useState, useContext, useMemo } from 'react';

const translations = {
  en: {
    appName: "AI Coloring Book Creator",
    appDescription: "Turn your imagination into a printable coloring adventure!",
    childsNameLabel: "Child's Name",
    childsNamePlaceholder: "e.g., Lily",
    themeLabel: "Coloring Book Theme",
    themePlaceholder: "e.g., Magical Forest Animals",
    generateButton: "Generate My Coloring Book!",
    creatingButton: "Creating...",
    downloadButton: "Download PDF Book",
    errorTitle: "Oh no!",
    errorFillFields: "Please fill in all the fields!",
    errorImageGeneration: "Oops! We couldn't create the images. Maybe try a different theme?",
    pagesReadyTitle: "Your Coloring Pages Are Ready!",
    chatbotWelcome: "Hi! I'm your friendly art assistant. Ask me anything about colors, art, or fun facts!",
    chatbotHeader: "Art Assistant",
    chatbotInputPlaceholder: "Ask a question...",
    openChat: "Open chat",
    closeChat: "Close chat",
    coloringBookForPdf: "Coloring Book",
    themeForPdf: "Theme",
    regenerateImage: "Regenerate Image",
    previewImage: "Preview Image",
    closePreview: "Close Preview",
  },
  tr: {
    appName: "Yapay Zeka Boyama Kitabı Oluşturucu",
    appDescription: "Hayal gücünüzü yazdırılabilir bir boyama macerasına dönüştürün!",
    childsNameLabel: "Çocuğun Adı",
    childsNamePlaceholder: "örneğin, Zeynep",
    themeLabel: "Boyama Kitabı Teması",
    themePlaceholder: "örneğin, Büyülü Orman Hayvanları",
    generateButton: "Boyama Kitabımı Oluştur!",
    creatingButton: "Oluşturuluyor...",
    downloadButton: "PDF Kitabını İndir",
    errorTitle: "Hay aksi!",
    errorFillFields: "Lütfen tüm alanları doldurun!",
    errorImageGeneration: "Resimleri oluşturamadık. Belki farklı bir tema denersiniz?",
    pagesReadyTitle: "Boyama Sayfalarınız Hazır!",
    chatbotWelcome: "Merhaba! Ben dost canlısı sanat asistanınızım. Renkler, sanat veya eğlenceli gerçekler hakkında her şeyi sorun!",
    chatbotHeader: "Sanat Asistanı",
    chatbotInputPlaceholder: "Bir soru sorun...",
    openChat: "Sohbeti aç",
    closeChat: "Sohbeti kapat",
    coloringBookForPdf: "Boyama Kitabı",
    themeForPdf: "Tema",
    regenerateImage: "Resmi Yeniden Oluştur",
    previewImage: "Resmi Önizle",
    closePreview: "Önizlemeyi Kapat",
  },
};

type Language = 'en' | 'tr';
export type TranslationKey = keyof typeof translations.en;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const t = useMemo(() => (key: TranslationKey): string => {
    return translations[language][key] || translations.en[key];
  }, [language]);

  // Fix: Replaced JSX with React.createElement to be compatible with a .ts file.
  // The original JSX syntax caused parsing errors because this file does not have a .tsx extension.
  return React.createElement(
    LanguageContext.Provider,
    { value: { language, setLanguage, t } },
    children
  );
};

export const useTranslations = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslations must be used within a LanguageProvider');
  }
  return context;
};
