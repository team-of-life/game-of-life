import type { DecisionDef, LastingDef, Lean } from '../types.ts';

/**
 * Everyday choices: two cards, one small step each. Every card leans one way.
 * Leaning the same way twice makes it a habit, which then pays or costs every
 * time the years pass.
 */
export const HABITS: Record<Lean, LastingDef & { line: string }> = {
  people: { kind: 'habit', label: 'showing up for people', upkeep: { bonds: 1 }, line: 'It has become who you are: you show up for people.' },
  work: { kind: 'habit', label: 'putting work first', money: 0.03, upkeep: { joy: -1 }, line: 'It has become who you are: the work comes first.' },
  body: { kind: 'habit', label: 'looking after your body', upkeep: { health: 1 }, line: 'It has become who you are: you look after your body.' },
  learning: { kind: 'habit', label: 'always learning', upkeep: { knowledge: 1 }, line: 'It has become who you are: you are always learning something.' },
  self: { kind: 'habit', label: 'keeping time for yourself', upkeep: { joy: 1 }, line: 'It has become who you are: you keep some time for yourself.' },
};

export const EVERYDAY: DecisionDef[] = [
  // Childhood
  {
    id: 'lamp',
    type: 'everyday',
    stages: ['childhood'],
    title: 'After supper',
    text: 'Supper is cleared away. There is an hour before sleep.',
    options: [
      { id: 'lessons', label: 'Do your lessons by the lamp', lean: 'learning', effects: { knowledge: 1 }, result: 'You copy the letters until they stop wobbling.' },
      { id: 'listen', label: 'Listen to the grown-ups talk', lean: 'people', effects: { bonds: 1 }, result: 'You sit very still so nobody sends you to bed. You learn who owes what to whom.' },
    ],
  },
  {
    id: 'busy-season',
    type: 'everyday',
    stages: ['childhood'],
    title: 'The busy season',
    text: 'It is the busy season at {work}, and {mother} could use small hands.',
    options: [
      { id: 'help', label: 'Help', lean: 'work', effects: { money: 0.02 }, result: 'You carry and count and fetch. {mother} gives you a coin and tells you to save it.' },
      { id: 'slip-away', label: 'Slip away with the other children', lean: 'self', effects: { joy: 1 }, result: 'You run. Nobody chases you, and the afternoon lasts for ever.' },
    ],
  },
  {
    id: 'coin',
    type: 'everyday',
    stages: ['childhood'],
    title: 'A coin of your own',
    text: 'At festival time an uncle presses a coin into your hand.',
    shows: ['overlay:festival'],
    options: [
      { id: 'spend', label: 'Spend it on {food}', lean: 'self', effects: { joy: 1 }, result: 'You eat it slowly, standing in the street, and it is the best thing you have ever tasted.' },
      { id: 'tin', label: 'Give it to {mother} for the tin', lean: 'people', effects: { bonds: 1, money: 0.01 }, result: 'She looks at you for a long moment, then puts it in the tin.' },
    ],
  },
  {
    id: 'little-one',
    type: 'everyday',
    stages: ['childhood'],
    when: [{ cast: 'sibling' }],
    title: 'The little one',
    text: '{sibling} is crying, and the grown-ups are all busy.',
    options: [
      { id: 'pick-up', label: 'Go to {sibling}', lean: 'people', effects: { bonds: 1 }, result: 'You make faces until the crying turns into hiccups, then into a laugh.' },
      { id: 'finish-game', label: 'Finish your game first', lean: 'self', effects: { joy: 1 }, result: 'You win the game. Someone else goes, eventually.' },
    ],
  },
  {
    id: 'way-to-school',
    type: 'everyday',
    stages: ['childhood'],
    title: 'The way to school',
    text: 'The way to school is long, and there are two ways to take it.',
    options: [
      { id: 'run', label: 'Run the whole way', lean: 'body', effects: { health: 1 }, result: 'You arrive first, out of breath, every day for a year.' },
      { id: 'talk', label: 'Walk with the others and talk', lean: 'people', effects: { bonds: 1 }, result: 'By the end of the year you know everybody’s secrets.' },
    ],
  },
  // Adolescence
  {
    id: 'cigarette',
    type: 'everyday',
    stages: ['adolescence'],
    title: 'Behind the wall',
    text: 'Behind the wall the older ones are passing a cigarette. One of them holds it out to you.',
    options: [
      {
        id: 'take',
        label: 'Take it',
        lean: 'people',
        effects: { bonds: 1 },
        adds: { kind: 'smoking', label: 'smoking', upkeep: { health: -1 }, upkeepFrom: 'midlife', money: -0.02, shows: ['object:cigarettes'] },
        flags: ['smokes'],
        result: 'You cough, and they laugh, and then you are one of them.',
        price: 'The packet becomes a daily thing.',
      },
      { id: 'refuse', label: 'Wave it away', lean: 'body', effects: { joy: -1 }, result: 'You say you have to get home. Nobody stops you.', price: 'You walk back alone, a little stung.' },
    ],
  },
  {
    id: 'evening-lessons',
    type: 'everyday',
    stages: ['adolescence'],
    title: 'The evenings',
    text: 'A teacher offers extra lessons in the evenings. On the same evenings, {work} needs hands.',
    options: [
      { id: 'lessons', label: 'Take the lessons', lean: 'learning', effects: { knowledge: 1 }, result: 'You fall asleep over the page more than once, and still it goes in.' },
      { id: 'hours', label: 'Take the paid hours', lean: 'work', effects: { money: 0.04 }, result: 'You bring home your own money for the first time.' },
    ],
  },
  {
    id: 'long-holiday',
    type: 'everyday',
    stages: ['adolescence'],
    title: 'The long holiday',
    text: 'The long holiday begins. Your friends have plans, and your family has work that needs doing.',
    options: [
      { id: 'friends', label: 'Go with your friends', lean: 'self', effects: { joy: 1 }, result: 'For years afterwards, one of you only has to say a word from that summer and the rest start laughing.' },
      { id: 'family', label: 'Work beside your family', lean: 'people', effects: { bonds: 1 }, result: 'You work in a row, not talking much. {mother} hums, which she only does when she is content.' },
    ],
  },
  {
    id: 'letters',
    type: 'everyday',
    stages: ['adolescence'],
    title: 'What the good jobs want',
    text: 'A cousin back from the city says the good jobs go to people who can read a contract and write a proper letter.',
    options: [
      { id: 'practise', label: 'Practise every night', lean: 'learning', effects: { knowledge: 1 }, result: 'You fill three exercise books with letters to nobody.' },
      { id: 'sleep', label: 'Sleep; you are tired enough', lean: 'body', effects: { health: 1 }, result: 'You sleep like a stone and wake before the light.' },
    ],
  },
  {
    id: 'contest',
    type: 'everyday',
    stages: ['adolescence'],
    when: [{ has: 'pastime' }],
    title: 'The contest in town',
    text: 'There is a contest in town for {pastime}. Entering means days away from home and from work.',
    options: [
      { id: 'enter', label: 'Enter', lean: 'self', effects: { joy: 1 }, result: 'You do not win. You come home taller anyway.' },
      { id: 'stay', label: 'Stay, and do what is needed', lean: 'work', effects: { money: 0.03 }, result: 'You hear afterwards who won. You could have beaten them.' },
    ],
  },
  // Young adulthood and midlife (used by the "even" and "full" plans)
  {
    id: 'extra-shifts',
    type: 'everyday',
    stages: ['young', 'midlife'],
    title: 'Extra shifts',
    text: 'There are extra shifts on offer for the whole season.',
    options: [
      { id: 'take', label: 'Take them', lean: 'work', effects: { money: 0.08 }, result: 'You work every hour offered. The tin fills.' },
      { id: 'evenings', label: 'Keep your evenings', lean: 'self', effects: { joy: 1 }, result: 'You go home when the light is still good.' },
    ],
  },
  {
    id: 'festival-home',
    type: 'everyday',
    stages: ['young', 'midlife'],
    when: [{ flag: 'moved-away' }],
    title: 'Festival time at home',
    text: 'At home it is festival time. The fare is dear, and the holiday shift pays double.',
    shows: ['overlay:festival'],
    options: [
      { id: 'go', label: 'Go home', lean: 'people', effects: { bonds: 1, money: -0.04 }, result: 'You arrive after dark. Everyone talks at once, and {food} is on the table.' },
      { id: 'work', label: 'Work the holiday shift', lean: 'work', effects: { money: 0.04 }, result: 'You send a gift with a neighbour and eat alone.' },
    ],
  },
  {
    id: 'cousin-loan',
    type: 'everyday',
    stages: ['young', 'midlife', 'later'],
    title: 'A cousin asks',
    text: 'A cousin asks to borrow money. You both know it may not come back.',
    options: [
      { id: 'lend', label: 'Lend it', lean: 'people', effects: { bonds: 1, money: -0.08 }, result: 'You lend it. It comes back in pieces, over years, with apologies.' },
      { id: 'refuse', label: 'Say you cannot', lean: 'self', effects: { bonds: -1 }, result: 'You say you cannot. Your cousin nods, and does not ask again.' },
    ],
  },
  // Later life
  {
    id: 'pain',
    type: 'everyday',
    stages: ['later'],
    title: 'A pain that comes and goes',
    text: 'There is a pain that comes and goes. The clinic costs money and a day’s work.',
    options: [
      { id: 'clinic', label: 'Go now', lean: 'body', effects: { health: 1, money: -0.05 }, result: 'The doctor finds it early. You take the tablets and it settles.' },
      {
        id: 'wait',
        label: 'Wait; it may pass',
        lean: 'work',
        gamble: { odds: 0.5, lose: { effects: { health: -1 }, result: 'It does not pass. By the time you go, it has taken something from you.' } },
        result: 'It passes, as these things sometimes do.',
      },
    ],
  },
  {
    id: 'early-hours',
    type: 'everyday',
    stages: ['later'],
    title: 'Before the others wake',
    text: 'You wake before the others now. The first hour of the day is yours.',
    options: [
      { id: 'walk', label: 'Walk, every morning', lean: 'body', effects: { health: 1 }, result: 'You walk the same loop in every weather. People set their clocks by you.' },
      { id: 'accounts', label: 'Use it for the accounts', lean: 'work', effects: { money: 0.04 }, result: 'You find three small leaks in the household money and stop them.' },
    ],
  },
  {
    id: 'old-quarrel',
    type: 'everyday',
    stages: ['later'],
    title: 'An old quarrel',
    text: 'There is someone you have not spoken to in years, over something neither of you can quite name.',
    options: [
      { id: 'knock', label: 'Go and knock on the door', lean: 'people', effects: { bonds: 1 }, result: 'The door opens. Neither of you mentions it. You are given tea.' },
      { id: 'let-lie', label: 'Let it lie', lean: 'self', effects: { joy: 1 }, result: 'You decide you are too old to carry it, and too old to mend it. It gets lighter anyway.' },
    ],
  },
  {
    id: 'money-put-by',
    type: 'everyday',
    stages: ['later'],
    title: 'A little money put by',
    text: 'There is a little money put by, and two things it could do.',
    options: [
      { id: 'roof', label: 'Mend the roof and paint the walls', lean: 'self', effects: { joy: 1, money: -0.1 }, shows: ['home:improved'], result: 'The house looks the way you always meant it to.' },
      { id: 'neighbour', label: 'Lend it to a neighbour in trouble', lean: 'people', effects: { bonds: 1, money: -0.1 }, result: 'You hand it over in an envelope and change the subject.' },
    ],
  },
  // Old age
  {
    id: 'celebration',
    type: 'everyday',
    stages: ['old'],
    title: 'The celebration',
    text: 'The young ones want you at the celebration. It will be loud, and it will be late.',
    shows: ['overlay:festival'],
    options: [
      { id: 'go', label: 'Go, and stay to the end', lean: 'people', effects: { bonds: 1 }, result: 'You are given the best chair. Somebody’s baby falls asleep on you.' },
      { id: 'quiet', label: 'Stay home in the quiet', lean: 'body', effects: { health: 1 }, result: 'You hear the music from far off and sleep well.' },
    ],
  },
  {
    id: 'stories',
    type: 'everyday',
    stages: ['old'],
    title: 'What it was like',
    text: 'A child asks what it was like when you were small.',
    options: [
      { id: 'tell', label: 'Tell it all, properly', lean: 'people', effects: { bonds: 1 }, result: 'You begin with {home}, and it takes all afternoon. The child does not move.' },
      { id: 'write', label: 'Write it down instead, slowly', lean: 'learning', effects: { knowledge: 1 }, result: 'You fill a school exercise book, a page a day, in your careful hand.' },
    ],
  },
  {
    id: 'patch',
    type: 'everyday',
    stages: ['old'],
    title: 'The patch behind the house',
    text: 'The patch of ground behind the house has gone wild.',
    shows: ['object:garden'],
    options: [
      { id: 'dig', label: 'Dig it over, a little each day', lean: 'body', effects: { health: 1 }, result: 'By the end of the season there are beans, and your hands remember everything.' },
      { id: 'sit', label: 'Sit in it as it is', lean: 'self', effects: { joy: 1 }, result: 'You carry a chair out. The birds get used to you.' },
    ],
  },
];
