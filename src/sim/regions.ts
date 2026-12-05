import type { Climate, Terrain, WorldEventKind } from './types';

/**
 * Texture for countries without hand-written stories, one template per World Bank region.
 * Every phrase is an [English, Thai] pair; the English is what the RNG indexes, the Thai is
 * merged into th-nouns so the language switch never changes a draw.
 */
type Pair = [string, string];

export interface RegionTemplate {
  climate: Climate;
  terrain: Terrain;
  hazards: Pair[];
  illness: Pair;
  livelihoods: { city: Pair[]; countryside: Pair[] };
  foods: Pair[];
  festivals: Pair[];
  sounds: Pair[];
  weather: Pair[];
  homes: { city: [Pair, Pair, Pair]; countryside: [Pair, Pair, Pair] };
  religions: Pair[];
  events: Partial<Record<WorldEventKind, number>>;
}

const LOCAL_LANGUAGE: Pair = ['the local language', 'ท้องถิ่น'];

export const REGIONS: Record<string, RegionTemplate> = {
  sub_saharan_africa: {
    climate: 'tropical',
    terrain: 'plains',
    hazards: [['drought', 'ภัยแล้ง'], ['floods', 'น้ำท่วม'], ['malaria season', 'ฤดูมาลาเรีย']],
    illness: ['malaria', 'ไข้มาลาเรีย'],
    livelihoods: {
      city: [['a market stall', 'แผงในตลาด'], ['a minibus route', 'รถสองแถวรับจ้าง'], ['a mobile money kiosk', 'ซุ้มโอนเงินผ่านมือถือ'], ['a building site', 'ไซต์ก่อสร้าง']],
      countryside: [['the maize plot', 'แปลงข้าวโพด'], ['herding goats', 'การเลี้ยงแพะ'], ['a cassava field', 'ไร่มันสำปะหลัง']],
    },
    foods: [['maize porridge', 'โจ๊กข้าวโพด'], ['beans and plantain', 'ถั่วกับกล้วยต้ม'], ['grilled fish from the lake', 'ปลาย่างจากทะเลสาบ'], ['sweet tea with milk', 'ชานมหวาน']],
    festivals: [['a wedding with drums all night', 'งานแต่งงานที่ตีกลองกันทั้งคืน'], ['the harvest celebration', 'งานฉลองเก็บเกี่ยว'], ['church singing on Sunday morning', 'เสียงร้องเพลงในโบสถ์เช้าวันอาทิตย์']],
    sounds: [['roosters before dawn', 'ไก่ขันก่อนรุ่งสาง'], ['a radio playing football commentary', 'วิทยุถ่ายทอดฟุตบอล'], ['the hum of a generator', 'เสียงเครื่องปั่นไฟ']],
    weather: [['the long dry season', 'ฤดูแล้งอันยาวนาน'], ['the first rain on red earth', 'ฝนแรกบนดินแดง'], ['dust carried on the harmattan wind', 'ฝุ่นที่ลมแห้งพัดมา']],
    homes: {
      city: [['a single rented room with a shared tap', 'ห้องเช่าห้องเดียวกับก๊อกน้ำรวม'], ['a cement house in a busy quarter', 'บ้านปูนในย่านที่พลุกพล่าน'], ['a walled house with a gate', 'บ้านมีรั้วกำแพงและประตู']],
      countryside: [['a mud house with a thatched roof', 'บ้านดินมุงหลังคาจาก'], ['a brick house with a tin roof', 'บ้านอิฐหลังคาสังกะสี'], ['a large compound for the whole family', 'บ้านหลังใหญ่ที่ทั้งตระกูลอยู่รวมกัน']],
    },
    religions: [['Christian', 'คริสต์'], ['Muslim', 'อิสลาม']],
    events: { drought: 0.5, flood: 0.4, epidemic: 0.3, election: 0.8, unrest: 0.35, coup: 0.15, boom: 0.2, currency: 0.25 },
  },
  south_asia: {
    climate: 'monsoon',
    terrain: 'plains',
    hazards: [['floods', 'น้ำท่วม'], ['heatwaves', 'คลื่นความร้อน'], ['cyclones', 'พายุไซโคลน']],
    illness: ['typhoid fever', 'ไข้ไทฟอยด์'],
    livelihoods: {
      city: [['a garment factory', 'โรงงานเสื้อผ้า'], ['a tea stall', 'แผงขายชา'], ['a rickshaw', 'รถสามล้อ'], ['a phone shop', 'ร้านโทรศัพท์']],
      countryside: [['the rice paddies', 'นาข้าว'], ['a jute farm', 'ไร่ปอ'], ['a family buffalo herd', 'ฝูงควายของครอบครัว']],
    },
    foods: [['rice and lentils', 'ข้าวกับถั่วเลนทิล'], ['fish curry', 'แกงปลา'], ['flatbread off the pan', 'แป้งย่างร้อนๆ จากกระทะ'], ['milky tea', 'ชานม']],
    festivals: [['a wedding with music in the lane', 'งานแต่งงานที่เปิดเพลงกลางตรอก'], ['Eid sweets passed between neighbours', 'ขนมวันอีดที่ส่งต่อกันระหว่างเพื่อนบ้าน'], ['lamps lit for the new year', 'ตะเกียงที่จุดรับปีใหม่']],
    sounds: [['rickshaw bells', 'กระดิ่งรถสามล้อ'], ['the call to prayer', 'เสียงอะซาน'], ['crows on the roof', 'อีกาบนหลังคา']],
    weather: [['monsoon rain on a tin roof', 'ฝนมรสุมบนหลังคาสังกะสี'], ['the white heat of May', 'ความร้อนจัดของเดือนพฤษภาคม'], ['winter fog over the fields', 'หมอกฤดูหนาวเหนือทุ่งนา']],
    homes: {
      city: [['one room in a crowded lane', 'ห้องเดียวในตรอกแออัด'], ['a flat above a shop', 'ห้องชุดเหนือร้านค้า'], ['an apartment with a guard at the gate', 'อพาร์ตเมนต์ที่มียามเฝ้าประตู']],
      countryside: [['a mud-walled house', 'บ้านฝาดิน'], ['a brick house with a flat roof', 'บ้านอิฐหลังคาเรียบ'], ['a large house with a courtyard', 'บ้านหลังใหญ่มีลานกลางบ้าน']],
    },
    religions: [['Muslim', 'อิสลาม'], ['Hindu', 'ฮินดู'], ['Buddhist', 'พุทธ']],
    events: { flood: 0.6, storm: 0.3, election: 0.8, unrest: 0.3, epidemic: 0.15, boom: 0.3, earthquake: 0.1 },
  },
  east_asia_pacific: {
    climate: 'tropical',
    terrain: 'coast',
    hazards: [['typhoons', 'พายุไต้ฝุ่น'], ['earthquakes', 'แผ่นดินไหว'], ['floods', 'น้ำท่วม']],
    illness: ['dengue fever', 'ไข้เลือดออก'],
    livelihoods: {
      city: [['an electronics factory', 'โรงงานอิเล็กทรอนิกส์'], ['a delivery app', 'บริษัทแอปส่งของ'], ['a hotel', 'โรงแรม'], ['a noodle restaurant', 'ร้านบะหมี่']],
      countryside: [['the rice paddies', 'นาข้าว'], ['a fishing boat', 'เรือประมง'], ['a fruit orchard', 'สวนผลไม้']],
    },
    foods: [['rice with fish sauce', 'ข้าวกับน้ำปลา'], ['noodle soup at dawn', 'ก๋วยเตี๋ยวตอนเช้ามืด'], ['grilled fish', 'ปลาย่าง'], ['sweet iced coffee', 'กาแฟเย็นหวาน']],
    festivals: [['the lunar new year', 'ตรุษจีน'], ['lanterns at the mid-autumn festival', 'โคมไฟในเทศกาลไหว้พระจันทร์'], ['a village fiesta with a brass band', 'งานเทศกาลหมู่บ้านกับวงดนตรีเครื่องเป่า']],
    sounds: [['motorbike horns', 'แตรมอเตอร์ไซค์'], ['karaoke from next door', 'เสียงคาราโอเกะจากบ้านข้างๆ'], ['rain on banana leaves', 'ฝนตกบนใบตอง']],
    weather: [['typhoon season', 'ฤดูไต้ฝุ่น'], ['sticky heat at noon', 'ความร้อนชื้นยามเที่ยง'], ['a cool, misty morning', 'เช้าที่เย็นและมีหมอก']],
    homes: {
      city: [['a rented room near the factory', 'ห้องเช่าใกล้โรงงาน'], ['a narrow tube house', 'ตึกแถวแคบยาว'], ['a high-rise apartment', 'อพาร์ตเมนต์ในตึกสูง']],
      countryside: [['a wooden house on stilts', 'บ้านไม้ใต้ถุนสูง'], ['a concrete house by the road', 'บ้านปูนริมถนน'], ['a big house with a tiled porch', 'บ้านหลังใหญ่มีระเบียงปูกระเบื้อง']],
    },
    religions: [['Buddhist', 'พุทธ'], ['Christian', 'คริสต์'], ['folk traditions', 'ความเชื่อพื้นบ้าน']],
    events: { storm: 0.6, flood: 0.4, earthquake: 0.2, election: 0.8, boom: 0.4, epidemic: 0.15, unrest: 0.15 },
  },
  europe_central_asia: {
    climate: 'temperate',
    terrain: 'hills',
    hazards: [['floods', 'น้ำท่วม'], ['heatwaves', 'คลื่นความร้อน'], ['harsh winters', 'ฤดูหนาวที่โหดร้าย']],
    illness: ['a winter flu', 'ไข้หวัดใหญ่ฤดูหนาว'],
    livelihoods: {
      city: [['a car parts factory', 'โรงงานชิ้นส่วนรถยนต์'], ['a hospital', 'โรงพยาบาล'], ['a supermarket', 'ซูเปอร์มาร์เก็ต'], ['an office', 'สำนักงาน']],
      countryside: [['a dairy farm', 'ฟาร์มโคนม'], ['the wheat fields', 'ทุ่งข้าวสาลี'], ['a vineyard', 'ไร่องุ่น']],
    },
    foods: [['soup and dark bread', 'ซุปกับขนมปังดำ'], ['potatoes with everything', 'มันฝรั่งที่มีทุกมื้อ'], ['dumplings on a Sunday', 'เกี๊ยวในวันอาทิตย์'], ['strong coffee', 'กาแฟเข้มๆ']],
    festivals: [['a wedding that lasts until morning', 'งานแต่งงานที่ยาวจนถึงเช้า'], ['lights in the square at midwinter', 'ไฟประดับที่ลานกลางเมืองช่วงกลางฤดูหนาว'], ['the town summer fair', 'งานเทศกาลฤดูร้อนของเมือง']],
    sounds: [['church bells', 'เสียงระฆังโบสถ์'], ['trams on wet rails', 'รถรางบนรางเปียกฝน'], ['football on the television', 'ฟุตบอลทางโทรทัศน์']],
    weather: [['the first snow', 'หิมะแรกของปี'], ['a grey, wet autumn', 'ฤดูใบไม้ร่วงที่หม่นและเปียกชื้น'], ['long summer evenings', 'เย็นฤดูร้อนที่ยาวนาน']],
    homes: {
      city: [['a small flat in an old block', 'ห้องชุดเล็กๆ ในตึกเก่า'], ['a flat in a quiet street', 'ห้องชุดในถนนที่เงียบสงบ'], ['a house with a garden on the edge of town', 'บ้านมีสวนที่ชายเมือง']],
      countryside: [['an old farmhouse with a wood stove', 'บ้านไร่หลังเก่ากับเตาฟืน'], ['a village house with a vegetable garden', 'บ้านในหมู่บ้านกับแปลงผัก'], ['a large farm with its own land', 'ฟาร์มใหญ่ที่มีที่ดินของตัวเอง']],
    },
    religions: [['Christian', 'คริสต์'], ['no religion', 'ไม่นับถือศาสนา'], ['Muslim', 'อิสลาม']],
    events: { flood: 0.3, election: 1, boom: 0.3, currency: 0.15, unrest: 0.15, epidemic: 0.1 },
  },
  middle_east_north_africa: {
    climate: 'arid',
    terrain: 'plains',
    hazards: [['drought', 'ภัยแล้ง'], ['dust storms', 'พายุฝุ่น'], ['earthquakes', 'แผ่นดินไหว']],
    illness: ['a fever from bad water', 'ไข้จากน้ำไม่สะอาด'],
    livelihoods: {
      city: [['a souk stall', 'แผงในตลาดสด'], ['a taxi', 'รถแท็กซี่'], ['a government office', 'สำนักงานราชการ'], ['a bakery', 'ร้านขนมปัง']],
      countryside: [['the olive groves', 'สวนมะกอก'], ['date palms', 'สวนอินทผลัม'], ['herding sheep', 'การเลี้ยงแกะ']],
    },
    foods: [['flatbread warm from the oven', 'ขนมปังแผ่นร้อนๆ จากเตา'], ['lentil soup', 'ซุปถั่วเลนทิล'], ['dates and sweet mint tea', 'อินทผลัมกับชามินต์หวาน'], ['rice with lamb on Fridays', 'ข้าวกับเนื้อแกะในวันศุกร์']],
    festivals: [['Eid sweets passed between neighbours', 'ขนมวันอีดที่ส่งต่อกันระหว่างเพื่อนบ้าน'], ['Ramadan nights in the street', 'ค่ำคืนเดือนรอมฎอนบนถนน'], ['a wedding with drums and ululation', 'งานแต่งงานกับเสียงกลองและเสียงโห่ร้อง']],
    sounds: [['the call to prayer', 'เสียงอะซาน'], ['car horns in traffic', 'แตรรถในการจราจร'], ['a satellite dish crackling', 'เสียงจานดาวเทียมซ่า']],
    weather: [['the summer heat', 'ความร้อนในฤดูร้อน'], ['a sandstorm turning the sky orange', 'พายุทรายที่ทำให้ฟ้าเป็นสีส้ม'], ['cold desert nights', 'คืนที่หนาวเย็นในทะเลทราย']],
    homes: {
      city: [['two rooms on a crowded street', 'สองห้องบนถนนที่แออัด'], ['a flat in a concrete block', 'ห้องชุดในตึกคอนกรีต'], ['a villa behind a high wall', 'วิลล่าหลังกำแพงสูง']],
      countryside: [['a mud-brick house', 'บ้านอิฐดิน'], ['a stone house with a flat roof', 'บ้านหินหลังคาเรียบ'], ['a big house with a courtyard', 'บ้านหลังใหญ่มีลานกลางบ้าน']],
    },
    religions: [['Muslim', 'อิสลาม'], ['Christian', 'คริสต์']],
    events: { drought: 0.5, unrest: 0.4, earthquake: 0.15, election: 0.6, currency: 0.25, boom: 0.2, coup: 0.1 },
  },
  latin_america_caribbean: {
    climate: 'tropical',
    terrain: 'mountains',
    hazards: [['hurricanes', 'พายุเฮอริเคน'], ['earthquakes', 'แผ่นดินไหว'], ['landslides', 'ดินถล่ม']],
    illness: ['dengue fever', 'ไข้เลือดออก'],
    livelihoods: {
      city: [['a supermarket', 'ซูเปอร์มาร์เก็ต'], ['a building site', 'ไซต์ก่อสร้าง'], ['a call centre', 'คอลเซ็นเตอร์'], ['a street food cart', 'รถเข็นขายอาหาร']],
      countryside: [['a coffee farm', 'ไร่กาแฟ'], ['a banana plantation', 'สวนกล้วย'], ['a cattle ranch', 'ฟาร์มปศุสัตว์']],
    },
    foods: [['rice and beans', 'ข้าวกับถั่ว'], ['warm tortillas', 'แผ่นตอร์ติญาร้อนๆ'], ['fried plantains', 'กล้วยทอด'], ['sweet black coffee', 'กาแฟดำหวาน']],
    festivals: [['carnival in the streets', 'งานคาร์นิวัลบนท้องถนน'], ['the saint’s day procession', 'ขบวนแห่วันนักบุญ'], ['a birthday party with music until late', 'งานวันเกิดที่เปิดเพลงจนดึก']],
    sounds: [['music from every window', 'เสียงเพลงจากทุกหน้าต่าง'], ['street vendors calling', 'เสียงพ่อค้าเร่ตะโกนขายของ'], ['buses grinding uphill', 'รถเมล์ไต่เนินอย่างหนักหน่วง']],
    weather: [['afternoon downpours', 'ฝนตกหนักยามบ่าย'], ['hurricane season', 'ฤดูเฮอริเคน'], ['cool mountain mornings', 'เช้าที่เย็นสบายบนภูเขา']],
    homes: {
      city: [['a cinder-block house on the hillside', 'บ้านบล็อกปูนบนไหล่เขา'], ['a flat in a busy neighbourhood', 'ห้องชุดในย่านที่คึกคัก'], ['a gated house with a guard', 'บ้านในรั้วรอบขอบชิดที่มียามเฝ้า']],
      countryside: [['an adobe house', 'บ้านอิฐดินเผา'], ['a small farmhouse', 'บ้านไร่หลังเล็ก'], ['the big house on the ranch', 'บ้านหลังใหญ่ในฟาร์ม']],
    },
    religions: [['Catholic', 'คาทอลิก'], ['Evangelical', 'คริสต์นิกายอีแวนเจลิคัล']],
    events: { storm: 0.4, earthquake: 0.2, election: 0.9, unrest: 0.3, currency: 0.3, boom: 0.3, epidemic: 0.15 },
  },
  north_america: {
    climate: 'temperate',
    terrain: 'plains',
    hazards: [['wildfires', 'ไฟป่า'], ['storms', 'พายุ'], ['harsh winters', 'ฤดูหนาวที่โหดร้าย']],
    illness: ['a bad flu', 'ไข้หวัดใหญ่หนักๆ'],
    livelihoods: {
      city: [['a hospital', 'โรงพยาบาล'], ['a warehouse', 'โกดังสินค้า'], ['a software company', 'บริษัทซอฟต์แวร์'], ['a restaurant kitchen', 'ครัวร้านอาหาร']],
      countryside: [['a grain farm', 'ฟาร์มธัญพืช'], ['a big-box store', 'ห้างค้าปลีกขนาดใหญ่'], ['a trucking company', 'บริษัทรถบรรทุก']],
    },
    foods: [['cereal before school', 'ซีเรียลก่อนไปโรงเรียน'], ['a sandwich in a paper bag', 'แซนด์วิชในถุงกระดาษ'], ['pancakes on Sunday', 'แพนเค้กวันอาทิตย์'], ['coffee in a paper cup', 'กาแฟในแก้วกระดาษ']],
    festivals: [['fireworks in summer', 'ดอกไม้ไฟในฤดูร้อน'], ['a big family dinner in autumn', 'มื้อค่ำครอบครัวใหญ่ในฤดูใบไม้ร่วง'], ['lights on the houses in winter', 'ไฟประดับบ้านในฤดูหนาว']],
    sounds: [['traffic on the highway', 'รถบนทางหลวง'], ['a dog barking down the street', 'สุนัขเห่าปลายถนน'], ['the school bus brakes', 'เสียงเบรกรถโรงเรียน']],
    weather: [['a snow day', 'วันหยุดเพราะหิมะ'], ['a hot, still summer', 'ฤดูร้อนที่ร้อนและนิ่ง'], ['autumn leaves', 'ใบไม้เปลี่ยนสี']],
    homes: {
      city: [['a small apartment over a laundromat', 'อพาร์ตเมนต์เล็กๆ เหนือร้านซักผ้า'], ['a row house', 'บ้านแถว'], ['a big house in the suburbs', 'บ้านหลังใหญ่ในชานเมือง']],
      countryside: [['a trailer on a gravel lot', 'บ้านรถพ่วงบนลานกรวด'], ['a house with a porch', 'บ้านมีระเบียงหน้าบ้าน'], ['a farmhouse on wide land', 'บ้านไร่บนที่ดินกว้าง']],
    },
    religions: [['Christian', 'คริสต์'], ['no religion', 'ไม่นับถือศาสนา']],
    events: { storm: 0.4, election: 1, boom: 0.3, epidemic: 0.1, unrest: 0.1 },
  },
};

/** Given and family names by naming tradition; proper nouns are shown as-is in both languages. */
interface NamePool {
  female: string[];
  male: string[];
  family: string[];
}

const NAMES: Record<string, NamePool> = {
  westAfrica: { female: ['Amina', 'Fatou', 'Aisha', 'Ngozi', 'Abena', 'Mariam'], male: ['Kwame', 'Moussa', 'Ibrahim', 'Kofi', 'Sekou', 'Emeka'], family: ['Diallo', 'Traoré', 'Mensah', 'Koné', 'Okafor', 'Sow'] },
  eastAfrica: { female: ['Wanjiru', 'Amani', 'Hiwot', 'Neema', 'Fatuma', 'Aster'], male: ['Juma', 'Baraka', 'Dawit', 'Otieno', 'Abdi', 'Musa'], family: ['Mwangi', 'Kiplagat', 'Tesfaye', 'Hassan', 'Ochieng', 'Mohamed'] },
  centralSouthAfrica: { female: ['Grace', 'Thandiwe', 'Chipo', 'Nsimba', 'Lerato', 'Esther'], male: ['Jean', 'Tendai', 'Sipho', 'Patrice', 'Blessing', 'Joseph'], family: ['Kabila', 'Moyo', 'Dlamini', 'Mbuyi', 'Banda', 'Phiri'] },
  arabic: { female: ['Fatima', 'Layla', 'Nour', 'Mariam', 'Salma', 'Huda'], male: ['Ahmed', 'Omar', 'Youssef', 'Karim', 'Ali', 'Hassan'], family: ['Haddad', 'Mansour', 'Saleh', 'Ibrahim', 'Khalil', 'Nasser'] },
  persian: { female: ['Zahra', 'Maryam', 'Parisa', 'Shirin', 'Fatemeh', 'Nazanin'], male: ['Reza', 'Ali', 'Hossein', 'Mehdi', 'Ahmad', 'Dariush'], family: ['Hosseini', 'Rahimi', 'Karimi', 'Ahmadi', 'Rezaei', 'Mohammadi'] },
  southAsia: { female: ['Fatema', 'Nusrat', 'Sadia', 'Priya', 'Anjali', 'Sita'], male: ['Rahim', 'Arif', 'Tanvir', 'Ravi', 'Bikash', 'Kamal'], family: ['Rahman', 'Hossain', 'Islam', 'Thapa', 'Perera', 'Gurung'] },
  eastAsia: { female: ['Yuki', 'Ji-woo', 'Mei', 'Hana', 'Seo-yeon', 'Ling'], male: ['Haruto', 'Min-jun', 'Wei', 'Kenji', 'Ji-ho', 'Hao'], family: ['Sato', 'Kim', 'Lee', 'Tanaka', 'Park', 'Chen'] },
  southeastAsia: { female: ['Linh', 'Maria', 'Siti', 'Aye', 'Sokha', 'Mai'], male: ['Minh', 'Jose', 'Ahmad', 'Aung', 'Dara', 'Tuan'], family: ['Nguyen', 'Santos', 'Reyes', 'Tran', 'Win', 'Abdullah'] },
  pacific: { female: ['Olivia', 'Mere', 'Charlotte', 'Losana', 'Isla', 'Ana'], male: ['Jack', 'Sione', 'Noah', 'Tama', 'William', 'Ratu'], family: ['Smith', 'Williams', 'Tupou', 'Brown', 'Taufa', 'Wilson'] },
  westEurope: { female: ['Emma', 'Sofia', 'Léa', 'Anna', 'Marie', 'Julia'], male: ['Lucas', 'Luca', 'Noah', 'Hugo', 'Matteo', 'Liam'], family: ['Müller', 'Martin', 'Rossi', 'García', 'Jansen', 'Murphy'] },
  eastEurope: { female: ['Anastasia', 'Maria', 'Ana', 'Zofia', 'Elena', 'Daria'], male: ['Ivan', 'Andrei', 'Jakub', 'Nikola', 'Dmitri', 'Marko'], family: ['Ivanov', 'Popescu', 'Nowak', 'Horvat', 'Kovalenko', 'Petrović'] },
  centralAsia: { female: ['Aigerim', 'Madina', 'Dilnoza', 'Aisulu', 'Gulnara', 'Zarina'], male: ['Nursultan', 'Timur', 'Bekzod', 'Aibek', 'Rustam', 'Daniyar'], family: ['Nazarbayev', 'Karimov', 'Abdullaev', 'Tokayev', 'Rahimov', 'Usmonov'] },
  turkic: { female: ['Zeynep', 'Elif', 'Aysel', 'Nigar', 'Defne', 'Leyla'], male: ['Mehmet', 'Emre', 'Elvin', 'Mustafa', 'Kerem', 'Rashad'], family: ['Yılmaz', 'Kaya', 'Demir', 'Aliyev', 'Şahin', 'Hüseynov'] },
  hispanic: { female: ['María', 'Valentina', 'Camila', 'Lucía', 'Guadalupe', 'Sofía'], male: ['José', 'Juan', 'Santiago', 'Mateo', 'Luis', 'Carlos'], family: ['García', 'Hernández', 'López', 'Rodríguez', 'Martínez', 'González'] },
  caribbean: { female: ['Shanice', 'Marie', 'Keisha', 'Rose', 'Tamara', 'Natalie'], male: ['Andre', 'Jean', 'Marlon', 'Kevin', 'Dwayne', 'Pierre'], family: ['Joseph', 'Campbell', 'Baptiste', 'Thomas', 'Pierre', 'Brown'] },
  northAmerica: { female: ['Emily', 'Ava', 'Sophia', 'Madison', 'Chloe', 'Grace'], male: ['James', 'Ethan', 'Liam', 'Mason', 'Logan', 'Owen'], family: ['Smith', 'Johnson', 'Tremblay', 'Brown', 'Miller', 'Roy'] },
};

const LISTS: [keyof typeof NAMES, string][] = [
  ['persian', 'IRN AFG TJK'],
  ['turkic', 'TUR AZE'],
  ['centralAsia', 'KAZ UZB KGZ TKM MNG'],
  ['eastAsia', 'JPN KOR PRK HKG MAC TWN'],
  ['pacific', 'AUS NZL FJI PNG SLB VUT WSM TON KIR FSM MHL PLW NRU TUV NCL PYF GUM MNP ASM'],
  ['eastEurope', 'RUS UKR BLR POL CZE SVK HUN ROU BGR SRB HRV BIH MNE MKD ALB SVN MDA LTU LVA EST GEO ARM XKX'],
  ['caribbean', 'HTI JAM TTO BHS BRB LCA VCT GRD ATG DMA KNA BLZ GUY SUR ABW CUW SXM VIR VGB TCA CYM BMU'],
  ['westAfrica', 'NGA GHA SEN MLI BFA NER GIN CIV TGO BEN SLE LBR GMB GNB MRT CPV TCD CMR'],
  ['eastAfrica', 'ETH KEN TZA UGA SOM SSD SDN ERI DJI RWA BDI MDG MUS SYC COM'],
];

const REGION_NAMES: Record<string, keyof typeof NAMES> = {
  sub_saharan_africa: 'centralSouthAfrica',
  south_asia: 'southAsia',
  east_asia_pacific: 'southeastAsia',
  europe_central_asia: 'westEurope',
  middle_east_north_africa: 'arabic',
  latin_america_caribbean: 'hispanic',
  north_america: 'northAmerica',
};

export function namesFor(iso3: string, region: string): NamePool {
  const hit = LISTS.find(([, list]) => list.split(' ').includes(iso3));
  return NAMES[hit ? hit[0] : REGION_NAMES[region] ?? 'westEurope'];
}

export function regionFor(region: string): RegionTemplate {
  return REGIONS[region] ?? REGIONS.europe_central_asia;
}

/** Thai for every template phrase, merged into th-nouns. */
export const REGION_TH: Record<string, string> = Object.fromEntries(
  [
    LOCAL_LANGUAGE,
    ...Object.values(REGIONS).flatMap((r) => [
      ...r.hazards,
      r.illness,
      ...r.livelihoods.city,
      ...r.livelihoods.countryside,
      ...r.foods,
      ...r.festivals,
      ...r.sounds,
      ...r.weather,
      ...r.homes.city,
      ...r.homes.countryside,
      ...r.religions,
    ]),
  ],
);

export const en = (pairs: Pair[]): string[] => pairs.map((p) => p[0]);
export const LOCAL_LANGUAGE_EN = LOCAL_LANGUAGE[0];
