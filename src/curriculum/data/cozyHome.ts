import type {
  FurnitureDefinition,
  IslandConfig,
  PetDefinition,
  WordItem,
  WordTrainBlock,
} from '../types';
import { createWordFactory } from './wordFactory';

export const COZY_HOME_ISLAND: IslandConfig = {
  id: 'cozy-home',
  title: 'Cozy Home',
  subtitle: 'Pets, Rooms & Where Things Are',
  unlockStars: 12,
  themeColor: '#FFE5B4',
  accentColor: '#74C0FC',
};

const makeWord = createWordFactory('cozy-home');

export const COZY_HOME_WORDS: WordItem[] = [
  makeWord('cat', 'cat', 'animal', 1, '#FFB703', 1, ['c', 'a', 't']),
  makeWord('dog', 'dog', 'animal', 1, '#D4A373', 1, ['d', 'o', 'g']),
  makeWord('frog', 'frog', 'animal', 1, '#70E000', 2, ['f', 'r', 'o', 'g']),
  makeWord('bird', 'bird', 'animal', 1, '#4CC9F0', 1, ['b', 'ir', 'd']),
  makeWord('rabbit', 'rabbit', 'animal', 2, '#F8EDEB', 1, ['r', 'a', 'b', 'i', 't']),
  makeWord('elephant', 'elephant', 'animal', 2, '#ADB5BD', 0, ['e', 'l', 'e', 'f', 'a', 'n', 't']),
  makeWord('fox', 'fox', 'animal', 2, '#F77F00', 1, ['f', 'o', 'x'], 'foxes'),
  makeWord('owl', 'owl', 'animal', 2, '#B08968', 0, ['ow', 'l']),
  makeWord('duck', 'duck', 'animal', 1, '#FFD166', 1, ['d', 'u', 'ck']),
  makeWord('fish', 'fish', 'animal', 1, '#48CAE4', 1, ['f', 'i', 'sh'], 'fish'),
  makeWord('bed', 'bed', 'furniture', 1, '#74C0FC', 1, ['b', 'e', 'd']),
  makeWord('chair', 'chair', 'furniture', 1, '#F4A261', 2, ['ch', 'ai', 'r']),
  makeWord('box', 'box', 'furniture', 1, '#E9C46A', 1, ['b', 'o', 'x'], 'boxes'),
  makeWord('table', 'table', 'furniture', 2, '#DDA15E', 1, ['t', 'a', 'b', 'le']),
  makeWord('sofa', 'sofa', 'furniture', 2, '#FF8A7A', 1, ['s', 'o', 'f', 'a']),
  makeWord('cup', 'cup', 'object', 1, '#A5D8FF', 1, ['c', 'u', 'p']),
  makeWord('hat', 'hat', 'object', 1, '#FF6B6B', 1, ['h', 'a', 't']),
  makeWord('lamp', 'lamp', 'furniture', 2, '#FFE066', 1, ['l', 'a', 'm', 'p']),
  makeWord('rug', 'rug', 'furniture', 2, '#B197FC', 1, ['r', 'u', 'g']),
  makeWord('book', 'book', 'object', 1, '#69DB7C', 1, ['b', 'oo', 'k']),
  makeWord('clock', 'clock', 'object', 3, '#FFA94D', 2, ['c', 'l', 'o', 'ck']),
  makeWord('shoe', 'shoe', 'object', 2, '#845EF7', 1, ['sh', 'oo']),
  makeWord('in', 'in', 'preposition', 2, '#74C0FC', 0, ['i', 'n'], 'in'),
  makeWord('on', 'on', 'preposition', 2, '#69DB7C', 0, ['o', 'n'], 'on'),
  makeWord('under', 'under', 'preposition', 2, '#FF8A7A', 0, ['u', 'n', 'd', 'er'], 'under'),
  makeWord('sleep', 'sleep', 'verb', 1, '#B197FC', 2, ['s', 'l', 'ee', 'p'], 'sleeps'),
  makeWord('jump', 'jump', 'verb', 1, '#FFD166', 1, ['j', 'u', 'm', 'p'], 'jumps'),
  makeWord('sit', 'sit', 'verb', 2, '#8CE99A', 1, ['s', 'i', 't'], 'sits'),
  makeWord('run', 'run', 'verb', 2, '#FF8787', 1, ['r', 'u', 'n'], 'runs'),
  makeWord('play', 'play', 'verb', 3, '#4CC9F0', 2, ['p', 'l', 'ay'], 'plays'),
];

export const COZY_HOME_TRAIN_BLOCKS: WordTrainBlock[] = [
  { id: 'sub-cat', role: 'subject', text: 'The cat', audioKey: 'the_cat', islandId: 'cozy-home', minTier: 1, numberType: 'singular', subjectKind: 'animal', actorId: 'cat' },
  { id: 'sub-cats', role: 'subject', text: 'The cats', audioKey: 'the_cats', islandId: 'cozy-home', minTier: 2, numberType: 'plural', subjectKind: 'animal', actorId: 'cat' },
  { id: 'sub-frog', role: 'subject', text: 'The frog', audioKey: 'the_frog', islandId: 'cozy-home', minTier: 1, numberType: 'singular', subjectKind: 'animal', actorId: 'frog' },
  { id: 'sub-elephant', role: 'subject', text: 'The elephant', audioKey: 'the_elephant', islandId: 'cozy-home', minTier: 2, numberType: 'singular', subjectKind: 'animal', actorId: 'elephant', isSillyOk: true },
  { id: 'verb-is-sleeping', role: 'verb', text: 'is sleeping', audioKey: 'is_sleeping', islandId: 'cozy-home', minTier: 2, numberType: 'singular', verbKind: 'action-sleep', tense: 'continuous' },
  { id: 'verb-are-sleeping', role: 'verb', text: 'are sleeping', audioKey: 'are_sleeping', islandId: 'cozy-home', minTier: 2, numberType: 'plural', verbKind: 'action-sleep', tense: 'continuous' },
  { id: 'verb-is-jumping', role: 'verb', text: 'is jumping', audioKey: 'is_jumping', islandId: 'cozy-home', minTier: 2, numberType: 'singular', verbKind: 'action-jump', tense: 'continuous' },
  { id: 'verb-played', role: 'verb', text: 'played', audioKey: 'played', islandId: 'cozy-home', minTier: 3, verbKind: 'action-play', tense: 'past' },
  { id: 'comp-on-bed', role: 'complement', text: 'on the bed', audioKey: 'on_the_bed', islandId: 'cozy-home', minTier: 1, complementKind: 'place', propId: 'bed', preposition: 'on' },
  { id: 'comp-under-chair', role: 'complement', text: 'under the chair', audioKey: 'under_the_chair', islandId: 'cozy-home', minTier: 2, complementKind: 'place', propId: 'chair', preposition: 'under' },
  { id: 'comp-in-box', role: 'complement', text: 'in the box', audioKey: 'in_the_box', islandId: 'cozy-home', minTier: 2, complementKind: 'place', propId: 'box', preposition: 'in' },
  { id: 'comp-in-cup', role: 'complement', text: 'in the cup', audioKey: 'in_the_cup', islandId: 'cozy-home', minTier: 2, complementKind: 'place', propId: 'cup', preposition: 'in', isSillyOk: true },
];

export const TREEHOUSE_PETS: PetDefinition[] = [
  { id: 'pet-fox', name: 'Pip the Fox', species: 'fox', starCost: 0, unlockOrder: 1, audioKey: 'the_fox' },
  { id: 'pet-dino', name: 'Bobo the Dino', species: 'dino', starCost: 6, unlockOrder: 2, audioKey: 'the_dino' },
  { id: 'pet-owl', name: 'Lulu the Owl', species: 'owl', starCost: 10, unlockOrder: 3, audioKey: 'the_owl' },
];

export const TREEHOUSE_FURNITURE: FurnitureDefinition[] = [
  { id: 'furn-bed', name: 'Blue Bed', phrase: "It's a blue bed!", starCost: 0, unlockOrder: 1, audioKey: 'blue_bed' },
  { id: 'furn-chair', name: 'Cozy Chair', phrase: "It's a cozy chair!", starCost: 4, unlockOrder: 2, audioKey: 'cozy_chair' },
  { id: 'furn-lamp', name: 'Star Lamp', phrase: "It's a star lamp!", starCost: 6, unlockOrder: 3, audioKey: 'star_lamp' },
  { id: 'furn-sofa', name: 'Cloud Sofa', phrase: "It's a cloud sofa!", starCost: 8, unlockOrder: 4, audioKey: 'cloud_sofa' },
  { id: 'furn-table', name: 'Oak Table', phrase: "It's an oak table!", starCost: 10, unlockOrder: 5, audioKey: 'oak_table' },
  { id: 'furn-rug', name: 'Rainbow Rug', phrase: "It's a rainbow rug!", starCost: 12, unlockOrder: 6, audioKey: 'rainbow_rug' },
];
