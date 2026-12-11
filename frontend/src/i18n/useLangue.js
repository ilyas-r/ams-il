import { useContext } from 'react';
import { LangueContext } from './contexteLangue';

export function useLangue() {
  const contexte = useContext(LangueContext);
  if (!contexte) {
    throw new Error('useLangue doit être utilisé à l’intérieur de LanguageProvider.');
  }
  return contexte;
}
