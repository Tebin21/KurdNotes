import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import ku from '@/locales/ku.json';
import en from '@/locales/en.json';
import { DEFAULT_LANGUAGE, type LanguageCode } from '@/types/language';

void i18next.use(initReactI18next).init({
  resources: {
    ku: { translation: ku },
    en: { translation: en },
  },
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  interpolation: { escapeValue: false },
});

export function syncLanguage(language: LanguageCode): void {
  if (i18next.language !== language) {
    void i18next.changeLanguage(language);
  }
}

export default i18next;
