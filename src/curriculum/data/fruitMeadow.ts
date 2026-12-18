import type { IslandConfig, WordItem, WordTrainBlock } from '../types';
import { createWordFactory } from './wordFactory';

export const FRUIT_MEADOW_ISLAND: IslandConfig = {
  id: 'fruit-meadow',
  title: 'Fruit Meadow',
  subtitle: 'Colors, Numbers & Tasty Words',
  unlockStars: 0,
  themeColor: '#B7E4C7',
  accentColor: '#FF8A7A',
};

const makeWord = createWordFactory('fruit-meadow');

export const FRUIT_MEADOW_WORDS: WordItem[] = [
  makeWord('apple', 'apple', 'fruit', 1, '#FF6B6B', 0, ['a', 'p', 'p', 'l', 'e']),
  makeWord('banana', 'banana', 'fruit', 1, '#FFD166', 1, ['b', 'a', 'n', 'a', 'n', 'a']),
  makeWord('orange', 'orange', 'fruit', 1, '#FFA94D', 0, ['o', 'r', 'a', 'n', 'g', 'e']),
  makeWord('pear', 'pear', 'fruit', 1, '#B5E48C', 1, ['p', 'ea', 'r']),
  makeWord('grape', 'grape', 'fruit', 1, '#B197FC', 2, ['g', 'r', 'a', 'p', 'e']),
  makeWord('peach', 'peach', 'fruit', 2, '#FFADAD', 1, ['p', 'ea', 'ch'], 'peaches'),
  makeWord('lemon', 'lemon', 'fruit', 2, '#FFE066', 1, ['l', 'e', 'm', 'o', 'n']),
  makeWord('melon', 'melon', 'fruit', 2, '#8CE99A', 1, ['m', 'e', 'l', 'o', 'n']),
  makeWord('cherry', 'cherry', 'fruit', 2, '#FA5252', 2, ['ch', 'e', 'r', 'y'], 'cherries'),
  makeWord('plum', 'plum', 'fruit', 2, '#9775FA', 2, ['p', 'l', 'u', 'm']),
  makeWord('mango', 'mango', 'fruit', 3, '#FFC078', 1, ['m', 'a', 'n', 'g', 'o'], 'mangoes'),
  makeWord('berry', 'berry', 'fruit', 3, '#F06595', 1, ['b', 'e', 'r', 'y'], 'berries'),
  makeWord('kiwi', 'kiwi', 'fruit', 3, '#94D82D', 1, ['k', 'i', 'w', 'i']),
  makeWord('fig', 'fig', 'fruit', 3, '#845EF7', 1, ['f', 'i', 'g']),
  makeWord('lime', 'lime', 'fruit', 3, '#69DB7C', 1, ['l', 'i', 'm', 'e']),
  makeWord('red', 'red', 'color', 1, '#FF6B6B', 1, ['r', 'e', 'd'], 'red'),
  makeWord('yellow', 'yellow', 'color', 1, '#FFD166', 1, ['y', 'e', 'l', 'ow'], 'yellow'),
  makeWord('green', 'green', 'color', 1, '#69DB7C', 2, ['g', 'r', 'ee', 'n'], 'green'),
  makeWord('purple', 'purple', 'color', 2, '#B197FC', 1, ['p', 'ur', 'p', 'le'], 'purple'),
  makeWord('pink', 'pink', 'color', 2, '#FAA2C1', 1, ['p', 'i', 'n', 'k'], 'pink'),
  makeWord('big', 'big', 'size', 1, '#74C0FC', 1, ['b', 'i', 'g'], 'big'),
  makeWord('small', 'small', 'size', 1, '#A5D8FF', 2, ['s', 'm', 'a', 'll'], 'small'),
  makeWord('one', 'one', 'number', 1, '#FFE066', 0, ['w', 'uh', 'n'], 'one'),
  makeWord('two', 'two', 'number', 1, '#FFD43B', 1, ['t', 'oo'], 'two'),
  makeWord('three', 'three', 'number', 1, '#FCC419', 2, ['th', 'r', 'ee'], 'three'),
  makeWord('four', 'four', 'number', 2, '#FFA94D', 1, ['f', 'or'], 'four'),
  makeWord('five', 'five', 'number', 2, '#FF922B', 1, ['f', 'i', 'v'], 'five'),
  makeWord('eat', 'eat', 'verb', 1, '#FF8787', 0, ['ee', 't'], 'eats'),
  makeWord('wash', 'wash', 'verb', 2, '#74C0FC', 1, ['w', 'o', 'sh'], 'washes'),
  makeWord('pick', 'pick', 'verb', 3, '#8CE99A', 1, ['p', 'i', 'ck'], 'picks'),
];

export const FRUIT_MEADOW_TRAIN_BLOCKS: WordTrainBlock[] = [
  { id: 'sub-monkey', role: 'subject', text: 'The monkey', audioKey: 'the_monkey', islandId: 'fruit-meadow', minTier: 1, numberType: 'singular', subjectKind: 'animal', actorId: 'monkey' },
  { id: 'sub-monkeys', role: 'subject', text: 'Two monkeys', audioKey: 'two_monkeys', islandId: 'fruit-meadow', minTier: 1, numberType: 'plural', subjectKind: 'animal', actorId: 'monkey' },
  { id: 'sub-apple', role: 'subject', text: 'The apple', audioKey: 'the_apple', islandId: 'fruit-meadow', minTier: 1, numberType: 'singular', subjectKind: 'fruit', actorId: 'apple' },
  { id: 'sub-apples', role: 'subject', text: 'The apples', audioKey: 'the_apples', islandId: 'fruit-meadow', minTier: 2, numberType: 'plural', subjectKind: 'fruit', actorId: 'apple' },
  { id: 'verb-eats', role: 'verb', text: 'eats', audioKey: 'eats', islandId: 'fruit-meadow', minTier: 1, numberType: 'singular', verbKind: 'action-eat', tense: 'present' },
  { id: 'verb-eat', role: 'verb', text: 'eat', audioKey: 'eat', islandId: 'fruit-meadow', minTier: 1, numberType: 'plural', verbKind: 'action-eat', tense: 'present' },
  { id: 'verb-ate', role: 'verb', text: 'ate', audioKey: 'ate', islandId: 'fruit-meadow', minTier: 3, verbKind: 'action-eat', tense: 'past' },
  { id: 'verb-is', role: 'verb', text: 'is', audioKey: 'is', islandId: 'fruit-meadow', minTier: 1, numberType: 'singular', verbKind: 'copula-is', tense: 'present' },
  { id: 'verb-are', role: 'verb', text: 'are', audioKey: 'are', islandId: 'fruit-meadow', minTier: 2, numberType: 'plural', verbKind: 'copula-are', tense: 'present' },
  { id: 'comp-red-apple', role: 'complement', text: 'a red apple', audioKey: 'a_red_apple', islandId: 'fruit-meadow', minTier: 1, complementKind: 'food', propId: 'apple' },
  { id: 'comp-yellow-banana', role: 'complement', text: 'a yellow banana', audioKey: 'a_yellow_banana', islandId: 'fruit-meadow', minTier: 1, complementKind: 'food', propId: 'banana' },
  { id: 'comp-green-pear', role: 'complement', text: 'a green pear', audioKey: 'a_green_pear', islandId: 'fruit-meadow', minTier: 2, complementKind: 'food', propId: 'pear' },
];
