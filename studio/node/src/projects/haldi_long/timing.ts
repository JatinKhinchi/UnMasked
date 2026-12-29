// Word and sentence times of the three voiceovers joined end to end (made by studio/align/forced_align.py).
import words from '../../../../projects/haldi_long/words.json';
import sents from '../../../../projects/haldi_long/sentences.json';

export const WORDS = (words as {duration: number; words: {w: string; s: number; e: number; sid: number}[]}).words;
export const SENTS = sents as {id: number; text: string; t0: number; t1: number}[];
export const DURATION = (words as {duration: number}).duration + 1.2;
