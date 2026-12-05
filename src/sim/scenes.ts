import { tx } from './i18n';
import { castMember } from './life';
import { home, leaveLock, pensionLock, schoolLock, workLock, schoolOdds, type Lock } from './odds';
import { noun } from './th-nouns';
import type { Aptitude, Life, StageId, Stat } from './types';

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
const mother = (l: Life) => castMember(l, 'mother')?.name ?? tx('your mother', 'แม่ของคุณ');
const friend = (l: Life) => castMember(l, 'friend')?.name ?? tx('your friend', 'เพื่อนของคุณ');
const work = (l: Life, i = 0) => {
  const list = l.country.economy.livelihoods[l.place === 'home' ? l.setting : 'city'];
  return noun(list[(i + l.given.length) % list.length]);
};
const firstOf = (list: string[], l: Life, shift = 0) => list[(l.family.length + shift) % list.length];
const APTITUDE_TH: Record<Aptitude, string> = {
  numbers: 'ตัวเลข',
  hands: 'งานมือ',
  words: 'ถ้อยคำ',
  music: 'ดนตรี',
  caring: 'การดูแลคนอื่น',
  moving: 'การเคลื่อนไหวร่างกาย',
};
const aptTh = (l: Life) => APTITUDE_TH[l.aptitude];

export const SCENES: SceneDef[] = [
  // ── Early years ──────────────────────────────────────────────
  {
    id: 'fever',
    stage: 'early',
    title: () => tx('The fever', 'คืนที่จับไข้'),
    text: (l) =>
      tx(
        `You are three. ${l.country.society.commonIllness[0].toUpperCase()}${l.country.society.commonIllness.slice(1)} has you hot and heavy in ${home(l)}. ${mother(l)} sits by you and counts the coins in the tin.`,
        `คุณอายุ 3 ขวบ นอนป่วยด้วย${noun(l.country.society.commonIllness)} ตัวร้อนและหนักอึ้งอยู่ใน${home(l)} ${mother(l)} นั่งอยู่ข้างคุณ นับเหรียญในกระป๋อง`,
      ),
    choices: [
      {
        id: 'doctor',
        label: () => tx('Be carried to a doctor', 'ให้คนอุ้มไปหาหมอ'),
        lock: (l) =>
          l.wealth <= 2 && l.setting === 'countryside'
            ? {
                reason: tx(
                  'The nearest clinic is hours away, and the fare there and back is more than the tin holds.',
                  'คลินิกที่ใกล้ที่สุดอยู่ห่างออกไปหลายชั่วโมง ค่ารถไปกลับแพงกว่าเงินทั้งหมดในกระป๋อง',
                ),
                why: null,
              }
            : null,
        outcome: () => ({
          text: tx(
            'A doctor with cold hands listened to your chest. The medicine tasted of oranges. You were well in a week.',
            'หมอมือเย็นเฉียบฟังเสียงในอกของคุณ ยามีรสส้ม ไม่ถึงสัปดาห์คุณก็หายดี',
          ),
        }),
      },
      {
        id: 'hold-on',
        label: (l) => tx(`Hold on to ${mother(l)}'s sleeve all night`, `กำแขนเสื้อของ ${mother(l)} ไว้ทั้งคืน`),
        outcome: (l) =>
          l.luck.health > 0.75
            ? {
                text: tx(
                  'The fever broke on the fourth day. You were thin for a long time after, and people said you were never quite as strong.',
                  'ไข้ลดลงในวันที่ 4 หลังจากนั้นคุณผอมไปอีกนาน และใครๆ ก็ว่าคุณไม่เคยแข็งแรงเท่าเดิมอีกเลย',
                ),
                flags: ['frail'],
              }
            : { text: tx(`The fever broke before dawn. ${mother(l)} slept sitting up, still holding your hand.`, `ไข้ลดลงก่อนรุ่งสาง ${mother(l)} นั่งหลับไปทั้งที่ยังกุมมือคุณไว้`) },
      },
      {
        id: 'song',
        label: (l) =>
          castMember(l, 'grandmother')
            ? tx(`Ask ${castMember(l, 'grandmother')!.name} for the old song`, `ขอให้ ${castMember(l, 'grandmother')!.name} ร้องเพลงเก่าเพลงนั้น`)
            : tx('Listen to the rain until you sleep', 'ฟังเสียงฝนจนหลับไป'),
        outcome: (l) => ({
          text: tx(
            `You do not remember the fever. You remember the song, and you will hum it for the rest of your life without knowing where it came from.${l.luck.health > 0.8 ? ' Your lungs were weak afterwards.' : ''}`,
            `คุณจำไข้ครั้งนั้นไม่ได้ คุณจำได้แต่เพลง และคุณจะฮัมเพลงนั้นไปตลอดชีวิตโดยไม่รู้ว่ามันมาจากไหน${l.luck.health > 0.8 ? ' หลังจากนั้นปอดของคุณก็ไม่ค่อยแข็งแรง' : ''}`,
          ),
          flags: l.luck.health > 0.8 ? ['frail', 'song'] : ['song'],
        }),
      },
    ],
  },
  {
    id: 'first-word',
    stage: 'early',
    title: () => tx('Your first word', 'คำแรกของคุณ'),
    text: (l) =>
      tx(
        `The house is full of ${firstOf(l.country.texture.sounds, l)} and voices in ${l.country.society.languages[0]}. Everyone is waiting for you to say something.`,
        `บ้านเต็มไปด้วย${noun(firstOf(l.country.texture.sounds, l))}และเสียงพูดภาษา${noun(l.country.society.languages[0])} ทุกคนรอให้คุณพูดอะไรสักคำ`,
      ),
    choices: [
      {
        id: 'name',
        label: (l) => tx(`Say "${mother(l)}"`, `พูดว่า "${mother(l)}"`),
        outcome: (l) => ({ text: tx(`${mother(l)} told the story of your first word to anyone who would listen, for forty years.`, `${mother(l)} เล่าเรื่องคำแรกของคุณให้ทุกคนที่ยอมฟังฟัง อยู่อย่างนั้น 40 ปี`) }),
      },
      {
        id: 'food',
        label: (l) =>
          tx(
            `Point at the ${firstOf(l.country.texture.foods, l).split(' ').slice(0, 2).join(' ')} and say its name`,
            `ชี้ไปที่${noun(firstOf(l.country.texture.foods, l))}แล้วพูดชื่อมันออกมา`,
          ),
        outcome: () => ({ text: tx('Your first word was a food. Everyone laughed, and you laughed because they did.', 'คำแรกของคุณคือชื่ออาหาร ทุกคนหัวเราะ และคุณก็หัวเราะตามเพราะเห็นพวกเขาหัวเราะ') }),
      },
      {
        id: 'quiet',
        label: () => tx('Say nothing yet. Watch.', 'ยังไม่พูดอะไร เฝ้าดูไปก่อน'),
        outcome: () => ({ text: tx('You spoke late, and then all at once, in whole sentences, as if you had been saving them.', 'คุณพูดช้า แล้วจู่ๆ ก็พูดออกมาเป็นประโยคยาวทีเดียว ราวกับเก็บสะสมไว้นาน'), flags: ['watcher'] }),
      },
    ],
  },

  // ── Childhood ────────────────────────────────────────────────
  {
    id: 'school-road',
    stage: 'childhood',
    title: () => tx('The road to school', 'ทางไปโรงเรียน'),
    text: (l) =>
      tx(
        `You are eight. The walk to school passes ${work(l)} and a dog that belongs to no one. ${friend(l)} is waiting at the corner, as always.`,
        `คุณอายุ 8 ขวบ ทางเดินไปโรงเรียนผ่าน${work(l)} และหมาตัวหนึ่งที่ไม่มีเจ้าของ ${friend(l)} รออยู่ที่หัวมุมเหมือนทุกวัน`,
      ),
    choices: [
      {
        id: 'friend',
        label: (l) => tx(`Walk with ${friend(l)} and tell each other everything`, `เดินไปกับ ${friend(l)} และเล่าทุกเรื่องให้กันฟัง`),
        outcome: (l) => ({
          text: tx(
            `${friend(l)} became the person who knew you best. You promised to stay friends forever, the way children do.`,
            `${friend(l)} กลายเป็นคนที่รู้จักคุณดีที่สุด คุณสองคนสัญญาว่าจะเป็นเพื่อนกันตลอดไป อย่างที่เด็กๆ ชอบสัญญากัน`,
          ),
          flags: ['friend-close'],
        }),
      },
      {
        id: 'long-way',
        label: (l) => tx(`Take the long way past ${work(l)}`, `เดินอ้อมไปทาง${work(l)}`),
        outcome: (l) => ({
          text: tx(
            `You watched the grown-ups at ${work(l)} every morning and decided, without telling anyone, what you would never do.`,
            `คุณเฝ้าดูผู้ใหญ่ที่${work(l)}ทุกเช้า แล้วตัดสินใจเงียบๆ โดยไม่บอกใคร ว่าอะไรที่คุณจะไม่มีวันทำ`,
          ),
          flags: ['observer'],
        }),
      },
      {
        id: 'ahead',
        label: () => tx('Run ahead to be first in class', 'วิ่งนำไปให้ถึงห้องเรียนก่อนใคร'),
        outcome: () => ({ text: tx('The teacher began to call on you. You liked it more than you admitted.', 'ครูเริ่มเรียกให้คุณตอบ คุณชอบมันมากกว่าที่ยอมรับ'), flags: ['studious'] }),
      },
    ],
  },
  {
    id: 'chores',
    stage: 'childhood',
    when: (l) => l.wealth <= 3,
    weight: (l) => (l.setting === 'countryside' ? 3 : 1),
    title: () => tx('Before the sun is high', 'ก่อนแดดจะแรง'),
    text: (l) =>
      tx(
        `There is work before school: water, the younger ones, ${work(l)}. ${mother(l)} cannot do it all.`,
        `มีงานต้องทำก่อนไปโรงเรียน ทั้งตักน้ำ ดูแลน้องๆ และงานที่${work(l)} ${mother(l)} ทำคนเดียวไม่ไหว`,
      ),
    choices: [
      {
        id: 'help',
        label: () => tx('Help without being asked', 'ช่วยโดยไม่ต้องรอให้ใครขอ'),
        outcome: (l) => ({
          text: tx(
            `You learned the work so well your hands knew it before you did. ${mother(l)} leaned on you after that.`,
            `คุณทำงานจนคล่อง มือรู้ก่อนใจเสียอีก หลังจากนั้น ${mother(l)} ก็พึ่งพาคุณ`,
          ),
          flags: ['relied-on'],
        }),
      },
      {
        id: 'lamp',
        label: () => tx('Help, then study late by the lamp', 'ช่วยงานเสร็จแล้วอ่านหนังสือดึกใต้ตะเกียง'),
        outcome: () => ({ text: tx('You were always tired that year. Your marks crept up anyway.', 'ปีนั้นคุณเหนื่อยตลอดเวลา แต่คะแนนก็ค่อยๆ ขยับขึ้น'), flags: ['studious'] }),
      },
      {
        id: 'play',
        label: () => tx('Slip away to play', 'แอบหนีไปเล่น'),
        outcome: (l) => ({
          text: tx(`You spent the morning by the water with ${friend(l)}. You were scolded, and it was worth it.`, `คุณใช้เวลาทั้งเช้าอยู่ริมน้ำกับ ${friend(l)} คุณโดนดุ และมันก็คุ้ม`),
          flags: ['friend-close'],
        }),
      },
    ],
  },
  {
    id: 'gift',
    stage: 'childhood',
    title: (l) => tx(`Good at ${l.aptitude}`, `เก่งเรื่อง${aptTh(l)}`),
    text: (l) =>
      tx(
        `A teacher notices that you are good with ${l.aptitude}. "Have you thought about it?" she asks. You are eight; you have not.`,
        `ครูคนหนึ่งสังเกตว่าคุณเก่งเรื่อง${aptTh(l)} "เคยคิดเรื่องนี้บ้างไหม" เธอถาม คุณอายุ 8 ขวบ คุณยังไม่เคยคิด`,
      ),
    choices: [
      {
        id: 'lean-in',
        label: () => tx('Practise every day', 'ฝึกทุกวัน'),
        outcome: (l) => ({
          text: tx(
            `${l.aptitude[0].toUpperCase()}${l.aptitude.slice(1)} became the thing you went back to when everything else was hard.`,
            `${aptTh(l)}กลายเป็นสิ่งที่คุณกลับไปหาทุกครั้งที่เรื่องอื่นยากเกินไป`,
          ),
          flags: ['gift'],
        }),
      },
      {
        id: 'show',
        label: () => tx('Show your family', 'บอกให้ครอบครัวรู้'),
        outcome: (l) => ({
          text:
            l.wealth <= 2
              ? tx('They were proud, and then worried about what it would cost.', 'พวกเขาภูมิใจ แล้วก็กังวลว่ามันจะต้องใช้เงินเท่าไร')
              : tx('They found you a tutor the same week.', 'พวกเขาหาครูพิเศษให้คุณภายในสัปดาห์นั้น'),
          flags: l.wealth <= 2 ? [] : ['gift', 'studious'],
        }),
      },
      {
        id: 'hide',
        label: () => tx('Keep it to yourself', 'เก็บไว้คนเดียว'),
        outcome: () => ({ text: tx('You let it go quietly. Years later, you would wonder.', 'คุณปล่อยมันไปเงียบๆ หลายปีต่อมา คุณยังสงสัยอยู่') }),
      },
    ],
  },
  {
    id: 'festival',
    stage: 'childhood',
    title: () => tx('The festival', 'งานเทศกาล'),
    text: (l) =>
      tx(
        `${firstOf(l.country.texture.festivals, l)[0].toUpperCase()}${firstOf(l.country.texture.festivals, l).slice(1)}. The whole street is out.`,
        `${noun(firstOf(l.country.texture.festivals, l))} คนทั้งถนนออกมากันหมด`,
      ),
    choices: [
      {
        id: 'family',
        label: () => tx('Stay close to your family', 'อยู่ใกล้ๆ ครอบครัว'),
        outcome: (l) => ({
          text: tx(
            `You fell asleep on ${mother(l)}'s lap before it ended. You would remember the light more than anything else.`,
            `คุณหลับไปบนตักของ ${mother(l)} ก่อนงานจะเลิก สิ่งที่คุณจำได้มากกว่าอะไรทั้งหมดคือแสงไฟ`,
          ),
        }),
      },
      {
        id: 'friends',
        label: (l) => tx(`Run off with ${friend(l)}`, `วิ่งหนีไปเที่ยวกับ ${friend(l)}`),
        outcome: () => ({
          text: tx('You got lost for an hour and found your way back on your own. You felt older after that.', 'คุณหลงทางอยู่ชั่วโมงหนึ่ง แล้วหาทางกลับมาได้เอง หลังจากนั้นคุณรู้สึกว่าตัวเองโตขึ้น'),
          flags: ['friend-close'],
        }),
      },
      {
        id: 'watch',
        label: () => tx('Watch the adults', 'เฝ้าดูผู้ใหญ่'),
        outcome: () => ({
          text: tx('You saw who gave and who took, who was welcome and who was not. You kept it all.', 'คุณเห็นว่าใครให้และใครเอา ใครได้รับการต้อนรับและใครไม่ได้ คุณเก็บทุกอย่างไว้ในใจ'),
          flags: ['observer'],
        }),
      },
    ],
  },

  // ── Youth ────────────────────────────────────────────────────
  {
    id: 'school-fork',
    stage: 'youth',
    title: () => tx('After lower school', 'หลังจบมัธยมต้น'),
    text: (l) =>
      tx(
        `You are fifteen and have finished lower secondary school. ${has(l, 'studious') ? 'Your teachers say you should go on.' : 'Some of your classmates have already started work.'}`,
        `คุณอายุ 15 ปี เรียนจบมัธยมต้นแล้ว ${has(l, 'studious') ? 'ครูบอกว่าคุณควรเรียนต่อ' : 'เพื่อนร่วมชั้นบางคนเริ่มทำงานไปแล้ว'}`,
      ),
    choices: [
      {
        id: 'continue',
        label: () => tx('Go on to upper secondary school', 'เรียนต่อมัธยมปลาย'),
        lock: schoolLock,
        why: (l) => l.country.society.secondaryCompletion[l.sex],
        outcome: (l) => ({
          text: has(l, 'studious')
            ? tx('You went on. School was where you felt most like yourself.', 'คุณเรียนต่อ โรงเรียนคือที่ที่คุณรู้สึกเป็นตัวเองมากที่สุด')
            : tx('You went on, a little surprised to be there.', 'คุณเรียนต่อ แปลกใจอยู่บ้างที่ได้มาถึงตรงนี้'),
          flags: ['secondary'],
        }),
      },
      {
        id: 'work',
        label: (l) => tx(`Start work at ${work(l)}`, `เริ่มทำงานที่${work(l)}`),
        lock: workLock,
        outcome: (l) => ({
          text: tx(`You started at ${work(l)}. The first pay you gave to ${mother(l)}. The second you kept.`, `คุณเริ่มทำงานที่${work(l)} ค่าจ้างก้อนแรกคุณให้ ${mother(l)} ก้อนที่สองคุณเก็บไว้เอง`),
          flags: ['early-work'],
        }),
      },
      {
        id: 'home',
        label: () => tx('Stay home and help the family', 'อยู่บ้านช่วยครอบครัว'),
        outcome: (l) => ({
          text: tx(
            `You stayed. The house ran on you. ${schoolOdds(l) > 60 ? 'Your old classmates went on without you.' : 'Most girls and boys you knew did the same.'}`,
            `คุณอยู่บ้าน บ้านทั้งหลังเดินไปได้เพราะคุณ ${schoolOdds(l) > 60 ? 'เพื่อนร่วมชั้นเก่าเรียนต่อกันไปโดยไม่มีคุณ' : 'เด็กส่วนใหญ่ที่คุณรู้จักก็ทำแบบเดียวกัน'}`,
          ),
          flags: ['stayed-home'],
        }),
      },
    ],
  },

  // ── Coming of age ────────────────────────────────────────────
  {
    id: 'lottery',
    stage: 'coming',
    when: (l) => l.country.politics.militaryService === 'lottery' && l.sex === 'male',
    weight: () => 6,
    title: () => tx('The draft lottery', 'จับใบดำใบแดง'),
    text: () =>
      tx(
        'You are twenty-one. Young men stand in a hot hall waiting to pull a card from a box: black means free, red means two years in the army.',
        'คุณอายุ 21 ปี ชายหนุ่มยืนรอกันในห้องโถงที่ร้อนอบอ้าว รอจับใบจากกล่อง ใบดำคือรอด ใบแดงคือเป็นทหาร 2 ปี',
      ),
    choices: [
      {
        id: 'draw',
        label: () => tx('Pull a card', 'จับใบ'),
        outcome: (l) =>
          l.luck.lottery < 0.3
            ? {
                text: tx(
                  'Red. Your mother cried in the hall. Two years of drills, sun and boredom, and friends you never saw again.',
                  'ใบแดง แม่ของคุณร้องไห้อยู่ในห้องโถง 2 ปีของการฝึก แดด ความเบื่อ และเพื่อนที่คุณไม่เคยได้เจออีกเลย',
                ),
                flags: ['served'],
              }
            : { text: tx('Black. You walked out into the sun and could not stop laughing.', 'ใบดำ คุณเดินออกไปกลางแดดและหยุดหัวเราะไม่ได้') },
      },
      {
        id: 'volunteer',
        label: () => tx('Volunteer, for a shorter term', 'สมัครเป็นทหารเอง เพื่อให้ประจำการสั้นลง'),
        outcome: () => ({ text: tx('You chose it before it chose you. It was hard, and it was yours.', 'คุณเลือกมันก่อนที่มันจะเลือกคุณ มันหนัก และมันเป็นทางของคุณเอง'), flags: ['served'] }),
      },
      {
        id: 'defer',
        label: () => tx('Defer as a student', 'ขอผ่อนผันในฐานะนักศึกษา'),
        lock: (l) =>
          has(l, 'secondary')
            ? null
            : {
                reason: tx(
                  'Deferral is for students who finished upper school and joined reserve training. You did not.',
                  'การผ่อนผันมีไว้สำหรับคนที่เรียนจบมัธยมปลายและเรียนรักษาดินแดน คุณไม่ได้เป็นแบบนั้น',
                ),
                why: l.country.society.secondaryCompletion[l.sex],
              },
        outcome: () => ({ text: tx('The reserve training was enough. You never had to draw.', 'การเรียนรักษาดินแดนก็พอแล้ว คุณไม่ต้องไปจับใบเลย') }),
      },
    ],
  },
  {
    id: 'university',
    stage: 'coming',
    when: (l) => has(l, 'secondary'),
    weight: () => 3,
    title: () => tx('The entrance exam', 'สอบเข้ามหาวิทยาลัย'),
    text: (l) =>
      tx(
        `You are twenty. The exam results are pinned up in the hall. ${l.wealth <= 2 ? 'Your family has already counted what a degree would cost.' : 'Your family expects you to go.'}`,
        `คุณอายุ 20 ปี ผลสอบติดประกาศอยู่ในห้องโถง ${l.wealth <= 2 ? 'ครอบครัวของคุณคำนวณไว้แล้วว่าปริญญาใบหนึ่งต้องใช้เงินเท่าไร' : 'ครอบครัวคาดหวังให้คุณไปเรียน'}`,
      ),
    choices: [
      {
        id: 'enrol',
        label: () => tx('Enrol at university', 'เข้าเรียนมหาวิทยาลัย'),
        lock: (l) =>
          l.wealth <= 2 && l.country.economy.schoolCost !== 'free' && l.luck.school > 0.35
            ? {
                reason: tx(
                  'The fees, the rent in the city and the years without pay add up to more than your family can borrow.',
                  'ค่าเทอม ค่าเช่าห้องในเมือง และหลายปีที่ไม่มีรายได้ รวมกันแล้วมากกว่าที่ครอบครัวคุณจะกู้ไหว',
                ),
                why: null,
              }
            : null,
        outcome: () => ({
          text: tx('You moved into a room with three others and learned more from them than from the lectures.', 'คุณย้ายเข้าห้องที่อยู่รวมกับอีก 3 คน และได้เรียนรู้จากพวกเขามากกว่าจากในห้องเรียน'),
          flags: ['degree'],
          place: 'city',
        }),
      },
      {
        id: 'job',
        label: (l) => tx(`Start work at ${work(l, 1)}`, `เริ่มทำงานที่${work(l, 1)}`),
        lock: workLock,
        outcome: (l) => ({ text: tx(`You started at ${work(l, 1)} and sent money home every month.`, `คุณเริ่มทำงานที่${work(l, 1)} และส่งเงินกลับบ้านทุกเดือน`) }),
      },
      {
        id: 'wait',
        label: () => tx('Wait a year and think', 'รอสักปี แล้วค่อยคิด'),
        outcome: () => ({ text: tx('The year became two. You did not regret it as much as people said you would.', 'ปีเดียวกลายเป็นสองปี คุณไม่ได้เสียใจมากอย่างที่ใครๆ บอกว่าคุณจะเสียใจ') }),
      },
    ],
  },
  {
    id: 'leave-home',
    stage: 'coming',
    title: () => tx('The bus out', 'รถเที่ยวที่พาออกไป'),
    text: (l) =>
      tx(
        `You are twenty. People talk about ${l.setting === 'city' ? 'going abroad' : 'the city'} the way they talk about weather: always, and as if it will happen to them.`,
        `คุณอายุ 20 ปี ผู้คนพูดถึง${l.setting === 'city' ? 'การไปต่างประเทศ' : 'การเข้าเมือง'}เหมือนพูดถึงดินฟ้าอากาศ พูดกันไม่หยุด และพูดราวกับว่ามันจะเกิดขึ้นกับตัวเอง`,
      ),
    choices: [
      {
        id: 'city',
        label: (l) =>
          l.setting === 'city'
            ? tx('Move across the city, out of the family home', 'ย้ายไปอีกฟากเมือง ออกจากบ้านของครอบครัว')
            : tx(`Go to the city for work at ${l.country.economy.livelihoods.city[0]}`, `เข้าเมืองไปทำงานที่${noun(l.country.economy.livelihoods.city[0])}`),
        outcome: (l) => ({
          text:
            l.setting === 'city'
              ? tx('Your own room, your own key. You ate badly and were happy.', 'ห้องของคุณเอง กุญแจของคุณเอง คุณกินอยู่ไม่ค่อยดี แต่มีความสุข')
              : tx(
                  'The first night in the city you could not sleep for the noise. By the tenth you could not sleep without it.',
                  'คืนแรกในเมือง คุณนอนไม่หลับเพราะเสียงดัง พอถึงคืนที่ 10 คุณกลับนอนไม่หลับถ้าไม่มีเสียงนั้น',
                ),
          place: 'city',
          flags: ['left-home'],
        }),
      },
      {
        id: 'abroad',
        label: () => tx('Go abroad', 'ไปต่างประเทศ'),
        lock: leaveLock,
        outcome: () => ({ text: tx('You left with one bag. Everything after that was in a second language.', 'คุณออกเดินทางพร้อมกระเป๋าใบเดียว ทุกอย่างหลังจากนั้นเป็นภาษาที่สอง'), place: 'abroad', flags: ['left-home', 'abroad'] }),
      },
      {
        id: 'stay',
        label: () => tx('Stay near your family', 'อยู่ใกล้ครอบครัว'),
        outcome: (l) => ({
          text: tx(
            `You stayed. When people left, you were the one who stayed behind and kept the place. ${friend(l)} ${castMember(l, 'friend')?.fate === 'leaves' ? 'left that year.' : 'stayed too.'}`,
            `คุณอยู่ต่อ เมื่อคนอื่นจากไป คุณคือคนที่อยู่ข้างหลังและดูแลที่นี่ไว้ ${friend(l)} ${castMember(l, 'friend')?.fate === 'leaves' ? 'จากไปในปีนั้น' : 'ก็อยู่ต่อเหมือนกัน'}`,
          ),
          flags: ['rooted'],
        }),
      },
    ],
  },

  // ── Adulthood ────────────────────────────────────────────────
  {
    id: 'children',
    stage: 'adult',
    title: () => tx('A child?', 'มีลูกไหม'),
    text: (l) =>
      tx(
        `You are thirty. The person you share your life with asks the question everyone else has been asking for years.${l.place === 'abroad' ? ' Your mother asks it by video call.' : ''}`,
        `คุณอายุ 30 ปี คนที่ใช้ชีวิตร่วมกับคุณถามคำถามที่คนอื่นถามคุณมาหลายปี${l.place === 'abroad' ? ' แม่ของคุณถามผ่านวิดีโอคอล' : ''}`,
      ),
    choices: [
      {
        id: 'one',
        label: () => tx('One child', 'ลูกหนึ่งคน'),
        why: (l) => l.country.society.childrenPerWoman,
        outcome: () => ({ text: tx('A daughter. You had not known you could be this frightened or this glad.', 'ลูกสาวหนึ่งคน คุณไม่เคยรู้มาก่อนว่าจะกลัวได้ขนาดนี้ หรือดีใจได้ขนาดนี้'), flags: ['children'] }),
      },
      {
        id: 'many',
        label: () => tx('As many as come', 'มีกี่คนก็ได้ตามแต่จะมา'),
        why: (l) => l.country.society.childrenPerWoman,
        outcome: () => ({ text: tx('Three, in the end. The house was never quiet again.', 'สุดท้ายมี 3 คน บ้านไม่เคยเงียบอีกเลย'), flags: ['children', 'big-family'] }),
      },
      {
        id: 'none',
        label: () => tx('Not now. Maybe not ever.', 'ยังไม่ใช่ตอนนี้ หรืออาจไม่มีเลย'),
        outcome: () => ({
          text: tx('You chose a life with more room in it. Some people never understood that, and you stopped explaining.', 'คุณเลือกชีวิตที่มีที่ว่างมากขึ้น บางคนไม่เคยเข้าใจ และคุณก็เลิกอธิบาย'),
          flags: ['no-children'],
        }),
      },
    ],
  },
  {
    id: 'offer',
    stage: 'adult',
    weight: (l) => (has(l, 'degree') || has(l, 'gift') ? 3 : 1),
    title: () => tx('An offer', 'ข้อเสนอ'),
    text: (l) =>
      tx(
        `You are thirty. Someone offers you a better job${l.place === 'abroad' ? ' back home' : ' in another city'}: more money, longer hours, far from everyone you know.`,
        `คุณอายุ 30 ปี มีคนเสนองานที่ดีกว่าให้คุณ${l.place === 'abroad' ? 'ที่บ้านเกิด' : 'ในอีกเมืองหนึ่ง'} เงินมากขึ้น ชั่วโมงทำงานยาวขึ้น และไกลจากทุกคนที่คุณรู้จัก`,
      ),
    choices: [
      {
        id: 'take',
        label: () => tx('Take it', 'รับข้อเสนอ'),
        lock: workLock,
        outcome: () => ({ text: tx('You took it. You were good at it. You were also lonely, more than you told anyone.', 'คุณรับงานนั้น คุณทำได้ดี และคุณก็เหงา มากกว่าที่เคยบอกใคร'), flags: ['ambitious'] }),
      },
      {
        id: 'refuse',
        label: () => tx('Stay where your people are', 'อยู่ที่ที่คนของคุณอยู่'),
        outcome: () => ({ text: tx('You stayed. The money would have been nice. You do not think about it often.', 'คุณอยู่ต่อ เงินก้อนนั้นคงดีไม่น้อย แต่คุณก็ไม่ได้นึกถึงมันบ่อยนัก'), flags: ['rooted'] }),
      },
      {
        id: 'own',
        label: (l) => (l.wealth >= 3 ? tx('Start something of your own instead', 'เริ่มกิจการของตัวเองแทน') : tx('Save to start something of your own', 'เก็บเงินไว้เริ่มกิจการของตัวเอง')),
        outcome: (l) =>
          l.wealth >= 3
            ? { text: tx('A small shop with your name over the door. It failed once and then it didn\'t.', 'ร้านเล็กๆ ที่มีชื่อคุณอยู่เหนือประตู มันเจ๊งไปครั้งหนึ่ง แล้วก็ไม่เจ๊งอีก'), flags: ['own-business'] }
            : { text: tx('You saved for years. The savings went to a hospital bill instead.', 'คุณเก็บเงินอยู่หลายปี แต่เงินก้อนนั้นกลับต้องไปจ่ายค่าโรงพยาบาลแทน'), flags: ['setback'] },
      },
    ],
  },

  // ── Middle years ─────────────────────────────────────────────
  {
    id: 'parent-old',
    stage: 'middle',
    when: (l) => !!castMember(l, 'mother'),
    title: (l) => tx(`${mother(l)} is getting old`, `${mother(l)} แก่ลงแล้ว`),
    text: (l) => tx(`You are forty-seven. ${mother(l)} forgets the names of things now. Someone has to decide.`, `คุณอายุ 47 ปี ${mother(l)} เริ่มลืมชื่อสิ่งต่างๆ ต้องมีใครสักคนตัดสินใจ`),
    choices: [
      {
        id: 'move-in',
        label: () => tx('Bring her to live with you', 'พาแม่มาอยู่ด้วย'),
        outcome: (l) => ({
          text: tx(
            `She lived with you for the rest of her life. Some evenings she called you by your grandmother's name, and you answered.`,
            'แม่อยู่กับคุณไปจนวาระสุดท้าย บางเย็นแม่เรียกคุณด้วยชื่อของยาย และคุณก็ขานรับ',
          ),
          flags: l.place === 'abroad' ? ['brought-mother'] : ['carer'],
        }),
      },
      {
        id: 'money',
        label: () => tx('Send money every month', 'ส่งเงินให้ทุกเดือน'),
        outcome: () => ({
          text: tx('You sent money and called on Sundays. It was not the same, and you both pretended it was.', 'คุณส่งเงินไปและโทรหาทุกวันอาทิตย์ มันไม่เหมือนกัน และคุณทั้งสองก็แกล้งทำเป็นว่ามันเหมือน'),
        }),
      },
      {
        id: 'care',
        label: () => tx('Pay for proper care', 'จ้างคนดูแลอย่างดี'),
        lock: (l) => (l.wealth <= 2 && !has(l, 'degree') ? { reason: tx('A paid carer costs more each month than you earn.', 'ค่าจ้างคนดูแลแต่ละเดือนแพงกว่ารายได้ของคุณ'), why: null } : null),
        outcome: () => ({
          text: tx('A kind woman came every day. Your mother liked her more than she liked you, and you were glad.', 'ผู้หญิงใจดีคนหนึ่งมาทุกวัน แม่ชอบเธอมากกว่าชอบคุณ และคุณก็ดีใจ'),
        }),
      },
    ],
  },
  {
    id: 'friend-returns',
    stage: 'middle',
    weight: (l) => (has(l, 'friend-close') ? 4 : 1),
    title: (l) => tx(`News of ${friend(l)}`, `ข่าวของ ${friend(l)}`),
    text: (l) => {
      const f = castMember(l, 'friend');
      const fate = f?.fate ?? 'stays';
      const line = {
        stays: tx('never left the old street and runs a stall there now', 'ไม่เคยออกจากถนนสายเดิม และตอนนี้ตั้งแผงขายของอยู่ที่นั่น'),
        leaves: tx('went abroad years ago and is back for a visit', 'ไปต่างประเทศเมื่อหลายปีก่อน และกลับมาเยี่ยมบ้าน'),
        struggles: tx('has had a hard few years and is not well', 'ผ่านช่วงหลายปีที่ยากลำบาก และสุขภาพไม่ค่อยดี'),
        prospers: tx('did well, better than anyone expected', 'ไปได้ดี ดีกว่าที่ใครคาดไว้'),
      }[fate];
      return tx(
        `You are forty-seven. You hear that ${friend(l)} ${line}.${has(l, 'friend-close') ? ' You used to tell each other everything.' : ''}`,
        `คุณอายุ 47 ปี คุณได้ข่าวว่า ${friend(l)} ${line}${has(l, 'friend-close') ? ' คุณสองคนเคยเล่าทุกเรื่องให้กันฟัง' : ''}`,
      );
    },
    choices: [
      {
        id: 'visit',
        label: () => tx('Go and see them', 'ไปหา'),
        outcome: (l) => ({
          text: tx(
            `You sat together for hours. ${has(l, 'friend-close') ? 'It was as if no time had passed.' : 'You were strangers at first, then not.'}`,
            `คุณนั่งคุยกันอยู่หลายชั่วโมง ${has(l, 'friend-close') ? 'ราวกับเวลาไม่เคยผ่านไปเลย' : 'ตอนแรกก็เหมือนคนแปลกหน้า แล้วก็ไม่ใช่อีกต่อไป'}`,
          ),
          flags: ['reunited'],
        }),
      },
      {
        id: 'write',
        label: () => tx('Send a message', 'ส่งข้อความไป'),
        outcome: () => ({
          text: tx('You wrote three drafts and sent the shortest one. The reply came a week later, and it was kind.', 'คุณร่างไว้ 3 แบบ แล้วส่งแบบที่สั้นที่สุดไป คำตอบมาถึงในอีกสัปดาห์ต่อมา และมันอบอุ่น'),
        }),
      },
      {
        id: 'leave-it',
        label: () => tx('Let the past be', 'ปล่อยอดีตไว้อย่างนั้น'),
        outcome: () => ({ text: tx('You thought about them on the walk home, and then you didn\'t.', 'คุณนึกถึงเขาตลอดทางเดินกลับบ้าน แล้วก็เลิกนึก') }),
      },
    ],
  },

  // ── Late years ───────────────────────────────────────────────
  {
    id: 'retire',
    stage: 'late',
    title: () => tx('Rest', 'พัก'),
    text: (l) =>
      tx(
        `You are sixty-six. Your knees and your back have opinions now. ${l.place === 'abroad' ? 'You think about going home.' : 'The young ones do the heavy work.'}`,
        `คุณอายุ 66 ปี ตอนนี้เข่ากับหลังมีความเห็นเป็นของตัวเองแล้ว ${l.place === 'abroad' ? 'คุณคิดถึงการกลับบ้าน' : 'คนหนุ่มสาวรับงานหนักไปทำแทน'}`,
      ),
    choices: [
      {
        id: 'pension',
        label: () => tx('Stop working and live on a pension', 'เลิกทำงาน แล้วอยู่ด้วยเงินบำนาญ'),
        lock: pensionLock,
        why: (l) => l.country.economy.pension,
        outcome: () => ({
          text: tx('The mornings became yours. You did not know what to do with them for a year, and then you did.', 'ยามเช้ากลายเป็นของคุณ ปีแรกคุณไม่รู้จะทำอะไรกับมัน แล้วต่อมาคุณก็รู้'),
          flags: ['retired'],
        }),
      },
      {
        id: 'keep',
        label: (l) => tx(`Keep working, at ${work(l, 2)}`, `ทำงานต่อไปที่${work(l, 2)}`),
        outcome: () => ({ text: tx('You kept working, slower, until the day you couldn\'t.', 'คุณทำงานต่อไป ช้าลง จนถึงวันที่ทำไม่ไหว'), flags: ['worked-on'] }),
      },
      {
        id: 'children-care',
        label: () => tx('Live with your children', 'ไปอยู่กับลูกๆ'),
        lock: (l) => (has(l, 'children') ? null : { reason: tx('There are no children to go to. You chose that, or it chose you.', 'ไม่มีลูกให้ไปอยู่ด้วย คุณเลือกแบบนั้น หรือชีวิตเลือกให้คุณ'), why: null }),
        outcome: () => ({ text: tx('Your grandchildren climbed on you as if you were furniture. You let them.', 'หลานๆ ปีนป่ายตัวคุณราวกับคุณเป็นเฟอร์นิเจอร์ คุณก็ปล่อยให้พวกเขาปีน'), flags: ['with-family'] }),
      },
    ],
  },
  {
    id: 'telling',
    stage: 'late',
    when: (l) => l.history.some((h) => h.kept),
    weight: () => 2,
    title: () => tx('A story', 'เรื่องเล่า'),
    text: (l) =>
      tx(
        `You are sixty-six. ${has(l, 'children') ? 'A grandchild' : 'A neighbour\'s child'} asks what it was like when you were young. Which story do you tell?`,
        `คุณอายุ 66 ปี ${has(l, 'children') ? 'หลานคนหนึ่ง' : 'ลูกของเพื่อนบ้าน'}ถามว่าตอนคุณยังเด็กเป็นอย่างไร คุณจะเล่าเรื่องไหน`,
      ),
    choices: [
      { id: 'kept-0', label: (l) => keptLabel(l, 0), lock: (l) => keptLock(l, 0), outcome: (l) => ({ text: tx(`You told it slowly: ${keptText(l, 0)}`, `คุณค่อยๆ เล่าช้าๆ ว่า ${keptText(l, 0)}`) }) },
      { id: 'kept-1', label: (l) => keptLabel(l, 1), lock: (l) => keptLock(l, 1), outcome: (l) => ({ text: tx(`You told it slowly: ${keptText(l, 1)}`, `คุณค่อยๆ เล่าช้าๆ ว่า ${keptText(l, 1)}`) }) },
      {
        id: 'nothing',
        label: () => tx('"It was a long time ago."', '"มันนานมาแล้ว"'),
        outcome: () => ({ text: tx('You smiled and said nothing. Some things you keep.', 'คุณยิ้มและไม่พูดอะไร บางเรื่องคุณเก็บไว้กับตัว') }),
      },
    ],
  },
];

function kept(l: Life) {
  return l.history.filter((h) => h.kept).map((h) => h.kept!);
}
function keptLabel(l: Life, i: number) {
  const k = kept(l)[i];
  if (!k) return tx('A story you did not keep', 'เรื่องที่คุณไม่ได้เก็บไว้');
  const short = `${k.text.slice(0, 48)}${k.text.length > 48 ? '…' : ''}`;
  return tx(`Tell the story of: "${short}"`, `เล่าเรื่อง "${short}"`);
}
function keptText(l: Life, i: number) {
  return kept(l)[i]?.text ?? '';
}
function keptLock(l: Life, i: number): Lock | null {
  return kept(l)[i] ? null : { reason: tx('You did not keep a memory for this one.', 'คุณไม่ได้เก็บความทรงจำไว้สำหรับเรื่องนี้'), why: null };
}
