// The word cards of a story journey: one entry per word of the story (whatever
// form it takes), with the word to show and say, and its three choices — a
// picture and two other pictures, or (for words that can't be drawn) the Italian
// word and two other Italian words. Pure data and lookups, tested with plain Node.
// The readable copy for grown-ups is content/journeys/flocke-cards.md.
// Never remove or rename an entry id once pushed: saved rounds refer to them.

import { normalizeWord } from "./compare.ts";
import type { PictureId } from "./card-pictures.ts";
import type { Bilingual, Journey } from "./journeys.ts";
import type { Language } from "./sentences.ts";

export type CardEntry = {
  /** Lowercase ASCII (ä→ae, ö→oe, ü→ue, ß→ss), unique; also the sound file's name. */
  id: string;
  /** Shown on the card and spoken; "" for a language with no forms. */
  display: Bilingual;
  /** The Italian translation (the right answer of an Italian card). */
  italian: string;
  /** The story's forms of the word, as normalizeWord() gives them. */
  forms: { de: string[]; en: string[] };
  /** 0-based stops where these forms mean this entry (only for words with two meanings). */
  stops?: number[];
} & (
  | { kind: "picture"; picture: PictureId; others: [PictureId, PictureId] }
  | { kind: "italian"; others: [string, string] }
);

export type CardDeck = { journeyId: string; version: string; entries: CardEntry[] };

/** "<German forms> | <English forms>", each list space-separated, as normalizeWord() gives them. */
function formsOf(f: string): CardEntry["forms"] {
  const [de = "", en = ""] = f.split("|");
  const list = (s: string) => s.trim().split(/\s+/).filter(Boolean);
  return { de: list(de), en: list(en) };
}

/** A picture card: the word's own picture (same id as the entry) and two other pictures. */
function pic(
  id: PictureId,
  display: [de: string, en: string],
  italian: string,
  forms: string,
  others: [PictureId, PictureId],
  stops?: number[],
): CardEntry {
  return { id, display: { de: display[0], en: display[1] }, italian, forms: formsOf(forms), ...(stops && { stops }), kind: "picture", picture: id, others };
}

/** An Italian card, for a word that can't be drawn: its Italian word and two other Italian words. */
function ita(
  id: string,
  display: [de: string, en: string],
  italian: string,
  forms: string,
  others: [string, string],
  stops?: number[],
): CardEntry {
  return { id, display: { de: display[0], en: display[1] }, italian, forms: formsOf(forms), ...(stops && { stops }), kind: "italian", others };
}

export const FLOCKE_CARDS: CardDeck = {
  journeyId: "flocke",
  version: "1",
  entries: [
    // The three approved samples
    pic("berg", ["der Berg", "the mountain"], "la montagna", "berg | mountain", ["hund", "fluss"]),
    pic("eichhoernchen", ["das Eichhörnchen", "the squirrel"], "lo scoiattolo", "eichhörnchen | squirrel", ["fisch", "schnecke"]),
    pic("zittern", ["zittert", "shivering"], "trema", "zittert | shivering shivers", ["singen", "schlafen"]),

    // Stop 1: the meadow
    pic("nacht", ["die Nacht", "the night"], "la notte", "nacht | night", ["sonne", "schnee"]),
    pic("gross", ["groß", ""], "grande", "grosser grossen grosses grosse |", ["nass", "muede"]),
    pic("sturm", ["der Sturm", "the storm"], "la tempesta", "sturm | storm", ["sonne", "nacht"]),
    ita("jetzt", ["jetzt", ""], "adesso", "jetzt |", ["sotto", "tanto"]),
    ita("scheinen", ["scheint", "shining"], "splende", "scheint | shining", ["dorme", "corre"]),
    ita("wieder", ["wieder", "again"], "di nuovo", "wieder | again", ["sotto", "di notte"]),
    pic("sonne", ["die Sonne", ""], "il sole", "sonne |", ["nacht", "schnee"]),
    pic("klein", ["klein", "little"], "piccolo", "kleine kleines kleinen | little", ["alt", "nass"]),
    pic("weiss", ["weiß", "white"], "bianco", "weisse weiss | white", ["gelb", "rot"], [0, 5]),
    pic("einhorn", ["das Einhorn", "the unicorn"], "l'unicorno", "einhorn | unicorn", ["hund", "eule"]),
    pic("laufen", ["läuft", "running"], "corre", "läuft laufen | running runs", ["stehen", "schlafen"]),
    ita("ueber", ["über", "across"], "sopra", "über | across above onto", ["presto", "grazie"]),
    pic("blumenwiese", ["die Blumenwiese", ""], "il prato fiorito", "blumenwiese |", ["hoehle", "wasserfall"]),
    ita("ueberall", ["überall", "everywhere"], "dappertutto", "überall | everywhere", ["domani", "piano"]),
    ita("liegen", ["liegen", "lying"], "stanno per terra", "liegen liegt | lying", ["volano", "cantano"]),
    pic("ast", ["die Äste", "the branches"], "i rami", "äste ästen ast | branches branch", ["stein", "blume"]),
    pic("blaetter", ["die Blätter", "the leaves"], "le foglie", "blätter | leaves", ["stein", "tropfen"]),
    ita("ploetzlich", ["plötzlich", "suddenly"], "all'improvviso", "plötzlich | suddenly", ["lentamente", "di notte"]),
    pic("hoeren", ["hört", "hears"], "sente", "hört hören | hears hear", ["schlafen", "essen"]),
    ita("leise", ["leise", "quietly"], "piano", "leises leise | soft quietly", ["dentro", "sempre"]),
    pic("piepen", ["piept", "cheeps"], "pigola", "piepen piept | cheeping cheeps", ["schlafen", "fliegen"]),
    ita("zwischen", ["zwischen", "among"], "tra", "zwischen | among", ["dopo", "molto"]),
    pic("blume", ["die Blumen", "the flowers"], "i fiori", "blumen | flowers flower", ["fisch", "stein"]),
    pic("sitzen", ["sitzt", "sitting"], "è seduta", "sitzt | sitting sits", ["fliegen", "laufen"]),
    pic("eule", ["die Eule", "the owl"], "il gufo", "eule | owl", ["fisch", "hund"]),
    ita("ganz", ["ganz", "completely"], "completamente", "ganz | completely", ["presto", "fuori"]),
    pic("nass", ["nass", "wet"], "bagnato", "nass | wet", ["muede", "gluecklich"]),
    ita("mein", ["mein", ""], "mio", "meinem mein meine |", ["oggi", "grande"]),
    pic("nest", ["das Nest", "the nest"], "il nido", "nest | nest", ["lampe", "stein"]),
    pic("fallen", ["gefallen", "fell"], "è caduta", "gefallen fällt | fell falls", ["schlafen", "essen"]),
    ita("kann", ["kann", ""], "può", "kann |", ["dorme", "mangia"]),
    pic("fliegen", ["fliegen", "flies"], "vola", "fliegen fliegt | flies", ["schlafen", "essen"]),
    pic("alt", ["alt", ""], "vecchio", "alten |", ["nass", "gluecklich"]),
    pic("baum", ["der Baum", "the tree"], "l'albero", "baum bäume | tree trees", ["hause", "stein"]),
    pic("schneeberg", ["der Schneeberg", "the snowy mountain"], "la montagna di neve", "schneeberg | snowy", ["wald", "fluss"]),
    pic("weit", ["weit", "far away"], "lontano", "weit | away", ["nass", "warm"]),
    ita("sagen", ["sagt", "says"], "dice", "sagt sagen | says", ["dorme", "salta"]),
    pic("angst", ["die Angst", "afraid"], "la paura", "angst | afraid scared", ["gluecklich", "schlafen"]),
    ita("bringen", ["bringt", "brings"], "porta", "bringe bringt gebracht | take brings bringing", ["dorme", "canta"]),
    pic("hause", ["nach Hause", "home"], "a casa", "hause | home", ["hoehle", "bruecke"]),
    ita("nehmen", ["nimmt", "takes"], "prende", "nimmt | takes", ["dorme", "ride"], [0]),
    pic("ruecken", ["der Rücken", "the back"], "la schiena", "rücken | back", ["hause", "nest"], [0]),
    ita("beiden", ["die beiden", ""], "tutti e due", "beiden |", ["nessuno", "sempre"]),
    ita("ende", ["das Ende", ""], "la fine", "ende |", ["la casa", "il gatto"]),
    pic("wiese", ["die Wiese", "the meadow"], "il prato", "wiese | meadow", ["hoehle", "wasserfall"]),
    ita("beginnen", ["beginnt", "begins"], "comincia", "beginnt | begins", ["dorme", "nuota"]),
    pic("dunkel", ["dunkel", "dark"], "buio", "dunkler dunkel dunkle dunkles | dark", ["nass", "alt"]),
    pic("wald", ["der Wald", "the forest"], "il bosco", "wald | forest", ["wasserfall", "bruecke"]),
    ita("there", ["", "there"], "lì", "| there theres", ["ieri", "molto"]),
    ita("cant", ["", "can't"], "non può", "| cant", ["vola", "corre"]),
    ita("behind", ["", "behind"], "dietro", "| beyond behind", ["sopra", "presto"]),
    ita("dont", ["", "don't"], "non", "| dont doesnt", ["sì", "anche"]),

    // Stop 2: the forest
    ita("still", ["still", "quiet"], "silenzioso", "still | quiet", ["veloce", "felice"]),
    ita("bisschen", ["ein bisschen", ""], "un po'", "bisschen |", ["mai", "domani"]),
    pic("hoch", ["hoch", "high"], "alto", "hoch hohen | high tall", ["nass", "langsam"]),
    ita("geben", ["es gibt", ""], "ci sono", "gibt |", ["dormono", "volano"], [1]),
    pic("weg", ["der Weg", "the path"], "il sentiero", "wege | paths path", ["lampe", "nest"]),
    ita("welcher", ["welcher", "which"], "quale", "welcher | which", ["grazie", "sempre"]),
    ita("richtig", ["richtig", "right"], "giusto", "richtige | right", ["bagnato", "lontano"], [1]),
    ita("wissen", ["weiß", "know"], "sa", "weiss | know", ["dorme", "mangia"], [1]),
    pic("springen", ["springt", "jumps"], "salta", "springt | jumps", ["schlafen", "stehen"]),
    pic("hallo", ["Hallo", "hello"], "ciao", "hallo | hello", ["schlafen", "essen"]),
    ita("wohin", ["wohin", "where"], "dove", "wohin | where", ["quando", "perché"]),
    ita("wollen", ["wollt", ""], "volete", "wollt |", ["dormite", "mangiate"]),
    ita("fragen", ["fragt", "asks"], "chiede", "fragt | asks", ["dorme", "salta"]),
    ita("wohnen", ["wohnt", "lives"], "abita", "wohnt | lives", ["corre", "canta"]),
    pic("mama", ["die Mama", "mama"], "la mamma", "mama | mama", ["eichhoernchen", "gluehwuermchen"]),
    ita("kennen", ["kenne", ""], "conosco", "kenne |", ["dormo", "mangio"]),
    pic("rufen", ["ruft", "calls"], "grida", "ruft rufen | calls call shout shouts", ["schlafen", "essen"]),
    ita("kommen", ["kommt", "come"], "viene", "kommt kommen | come comes arrive will", ["dorme", "canta"]),
    pic("huepfen", ["hüpft", "hops"], "saltella", "hüpft | hops", ["lachen", "stehen"]),
    ita("hinterher", ["hinterher", ""], "dietro", "hinterher |", ["presto", "forte"]),
    ita("after", ["", "after"], "dopo", "| after", ["sopra", "mai"]),
    ita("bald", ["bald", "soon"], "presto", "bald | soon", ["sotto", "piano"]),
    pic("fluss", ["der Fluss", "the river"], "il fiume", "fluss | river", ["nest", "treppe"]),
    ita("bleiben", ["bleibt", "stay"], "resta", "bleibt | stay", ["salta", "vola"]),
    ita("immer", ["immer", "always"], "sempre", "immer | always keeps", ["oggi", "qui"]),
    ita("finden", ["findet", "find"], "troverete", "findet | find youll", ["dormite", "cantate"]),
    ita("danke", ["Danke", "thank you"], "grazie", "danke | thank", ["ciao", "scusa"]),
    pic("gehen", ["geht", "walks"], "cammina", "gehen geht | walks walk walking goes going", ["schlafen", "springen"]),
    ita("weiter", ["weiter", "further"], "avanti", "weiter | further", ["sotto", "ieri"]),
    pic("laut", ["laut", "loud"], "forte", "lautes | loud", ["langsam", "nass"]),
    ita("rauschen", ["das Rauschen", "the rushing sound"], "il rumore dell'acqua", "rauschen | rushing sound", ["la luce del sole", "il profumo dei fiori"]),
    ita("then", ["", "then"], "poi", "| then", ["sopra", "mai"]),

    // Stop 3: the waterfall
    pic("wasserfall", ["der Wasserfall", "the waterfall"], "la cascata", "wasserfall | waterfall", ["bruecke", "hoehle"]),
    pic("wasser", ["das Wasser", "the water"], "l'acqua", "wasser | water", ["holz", "nuss"]),
    pic("felsen", ["die Felsen", "the rocks"], "le rocce", "felsen | rocks", ["baum", "hause"]),
    pic("spritzen", ["spritzt", "splashes"], "schizza", "spritzt | splashes", ["schlafen", "laufen"]),
    pic("glitzern", ["glitzert", "sparkles"], "luccica", "glitzert | sparkles", ["schlafen", "gehen"]),
    ita("oben", ["oben", ""], "in alto", "oben |", ["ieri", "forte"]),
    ita("viel", ["viel", "much"], "molto", "viel | much very", ["sotto", "verde"]),
    pic("schauen", ["schaut", "looks"], "guarda", "schaut schau | looks look", ["schlafen", "fliegen"]),
    ita("genau", ["genau", "closely"], "con attenzione", "genau | closely", ["di corsa", "di notte"]),
    pic("geheim", ["geheim", "secret"], "segreto", "geheimer | secret", ["nass", "alt"]),
    ita("wirklich", ["wirklich", "really"], "davvero", "wirklich | really", ["mai", "sotto"]),
    pic("treppe", ["die Treppe", "the staircase"], "la scala", "treppe | staircase", ["bruecke", "nest"]),
    pic("stein", ["der Stein", "the stone"], "il sasso", "stein steine | stone stones", ["blume", "nuss"]),
    pic("langsam", ["langsam", "slowly"], "lentamente", "langsam | slowly", ["springen", "fliegen"]),
    pic("glatt", ["glatt", "slippery"], "scivoloso", "glatt | slippery", ["warm", "hoch"]),
    pic("festhalten", ["hält sich fest", "holds on tight"], "si tiene forte", "hält fest | holds tight", ["fliegen", "schlafen"], [2]),
    pic("maehne", ["die Mähne", "the mane"], "la criniera", "mähne | mane", ["fluegel", "nest"]),
    ita("endlich", ["endlich", "at last"], "finalmente", "endlich | last", ["di notte", "sempre"]),
    pic("schuetteln", ["schüttelt sich", "shakes"], "si scuote", "schüttelt | shakes", ["schlafen", "springen"]),
    ita("viele", ["viele", "lots of"], "tanti", "viele | lots", ["sopra", "ieri"]),
    pic("tropfen", ["die Tropfen", "the drops"], "le gocce", "tropfen | drops", ["stern", "blaetter"]),
    ita("luft", ["die Luft", ""], "l'aria", "luft |", ["la casa", "il pane"]),
    ita("through", ["", "through"], "attraverso", "| through", ["domani", "forte"]),
    pic("lachen", ["lacht", "laughs"], "ride", "lacht lachen | laughs", ["zittern", "schlafen"]),
    ita("vorne", ["vorne", "ahead"], "davanti", "vorne | ahead front", ["sotto", "presto"]),
    pic("haengen", ["hängt", "hangs"], "è appesa", "hängt | hangs", ["springen", "fliegen"]),
    pic("lang", ["lang", "long"], "lungo", "lange | long", ["warm", "nass"]),
    pic("bruecke", ["die Brücke", "the bridge"], "il ponte", "brücke | bridge", ["hause", "hoehle"]),
    ita("made", ["", "made of"], "fatto di", "| made", ["vicino a", "sotto"]),

    // Stop 4: the rope bridge
    pic("holz", ["das Holz", "the wood"], "il legno", "holz | wood", ["nuss", "lampe"]),
    pic("dick", ["dick", "thick"], "grosso", "dicken | thick", ["warm", "hoch"]),
    pic("seil", ["die Seile", "the ropes"], "le corde", "seilen | ropes", ["nuss", "lampe"]),
    pic("wild", ["wild", "wild"], "selvaggio", "wilden | wild", ["muede", "alt"]),
    ita("macht", ["macht", "takes"], "fa", "macht | takes", ["dorme", "vola"], [3]),
    pic("schritt", ["der Schritt", "the step"], "il passo", "schritt schritten | step steps", ["tropfen", "stern"]),
    pic("wackeln", ["wackelt", "wobbles"], "traballa", "wackelt | wobbles", ["haengen", "glitzern"]),
    ita("sofort", ["sofort", "at once"], "subito", "sofort | once", ["ieri", "sotto"], [3]),
    pic("stehen", ["stehen", "stops"], "si ferma", "stehen steht | stops", ["springen", "fliegen"]),
    ita("habe", ["habe", ""], "ho", "habe |", ["vado", "dormo"]),
    ita("zusammen", ["zusammen", "together"], "insieme", "zusammen | together", ["sopra", "domani"]),
    ita("schaffen", ["schaffen", ""], "ce la facciamo", "schaffen geschafft |", ["ci vediamo", "buonanotte"]),
    ita("unten", ["unten", "down"], "sotto", "unten | down bottom", ["presto", "ieri"]),
    pic("singen", ["singt", "sings"], "canta", "singt singen | sings", ["zittern", "schlafen"]),
    ita("froehlich", ["fröhlich", "happy"], "allegro", "fröhliches | happy", ["stanco", "bagnato"], [3]),
    pic("lied", ["das Lied", "the song"], "la canzone", "lied | song", ["stern", "tropfen"]),
    pic("schaukeln", ["schaukelt", "swings"], "dondola", "schaukelt | swings", ["glitzern", "holz"]),
    ita("back-and-forth", ["", "back and forth"], "avanti e indietro", "| back forth", ["sopra e sotto", "di notte"], [3]),
    ita("anderen", ["anderen", "other"], "altro", "anderen | other", ["grande", "freddo"]),
    ita("seite", ["die Seite", "the side"], "il lato", "seite | side", ["la casa", "il fiore"]),
    ita("ihnen", ["ihnen", ""], "loro", "ihnen |", ["qui", "mai"]),
    ita("sehen", ["sehen", ""], "vedere", "sehen sieht |", ["dormire", "saltare"]),
    pic("loch", ["das Loch", "the hole"], "il buco", "loch | hole", ["nest", "treppe"]),

    // Stop 5: the cave
    pic("hoehle", ["die Höhle", "the cave"], "la grotta", "höhle | cave", ["bruecke", "wald"]),
    ita("mitten", ["mitten", ""], "in mezzo", "mitten |", ["sopra", "presto"]),
    ita("right", ["", "right"], "proprio", "| right", ["mai", "forse"], [4, 5]),
    ita("hinein", ["hinein", ""], "dentro", "hinein |", ["sopra", "dopo"]),
    ita("paar", ["ein paar", ""], "alcuni", "paar |", ["grande", "oggi"]),
    ita("nichts", ["nichts", "anything"], "niente", "nichts | anything", ["sempre", "qui"]),
    ita("mehr", ["mehr", "more"], "più", "mehr | more", ["sotto", "ieri"]),
    pic("stolpern", ["stolpert", "trips"], "inciampa", "stolpert | trips", ["schlafen", "springen"]),
    ita("ouch", ["", "ouch"], "ahi", "| ouch", ["evviva", "ciao"]),
    pic("leuchten", ["leuchtet", "shines"], "brilla", "leuchtet leuchten | shines shine", ["spritzen", "schaukeln"]),
    ita("etwas", ["etwas", "something"], "qualcosa", "etwas | something", ["nessuno", "sempre"]),
    ita("erst", ["erst", "first"], "prima", "erst | first", ["sotto", "molto"]),
    ita("just", ["", "just"], "solo", "| just only", ["mai", "sopra"]),
    pic("gelb", ["gelb", "yellow"], "giallo", "gelbes | yellow", ["weiss", "rot"]),
    pic("licht", ["das Licht", "the light"], "la luce", "licht lichter | light lights", ["stein", "nuss"]),
    pic("zehn", ["zehn", ""], "dieci", "zehn |", ["eins", "drei"]),
    pic("hundert", ["hundert", "a hundred"], "cento", "hundert | hundred", ["eins", "drei"]),
    pic("gluehwuermchen", ["die Glühwürmchen", "the glow-worms"], "le lucciole", "glühwürmchen | glowworms", ["eichhoernchen", "schnecke"]),
    ita("habt", ["habt", ""], "avete", "habt |", ["dormite", "volate"]),
    ita("zeigen", ["zeigen", "show"], "mostrare", "zeigen | show well", ["dormire", "nuotare"]),
    ita("voraus", ["voraus", ""], "avanti", "voraus |", ["sotto", "ieri"]),
    ita("like", ["", "like"], "come", "| like", ["sotto", "dopo"]),
    pic("lampe", ["die Lampen", "the lamps"], "le lampade", "lampen | lamps", ["stein", "nuss"]),
    pic("schoen", ["schön", "beautiful"], "bello", "schön | beautiful", ["nass", "alt"]),
    pic("hell", ["hell", ""], "chiaro", "hell |", ["nass", "alt"]),
    ita("gets", ["", "gets"], "diventa", "| gets", ["dorme", "salta"]),
    ita("draussen", ["draußen", "outside"], "fuori", "draussen | outside", ["sopra", "presto"]),
    ita("wehen", ["weht", "blowing"], "soffia", "weht | blowing", ["piove", "nevica"]),
    pic("kalt", ["kalt", "cold"], "freddo", "kalter | cold", ["nass", "alt"]),
    pic("wind", ["der Wind", "the wind"], "il vento", "wind | wind", ["sonne", "schnee"]),
    pic("schnee", ["der Schnee", "the snow"], "la neve", "schnee | snow", ["sonne", "wind"]),

    // Stop 6: the snowy mountain
    ita("alles", ["alles", "everything"], "tutto", "alles | everything", ["sotto", "domani"]),
    pic("tief", ["tief", "deep"], "profondo", "tief | deep", ["warm", "alt"]),
    ita("eiskalt", ["eiskalt", "icy"], "gelido", "eiskalt | icy", ["bagnato", "felice"]),
    pic("kuscheln", ["kuschelt sich", "snuggles"], "si accoccola", "kuschelt | snuggles", ["springen", "stolpern"]),
    pic("warm", ["warm", "warm"], "caldo", "warme | warm", ["alt", "lang"]),
    ita("hinauf", ["hinauf", ""], "su", "hinauf |", ["dopo", "molto"]),
    ita("schwer", ["schwer", "hard"], "difficile", "schwer | hard", ["bagnato", "verde"]),
    ita("aufgeben", ["gibt auf", "give up"], "si arrende", "gibt | give", ["si sveglia", "si siede"], [5]),
    pic("tal", ["", "the valley"], "la valle", "| valley", ["hoehle", "bruecke"]),
    pic("riesig", ["riesig", "huge"], "enorme", "riesigen | huge", ["nass", "langsam"]),
    ita("freuen", ["freut sich", "happy"], "è felice", "freut | happy", ["ha freddo", "ha sonno"], [5]),
    pic("fluegel", ["die Flügel", "the wings"], "le ali", "flügeln flügel | wings", ["maehne", "nest"]),
    pic("flattern", ["flattert", "flaps"], "sbatte le ali", "flattert | flaps", ["schlafen", "essen"]),
    ita("einmal", ["auf einmal", "all at once"], "di colpo", "einmal | once", ["di notte", "piano piano"], [5]),
    ita("stueck", ["ein Stück", ""], "un pezzo", "stück |", ["una casa", "un fiore"]),
    pic("landen", ["landet", "lands"], "atterra", "landet | lands", ["schlafen", "lachen"]),
    pic("weich", ["weich", "softly"], "morbido", "weich | softly", ["nuss", "lampe"]),
    ita("hinunter", ["hinunter", ""], "giù", "hinunter |", ["ieri", "forte"]),

    // Stop 7: the old tree
    pic("abend", ["der Abend", "the evening"], "la sera", "abend | evening", ["schnee", "sturm"]),
    ita("beim", ["beim", ""], "vicino a", "beim |", ["dopo", "mai"]),
    ita("legen", ["legt", "puts"], "mette", "legt | puts", ["dorme", "vola"]),
    ita("around", ["", "around"], "intorno", "| around", ["sopra", "dopo"]),
    pic("kind", ["das Kind", "the child"], "il bambino", "kind | child", ["mama", "einhorn"]),
    ita("bist", ["bist", ""], "sei", "bist |", ["ho", "vado"]),
    ita("lieb", ["lieb", "dear"], "caro", "liebes | dear", ["freddo", "alto"]),
    ita("hast", ["hast", ""], "hai", "hast |", ["vai", "dormi"]),
    ita("feiern", ["feiern", ""], "festeggiano", "feiern |", ["dormono", "nuotano"]),
    pic("fest", ["das Fest", "the party"], "la festa", "fest | party", ["schlafen", "sturm"], [6]),
    ita("alle", ["alle", "everyone"], "tutti", "alle | everyone", ["sotto", "domani"]),
    pic("nuss", ["die Nüsse", "the nuts"], "le noci", "nüsse | nuts", ["blume", "lampe"]),
    pic("tanzen", ["tanzen", "dance"], "ballano", "tanzen | dance", ["schlafen", "stolpern"]),
    pic("stern", ["die Sterne", "the stars"], "le stelle", "sterne | stars", ["tropfen", "blaetter"]),
    pic("essen", ["essen", "eats"], "mangiano", "essen | eats", ["schlafen", "singen"]),
    pic("reise", ["die Reise", "the journey"], "il viaggio", "reise | journey", ["nuss", "lampe"]),
    pic("muede", ["müde", "tired"], "stanco", "müde | tired", ["lachen", "zittern"]),
    pic("gluecklich", ["glücklich", "happy"], "felice", "glücklich | happy", ["muede", "zittern"], [6]),
    ita("neu", ["neu", ""], "nuovi", "neue |", ["stanchi", "bagnati"]),
    pic("freund", ["die Freunde", "the friends"], "gli amici", "freunde | friends", ["schlafen", "stolpern"]),
  ],
};

const DECKS: CardDeck[] = [FLOCKE_CARDS];

export function deckFor(journeyId: string, version: string): CardDeck | undefined {
  return DECKS.find((d) => d.journeyId === journeyId && d.version === version);
}

export function entryById(deck: CardDeck, id: string): CardEntry | undefined {
  return deck.entries.find((e) => e.id === id);
}

/** The one entry for a story word at this stop; undefined when none, or more than one, fits. */
export function entryAt(deck: CardDeck, language: Language, stop: number, word: string): CardEntry | undefined {
  const form = normalizeWord(word);
  if (!form) return undefined;
  const fits = deck.entries.filter((e) => e.forms[language].includes(form) && (!e.stops || e.stops.includes(stop)));
  return fits.length === 1 ? fits[0] : undefined;
}

/** The right choice: the picture id, or the Italian word. */
export function rightChoice(e: CardEntry): string {
  return e.kind === "picture" ? e.picture : e.italian;
}

/** The three choices, the right one first. */
export function choicesOf(e: CardEntry): [string, string, string] {
  return [rightChoice(e), e.others[0], e.others[1]];
}

/** Index = stop: the entries first met there (in the German text, else the English), each listed once. */
export function entriesByFirstStop(deck: CardDeck, journey: Journey): CardEntry[][] {
  const firstStop = (e: CardEntry): number => {
    const language: Language = e.forms.de.length > 0 ? "de" : "en";
    return journey.stops.findIndex(
      (s, stop) =>
        (!e.stops || e.stops.includes(stop)) &&
        s.text[language].split(/\s+/).some((w) => e.forms[language].includes(normalizeWord(w))),
    );
  };
  const byStop: CardEntry[][] = journey.stops.map(() => []);
  for (const e of deck.entries) {
    const stop = firstStop(e);
    if (stop >= 0) byStop[stop].push(e);
  }
  return byStop;
}
