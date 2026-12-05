import { tx } from './i18n';
import { noun } from './th-nouns';
import { real, WORLD, type WorldCountry } from './realdata';
import { en, LOCAL_LANGUAGE_EN, namesFor, regionFor } from './regions';
import { COUNTRY_TH } from './th-nouns';
import type { Country, Stat } from './types';

/** `what` follows the current language; value and source never change. */
const stat = (value: number, what: string, whatTh: string, source: string): Stat => ({
  value,
  get what() {
    return tx(what, whatTh);
  },
  source,
});

const UNESCO = 'UNESCO UIS, upper-secondary completion, rounded';
const ILO_WORK = 'ILO modelled estimates, female labour-force participation, rounded';
const ILO_PENSION = 'ILO World Social Protection Report, old-age pension coverage, rounded';
const WPP = 'UN World Population Prospects 2024, rounded';

export const DATA_NOTE =
  'Simplified, rounded indicators for a design prototype. Check every figure against its source before public launch.';

const HAND_WRITTEN: Country[] = [
  {
    id: 'india',
    iso3: 'IND',
    scene: '',
    handWritten: true,
    get name() {
      return noun('India');
    },
    birthsM: 23,
    economy: {
      income: 'lower-middle',
      inequality: 'high',
      livelihoods: { city: ['a call centre', 'a garment workshop', 'a phone repair stall', 'a hospital laundry'], countryside: ['the family fields', 'a brick kiln', 'a dairy cooperative'] },
      schoolCost: 'low fees',
      pension: stat(24, 'of people over retirement age receive a pension', 'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญ', ILO_PENSION),
    },
    geography: { climate: 'monsoon', terrain: 'plains', coastal: true, hazards: ['floods', 'heatwaves', 'cyclones'] },
    politics: { government: 'federal parliamentary republic', stability: 'uneasy', militaryService: 'none', passport: 'weak' },
    society: {
      languages: ['Hindi', 'Bengali', 'Telugu', 'Marathi', 'Tamil'],
      religions: ['Hindu', 'Muslim', 'Sikh', 'Christian'],
      urbanShare: 36,
      childrenPerWoman: stat(2.0, 'children per woman', 'คน คือจำนวนลูกโดยเฉลี่ยต่อผู้หญิงหนึ่งคน', WPP),
      secondaryCompletion: { female: stat(50, 'of girls finish upper secondary school', 'ของเด็กผู้หญิงเรียนจบมัธยมปลาย', UNESCO), male: stat(52, 'of boys finish upper secondary school', 'ของเด็กผู้ชายเรียนจบมัธยมปลาย', UNESCO) },
      womenInPaidWork: stat(33, 'of women are in paid work', 'ของผู้หญิงมีงานที่ได้ค่าจ้าง', ILO_WORK),
      lifeExpectancy: stat(72, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', WPP),
      commonIllness: 'a fever that comes with the rains',
    },
    texture: {
      names: { female: ['Geeta', 'Priya', 'Anjali', 'Sunita', 'Meera', 'Kavya'], male: ['Arjun', 'Ravi', 'Vikram', 'Sanjay', 'Imran', 'Kunal'], family: ['Sharma', 'Patel', 'Rathore', 'Khan', 'Das', 'Reddy'] },
      foods: ['dal and rice', 'hot rotis', 'sweet chai from a steel cup', 'mango slices'],
      homes: {
        city: { poor: 'one room in a crowded lane', middle: 'a flat above a shop', rich: 'an apartment with a guard at the gate' },
        countryside: { poor: 'a mud-walled house', middle: 'a brick house with a flat roof', rich: 'a large house with a courtyard' },
      },
      festivals: ['Diwali lamps on every ledge', 'colours of Holi', 'Eid sweets passed between neighbours'],
      sounds: ['pressure-cooker whistles', 'temple bells', 'auto-rickshaw horns', 'the evening call to prayer'],
      weather: ['the first monsoon rain on hot dust', 'a white haze of summer heat', 'a cool, foggy winter morning'],
    },
    eventsPerDecade: { flood: 0.5, drought: 0.3, election: 0.9, epidemic: 0.15, boom: 0.3, unrest: 0.2 },
  },
  {
    id: 'china',
    iso3: 'CHN',
    scene: '',
    handWritten: true,
    get name() {
      return noun('China');
    },
    birthsM: 9,
    economy: {
      income: 'upper-middle',
      inequality: 'high',
      livelihoods: { city: ['an electronics factory', 'a delivery app', 'an office tower', 'a noodle restaurant'], countryside: ['the tea terraces', 'the rice paddies', 'a pig farm'] },
      schoolCost: 'low fees',
      pension: stat(75, 'of people over retirement age receive a pension, often small in the countryside', 'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญ ซึ่งในชนบทมักได้ไม่มาก', ILO_PENSION),
    },
    geography: { climate: 'continental', terrain: 'hills', coastal: true, hazards: ['floods', 'earthquakes', 'typhoons'] },
    politics: { government: 'one-party state', stability: 'uneasy', militaryService: 'none', passport: 'medium' },
    society: {
      languages: ['Mandarin', 'Cantonese', 'Wu'],
      religions: ['no religion', 'Buddhist', 'folk traditions'],
      urbanShare: 66,
      childrenPerWoman: stat(1.0, 'children per woman', 'คน คือจำนวนลูกโดยเฉลี่ยต่อผู้หญิงหนึ่งคน', WPP),
      secondaryCompletion: { female: stat(74, 'of girls finish upper secondary school', 'ของเด็กผู้หญิงเรียนจบมัธยมปลาย', UNESCO), male: stat(72, 'of boys finish upper secondary school', 'ของเด็กผู้ชายเรียนจบมัธยมปลาย', UNESCO) },
      womenInPaidWork: stat(60, 'of women are in paid work', 'ของผู้หญิงมีงานที่ได้ค่าจ้าง', ILO_WORK),
      lifeExpectancy: stat(78, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', WPP),
      commonIllness: 'a winter cough that will not leave',
    },
    texture: {
      names: { female: ['Li Na', 'Wang Fang', 'Xiaoyu', 'Mei', 'Jing'], male: ['Wei', 'Jun', 'Hao', 'Lei', 'Zhiyuan'], family: ['Wang', 'Li', 'Zhang', 'Liu', 'Chen'] },
      foods: ['steamed buns at dawn', 'noodles in a clear broth', 'dumplings folded together', 'congee with pickles'],
      homes: {
        city: { poor: 'a shared dormitory room', middle: 'a flat on the 14th floor', rich: 'a new flat with a view of the river' },
        countryside: { poor: 'an old brick farmhouse', middle: 'a two-storey village house', rich: 'a rebuilt house with tiled walls' },
      },
      festivals: ['Spring Festival trains packed with people going home', 'mooncakes at Mid-Autumn', 'firecrackers at New Year'],
      sounds: ['scooters humming', 'square dancing music at dusk', 'a wok on a high flame'],
      weather: ['a dry, cold northern wind', 'plum-rain season drizzle', 'a grey haze over the city'],
    },
    eventsPerDecade: { flood: 0.4, earthquake: 0.1, epidemic: 0.2, boom: 0.5, currency: 0.1 },
  },
  {
    id: 'nigeria',
    iso3: 'NGA',
    scene: '',
    handWritten: true,
    get name() {
      return noun('Nigeria');
    },
    birthsM: 7.8,
    economy: {
      income: 'lower-middle',
      inequality: 'high',
      livelihoods: { city: ['a market stall', 'a tailoring shop', 'a bus park', 'a phone shop'], countryside: ['the yam farm', 'cattle herding', 'a cassava mill'] },
      schoolCost: 'low fees',
      pension: stat(10, 'of people over retirement age receive a pension', 'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญ', ILO_PENSION),
    },
    geography: { climate: 'tropical', terrain: 'plains', coastal: true, hazards: ['floods', 'drought in the north', 'heat'] },
    politics: { government: 'federal presidential republic', stability: 'fragile', militaryService: 'none', passport: 'weak' },
    society: {
      languages: ['Hausa', 'Yoruba', 'Igbo', 'English'],
      religions: ['Muslim', 'Christian', 'traditional faiths'],
      urbanShare: 54,
      childrenPerWoman: stat(4.5, 'children per woman', 'คน คือจำนวนลูกโดยเฉลี่ยต่อผู้หญิงหนึ่งคน', WPP),
      secondaryCompletion: { female: stat(48, 'of girls finish upper secondary school', 'ของเด็กผู้หญิงเรียนจบมัธยมปลาย', UNESCO), male: stat(56, 'of boys finish upper secondary school', 'ของเด็กผู้ชายเรียนจบมัธยมปลาย', UNESCO) },
      womenInPaidWork: stat(50, 'of women are in paid work', 'ของผู้หญิงมีงานที่ได้ค่าจ้าง', ILO_WORK),
      lifeExpectancy: stat(54, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', WPP),
      commonIllness: 'malaria',
    },
    texture: {
      names: { female: ['Amina', 'Chiamaka', 'Folake', 'Ngozi', 'Hauwa'], male: ['Emeka', 'Tunde', 'Musa', 'Chinedu', 'Ibrahim'], family: ['Okafor', 'Adeyemi', 'Bello', 'Eze', 'Abubakar'] },
      foods: ['jollof rice at a wedding', 'pounded yam and egusi', 'roasted corn by the road', 'suya wrapped in paper'],
      homes: {
        city: { poor: 'a room in a crowded compound', middle: 'a flat in a face-me-I-face-you block', rich: 'a house behind a high gate' },
        countryside: { poor: 'a mud house with a zinc roof', middle: 'a cement house on the main road', rich: 'a big house built with money from the city' },
      },
      festivals: ['drums at a naming ceremony', 'Sallah horses in bright cloth', 'Christmas when everyone comes home'],
      sounds: ['a generator coughing to life', 'church music on Sunday', 'danfo conductors shouting stops'],
      weather: ['the dusty harmattan wind', 'a heavy afternoon downpour', 'thick, wet heat'],
    },
    eventsPerDecade: { flood: 0.5, drought: 0.3, currency: 0.4, election: 0.9, unrest: 0.4, epidemic: 0.2 },
  },
  {
    id: 'pakistan',
    iso3: 'PAK',
    scene: '',
    handWritten: true,
    get name() {
      return noun('Pakistan');
    },
    birthsM: 6.5,
    economy: {
      income: 'lower-middle',
      inequality: 'moderate',
      livelihoods: { city: ['a textile mill', 'a wholesale market', 'a rickshaw', 'a tailoring shop'], countryside: ['the wheat and cotton fields', 'a family buffalo herd', 'a roadside tea stall'] },
      schoolCost: 'low fees',
      pension: stat(3, 'of people over retirement age receive a pension', 'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญ', ILO_PENSION),
    },
    geography: { climate: 'arid', terrain: 'plains', coastal: true, hazards: ['floods', 'heatwaves', 'earthquakes'] },
    politics: { government: 'federal parliamentary republic with a powerful army', stability: 'fragile', militaryService: 'none', passport: 'weak' },
    society: {
      languages: ['Punjabi', 'Urdu', 'Pashto', 'Sindhi'],
      religions: ['Muslim'],
      urbanShare: 38,
      childrenPerWoman: stat(3.5, 'children per woman', 'คน คือจำนวนลูกโดยเฉลี่ยต่อผู้หญิงหนึ่งคน', WPP),
      secondaryCompletion: { female: stat(23, 'of girls finish upper secondary school', 'ของเด็กผู้หญิงเรียนจบมัธยมปลาย', UNESCO), male: stat(27, 'of boys finish upper secondary school', 'ของเด็กผู้ชายเรียนจบมัธยมปลาย', UNESCO) },
      womenInPaidWork: stat(24, 'of women are in paid work', 'ของผู้หญิงมีงานที่ได้ค่าจ้าง', ILO_WORK),
      lifeExpectancy: stat(67, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', WPP),
      commonIllness: 'dysentery in the hot months',
    },
    texture: {
      names: { female: ['Ayesha', 'Fatima', 'Sana', 'Zainab', 'Hina'], male: ['Ali', 'Bilal', 'Hamza', 'Usman', 'Farhan'], family: ['Khan', 'Malik', 'Qureshi', 'Butt', 'Siddiqui'] },
      foods: ['parathas on a cold morning', 'biryani for guests', 'green tea with cardamom', 'mangoes in June'],
      homes: {
        city: { poor: 'two rooms in a narrow street', middle: 'a house in a newer colony', rich: 'a villa with a lawn' },
        countryside: { poor: 'a mud-brick house', middle: 'a brick house with a yard for the animals', rich: 'the landowner\'s haveli' },
      },
      festivals: ['Eid clothes laid out the night before', 'kites over the rooftops', 'a long wedding with dhol drums'],
      sounds: ['the call to prayer from five mosques at once', 'a cricket match on a radio', 'painted trucks honking'],
      weather: ['heat that stops the afternoon', 'monsoon floods on the plains', 'fog over the Punjab in winter'],
    },
    eventsPerDecade: { flood: 0.6, earthquake: 0.15, currency: 0.4, election: 0.7, unrest: 0.4, epidemic: 0.15 },
  },
  {
    id: 'indonesia',
    iso3: 'IDN',
    scene: '',
    handWritten: true,
    get name() {
      return noun('Indonesia');
    },
    birthsM: 4.4,
    economy: {
      income: 'upper-middle',
      inequality: 'moderate',
      livelihoods: { city: ['a ride-hailing motorbike', 'a shoe factory', 'a warung', 'a shopping mall'], countryside: ['the rice terraces', 'a palm oil estate', 'a fishing boat'] },
      schoolCost: 'low fees',
      pension: stat(15, 'of people over retirement age receive a pension', 'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญ', ILO_PENSION),
    },
    geography: { climate: 'tropical', terrain: 'islands', coastal: true, hazards: ['earthquakes', 'volcanoes', 'floods', 'tsunamis'] },
    politics: { government: 'presidential republic', stability: 'uneasy', militaryService: 'none', passport: 'medium' },
    society: {
      languages: ['Indonesian', 'Javanese', 'Sundanese'],
      religions: ['Muslim', 'Christian', 'Hindu'],
      urbanShare: 58,
      childrenPerWoman: stat(2.1, 'children per woman', 'คน คือจำนวนลูกโดยเฉลี่ยต่อผู้หญิงหนึ่งคน', WPP),
      secondaryCompletion: { female: stat(64, 'of girls finish upper secondary school', 'ของเด็กผู้หญิงเรียนจบมัธยมปลาย', UNESCO), male: stat(62, 'of boys finish upper secondary school', 'ของเด็กผู้ชายเรียนจบมัธยมปลาย', UNESCO) },
      womenInPaidWork: stat(53, 'of women are in paid work', 'ของผู้หญิงมีงานที่ได้ค่าจ้าง', ILO_WORK),
      lifeExpectancy: stat(71, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', WPP),
      commonIllness: 'dengue fever',
    },
    texture: {
      names: { female: ['Siti', 'Dewi', 'Putri', 'Rina', 'Ayu'], male: ['Budi', 'Agus', 'Rizky', 'Dimas', 'Eko'], family: ['Santoso', 'Wijaya', 'Saputra', 'Hidayat', 'Nugroho'] },
      foods: ['nasi goreng from a cart', 'sweet iced tea', 'rice wrapped in banana leaf', 'satay smoke at night'],
      homes: {
        city: { poor: 'a small house in a kampung alley', middle: 'a terraced house in a housing estate', rich: 'a house in a gated cluster' },
        countryside: { poor: 'a wooden house on stilts', middle: 'a plastered house near the paddies', rich: 'a big house with a tiled porch' },
      },
      festivals: ['Lebaran, when the cities empty and everyone goes home', 'Independence Day games in the street', 'a wayang show that runs all night'],
      sounds: ['motorbikes in every lane', 'gamelan from a wedding', 'geckos calling at night'],
      weather: ['rain every afternoon in the wet season', 'smoke haze from burning forest', 'a hot, still noon'],
    },
    eventsPerDecade: { earthquake: 0.4, flood: 0.4, epidemic: 0.2, election: 0.9, boom: 0.3 },
  },
  {
    id: 'usa',
    iso3: 'USA',
    scene: '',
    handWritten: true,
    get name() {
      return noun('United States');
    },
    birthsM: 3.6,
    economy: {
      income: 'high',
      inequality: 'high',
      livelihoods: { city: ['a hospital', 'a warehouse', 'a software company', 'a restaurant kitchen'], countryside: ['a grain farm', 'a big-box store', 'a trucking company'] },
      schoolCost: 'free',
      pension: stat(95, 'of people over retirement age receive a pension', 'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญ', ILO_PENSION),
    },
    geography: { climate: 'temperate', terrain: 'plains', coastal: true, hazards: ['hurricanes', 'wildfires', 'tornadoes'] },
    politics: { government: 'federal presidential republic', stability: 'stable', militaryService: 'registration', passport: 'strong' },
    society: {
      languages: ['English', 'Spanish'],
      religions: ['Christian', 'no religion', 'Jewish', 'Muslim'],
      urbanShare: 83,
      childrenPerWoman: stat(1.6, 'children per woman', 'คน คือจำนวนลูกโดยเฉลี่ยต่อผู้หญิงหนึ่งคน', WPP),
      secondaryCompletion: { female: stat(93, 'of girls finish upper secondary school', 'ของเด็กผู้หญิงเรียนจบมัธยมปลาย', UNESCO), male: stat(91, 'of boys finish upper secondary school', 'ของเด็กผู้ชายเรียนจบมัธยมปลาย', UNESCO) },
      womenInPaidWork: stat(57, 'of women are in paid work', 'ของผู้หญิงมีงานที่ได้ค่าจ้าง', ILO_WORK),
      lifeExpectancy: stat(79, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', WPP),
      commonIllness: 'asthma',
    },
    texture: {
      names: { female: ['Emma', 'Maria', 'Ava', 'Jasmine', 'Sofia'], male: ['Liam', 'Jayden', 'Noah', 'Carlos', 'Mason'], family: ['Johnson', 'Garcia', 'Williams', 'Nguyen', 'Brown'] },
      foods: ['cereal before the school bus', 'a drive-through burger', 'Thanksgiving turkey', 'tacos from a truck'],
      homes: {
        city: { poor: 'a cramped apartment above a laundromat', middle: 'a rented two-bedroom', rich: 'a townhouse near the park' },
        countryside: { poor: 'a trailer on a gravel lot', middle: 'a house with a porch', rich: 'a farmhouse on wide land' },
      },
      festivals: ['fireworks on the Fourth of July', 'Thanksgiving with the long table', 'a quinceañera in a rented hall'],
      sounds: ['sirens far off', 'a TV left on', 'a lawnmower on Saturday'],
      weather: ['a thunderstorm on a hot afternoon', 'snow that closes school', 'wildfire smoke turning the sky orange'],
    },
    eventsPerDecade: { storm: 0.4, election: 1, epidemic: 0.15, boom: 0.4, currency: 0.15 },
  },
  {
    id: 'brazil',
    iso3: 'BRA',
    scene: '',
    handWritten: true,
    get name() {
      return noun('Brazil');
    },
    birthsM: 2.5,
    economy: {
      income: 'upper-middle',
      inequality: 'very high',
      livelihoods: { city: ['a supermarket', 'a building site', 'a call centre', 'a beauty salon'], countryside: ['a soy farm', 'a coffee plantation', 'a cattle ranch'] },
      schoolCost: 'free',
      pension: stat(90, 'of people over retirement age receive a pension', 'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญ', ILO_PENSION),
    },
    geography: { climate: 'tropical', terrain: 'coast', coastal: true, hazards: ['floods', 'landslides', 'drought'] },
    politics: { government: 'federal presidential republic', stability: 'uneasy', militaryService: 'registration', passport: 'strong' },
    society: {
      languages: ['Portuguese'],
      religions: ['Catholic', 'Evangelical', 'Afro-Brazilian faiths'],
      urbanShare: 88,
      childrenPerWoman: stat(1.6, 'children per woman', 'คน คือจำนวนลูกโดยเฉลี่ยต่อผู้หญิงหนึ่งคน', WPP),
      secondaryCompletion: { female: stat(70, 'of girls finish upper secondary school', 'ของเด็กผู้หญิงเรียนจบมัธยมปลาย', UNESCO), male: stat(63, 'of boys finish upper secondary school', 'ของเด็กผู้ชายเรียนจบมัธยมปลาย', UNESCO) },
      womenInPaidWork: stat(53, 'of women are in paid work', 'ของผู้หญิงมีงานที่ได้ค่าจ้าง', ILO_WORK),
      lifeExpectancy: stat(76, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', WPP),
      commonIllness: 'dengue fever',
    },
    texture: {
      names: { female: ['Ana', 'Beatriz', 'Larissa', 'Juliana', 'Fernanda'], male: ['João', 'Lucas', 'Gabriel', 'Rafael', 'Thiago'], family: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Pereira'] },
      foods: ['rice and beans every day', 'pão de queijo warm from the bakery', 'feijoada on Saturday', 'sugarcane juice'],
      homes: {
        city: { poor: 'a brick house on a hillside favela', middle: 'a flat in a tower with a doorman', rich: 'a condominium with a pool' },
        countryside: { poor: 'a wattle-and-daub house', middle: 'a small farmhouse', rich: 'the fazenda house' },
      },
      festivals: ['Carnival drums for days', 'Festa Junina bonfires', 'the whole street watching the World Cup'],
      sounds: ['samba from a bar', 'a street vendor\'s loudspeaker', 'parrots at dawn'],
      weather: ['a summer storm that floods the street', 'the long dry season in the interior', 'warm Atlantic wind'],
    },
    eventsPerDecade: { flood: 0.4, drought: 0.2, currency: 0.3, election: 1, epidemic: 0.2, unrest: 0.2 },
  },
  {
    id: 'thailand',
    iso3: 'THA',
    scene: '',
    handWritten: true,
    get name() {
      return noun('Thailand');
    },
    birthsM: 0.5,
    economy: {
      income: 'upper-middle',
      inequality: 'high',
      livelihoods: { city: ['a car parts factory', 'a 7-Eleven', 'a hotel', 'a street food cart'], countryside: ['the rice fields', 'a rubber plantation', 'a fish farm'] },
      schoolCost: 'free',
      pension: stat(80, 'of people over retirement age receive a pension or old-age allowance, often small', 'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญหรือเบี้ยยังชีพผู้สูงอายุ ซึ่งมักได้ไม่มาก', ILO_PENSION),
    },
    geography: { climate: 'monsoon', terrain: 'plains', coastal: true, hazards: ['floods', 'drought', 'PM2.5 haze'] },
    politics: { government: 'constitutional monarchy with a history of military coups', stability: 'uneasy', militaryService: 'lottery', passport: 'medium' },
    society: {
      languages: ['Thai', 'Isan', 'Northern Thai'],
      religions: ['Buddhist', 'Muslim'],
      urbanShare: 54,
      childrenPerWoman: stat(1.0, 'children per woman', 'คน คือจำนวนลูกโดยเฉลี่ยต่อผู้หญิงหนึ่งคน', WPP),
      secondaryCompletion: { female: stat(66, 'of girls finish upper secondary school', 'ของเด็กผู้หญิงเรียนจบมัธยมปลาย', UNESCO), male: stat(56, 'of boys finish upper secondary school', 'ของเด็กผู้ชายเรียนจบมัธยมปลาย', UNESCO) },
      womenInPaidWork: stat(59, 'of women are in paid work', 'ของผู้หญิงมีงานที่ได้ค่าจ้าง', ILO_WORK),
      lifeExpectancy: stat(79, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', WPP),
      commonIllness: 'dengue fever',
    },
    texture: {
      names: { female: ['Nok', 'Ploy', 'Fah', 'Mali', 'Ning'], male: ['Somchai', 'Ton', 'Beam', 'Arthit', 'Krit'], family: ['Saetang', 'Wongsa', 'Srisuk', 'Chaiyaporn', 'Boonmee'] },
      foods: ['sticky rice from a basket', 'som tam pounded by the road', 'khao man gai at lunch', 'iced Thai tea in a plastic bag'],
      homes: {
        city: { poor: 'a rented room near the factory', middle: 'a shophouse unit', rich: 'a condo near the BTS' },
        countryside: { poor: 'a wooden house on stilts', middle: 'a concrete house with a wooden upstairs', rich: 'a big new house paid for by a child in the city' },
      },
      festivals: ['Songkran water fights', 'Loy Krathong lights on the river', 'monks walking at dawn for alms'],
      sounds: ['motorbike taxis', 'morlam music from a temple fair', 'the 6 pm anthem'],
      weather: ['the April heat', 'monsoon rain on a tin roof', 'burning-season haze in the north'],
    },
    eventsPerDecade: { flood: 0.5, drought: 0.3, coup: 0.25, election: 0.8, unrest: 0.3, epidemic: 0.15, boom: 0.3 },
  },
];

const REAL_WPP = 'UN World Population Prospects 2024 (team data pipeline, reference year 2023)';
const REAL_WDI = 'World Bank WDI (team data pipeline, reference year 2023)';
const REAL_OWID = 'Our World in Data, upper-secondary gross enrolment (team data pipeline)';
const ILO_ESTIMATE = 'ILO World Social Protection Report, estimate by income group, rounded';

const pct = (x: number) => Math.min(100, Math.round(x * 100));
const lifeExpectancy = (r: WorldCountry) =>
  stat(Math.round(((r.F.e0 + r.M.e0) / 2) * 10) / 10, 'years of life expectancy at birth', 'ปี คืออายุคาดเฉลี่ยเมื่อแรกเกิด', REAL_WPP);
const children = (r: WorldCountry) => stat(r.tfr, 'children per woman', 'คน คือจำนวนลูกเฉลี่ยต่อผู้หญิงหนึ่งคน', REAL_WPP);
const womenWorking = (r: WorldCountry) => stat(pct(r.lfpF), 'of women are in the labour force', 'ของผู้หญิงอยู่ในกำลังแรงงาน', REAL_WDI);

/** Rough income group from GDP per person at PPP. */
function incomeOf(gdp: number): Country['economy']['income'] {
  return gdp < 3500 ? 'low' : gdp < 12000 ? 'lower-middle' : gdp < 30000 ? 'upper-middle' : 'high';
}

/** A country without hand-written texture: real statistics plus its region's template. */
function fromTemplate(r: WorldCountry): Country {
  const t = regionFor(r.region);
  const income = incomeOf(r.gdp);
  const school = (sex: string, th: string) =>
    stat(pct(r.usec), `of ${sex} are enrolled in upper secondary school`, `ของ${th}ได้เรียนมัธยมปลาย`, REAL_OWID);
  return {
    id: r.iso3.toLowerCase(),
    iso3: r.iso3,
    scene: r.scene,
    handWritten: false,
    get name() {
      return tx(r.name, r.nameTh);
    },
    birthsM: Math.round(r.births / 1e4) / 100,
    economy: {
      income,
      inequality: r.gini < 0.33 ? 'moderate' : r.gini < 0.45 ? 'high' : 'very high',
      livelihoods: { city: en(t.livelihoods.city), countryside: en(t.livelihoods.countryside) },
      schoolCost: income === 'high' || income === 'upper-middle' ? 'free' : 'low fees',
      pension: stat(
        { low: 10, 'lower-middle': 30, 'upper-middle': 70, high: 95 }[income],
        'of people over retirement age receive a pension',
        'ของผู้ที่พ้นวัยเกษียณได้รับเงินบำนาญ',
        ILO_ESTIMATE,
      ),
    },
    geography: { climate: t.climate, terrain: t.terrain, coastal: true, hazards: en(t.hazards) },
    politics: {
      government: 'national government',
      stability: income === 'low' ? 'fragile' : income === 'lower-middle' ? 'uneasy' : 'stable',
      militaryService: 'none',
      passport: income === 'high' ? 'strong' : income === 'upper-middle' ? 'medium' : 'weak',
    },
    society: {
      languages: [LOCAL_LANGUAGE_EN],
      religions: en(t.religions),
      urbanShare: pct(r.urban),
      childrenPerWoman: children(r),
      secondaryCompletion: { female: school('teenage girls', 'เด็กผู้หญิงวัยรุ่น'), male: school('teenage boys', 'เด็กผู้ชายวัยรุ่น') },
      womenInPaidWork: womenWorking(r),
      lifeExpectancy: lifeExpectancy(r),
      commonIllness: t.illness[0],
    },
    texture: {
      names: namesFor(r.iso3, r.region),
      foods: en(t.foods),
      homes: {
        city: { poor: t.homes.city[0][0], middle: t.homes.city[1][0], rich: t.homes.city[2][0] },
        countryside: { poor: t.homes.countryside[0][0], middle: t.homes.countryside[1][0], rich: t.homes.countryside[2][0] },
      },
      festivals: en(t.festivals),
      sounds: en(t.sounds),
      weather: en(t.weather),
    },
    eventsPerDecade: t.events,
  };
}

/** Replaces the hand-rounded figures with the team's validated per-country data where the two overlap. */
for (const c of HAND_WRITTEN) {
  const r = real(c.iso3);
  const s = c.society;
  c.scene = r.scene;
  c.birthsM = Math.round(r.births / 1e4) / 100;
  s.lifeExpectancy = lifeExpectancy(r);
  s.childrenPerWoman = children(r);
  s.womenInPaidWork = womenWorking(r);
  s.urbanShare = pct(r.urban);
}

for (const r of WORLD.countries) COUNTRY_TH[r.name] = r.nameTh;

/** Every country in the data, drawn at its real share of births. */
export const COUNTRIES: Country[] = WORLD.countries.map((r) => HAND_WRITTEN.find((c) => c.iso3 === r.iso3) ?? fromTemplate(r));

export function countryById(id: string): Country {
  const found = COUNTRIES.find((c) => c.id === id);
  if (!found) throw new Error(`Unknown country: ${id}`);
  return found;
}
