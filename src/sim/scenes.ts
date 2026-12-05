import { castMember } from './life';
import { home, leaveLock, pensionLock, schoolLock, workLock, schoolOdds, type Lock } from './odds';
import type { Life, StageId, Stat } from './types';

export interface Outcome {
  text: string;
  flags?: string[];
  place?: Life['place'];
}

export interface ChoiceDef {
  id: string;
  label: (l: Life) => string;
  lock?: (l: Life) => Lock | null;
  why?: (l: Life) => Stat | null;
  outcome: (l: Life) => Outcome;
}

export interface SceneDef {
  id: string;
  stage: StageId;
  when?: (l: Life) => boolean;
  weight?: (l: Life) => number;
  title: (l: Life) => string;
  text: (l: Life) => string;
  choices: ChoiceDef[];
}

const has = (l: Life, flag: string) => l.flags.includes(flag);
const mother = (l: Life) => castMember(l, 'mother')?.name ?? 'your mother';
const friend = (l: Life) => castMember(l, 'friend')?.name ?? 'your friend';
const work = (l: Life, i = 0) => {
  const list = l.country.economy.livelihoods[l.place === 'home' ? l.setting : 'city'];
  return list[(i + l.given.length) % list.length];
};
const firstOf = (list: string[], l: Life, shift = 0) => list[(l.family.length + shift) % list.length];

export const SCENES: SceneDef[] = [
  // ── Early years ──────────────────────────────────────────────
  {
    id: 'fever',
    stage: 'early',
    title: () => 'The fever',
    text: (l) =>
      `You are three. ${l.country.society.commonIllness[0].toUpperCase()}${l.country.society.commonIllness.slice(1)} has you hot and heavy in ${home(l)}. ${mother(l)} sits by you and counts the coins in the tin.`,
    choices: [
      {
        id: 'doctor',
        label: () => 'Be carried to a doctor',
        lock: (l) =>
          l.wealth <= 2 && l.setting === 'countryside'
            ? { reason: 'The nearest clinic is hours away, and the fare there and back is more than the tin holds.', why: null }
            : null,
        outcome: () => ({ text: 'A doctor with cold hands listened to your chest. The medicine tasted of oranges. You were well in a week.' }),
      },
      {
        id: 'hold-on',
        label: (l) => `Hold on to ${mother(l)}'s sleeve all night`,
        outcome: (l) =>
          l.luck.health > 0.75
            ? { text: 'The fever broke on the fourth day. You were thin for a long time after, and people said you were never quite as strong.', flags: ['frail'] }
            : { text: `The fever broke before dawn. ${mother(l)} slept sitting up, still holding your hand.` },
      },
      {
        id: 'song',
        label: (l) => (castMember(l, 'grandmother') ? `Ask ${castMember(l, 'grandmother')!.name} for the old song` : 'Listen to the rain until you sleep'),
        outcome: (l) => ({ text: `You do not remember the fever. You remember the song, and you will hum it for the rest of your life without knowing where it came from.${l.luck.health > 0.8 ? ' Your lungs were weak afterwards.' : ''}`, flags: l.luck.health > 0.8 ? ['frail', 'song'] : ['song'] }),
      },
    ],
  },
  {
    id: 'first-word',
    stage: 'early',
    title: () => 'Your first word',
    text: (l) => `The house is full of ${firstOf(l.country.texture.sounds, l)} and voices in ${l.country.society.languages[0]}. Everyone is waiting for you to say something.`,
    choices: [
      { id: 'name', label: (l) => `Say "${mother(l)}"`, outcome: (l) => ({ text: `${mother(l)} told the story of your first word to anyone who would listen, for forty years.` }) },
      { id: 'food', label: (l) => `Point at the ${firstOf(l.country.texture.foods, l).split(' ').slice(0, 2).join(' ')} and say its name`, outcome: () => ({ text: 'Your first word was a food. Everyone laughed, and you laughed because they did.' }) },
      { id: 'quiet', label: () => 'Say nothing yet. Watch.', outcome: () => ({ text: 'You spoke late, and then all at once, in whole sentences, as if you had been saving them.', flags: ['watcher'] }) },
    ],
  },

  // ── Childhood ────────────────────────────────────────────────
  {
    id: 'school-road',
    stage: 'childhood',
    title: () => 'The road to school',
    text: (l) => `You are eight. The walk to school passes ${work(l)} and a dog that belongs to no one. ${friend(l)} is waiting at the corner, as always.`,
    choices: [
      { id: 'friend', label: (l) => `Walk with ${friend(l)} and tell each other everything`, outcome: (l) => ({ text: `${friend(l)} became the person who knew you best. You promised to stay friends forever, the way children do.`, flags: ['friend-close'] }) },
      { id: 'long-way', label: (l) => `Take the long way past ${work(l)}`, outcome: (l) => ({ text: `You watched the grown-ups at ${work(l)} every morning and decided, without telling anyone, what you would never do.`, flags: ['observer'] }) },
      { id: 'ahead', label: () => 'Run ahead to be first in class', outcome: () => ({ text: 'The teacher began to call on you. You liked it more than you admitted.', flags: ['studious'] }) },
    ],
  },
  {
    id: 'chores',
    stage: 'childhood',
    when: (l) => l.wealth <= 3,
    weight: (l) => (l.setting === 'countryside' ? 3 : 1),
    title: () => 'Before the sun is high',
    text: (l) => `There is work before school: water, the younger ones, ${work(l)}. ${mother(l)} cannot do it all.`,
    choices: [
      { id: 'help', label: () => 'Help without being asked', outcome: (l) => ({ text: `You learned the work so well your hands knew it before you did. ${mother(l)} leaned on you after that.`, flags: ['relied-on'] }) },
      { id: 'lamp', label: () => 'Help, then study late by the lamp', outcome: () => ({ text: 'You were always tired that year. Your marks crept up anyway.', flags: ['studious'] }) },
      { id: 'play', label: () => 'Slip away to play', outcome: (l) => ({ text: `You spent the morning by the water with ${friend(l)}. You were scolded, and it was worth it.`, flags: ['friend-close'] }) },
    ],
  },
  {
    id: 'gift',
    stage: 'childhood',
    title: (l) => `Good at ${l.aptitude}`,
    text: (l) => `A teacher notices that you are good with ${l.aptitude}. "Have you thought about it?" she asks. You are eight; you have not.`,
    choices: [
      { id: 'lean-in', label: () => 'Practise every day', outcome: (l) => ({ text: `${l.aptitude[0].toUpperCase()}${l.aptitude.slice(1)} became the thing you went back to when everything else was hard.`, flags: ['gift'] }) },
      { id: 'show', label: () => 'Show your family', outcome: (l) => ({ text: l.wealth <= 2 ? 'They were proud, and then worried about what it would cost.' : 'They found you a tutor the same week.', flags: l.wealth <= 2 ? [] : ['gift', 'studious'] }) },
      { id: 'hide', label: () => 'Keep it to yourself', outcome: () => ({ text: 'You let it go quietly. Years later, you would wonder.' }) },
    ],
  },
  {
    id: 'festival',
    stage: 'childhood',
    title: () => 'The festival',
    text: (l) => `${firstOf(l.country.texture.festivals, l)[0].toUpperCase()}${firstOf(l.country.texture.festivals, l).slice(1)}. The whole street is out.`,
    choices: [
      { id: 'family', label: () => 'Stay close to your family', outcome: (l) => ({ text: `You fell asleep on ${mother(l)}'s lap before it ended. You would remember the light more than anything else.` }) },
      { id: 'friends', label: (l) => `Run off with ${friend(l)}`, outcome: () => ({ text: 'You got lost for an hour and found your way back on your own. You felt older after that.', flags: ['friend-close'] }) },
      { id: 'watch', label: () => 'Watch the adults', outcome: () => ({ text: 'You saw who gave and who took, who was welcome and who was not. You kept it all.', flags: ['observer'] }) },
    ],
  },

  // ── Youth ────────────────────────────────────────────────────
  {
    id: 'school-fork',
    stage: 'youth',
    title: () => 'After lower school',
    text: (l) => `You are fifteen and have finished lower secondary school. ${has(l, 'studious') ? 'Your teachers say you should go on.' : 'Some of your classmates have already started work.'}`,
    choices: [
      {
        id: 'continue',
        label: () => 'Go on to upper secondary school',
        lock: schoolLock,
        why: (l) => l.country.society.secondaryCompletion[l.sex],
        outcome: (l) => ({
          text: has(l, 'studious') ? 'You went on. School was where you felt most like yourself.' : 'You went on, a little surprised to be there.',
          flags: ['secondary'],
        }),
      },
      {
        id: 'work',
        label: (l) => `Start work at ${work(l)}`,
        lock: workLock,
        outcome: (l) => ({ text: `You started at ${work(l)}. The first pay you gave to ${mother(l)}. The second you kept.`, flags: ['early-work'] }),
      },
      {
        id: 'home',
        label: () => 'Stay home and help the family',
        outcome: (l) => ({ text: `You stayed. The house ran on you. ${schoolOdds(l) > 60 ? 'Your old classmates went on without you.' : 'Most girls and boys you knew did the same.'}`, flags: ['stayed-home'] }),
      },
    ],
  },

  // ── Coming of age ────────────────────────────────────────────
  {
    id: 'lottery',
    stage: 'coming',
    when: (l) => l.country.politics.militaryService === 'lottery' && l.sex === 'male',
    weight: () => 6,
    title: () => 'The draft lottery',
    text: () => 'You are twenty-one. Young men stand in a hot hall waiting to pull a card from a box: black means free, red means two years in the army.',
    choices: [
      {
        id: 'draw',
        label: () => 'Pull a card',
        outcome: (l) =>
          l.luck.lottery < 0.3
            ? { text: 'Red. Your mother cried in the hall. Two years of drills, sun and boredom, and friends you never saw again.', flags: ['served'] }
            : { text: 'Black. You walked out into the sun and could not stop laughing.' },
      },
      {
        id: 'volunteer',
        label: () => 'Volunteer, for a shorter term',
        outcome: () => ({ text: 'You chose it before it chose you. It was hard, and it was yours.', flags: ['served'] }),
      },
      {
        id: 'defer',
        label: () => 'Defer as a student',
        lock: (l) => (has(l, 'secondary') ? null : { reason: 'Deferral is for students who finished upper school and joined reserve training. You did not.', why: l.country.society.secondaryCompletion[l.sex] }),
        outcome: () => ({ text: 'The reserve training was enough. You never had to draw.' }),
      },
    ],
  },
  {
    id: 'university',
    stage: 'coming',
    when: (l) => has(l, 'secondary'),
    weight: () => 3,
    title: () => 'The entrance exam',
    text: (l) => `You are twenty. The exam results are pinned up in the hall. ${l.wealth <= 2 ? 'Your family has already counted what a degree would cost.' : 'Your family expects you to go.'}`,
    choices: [
      {
        id: 'enrol',
        label: () => 'Enrol at university',
        lock: (l) =>
          l.wealth <= 2 && l.country.economy.schoolCost !== 'free' && l.luck.school > 0.35
            ? { reason: 'The fees, the rent in the city and the years without pay add up to more than your family can borrow.', why: null }
            : null,
        outcome: () => ({ text: 'You moved into a room with three others and learned more from them than from the lectures.', flags: ['degree'], place: 'city' }),
      },
      { id: 'job', label: (l) => `Start work at ${work(l, 1)}`, lock: workLock, outcome: (l) => ({ text: `You started at ${work(l, 1)} and sent money home every month.` }) },
      { id: 'wait', label: () => 'Wait a year and think', outcome: () => ({ text: 'The year became two. You did not regret it as much as people said you would.' }) },
    ],
  },
  {
    id: 'leave-home',
    stage: 'coming',
    title: () => 'The bus out',
    text: (l) => `You are twenty. People talk about ${l.setting === 'city' ? 'going abroad' : 'the city'} the way they talk about weather: always, and as if it will happen to them.`,
    choices: [
      {
        id: 'city',
        label: (l) => (l.setting === 'city' ? 'Move across the city, out of the family home' : `Go to the city for work at ${l.country.economy.livelihoods.city[0]}`),
        outcome: (l) => ({ text: l.setting === 'city' ? 'Your own room, your own key. You ate badly and were happy.' : 'The first night in the city you could not sleep for the noise. By the tenth you could not sleep without it.', place: 'city', flags: ['left-home'] }),
      },
      {
        id: 'abroad',
        label: () => 'Go abroad',
        lock: leaveLock,
        outcome: () => ({ text: 'You left with one bag. Everything after that was in a second language.', place: 'abroad', flags: ['left-home', 'abroad'] }),
      },
      {
        id: 'stay',
        label: () => 'Stay near your family',
        outcome: (l) => ({ text: `You stayed. When people left, you were the one who stayed behind and kept the place. ${friend(l)} ${castMember(l, 'friend')?.fate === 'leaves' ? 'left that year.' : 'stayed too.'}`, flags: ['rooted'] }),
      },
    ],
  },

  // ── Adulthood ────────────────────────────────────────────────
  {
    id: 'children',
    stage: 'adult',
    title: () => 'A child?',
    text: (l) => `You are thirty. The person you share your life with asks the question everyone else has been asking for years.${l.place === 'abroad' ? ' Your mother asks it by video call.' : ''}`,
    choices: [
      { id: 'one', label: () => 'One child', why: (l) => l.country.society.childrenPerWoman, outcome: () => ({ text: 'A daughter. You had not known you could be this frightened or this glad.', flags: ['children'] }) },
      { id: 'many', label: () => 'As many as come', why: (l) => l.country.society.childrenPerWoman, outcome: () => ({ text: 'Three, in the end. The house was never quiet again.', flags: ['children', 'big-family'] }) },
      { id: 'none', label: () => 'Not now. Maybe not ever.', outcome: () => ({ text: 'You chose a life with more room in it. Some people never understood that, and you stopped explaining.', flags: ['no-children'] }) },
    ],
  },
  {
    id: 'offer',
    stage: 'adult',
    weight: (l) => (has(l, 'degree') || has(l, 'gift') ? 3 : 1),
    title: () => 'An offer',
    text: (l) => `You are thirty. Someone offers you a better job${l.place === 'abroad' ? ' back home' : ' in another city'}: more money, longer hours, far from everyone you know.`,
    choices: [
      { id: 'take', label: () => 'Take it', lock: workLock, outcome: () => ({ text: 'You took it. You were good at it. You were also lonely, more than you told anyone.', flags: ['ambitious'] }) },
      { id: 'refuse', label: () => 'Stay where your people are', outcome: () => ({ text: 'You stayed. The money would have been nice. You do not think about it often.', flags: ['rooted'] }) },
      { id: 'own', label: (l) => (l.wealth >= 3 ? 'Start something of your own instead' : 'Save to start something of your own'), outcome: (l) => (l.wealth >= 3 ? { text: 'A small shop with your name over the door. It failed once and then it didn\'t.', flags: ['own-business'] } : { text: 'You saved for years. The savings went to a hospital bill instead.', flags: ['setback'] }) },
    ],
  },

  // ── Middle years ─────────────────────────────────────────────
  {
    id: 'parent-old',
    stage: 'middle',
    when: (l) => !!castMember(l, 'mother'),
    title: (l) => `${mother(l)} is getting old`,
    text: (l) => `You are forty-seven. ${mother(l)} forgets the names of things now. Someone has to decide.`,
    choices: [
      { id: 'move-in', label: () => 'Bring her to live with you', outcome: (l) => ({ text: `She lived with you for the rest of her life. Some evenings she called you by your grandmother's name, and you answered.`, flags: l.place === 'abroad' ? ['brought-mother'] : ['carer'] }) },
      { id: 'money', label: () => 'Send money every month', outcome: () => ({ text: 'You sent money and called on Sundays. It was not the same, and you both pretended it was.' }) },
      {
        id: 'care',
        label: () => 'Pay for proper care',
        lock: (l) => (l.wealth <= 2 && !has(l, 'degree') ? { reason: 'A paid carer costs more each month than you earn.', why: null } : null),
        outcome: () => ({ text: 'A kind woman came every day. Your mother liked her more than she liked you, and you were glad.' }),
      },
    ],
  },
  {
    id: 'friend-returns',
    stage: 'middle',
    weight: (l) => (has(l, 'friend-close') ? 4 : 1),
    title: (l) => `News of ${friend(l)}`,
    text: (l) => {
      const f = castMember(l, 'friend');
      const fate = f?.fate ?? 'stays';
      const line = {
        stays: 'never left the old street and runs a stall there now',
        leaves: 'went abroad years ago and is back for a visit',
        struggles: 'has had a hard few years and is not well',
        prospers: 'did well, better than anyone expected',
      }[fate];
      return `You are forty-seven. You hear that ${friend(l)} ${line}.${has(l, 'friend-close') ? ' You used to tell each other everything.' : ''}`;
    },
    choices: [
      { id: 'visit', label: () => 'Go and see them', outcome: (l) => ({ text: `You sat together for hours. ${has(l, 'friend-close') ? 'It was as if no time had passed.' : 'You were strangers at first, then not.'}`, flags: ['reunited'] }) },
      { id: 'write', label: () => 'Send a message', outcome: () => ({ text: 'You wrote three drafts and sent the shortest one. The reply came a week later, and it was kind.' }) },
      { id: 'leave-it', label: () => 'Let the past be', outcome: () => ({ text: 'You thought about them on the walk home, and then you didn\'t.' }) },
    ],
  },

  // ── Late years ───────────────────────────────────────────────
  {
    id: 'retire',
    stage: 'late',
    title: () => 'Rest',
    text: (l) => `You are sixty-six. Your knees and your back have opinions now. ${l.place === 'abroad' ? 'You think about going home.' : 'The young ones do the heavy work.'}`,
    choices: [
      { id: 'pension', label: () => 'Stop working and live on a pension', lock: pensionLock, why: (l) => l.country.economy.pension, outcome: () => ({ text: 'The mornings became yours. You did not know what to do with them for a year, and then you did.', flags: ['retired'] }) },
      { id: 'keep', label: (l) => `Keep working, at ${work(l, 2)}`, outcome: () => ({ text: 'You kept working, slower, until the day you couldn\'t.', flags: ['worked-on'] }) },
      {
        id: 'children-care',
        label: () => 'Live with your children',
        lock: (l) => (has(l, 'children') ? null : { reason: 'There are no children to go to. You chose that, or it chose you.', why: null }),
        outcome: () => ({ text: 'Your grandchildren climbed on you as if you were furniture. You let them.', flags: ['with-family'] }),
      },
    ],
  },
  {
    id: 'telling',
    stage: 'late',
    when: (l) => l.history.some((h) => h.kept),
    weight: () => 2,
    title: () => 'A story',
    text: (l) => `You are sixty-six. ${has(l, 'children') ? 'A grandchild' : 'A neighbour\'s child'} asks what it was like when you were young. Which story do you tell?`,
    choices: [
      { id: 'kept-0', label: (l) => keptLabel(l, 0), lock: (l) => keptLock(l, 0), outcome: (l) => ({ text: `You told it slowly: ${keptText(l, 0)}` }) },
      { id: 'kept-1', label: (l) => keptLabel(l, 1), lock: (l) => keptLock(l, 1), outcome: (l) => ({ text: `You told it slowly: ${keptText(l, 1)}` }) },
      { id: 'nothing', label: () => '"It was a long time ago."', outcome: () => ({ text: 'You smiled and said nothing. Some things you keep.' }) },
    ],
  },
];

function kept(l: Life) {
  return l.history.filter((h) => h.kept).map((h) => h.kept!);
}
function keptLabel(l: Life, i: number) {
  const k = kept(l)[i];
  return k ? `Tell the story of: "${k.text.slice(0, 48)}${k.text.length > 48 ? '…' : ''}"` : 'A story you did not keep';
}
function keptText(l: Life, i: number) {
  return kept(l)[i]?.text ?? '';
}
function keptLock(l: Life, i: number): Lock | null {
  return kept(l)[i] ? null : { reason: 'You did not keep a memory for this one.', why: null };
}
