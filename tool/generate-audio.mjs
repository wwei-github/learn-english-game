import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'public/audio/en');
fs.mkdirSync(OUT_DIR, { recursive: true });

function hasVoice(voiceName) {
  try {
    const output = execFileSync('say', ['-v', '?'], { encoding: 'utf8' });
    const pattern = new RegExp(`^${voiceName}\\s+`, 'i');
    return output.split('\n').some((line) => pattern.test(line.trim()));
  } catch {
    return false;
  }
}

const voiceArgs = hasVoice('Samantha') ? ['-v', 'Samantha'] : [];

const CLIPS = {
  apple: 'apple',
  banana: 'banana',
  orange: 'orange',
  pear: 'pear',
  grape: 'grape',
  peach: 'peach',
  lemon: 'lemon',
  melon: 'melon',
  cherry: 'cherry',
  plum: 'plum',
  mango: 'mango',
  berry: 'berry',
  kiwi: 'kiwi',
  fig: 'fig',
  lime: 'lime',
  red: 'red',
  yellow: 'yellow',
  green: 'green',
  purple: 'purple',
  pink: 'pink',
  big: 'big',
  small: 'small',
  one: 'one',
  two: 'two',
  three: 'three',
  four: 'four',
  five: 'five',
  eat: 'eat',
  wash: 'wash',
  pick: 'pick',
  cat: 'cat',
  dog: 'dog',
  frog: 'frog',
  bird: 'bird',
  rabbit: 'rabbit',
  elephant: 'elephant',
  fox: 'fox',
  owl: 'owl',
  duck: 'duck',
  fish: 'fish',
  bed: 'bed',
  chair: 'chair',
  box: 'box',
  table: 'table',
  sofa: 'sofa',
  cup: 'cup',
  hat: 'hat',
  lamp: 'lamp',
  rug: 'rug',
  book: 'book',
  clock: 'clock',
  shoe: 'shoe',
  in: 'in',
  on: 'on',
  under: 'under',
  sleep: 'sleep',
  jump: 'jump',
  sit: 'sit',
  run: 'run',
  play: 'play',
  the_monkey: 'The monkey',
  two_monkeys: 'Two monkeys',
  the_apple: 'The apple',
  the_apples: 'The apples',
  eats: 'eats',
  ate: 'ate',
  is: 'is',
  are: 'are',
  a_red_apple: 'a red apple',
  a_yellow_banana: 'a yellow banana',
  a_green_pear: 'a green pear',
  the_cat: 'The cat',
  the_cats: 'The cats',
  the_frog: 'The frog',
  the_elephant: 'The elephant',
  is_sleeping: 'is sleeping',
  are_sleeping: 'are sleeping',
  is_jumping: 'is jumping',
  played: 'played',
  on_the_bed: 'on the bed',
  under_the_chair: 'under the chair',
  in_the_box: 'in the box',
  in_the_cup: 'in the cup',
  the_fox: 'Pip the fox',
  the_dino: 'Bobo the dino',
  the_owl: 'Lulu the owl',
  blue_bed: "It's a blue bed",
  cozy_chair: "It's a cozy chair",
  star_lamp: "It's a star lamp",
  cloud_sofa: "It's a cloud sofa",
  oak_table: "It's an oak table",
  rainbow_rug: "It's a rainbow rug",
};

for (const [key, spoken] of Object.entries(CLIPS)) {
  const aiffPath = path.join(OUT_DIR, `${key}.aiff`);
  const m4aPath = path.join(OUT_DIR, `${key}.m4a`);
  execFileSync('say', [...voiceArgs, '-r', '165', '-o', aiffPath, spoken]);
  execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', aiffPath, m4aPath]);
  fs.unlinkSync(aiffPath);
}

console.log(`Generated ${Object.keys(CLIPS).length} English audio clips in ${OUT_DIR}`);
