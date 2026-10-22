import en from './en';
import hi from './hi';
import bn from './bn';
import te from './te';
import ta from './ta';
import mr from './mr';
import kn from './kn';
import ml from './ml';

export const translations = { en, hi, bn, te, ta, mr, kn, ml };
export type LanguageCode = keyof typeof translations;
