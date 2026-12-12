import { useEffect, useMemo, useState } from 'react';
import { LangueContext } from './contexteLangue';
import {
  CLE_LANGUE,
  LANGUE_PAR_DEFAUT,
  normaliserLangue,
  traduire,
} from './traductions';

function langueInitiale() {
  try {
    return normaliserLangue(localStorage.getItem(CLE_LANGUE));
  } catch {
    return LANGUE_PAR_DEFAUT;
  }
}

export function LanguageProvider({ children }) {
  const [langue, setLangue] = useState(langueInitiale);

  useEffect(() => {
    document.documentElement.lang = langue;

    try {
      localStorage.setItem(CLE_LANGUE, langue);
    } catch {}
  }, [langue]);

  const valeur = useMemo(
    () => ({
      langue,
      locale: langue == 'fr' ? 'fr-FR' : 'en-US',
      setLangue,
      basculerLangue: () =>
        setLangue((actuelle) => (actuelle == 'fr' ? 'en' : 'fr')),
      t: (cle, variables) => traduire(cle, variables, langue),
    }),
    [langue]
  );

  return (
    <LangueContext.Provider value={valeur}>{children}</LangueContext.Provider>
  );
}
