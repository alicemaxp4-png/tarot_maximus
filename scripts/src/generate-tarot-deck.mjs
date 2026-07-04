import fs from "node:fs";
import path from "node:path";

const MAJOR_ARCANA = [
  { name: "The Fool", upright: { keywords: ["new beginnings", "faith", "adventure", "innocence"], summary: "A leap into the unknown, taken with an open heart rather than a fixed plan. The Fool invites trust in the journey itself, and a willingness to begin before every answer is known." }, reversed: { keywords: ["hesitation", "recklessness", "naivety"], summary: "Reluctance to take the first step, or the opposite: leaping without any thought for consequence. The reversed Fool asks for a middle path between paralysis and carelessness." } },
  { name: "The Magician", upright: { keywords: ["willpower", "resourcefulness", "action", "manifestation"], summary: "Every tool needed is already at hand. The Magician represents the moment intention turns into deliberate, focused action, and raw potential becomes something real." }, reversed: { keywords: ["manipulation", "untapped talent", "poor planning"], summary: "Skill or opportunity is present but misapplied, scattered, or used for self-serving ends. The invitation is to realign intention with integrity before acting again." } },
  { name: "The High Priestess", upright: { keywords: ["intuition", "mystery", "inner knowing", "stillness"], summary: "A quiet call to trust what is felt rather than what is explained. The High Priestess sits at the threshold between the conscious and the hidden, holding knowledge that only reveals itself in stillness." }, reversed: { keywords: ["disconnection", "secrets", "ignored instincts"], summary: "Intuition is being drowned out by noise, or something important is being withheld or avoided. A return to quiet, honest reflection is called for." } },
  { name: "The Empress", upright: { keywords: ["abundance", "nurturing", "creativity", "growth"], summary: "Fertile, generous energy that supports growth without forcing it. The Empress represents comfort, creativity, and the natural unfolding of what has been cared for." }, reversed: { keywords: ["neglect", "creative block", "overdependence"], summary: "Self-care or a creative project has been neglected, or nurturing has tipped into smothering. A gentler, more sustainable balance is needed." } },
  { name: "The Emperor", upright: { keywords: ["structure", "authority", "stability", "discipline"], summary: "Order built through discipline and clear boundaries. The Emperor represents the steady framework that allows other things to grow safely within it." }, reversed: { keywords: ["rigidity", "control", "instability"], summary: "Structure has become control, or there is a lack of grounding altogether. The reversed Emperor asks where rules serve growth and where they only serve fear." } },
  { name: "The Hierophant", upright: { keywords: ["tradition", "guidance", "belief systems", "learning"], summary: "Wisdom passed down through established paths, teachers, or shared values. The Hierophant honors structure and community as a source of meaning." }, reversed: { keywords: ["nonconformity", "questioning tradition", "restriction"], summary: "Inherited beliefs no longer fit, or convention is being followed out of habit rather than conviction. Room is opening to find one's own path." } },
  { name: "The Lovers", upright: { keywords: ["connection", "harmony", "values", "choice"], summary: "A meaningful bond, or a choice that reflects deeply held values. The Lovers point to alignment between the heart and one's sense of self." }, reversed: { keywords: ["misalignment", "disharmony", "avoidance"], summary: "A relationship or decision is out of balance, or a choice is being avoided altogether. The reversed Lovers ask for honesty about what truly matters." } },
  { name: "The Chariot", upright: { keywords: ["determination", "willpower", "victory", "focus"], summary: "Forward motion achieved by holding opposing forces in balance through sheer will. The Chariot represents disciplined drive toward a clear goal." }, reversed: { keywords: ["lack of direction", "aggression", "loss of control"], summary: "Momentum has scattered, or force is being used without direction. Recentering on the actual destination restores control." } },
  { name: "Strength", upright: { keywords: ["courage", "compassion", "inner strength", "patience"], summary: "Quiet, patient strength that tames difficulty through calm rather than force. Strength represents mastery over fear through self-compassion." }, reversed: { keywords: ["self-doubt", "insecurity", "impatience"], summary: "Confidence has faltered, or frustration is winning over patience. A gentler, steadier approach to the difficulty is called for." } },
  { name: "The Hermit", upright: { keywords: ["introspection", "solitude", "guidance", "inner search"], summary: "A deliberate step back from the noise of the world to find an answer that can only be reached alone. The Hermit's light is small but enough to see the next step." }, reversed: { keywords: ["isolation", "loneliness", "avoidance"], summary: "Solitude has tipped into withdrawal, or reflection is being used to avoid a needed conversation. Reconnection may be overdue." } },
  { name: "Wheel of Fortune", upright: { keywords: ["change", "cycles", "fate", "turning points"], summary: "Life's natural rhythm of rise and fall is turning. The Wheel reminds that circumstances shift, and what feels fixed now is only a moment in a larger cycle." }, reversed: { keywords: ["resistance to change", "bad luck", "disruption"], summary: "Change is being resisted, or a downturn feels unfair and disorienting. The reversed Wheel asks for patience with forces outside one's control." } },
  { name: "Justice", upright: { keywords: ["fairness", "truth", "accountability", "balance"], summary: "A clear-eyed look at cause and effect. Justice represents fairness, honesty, and the natural consequences of past choices coming into view." }, reversed: { keywords: ["unfairness", "avoidance of truth", "imbalance"], summary: "Something feels unresolved or unfair, or accountability is being dodged. The reversed card calls for honest reckoning rather than blame." } },
  { name: "The Hanged Man", upright: { keywords: ["surrender", "new perspective", "pause", "letting go"], summary: "A voluntary pause that reveals a different point of view. The Hanged Man represents the value of surrendering control long enough to see clearly." }, reversed: { keywords: ["stalling", "resistance", "martyrdom"], summary: "Delay has become avoidance, or sacrifice is being made without real purpose. It may be time to act rather than keep waiting." } },
  { name: "Death", upright: { keywords: ["endings", "transformation", "transition", "release"], summary: "A necessary ending that clears space for something new. Death is rarely literal here — it marks the close of one chapter so another can begin." }, reversed: { keywords: ["resistance to change", "stagnation", "fear of endings"], summary: "An ending is being resisted even though it is overdue. Holding on may be prolonging discomfort rather than preventing loss." } },
  { name: "Temperance", upright: { keywords: ["balance", "moderation", "patience", "integration"], summary: "A careful blending of opposites into something workable. Temperance represents patience, moderation, and the quiet art of finding the middle path." }, reversed: { keywords: ["imbalance", "excess", "impatience"], summary: "Things have swung too far in one direction. The reversed card asks for recalibration rather than extremes." } },
  { name: "The Devil", upright: { keywords: ["attachment", "restriction", "temptation", "shadow"], summary: "A bond or pattern that feels heavier than it needs to be. The Devil points to attachments, habits, or fears that limit freedom more than circumstance actually requires." }, reversed: { keywords: ["release", "reclaiming power", "breaking free"], summary: "A limiting pattern is loosening its grip. The reversed Devil marks the beginning of breaking free from something that no longer serves." } },
  { name: "The Tower", upright: { keywords: ["sudden change", "upheaval", "revelation", "awakening"], summary: "A sudden collapse of something that was built on shaky ground. The Tower is disruptive but clarifying — it removes illusions that could not have lasted anyway." }, reversed: { keywords: ["avoided disaster", "delayed upheaval", "fear of change"], summary: "Necessary change is being delayed or feared. The reversed Tower suggests the disruption is coming regardless, and bracing for it may help more than resisting." } },
  { name: "The Star", upright: { keywords: ["hope", "renewal", "inspiration", "healing"], summary: "A quiet return of hope after difficulty. The Star represents healing, faith in the future, and gentle inspiration after a storm has passed." }, reversed: { keywords: ["despair", "disconnection", "self-doubt"], summary: "Hope feels distant, or faith in oneself has been shaken. The reversed Star asks for small acts of self-trust to rebuild what has been lost." } },
  { name: "The Moon", upright: { keywords: ["uncertainty", "subconscious", "illusion", "intuition"], summary: "A path forward that isn't fully visible yet. The Moon represents the space between clarity and confusion, where intuition matters more than certainty." }, reversed: { keywords: ["clarity emerging", "released fear", "confusion fading"], summary: "Confusion is beginning to lift, or a fear is revealing itself as smaller than it seemed. Trust is returning gradually." } },
  { name: "The Sun", upright: { keywords: ["joy", "success", "vitality", "clarity"], summary: "Warmth, clarity, and genuine good fortune. The Sun represents confidence, vitality, and success that feels earned and unclouded." }, reversed: { keywords: ["temporary setback", "diminished joy", "delayed success"], summary: "Joy or success feels muted or delayed rather than absent. The reversed Sun suggests looking for the smaller, quieter wins along the way." } },
  { name: "Judgement", upright: { keywords: ["reflection", "renewal", "reckoning", "awakening"], summary: "A moment of honest self-assessment that leads to renewal. Judgement represents answering an inner call and stepping into a clearer, more accountable version of oneself." }, reversed: { keywords: ["self-doubt", "avoidance", "harsh self-judgment"], summary: "An honest reckoning is being avoided, or self-criticism has become excessive. Compassionate honesty serves better than either extreme." } },
  { name: "The World", upright: { keywords: ["completion", "fulfillment", "wholeness", "achievement"], summary: "A cycle reaching satisfying completion. The World represents wholeness, accomplishment, and the sense of having arrived somewhere meaningful." }, reversed: { keywords: ["incompletion", "delay", "unfinished business"], summary: "Something remains unfinished, or completion is close but not quite there. Patience with the final steps is called for." } },
];

const SUITS = {
  Cups: { domain: "emotions, relationships, and intuition", adjective: "emotional" },
  Pentacles: { domain: "material security, work, and the body", adjective: "material" },
  Wands: { domain: "passion, ambition, and creative energy", adjective: "creative" },
  Swords: { domain: "thought, conflict, and truth", adjective: "mental" },
};

const RANKS = [
  { name: "Ace", number: 1, upKeyword: "a pure, unshaped beginning", upVerb: "is opening up", revKeyword: "a missed or blocked opportunity", revVerb: "has stalled before it could take root" },
  { name: "Two", number: 2, upKeyword: "a choice or partnership taking form", upVerb: "is coming into balance", revKeyword: "imbalance or a stalled decision", revVerb: "is out of sync" },
  { name: "Three", number: 3, upKeyword: "growth through connection or collaboration", upVerb: "is expanding through others", revKeyword: "friction within a group or plan", revVerb: "is straining under misalignment" },
  { name: "Four", number: 4, upKeyword: "a pause to consolidate what's been built", upVerb: "is being held and stabilized", revKeyword: "over-caution or stagnation", revVerb: "has become too guarded to grow" },
  { name: "Five", number: 5, upKeyword: "conflict, loss, or a test of resolve", upVerb: "is being tested", revKeyword: "recovery after a setback", revVerb: "is slowly being rebuilt" },
  { name: "Six", number: 6, upKeyword: "a return to harmony or generosity", upVerb: "is being restored", revKeyword: "an old pattern resurfacing", revVerb: "is repeating instead of resolving" },
  { name: "Seven", number: 7, upKeyword: "a moment of reflection or reassessment", upVerb: "calls for a honest reassessment", revKeyword: "avoidance or scattered effort", revVerb: "is being avoided rather than faced" },
  { name: "Eight", number: 8, upKeyword: "movement, mastery, or a turning point", upVerb: "is shifting into motion", revKeyword: "feeling stuck or overextended", revVerb: "feels stalled despite effort" },
  { name: "Nine", number: 9, upKeyword: "near-completion, tinged with anticipation or worry", upVerb: "is almost within reach", revKeyword: "anxiety about an uncertain outcome", revVerb: "is clouded by worry" },
  { name: "Ten", number: 10, upKeyword: "fulfillment, a cycle's natural end", upVerb: "has reached its full expression", revKeyword: "a burden carried past its point", revVerb: "feels heavier than it should" },
  { name: "Page", number: 11, upKeyword: "a curious, youthful messenger of new energy", upVerb: "arrives as fresh curiosity", revKeyword: "immaturity or a stalled start", revVerb: "hasn't yet found its direction" },
  { name: "Knight", number: 12, upKeyword: "energetic pursuit, action, or a quest to prove oneself", upVerb: "is being chased with real momentum", revKeyword: "recklessness or misdirected energy", revVerb: "is being pushed without a clear aim" },
  { name: "Queen", number: 13, upKeyword: "mature, nurturing command of the suit's domain", upVerb: "is held with quiet confidence", revKeyword: "insecurity or withheld care", revVerb: "feels guarded rather than open" },
  { name: "King", number: 14, upKeyword: "confident mastery and leadership within the suit's domain", upVerb: "is commanded with steady authority", revKeyword: "control or misused authority", revVerb: "has tipped into rigidity or excess" },
];

const majorCards = MAJOR_ARCANA.map((card, index) => ({
  id: index,
  name: card.name,
  arcana: "Major",
  suit: null,
  number: index,
  upright: card.upright,
  reversed: card.reversed,
}));

let id = majorCards.length;
const minorCards = [];
for (const [suitName, suitInfo] of Object.entries(SUITS)) {
  for (const rank of RANKS) {
    const name = `${rank.name} of ${suitName}`;
    const upright = {
      keywords: [rank.upKeyword.split(",")[0].trim(), suitInfo.adjective, "growth"],
      summary: `The ${rank.name.toLowerCase()} of this suit, tied to ${suitInfo.domain}, represents ${rank.upKeyword}. Right now, this ${suitInfo.adjective} energy ${rank.upVerb}.`,
    };
    const reversed = {
      keywords: [rank.revKeyword.split(" ")[0].trim(), suitInfo.adjective, "friction"],
      summary: `Reversed, this card points to ${rank.revKeyword} within ${suitInfo.domain}. This ${suitInfo.adjective} energy ${rank.revVerb}.`,
    };
    minorCards.push({
      id: id++,
      name,
      arcana: "Minor",
      suit: suitName,
      number: rank.number,
      upright,
      reversed,
    });
  }
}

const deck = [...majorCards, ...minorCards];

if (deck.length !== 78) {
  throw new Error(`Expected 78 cards, got ${deck.length}`);
}

const outPath = path.resolve(process.argv[2]);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(deck, null, 2) + "\n");
console.log(`Wrote ${deck.length} cards to ${outPath}`);
