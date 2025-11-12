import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ColoringBookGenerator } from './components/ColoringBookGenerator';
import { Chatbot } from './components/Chatbot';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { MessageAuthor, ChatMessage } from './types';
import { sendMessageToBot, startChat } from './services/geminiService';
import { useTranslations } from './i18n';

const App: React.FC = () => {
  const { t } = useTranslations();
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatbotLoading, setIsChatbotLoading] = useState(false);
  const chatRef = useRef<Chat | null>(null);

  useEffect(() => {
    setChatHistory([
      {
        author: MessageAuthor.BOT,
        text: t('chatbotWelcome'),
      },
    ]);
  }, [t]);

  const handleSendMessage = useCallback(async (message: string) => {
    setChatHistory((prev) => [...prev, { author: MessageAuthor.USER, text: message }]);
    setIsChatbotLoading(true);

    try {
      if (!chatRef.current) {
        chatRef.current = startChat();
      }
      const botResponse = await sendMessageToBot(chatRef.current, message);
      setChatHistory((prev) => [...prev, { author: MessageAuthor.BOT, text: botResponse }]);
    } catch (error) {
      console.error('Chatbot error:', error);
      const errorMessage = "Sorry, I'm having a little trouble thinking right now. Please try again later.";
      setChatHistory((prev) => [...prev, { author: MessageAuthor.BOT, text: errorMessage }]);
    } finally {
      setIsChatbotLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-yellow-100 via-pink-100 to-blue-200 text-gray-800 p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-7xl">
        <header className="relative text-center mb-8">
          <LanguageSwitcher />
          <div className="inline-block bg-white p-4 rounded-full shadow-lg mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-pink-500" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.25a.75.75 0 01.75.75v.516a8.96 8.96 0 014.5 1.216l.39-.39a.75.75 0 011.06 1.06l-.39.39a8.96 8.96 0 011.217 4.5h.516a.75.75 0 010 1.5h-.516a8.96 8.96 0 01-1.217 4.5l.39.39a.75.75 0 01-1.06 1.06l-.39-.39a8.96 8.96 0 01-4.5 1.216v.516a.75.75 0 01-1.5 0v-.516a8.96 8.96 0 01-4.5-1.216l-.39.39a.75.75 0 01-1.06-1.06l.39-.39a8.96 8.96 0 01-1.217-4.5H2.25a.75.75 0 010-1.5h.516a8.96 8.96 0 011.217-4.5l-.39-.39a.75.75 0 011.06-1.06l.39.39A8.96 8.96 0 0111.25 3.516V3a.75.75 0 01.75-.75zM12 18a6 6 0 100-12 6 6 0 000 12zM12 15a3 3 0 100-6 3 3 0 000 6z" />
            </svg>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800">{t('appName')}</h1>
          <p className="mt-2 text-lg text-gray-600 max-w-2xl mx-auto">
            {t('appDescription')}
          </p>
        </header>
        <main>
          <ColoringBookGenerator />
        </main>
      </div>
      <Chatbot 
        history={chatHistory} 
        onSendMessage={handleSendMessage} 
        isLoading={isChatbotLoading} 
      />
    </div>
  );
};

export default App;
