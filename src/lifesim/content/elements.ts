/**
 * Everything the scene can show, in one catalogue. Decisions refer to these by
 * id (`shows`, `hides`), so the list of graphics is exactly what the game
 * needs. `docs/design/GRAPHICS_LIST.md` is generated from this file and the decisions.
 */
export type ElementKind = 'person' | 'object' | 'home' | 'overlay';

export interface ElementDef {
  kind: ElementKind;
  name: string;
  /** What it has to show, for the artist. */
  note: string;
}

export const ELEMENTS: Record<string, ElementDef> = {
  // People. Each needs to read at the size of a small standing figure.
  'person:you': { kind: 'person', name: 'You', note: 'The player. Six ages: child (5-11), adolescent, young adult, midlife, later life, old. Female and male.' },
  'person:mother': { kind: 'person', name: 'Mother', note: 'Present from birth. Ages with the player; see also "Mother, old".' },
  'person:father': { kind: 'person', name: 'Father', note: 'Present in most lives. Can fall ill and die.' },
  'person:sibling': { kind: 'person', name: 'Sibling', note: 'Older or younger brother or sister. Child and adult versions.' },
  'person:grandmother': { kind: 'person', name: 'Grandmother', note: 'Present in some childhoods only.' },
  'person:friend': { kind: 'person', name: 'Friend', note: 'Arrives with a pastime in childhood. Same ages as the player. May leave and return in old age.' },
  'person:partner': { kind: 'person', name: 'Partner', note: 'Arrives in young adulthood or midlife. Not tied to one sex. Ages with the player.' },
  'person:children': { kind: 'person', name: 'Children', note: 'One or two children, drawn as a pair. Three ages: small, school age, grown.' },
  'person:children-many': { kind: 'person', name: 'More children', note: 'Added to "Children" for a big family: three more, different heights.' },
  'person:mother-old': { kind: 'person', name: 'Mother, old', note: 'The mother in old age, living in the player’s home. Seated.' },
  'person:ward': { kind: 'person', name: 'A child you took in', note: 'A neighbour’s child who joins the household late in the life.' },

  // Objects that stay in the scene while a choice lasts.
  'object:ball': { kind: 'object', name: 'Ball', note: 'Pastime: playing ball. A worn ball in the yard.' },
  'object:instrument': { kind: 'object', name: 'Instrument', note: 'Pastime: music. One instrument per country or region; a generic stringed instrument works as a first version.' },
  'object:books': { kind: 'object', name: 'Books', note: 'Pastime: reading. A small stack of worn books and newspapers.' },
  'object:tools': { kind: 'object', name: 'Tools', note: 'Pastime: making and mending; also learning a trade. Hand tools and a half-mended radio.' },
  'object:gathering': { kind: 'object', name: 'Place of gathering', note: 'Pastime: the gatherings. A sign of a shared place (lamp, bench, doorway) that does not name one religion.' },
  'object:roaming': { kind: 'object', name: 'Path leading away', note: 'Pastime: roaming. A path or a gap in the wall leading out of the scene.' },
  'object:charges': { kind: 'object', name: 'Animals or small children', note: 'Pastime: looking after others. Countryside: two or three animals. City: small children from the lane.' },
  'object:dance-clothes': { kind: 'object', name: 'Festival clothes', note: 'Pastime: dancing. Bright clothes hung up; differs by country.' },
  'object:satchel': { kind: 'object', name: 'Satchel', note: 'Pastime: lessons in town. A school bag by the door.' },
  'object:schoolbooks': { kind: 'object', name: 'Schoolbooks', note: 'Staying in upper school. Exercise books on the table.' },
  'object:work-clothes': { kind: 'object', name: 'Work clothes', note: 'Long hours of heavy work. Boots and work clothes by the door.' },
  'object:shop-sign': { kind: 'object', name: 'Shop sign', note: 'Your own business. A small painted sign or stall front on the home.' },
  'object:dog': { kind: 'object', name: 'Dog', note: 'A thin dog kept from childhood. Lies across the doorway.' },
  'object:cigarettes': { kind: 'object', name: 'Cigarettes', note: 'The smoking habit. A packet and a thread of smoke.' },
  'object:treasure': { kind: 'object', name: 'The thing you always wanted', note: 'Bought with a small inheritance. One proud object: a radio, a bicycle, a sewing machine.' },
  'object:uniform': { kind: 'object', name: 'Uniform', note: 'Military service by lottery. A folded uniform.' },
  'object:walking-stick': { kind: 'object', name: 'Walking stick', note: 'Old age, after a fall.' },
  'object:garden': { kind: 'object', name: 'Garden patch', note: 'Old age. A patch of ground behind the house: wild, or dug over.' },

  // Home. The base home comes from the country: two settings by three levels of wealth.
  'home:base': { kind: 'home', name: 'The home you were born in', note: 'Per look: city and countryside, each poor, middle and rich. The descriptions are in `src/sim/regions.ts` and, for eight countries, `src/sim/countries.ts`.' },
  'home:city-room': { kind: 'home', name: 'A room in the city', note: 'After moving to the city. Uses the region’s city homes.' },
  'home:abroad': { kind: 'home', name: 'A shared room abroad', note: 'After going abroad for work. One generic room: bunk, suitcase, phone.' },
  'home:improved': { kind: 'home', name: 'Home, mended and painted', note: 'Variant of any home: new roof, fresh paint.' },
  'home:damaged': { kind: 'home', name: 'Home, damaged', note: 'Variant of any home after a flood, storm or earthquake: water mark, missing roof, cracks.' },
  'home:bars': { kind: 'home', name: 'Bars on the window', note: 'Small addition to any home after a theft.' },
  'home:bare': { kind: 'home', name: 'Home, emptied', note: 'Variant of any home after everything was sold to pay a debt.' },
  'home:childs-house': { kind: 'home', name: 'Your child’s house', note: 'Old age with your children. A fuller, busier version of a home in the same country.' },

  // Overlays: shown over the scene while an event is on screen.
  'overlay:festival': { kind: 'overlay', name: 'Festival', note: 'Lights, flags or lamps over the scene. Per look; the festivals are listed in `src/sim/regions.ts`.' },
  'overlay:drought': { kind: 'overlay', name: 'Drought', note: 'Cracked ground, bleached colours, empty pots.' },
  'overlay:flood': { kind: 'overlay', name: 'Flood', note: 'Water to the height of a child across the scene.' },
  'overlay:storm': { kind: 'overlay', name: 'Storm', note: 'Wind, rain, a dark sky, no lights.' },
  'overlay:earthquake': { kind: 'overlay', name: 'Earthquake', note: 'Dust in the air, cracks, fallen things.' },
  'overlay:epidemic': { kind: 'overlay', name: 'Epidemic', note: 'Closed shutters, an empty street, a cloth over faces.' },
  'overlay:currency': { kind: 'overlay', name: 'Money losing its worth', note: 'Prices chalked up and crossed out; a queue.' },
  'overlay:coup': { kind: 'overlay', name: 'Coup', note: 'Soldiers at a distance, a television glow. Nothing graphic.' },
  'overlay:unrest': { kind: 'overlay', name: 'Unrest', note: 'A crowd with banners in the distance; closed shops. Nothing graphic.' },
  'overlay:boom': { kind: 'overlay', name: 'Boom', note: 'Cranes and new buildings on the skyline.' },
};
