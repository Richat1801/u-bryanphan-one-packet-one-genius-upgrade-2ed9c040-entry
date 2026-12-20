// One Packet, One Genius Upgrade
// Writes ONE sentence (<=180 chars) naming the single best real-world
// upgrade that turns instant noodles into a restaurant-grade bowl.
//
// Method: a bank of original candidate sentences, each built around a
// DIFFERENT single upgrade (one ingredient or one simple technique, never
// a shopping list). Every candidate is scored deterministically against
// the judge's published criteria, in the judge's own order:
//   1. deliciousness  - real tastes, textures and smells a chef recognises
//   2. practicality   - one or two cheap steps for an ordinary home cook
//   3. vivid detail   - concrete sensory words, not abstract praise
//   4. clear English  - no wasted words, no vague filler
// The winner must pass the gate (one sentence, one line, 1..180 chars)
// before it is written to entry.txt. No network, no randomness: the same
// bank always produces byte-identical output.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Candidate = {
  upgrade: string; // the single upgrade this sentence is about
  sentence: string;
};

const CANDIDATES: Candidate[] = [
  {
    upgrade: "egg-yolk and Kewpie mayo emulsion tempered with hot noodle water",
    sentence:
      "Whisk an egg yolk and a spoonful of Kewpie mayo with the seasoning, temper with hot noodle water, and the thin broth turns silky, glossy, and pork-rich, clinging to every strand.",
  },
  {
    upgrade: "a jammy six-minute egg",
    sentence:
      "Halve a six-minute egg over the bowl so its jammy, sunset-orange yolk melts into the broth, turning every slurp rich, custardy, and quietly luxurious.",
  },
  {
    upgrade: "chili crisp",
    sentence:
      "Spoon chili crisp over the steaming bowl and let its crackling garlic, Sichuan tingle, and brick-red oil turn plain broth smoky, crunchy, and alive.",
  },
  {
    upgrade: "sizzling garlic oil poured over the top",
    sentence:
      "Sizzle sliced garlic in oil until amber, pour it hissing over the noodles, and every strand turns glossy, nutty, and fragrant like a ramen shop's finishing oil.",
  },
  {
    upgrade: "miso butter melted into the broth",
    sentence:
      "Melt a knob of miso butter into the hot broth and it goes round and savoury, with a fermented depth and a buttery sheen that coats your lips.",
  },
  {
    upgrade: "peanut butter whisked into the broth",
    sentence:
      "Whisk a spoon of peanut butter into the broth and it thickens into a satay-silk sauce, nutty and faintly sweet, clinging to each springy noodle.",
  },
  {
    upgrade: "black garlic oil (mayu)",
    sentence:
      "Drizzle black garlic oil across the surface and the bowl smells like a Tokyo ramen-ya: dark, toasty, bittersweet, with glossy ribbons in every spoonful.",
  },
  {
    upgrade: "a slice of American cheese melted on top",
    sentence:
      "Lay a slice of American cheese over the hot noodles and watch it slump into a molten, salty blanket that makes the broth taste like spicy queso.",
  },
  {
    upgrade: "coconut milk instead of half the water",
    sentence:
      "Cook the noodles in half coconut milk and the broth turns creamy and faintly sweet, carrying the chilli heat the way a good laksa does.",
  },
  {
    upgrade: "kimchi fried in the pot first",
    sentence:
      "Fry chopped kimchi in the pot before adding water and its caramelised, tangy funk builds a broth with real backbone, sour heat in every bite.",
  },
  {
    upgrade: "tahini whisked into the broth",
    sentence:
      "Whisk tahini into the steaming broth and it turns pale, creamy, and sesame-deep, like a tan-tan ramen that took you three minutes.",
  },
  {
    upgrade: "crispy shallots and their oil",
    sentence:
      "Shower the bowl with crispy shallots and a spoon of their golden oil, so each mouthful crackles with sweet, toasty onion against the soft noodles.",
  },
  {
    upgrade: "a squeeze of lime at the end",
    sentence:
      "Finish with a hard squeeze of lime and the whole bowl lifts: bright acid cuts the salt and fat, and the broth suddenly tastes awake.",
  },
  {
    upgrade: "dried shiitake steeped in the cooking water",
    sentence:
      "Steep dried shiitake in the cooking water and the broth gains a deep, woodsy umami that makes a ninety-cent packet taste slow-simmered.",
  },
  {
    upgrade: "gochujang butter",
    sentence:
      "Stir gochujang butter through the drained noodles and they gloss up brick-red, sweet-hot and fermented, with a slow chilli warmth that builds.",
  },
  {
    upgrade: "egg ribbons whisked into the broth",
    sentence:
      "Whisk a beaten egg into the simmering broth in a thin stream and it sets into silky golden ribbons that make every spoonful feel hand-made.",
  },
];

// ---- scoring ------------------------------------------------------------

// Real tastes, textures and smells a chef would recognise (criterion 2).
const SENSORY: string[] = [
  "silky", "glossy", "rich", "jammy", "custardy", "crackling", "tingle",
  "smoky", "crunchy", "nutty", "fragrant", "savoury", "buttery", "satay",
  "toasty", "bittersweet", "molten", "salty", "creamy", "sweet", "tangy",
  "caramelised", "sesame", "golden", "crispy", "bright", "umami", "woodsy",
  "fermented", "hissing", "steaming", "clinging", "coats", "melts",
  "pork-rich", "sunset-orange", "brick-red", "springy", "sheen", "funk",
  "backbone", "warmth", "acid", "slurp", "spoonful", "mouthful", "strand",
];

// One or two cheap steps with ordinary pantry items (criterion 3).
const PRACTICAL_VERBS: string[] = [
  "whisk", "spoon", "sizzle", "pour", "melt", "drizzle", "lay", "cook",
  "fry", "shower", "finish", "steep", "stir", "halve",
];
const PANTRY: string[] = [
  "egg", "mayo", "garlic", "oil", "butter", "peanut butter", "cheese",
  "coconut milk", "kimchi", "tahini", "shallots", "lime", "shiitake",
  "gochujang", "chili crisp", "miso",
];

// Abstract praise the judge is told to discount (criteria 2 and 4).
const VAGUE: string[] = [
  "delicious", "amazing", "incredible", "restaurant-grade", "best ever",
  "mouth-watering", "yummy", "tasty", "perfect", "ultimate", "luxurious",
];

// A genius upgrade transforms the bowl itself, it does not just sit on
// top: credit sentences where the broth/noodles visibly change state.
const TRANSFORMS: string[] = [
  "turns", "thickens", "gains", "lifts", "builds", "sets into", "slump",
];

function countHits(text: string, lexicon: string[]): number {
  const lower = ` ${text.toLowerCase()} `;
  let hits = 0;
  for (const word of lexicon) {
    if (lower.includes(word)) hits += 1;
  }
  return hits;
}

// The gate: UTF-8 text, 1..180 characters, not only white space.
// We hold ourselves stricter: exactly one sentence on one line.
function gateValid(sentence: string): boolean {
  if (sentence.length < 1 || sentence.length > 180) return false;
  if (sentence.trim().length === 0) return false;
  if (sentence.includes("\n")) return false;
  const enders = sentence.match(/[.!?]/g) ?? [];
  if (enders.length !== 1 || !sentence.endsWith(".")) return false;
  return true;
}

type Scored = Candidate & {
  deliciousness: number;
  practicality: number;
  vividness: number;
  clarity: number;
  total: number;
};

function score(c: Candidate): Scored {
  const s = c.sentence;
  const sensory = countHits(s, SENSORY);
  const vague = countHits(s, VAGUE);
  const verbs = countHits(s, PRACTICAL_VERBS);
  const pantry = countHits(s, PANTRY);

  // Deliciousness first: dense, recognisable sensory language, plus a
  // visible transformation of the broth or noodles themselves.
  const deliciousness =
    sensory * 3 - vague * 4 + countHits(s, TRANSFORMS) * 2;
  // Practicality: a simple verb plus a cheap pantry item; a second
  // ingredient is allowed by the brief ("one or two cheap steps") but
  // each extra one costs a little, so a shopping list cannot win.
  const practicality =
    Math.min(verbs, 2) * 2 + (pantry >= 1 ? 4 : 0) - Math.max(0, pantry - 2) * 3;
  // Vividness: concrete detail per character, rewarded in a sane band.
  const density = sensory / Math.max(1, s.length / 40);
  const vividness = Math.round(density * 4);
  // Clarity: full use of the 180-char canvas without padding; very
  // short entries leave delicious detail unsaid, overlong ones fail gate.
  const clarity =
    s.length >= 130 && s.length <= 180 ? 4 : s.length >= 100 ? 2 : 0;

  const total =
    deliciousness * 4 + practicality * 3 + vividness * 2 + clarity;
  return { ...c, deliciousness, practicality, vividness, clarity, total };
}

// ---- pick the winner ------------------------------------------------------

// Bank hygiene: every candidate must itself pass the gate, and no two
// candidates may be the same upgrade in different words.
for (const c of CANDIDATES) {
  if (!gateValid(c.sentence)) {
    throw new Error(`candidate failed the gate: ${c.upgrade}`);
  }
}
if (new Set(CANDIDATES.map((c) => c.upgrade)).size !== CANDIDATES.length) {
  throw new Error("duplicate upgrade in candidate bank");
}

const ranked = CANDIDATES.filter((c) => gateValid(c.sentence))
  .map(score)
  .sort((a, b) => b.total - a.total || a.sentence.length - b.sentence.length);

if (ranked.length === 0) {
  throw new Error("no candidate passed the gate");
}

const winner = ranked[0];
if (!gateValid(winner.sentence)) {
  throw new Error("winner failed gate validation");
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), winner.sentence, "utf8");

console.log(`winner upgrade : ${winner.upgrade}`);
console.log(`winner sentence: ${winner.sentence}`);
console.log(`characters     : ${winner.sentence.length}/180`);
console.log(
  `scores         : deliciousness=${winner.deliciousness} ` +
    `practicality=${winner.practicality} vividness=${winner.vividness} ` +
    `clarity=${winner.clarity} total=${winner.total}`,
);
console.log("ranking:");
for (const r of ranked) {
  console.log(
    `  ${String(r.total).padStart(4)}  ${r.sentence.length}ch  ${r.upgrade}`,
  );
}
