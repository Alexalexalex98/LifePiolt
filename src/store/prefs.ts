import { create } from 'zustand';

import { persisted } from './persist';

/** Stili di risposta tra cui l'utente può scegliere (Profilo > Cosa LifePilot sa di te). */
export const answerStyles = [
  { id: 'diretto', label: 'Risposte dirette e operative', hint: 'Vado al punto e propongo subito cosa fare.' },
  { id: 'discorsivo', label: 'Più discorsive', hint: 'Spiego il perché e il contesto, con più dettagli.' },
  { id: 'breve', label: 'Molto brevi', hint: 'Una o due frasi, solo l\'essenziale.' },
] as const;
export type AnswerStyle = (typeof answerStyles)[number]['id'];
export const DEFAULT_STYLE: AnswerStyle = 'diretto';
export const styleLabel = (id: string) => answerStyles.find((x) => x.id === id)?.label ?? answerStyles[0].label;

type PrefsState = {
  answerStyle: AnswerStyle;
  setAnswerStyle: (s: AnswerStyle) => void;
  /** a chi si mostrano i nuovi post: tutti, oppure solo chi ti segue */
  postAudience: 'public' | 'followers';
  /** «Ci siamo incrociati»: spento di partenza; la scelta vera sta sul server, qui serve a sapere se leggere la posizione */
  crossOn: boolean;
  setCrossOn: (v: boolean) => void;
  /** incroci anche con il telefono in tasca: scelta a parte, spenta di partenza; si spegne insieme a crossOn */
  crossBg: boolean;
  setCrossBg: (v: boolean) => void;
  setPostAudience: (a: 'public' | 'followers') => void;
  /** a chi si mostrano i nuovi annunci, servizi, seminari e idee */
  listingAudience: 'public' | 'followers' | 'not_followers';
  setListingAudience: (a: 'public' | 'followers' | 'not_followers') => void;
  reset: () => void;
};

export const usePrefs = create<PrefsState>()(
  persisted<PrefsState>('prefs', (set) => ({
    answerStyle: DEFAULT_STYLE,
    setAnswerStyle: (answerStyle) => set({ answerStyle }),
    postAudience: 'public',
    crossOn: false,
    setCrossOn: (crossOn) => set(crossOn ? { crossOn } : { crossOn, crossBg: false }),
    crossBg: false,
    setCrossBg: (crossBg) => set({ crossBg }),
    setPostAudience: (postAudience) => set({ postAudience }),
    listingAudience: 'public',
    setListingAudience: (listingAudience) => set({ listingAudience }),
    reset: () => set({ answerStyle: DEFAULT_STYLE, postAudience: 'public', crossOn: false, crossBg: false, listingAudience: 'public' }),
  })),
);
