
import React, { useState, useCallback } from 'react';
import { generateColoringBook, generateImage } from '../services/geminiService';
import { generatePdf } from '../services/pdfService';
import { useTranslations } from '../i18n';

interface ColoringPage {
    id: number;
    base64: string;
    subject: string;
    isLoading: boolean;
}

const LoadingSpinner: React.FC = () => (
    <div className="flex flex-col items-center justify-center space-y-4">
        <div className="w-16 h-16 border-8 border-dashed rounded-full animate-spin border-pink-500"></div>
        <p className="text-lg font-semibold text-gray-600">Creating your masterpiece...</p>
    </div>
);

const ImagePreviewModal: React.FC<{ imageSrc: string; onClose: () => void }> = ({ imageSrc, onClose }) => {
    const { t } = useTranslations();
    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="relative bg-white p-4 rounded-lg shadow-2xl max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
                <img src={imageSrc} alt="Coloring page preview" className="w-full h-auto object-contain max-h-[80vh] rounded" />
                <button
                    onClick={onClose}
                    className="absolute -top-4 -right-4 bg-white text-gray-800 rounded-full p-2 shadow-lg hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500"
                    aria-label={t('closePreview')}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    );
};


const ImageGallery: React.FC<{
    pages: ColoringPage[];
    onRegenerate: (pageId: number) => void;
    onPreview: (base64: string) => void;
}> = ({ pages, onRegenerate, onPreview }) => {
    const { t } = useTranslations();
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mt-8">
            {pages.map((page) => (
                <div key={page.id} className="group aspect-square bg-white p-2 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 relative">
                    {page.isLoading ? (
                        <div className="flex items-center justify-center w-full h-full">
                            <div className="w-8 h-8 border-4 border-dashed rounded-full animate-spin border-pink-500"></div>
                        </div>
                    ) : (
                        <>
                            <img
                                src={`data:image/png;base64,${page.base64}`}
                                alt={`Coloring page ${page.id + 1}`}
                                className="w-full h-full object-cover rounded-md"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-md flex items-center justify-center gap-2">
                                <button onClick={() => onPreview(page.base64)} title={t('previewImage')} className="text-white bg-black/50 p-2 rounded-full hover:bg-black/75"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></button>
                                <button onClick={() => onRegenerate(page.id)} title={t('regenerateImage')} className="text-white bg-black/50 p-2 rounded-full hover:bg-black/75"><svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M4 4l16 16" transform="rotate(90 12 12)" /></svg></button>
                            </div>
                        </>
                    )}
                </div>
            ))}
        </div>
    );
};


export const ColoringBookGenerator: React.FC = () => {
    const { t } = useTranslations();
    const [theme, setTheme] = useState('');
    const [childName, setChildName] = useState('');
    const [pages, setPages] = useState<ColoringPage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!theme || !childName) {
            setError(t('errorFillFields'));
            return;
        }
        setIsLoading(true);
        setError(null);
        setPages([]);

        try {
            const generatedPages = await generateColoringBook(theme, 5);
            setPages(generatedPages.map((p, index) => ({
                id: index,
                base64: p.image,
                subject: p.subject,
                isLoading: false,
            })));
        } catch (err) {
            console.error(err);
            setError(t('errorImageGeneration'));
        } finally {
            setIsLoading(false);
        }
    }, [theme, childName, t]);

    const handleRegenerate = useCallback(async (pageId: number) => {
        const pageToRegenerate = pages.find(p => p.id === pageId);
        if (!pageToRegenerate) return;

        setPages(currentPages => currentPages.map(p =>
            p.id === pageId ? { ...p, isLoading: true } : p
        ));

        try {
            const newImage = await generateImage(pageToRegenerate.subject);
            setPages(currentPages => currentPages.map(p =>
                p.id === pageId ? { ...p, base64: newImage, isLoading: false } : p
            ));
        } catch (err) {
            console.error("Regeneration failed:", err);
            // Optionally set an error message for this specific page
            setPages(currentPages => currentPages.map(p =>
                p.id === pageId ? { ...p, isLoading: false } : p // Stop loading on error
            ));
        }
    }, [pages]);

    const handleDownload = useCallback(() => {
        if (pages.length > 0) {
            const imageStrings = pages.map(p => p.base64);
            generatePdf(childName, theme, imageStrings, t);
        }
    }, [childName, theme, pages, t]);

    return (
        <div className="bg-white/70 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-lg w-full max-w-4xl mx-auto">
            {previewImage && <ImagePreviewModal imageSrc={`data:image/png;base64,${previewImage}`} onClose={() => setPreviewImage(null)} />}
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="childName" className="block text-sm font-bold text-gray-700 mb-1">
                            {t('childsNameLabel')}
                        </label>
                        <input
                            id="childName"
                            type="text"
                            value={childName}
                            onChange={(e) => setChildName(e.target.value)}
                            placeholder={t('childsNamePlaceholder')}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition bg-white text-gray-800 placeholder-gray-500"
                            disabled={isLoading}
                        />
                    </div>
                    <div>
                        <label htmlFor="theme" className="block text-sm font-bold text-gray-700 mb-1">
                            {t('themeLabel')}
                        </label>
                        <input
                            id="theme"
                            type="text"
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                            placeholder={t('themePlaceholder')}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition bg-white text-gray-800 placeholder-gray-500"
                            disabled={isLoading}
                        />
                    </div>
                </div>
                <button
                    type="submit"
                    className="w-full bg-pink-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-pink-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-pink-500 transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:scale-100"
                    disabled={isLoading}
                >
                    {isLoading ? t('creatingButton') : t('generateButton')}
                </button>
            </form>

            {error && (
                <div className="mt-4 text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
                    <strong className="font-bold">{t('errorTitle')}</strong>
                    <span className="block sm:inline ml-2">{error}</span>
                </div>
            )}
            
            <div className="mt-8">
                {isLoading && <LoadingSpinner />}
                {pages.length > 0 && !isLoading && (
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-gray-700 mb-4">{t('pagesReadyTitle')}</h2>
                        <ImageGallery pages={pages} onRegenerate={handleRegenerate} onPreview={setPreviewImage} />
                        <button
                            onClick={handleDownload}
                            className="mt-8 bg-green-500 text-white font-bold py-3 px-8 rounded-full hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-transform transform hover:scale-105 text-lg"
                        >
                            {t('downloadButton')}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
