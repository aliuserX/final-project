import { useLanguage } from './LanguageContext';
import fa from '../locales/fa';
import en from '../locales/en';

type TranslationKey = keyof typeof fa;

export function useTranslation() {
    const { language } = useLanguage();
    const translations = language === 'en' ? en : fa;

    return function t(key: TranslationKey): string {
        return translations[key];
    };
}
