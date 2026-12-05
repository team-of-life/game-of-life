import type { DecisionDef, StageId } from '../types.ts';

const ALL: StageId[] = ['childhood', 'adolescence', 'young', 'midlife', 'later', 'old'];

/**
 * Crises replace the next decision when a stat has fallen to the floor, when
 * money is owed, or when the life holds more than it has room for. Every card
 * is hard. Looked up by id from the engine.
 */
export const CRISES: DecisionDef[] = [
  {
    id: 'crisis-health',
    type: 'crisis',
    stages: ALL,
    title: 'Your body gives out',
    text: 'Your body gives out. You cannot stand without the room turning.',
    options: [
      { id: 'rest', label: 'Rest for a season, whatever it costs', effects: { health: 2, money: -0.2 }, result: 'You lie still for three months while the money runs out. You get up again.' },
      { id: 'care', label: 'Pay for proper care', cost: 0.3, effects: { health: 3 }, result: 'There is a clean bed, and a doctor who has time. You come back most of the way.' },
      {
        id: 'work-on',
        label: 'Carry on as if nothing were wrong',
        effects: { money: 0.05, health: 1 },
        fatal: true,
        gamble: { odds: 0.6, lose: { result: 'One Tuesday you do not get up.' } },
        result: 'You get through it, somehow, one day at a time.',
      },
    ],
  },
  {
    id: 'crisis-money',
    type: 'crisis',
    stages: ALL,
    title: 'Nothing left',
    text: 'There is nothing left, and money is owed to people who have started to come to the door.',
    options: [
      { id: 'sell', label: 'Sell what the household owns', effects: { joy: -2 }, clearDebt: true, shows: ['home:bare'], result: 'The furniture goes, and the good clothes. The debt is paid. The rooms echo.' },
      {
        id: 'borrow',
        label: 'Ask everyone who trusts you',
        requires: [{ cond: { min: { bonds: 3 } }, reason: 'Not open: too few people would lend to you. Bonds too low.' }],
        effects: { bonds: -2 },
        clearDebt: true,
        result: 'They give what they can, and some of them cannot spare it. The debt is paid.',
      },
      { id: 'hard-work', label: 'Take the hardest, worst-paid work there is', effects: { health: -2 }, clearDebt: true, result: 'You do the work nobody else will, for a year. The debt is paid.' },
    ],
  },
  {
    id: 'crisis-bonds',
    type: 'crisis',
    stages: ALL,
    title: 'Alone',
    text: 'A week passes in which nobody says your name.',
    options: [
      { id: 'gathering', label: 'Go where people gather, though you dread it', effects: { bonds: 2, joy: -1 }, result: 'You stand at the edge for an hour. Then someone moves along the bench to make room.' },
      { id: 'mend', label: 'Go back to someone you let down, and say so', effects: { bonds: 3, joy: -2 }, result: 'It is the hardest walk you have made. The door opens.' },
      { id: 'as-you-are', label: 'Stay as you are', effects: { joy: -1 }, result: 'You tell yourself you prefer it. Some days that is nearly true.' },
    ],
  },
  {
    id: 'crisis-joy',
    type: 'crisis',
    stages: ALL,
    title: 'A grey year',
    text: 'A grey year. You get up, you do what must be done, you lie down.',
    options: [
      { id: 'stop', label: 'Stop for a season', effects: { joy: 2, money: -0.1 }, result: 'You stop. For weeks you do nothing at all. Slowly, the colour comes back.' },
      { id: 'push', label: 'Push through it', effects: { joy: 1, health: -1 }, result: 'You keep going because you do not know what else to do. One morning it is a little lighter.' },
    ],
  },
  {
    id: 'crisis-room',
    type: 'crisis',
    stages: ALL,
    title: 'Too much',
    text: 'There are more claims on you than there are hours in the day, and something is going to give.',
    options: [
      { id: 'drop-pastime', label: 'Let go of {pastime}', when: [{ has: 'pastime' }], effects: { joy: -1 }, drops: ['pastime'], result: 'You put it away for when there is time. There is not time.' },
      { id: 'drop-hours', label: 'Give up the long hours', when: [{ lacks: 'pastime' }, { has: 'work' }], effects: { income: -0.3 }, drops: ['work'], result: 'You take easier work for less money, and are home in daylight.' },
      { id: 'pay-help', label: 'Pay someone to help', cost: 0.1, adds: { kind: 'help', label: 'paid help at home', slots: -1, money: -0.05 }, result: 'A neighbour’s daughter comes each morning. It costs, and it is worth it.' },
      { id: 'carry', label: 'Carry all of it', effects: { health: -1 }, result: 'You carry all of it. Nobody thanks you, because nobody sees.' },
    ],
  },
];
