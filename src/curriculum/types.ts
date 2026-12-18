export type DifficultyTier = 1 | 2 | 3;
export type IslandId = 'fruit-meadow' | 'cozy-home';

export type WordCategory =
  | 'fruit'
  | 'color'
  | 'size'
  | 'number'
  | 'verb'
  | 'animal'
  | 'furniture'
  | 'preposition'
  | 'object';

export interface WordItem {
  id: string;
  word: string;
  plural: string;
  article: 'a' | 'an';
  islandId: IslandId;
  category: WordCategory;
  minTier: DifficultyTier;
  color: string;
  size?: 'big' | 'small';
  phonics: {
    missingIndex: number;
    phonemes: string[];
  };
  audioKey: string;
}

export type SentenceSlotRole = 'subject' | 'verb' | 'complement';

export interface WordTrainBlock {
  id: string;
  role: SentenceSlotRole;
  text: string;
  audioKey: string;
  islandId: IslandId;
  minTier: DifficultyTier;
  numberType?: 'singular' | 'plural';
  subjectKind?: 'animal' | 'person' | 'fruit';
  verbKind?: 'copula-is' | 'copula-are' | 'action-eat' | 'action-sleep' | 'action-jump' | 'action-play';
  complementKind?: 'place' | 'food';
  actorId?: string;
  propId?: string;
  preposition?: 'in' | 'on' | 'under';
  tense?: 'present' | 'continuous' | 'past';
  isSillyOk?: boolean;
}

export interface IslandConfig {
  id: IslandId;
  title: string;
  subtitle: string;
  unlockStars: number;
  themeColor: string;
  accentColor: string;
}

export interface PetDefinition {
  id: string;
  name: string;
  species: string;
  starCost: number;
  unlockOrder: number;
  audioKey: string;
}

export interface FurnitureDefinition {
  id: string;
  name: string;
  phrase: string;
  starCost: number;
  unlockOrder: number;
  audioKey: string;
}
