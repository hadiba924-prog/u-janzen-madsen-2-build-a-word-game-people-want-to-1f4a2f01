// The rhyme families ECHO RHYME plays with.
//
// Each family is one ending sound: the first word is the seed the player
// rhymes with, the other nine are the rhymes hiding in that round. Every
// word is a common English word and every member of a family genuinely
// rhymes with the seed in American English, so the game never has to argue
// about a slant rhyme: if it is in the family, it rhymes; if it is not,
// it does not. 24 families, 10 words each, 240 words in all.
export const FAMILIES = [
  { ending: '-AT', words: ['cat', 'hat', 'bat', 'rat', 'mat', 'sat', 'fat', 'pat', 'chat', 'flat'] },
  { ending: '-AY', words: ['day', 'say', 'play', 'way', 'stay', 'gray', 'bay', 'clay', 'spray', 'tray'] },
  { ending: '-EEP', words: ['deep', 'sleep', 'keep', 'sheep', 'creep', 'steep', 'sweep', 'weep', 'cheap', 'jeep'] },
  { ending: '-IGHT', words: ['light', 'night', 'right', 'fight', 'sight', 'tight', 'bright', 'flight', 'might', 'white'] },
  { ending: '-ORE', words: ['more', 'sore', 'bore', 'door', 'floor', 'chore', 'shore', 'store', 'core', 'wore'] },
  { ending: '-AIN', words: ['rain', 'pain', 'main', 'train', 'brain', 'chain', 'plain', 'stain', 'gain', 'vain'] },
  { ending: '-OCK', words: ['rock', 'lock', 'sock', 'clock', 'block', 'knock', 'stock', 'flock', 'shock', 'dock'] },
  { ending: '-ING', words: ['king', 'ring', 'sing', 'wing', 'spring', 'thing', 'bring', 'sting', 'swing', 'fling'] },
  { ending: '-ELL', words: ['bell', 'tell', 'well', 'sell', 'fell', 'shell', 'smell', 'spell', 'yell', 'dwell'] },
  { ending: '-EAM', words: ['dream', 'team', 'steam', 'cream', 'beam', 'stream', 'gleam', 'scream', 'seam', 'seem'] },
  { ending: '-ALL', words: ['ball', 'tall', 'wall', 'call', 'fall', 'hall', 'small', 'stall', 'crawl', 'mall'] },
  { ending: '-OWN', words: ['town', 'down', 'brown', 'clown', 'crown', 'gown', 'frown', 'drown', 'noun', 'renown'] },
  { ending: '-EET', words: ['feet', 'meet', 'street', 'sweet', 'heat', 'seat', 'neat', 'fleet', 'greet', 'treat'] },
  { ending: '-OO', words: ['zoo', 'blue', 'true', 'shoe', 'glue', 'two', 'clue', 'chew', 'flew', 'stew'] },
  { ending: '-UMP', words: ['jump', 'bump', 'lump', 'pump', 'stump', 'dump', 'plump', 'thump', 'grump', 'clump'] },
  { ending: '-ASH', words: ['cash', 'dash', 'flash', 'crash', 'trash', 'splash', 'smash', 'rash', 'stash', 'bash'] },
  { ending: '-ILL', words: ['hill', 'will', 'fill', 'bill', 'pill', 'still', 'chill', 'drill', 'grill', 'skill'] },
  { ending: '-EST', words: ['best', 'nest', 'test', 'west', 'chest', 'rest', 'guest', 'pest', 'vest', 'quest'] },
  { ending: '-ARK', words: ['dark', 'park', 'shark', 'mark', 'bark', 'spark', 'stark', 'lark', 'arc', 'remark'] },
  { ending: '-IN', words: ['in', 'win', 'sin', 'bin', 'pin', 'thin', 'spin', 'grin', 'twin', 'chin'] },
  { ending: '-OT', words: ['hot', 'pot', 'dot', 'lot', 'spot', 'got', 'not', 'rot', 'shot', 'plot'] },
  { ending: '-OP', words: ['top', 'hop', 'stop', 'shop', 'drop', 'mop', 'pop', 'crop', 'flop', 'chop'] },
  { ending: '-UG', words: ['bug', 'hug', 'rug', 'mug', 'jug', 'tug', 'plug', 'slug', 'snug', 'shrug'] },
  { ending: '-AIL', words: ['tail', 'sail', 'mail', 'nail', 'fail', 'hail', 'rail', 'snail', 'trail', 'whale'] },
];

/** The seed word of a family: the word the player rhymes with. */
export function seedOf(family) {
  return family.words[0];
}

/** The rhymes hiding in a family: every word but the seed. */
export function rhymesOf(family) {
  return family.words.slice(1);
}
