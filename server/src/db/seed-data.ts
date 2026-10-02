import type { LessonInput } from '../routes/admin.ts';

type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface SeedCourse {
  slug: string;
  title: string;
  description: string;
  level: Level;
  category: string;
  image: string;
  instructor: string;
  lessons: LessonInput[];
}

const lesson = (l: Partial<LessonInput> & Pick<LessonInput, 'title'>): LessonInput => ({
  summary: '',
  content: '',
  videoUrl: null,
  durationMinutes: 10,
  xpReward: 20,
  vocabulary: [],
  questions: [],
  ...l,
});

export const seedCourses: SeedCourse[] = [
  {
    slug: 'german-a1-first-steps',
    title: 'German A1: First Steps',
    description:
      'Start learning German from zero: greetings, numbers, pronunciation and the famous der/die/das. Perfect for complete beginners.',
    level: 'A1',
    category: 'General German',
    image: 'assets/images/german-a1.webp',
    instructor: 'Anna Weber',
    lessons: [
      lesson({
        title: 'Greetings & Introductions',
        summary: 'Say hello, introduce yourself and ask how someone is doing.',
        durationMinutes: 8,
        content: `## Saying hello

Germans greet each other differently depending on the time of day and how well they know each other.

- **Hallo!** – Hello! (works almost everywhere)
- **Guten Morgen!** – Good morning! (until about 11 am)
- **Guten Tag!** – Good day! (the polite standard during the day)
- **Guten Abend!** – Good evening!

## Introducing yourself

There are two common ways to say your name:

- **Ich heiße Anna.** – My name is Anna. (literally: I am called Anna)
- **Ich bin Anna.** – I am Anna.

To ask someone's name, use **Wie heißt du?** (informal) or **Wie heißen Sie?** (formal).

## How are you?

**Wie geht's?** is the casual way to ask. Typical answers are **Gut, danke!** (Good, thanks!), **Es geht.** (So-so) or **Nicht so gut.** (Not so good).

## Saying goodbye

Use **Tschüss!** with friends and **Auf Wiedersehen!** in formal situations.`,
        vocabulary: [
          { german: 'Hallo', english: 'Hello', example: 'Hallo, ich bin Tom.' },
          { german: 'Guten Morgen', english: 'Good morning', example: 'Guten Morgen, Frau Weber!' },
          { german: 'Ich heiße ...', english: 'My name is ...', example: 'Ich heiße Lena.' },
          { german: 'Wie geht\'s?', english: 'How are you?', example: 'Hallo Max, wie geht\'s?' },
          { german: 'Tschüss', english: 'Bye', example: 'Tschüss, bis morgen!' },
          { german: 'Auf Wiedersehen', english: 'Goodbye (formal)', example: 'Auf Wiedersehen, Herr Klein.' },
        ],
        questions: [
          {
            prompt: 'Which greeting is best for meeting your new boss at 2 pm?',
            options: ['Tschüss!', 'Guten Tag!', 'Guten Abend!', 'Gute Nacht!'],
            answerIndex: 1,
            explanation: '"Guten Tag" is the polite daytime greeting. "Tschüss" means goodbye.',
          },
          {
            prompt: 'How do you say "My name is Paul"?',
            options: ['Ich bin heißen Paul.', 'Mein heiße Paul.', 'Ich heiße Paul.', 'Wie heißt Paul?'],
            answerIndex: 2,
            explanation: '"Ich heiße ..." literally means "I am called ...".',
          },
          {
            prompt: 'A friend asks "Wie geht\'s?". Which answer fits?',
            options: ['Gut, danke!', 'Ich heiße Mia.', 'Auf Wiedersehen!', 'Guten Morgen!'],
            answerIndex: 0,
            explanation: '"Wie geht\'s?" means "How are you?", so "Gut, danke!" (Good, thanks) fits.',
          },
        ],
      }),
      lesson({
        title: 'Numbers 0–20',
        summary: 'Count from zero to twenty and use numbers in everyday situations.',
        durationMinutes: 10,
        content: `## Zero to twelve

| Number | German |
| --- | --- |
| 0 | null |
| 1 | eins |
| 2 | zwei |
| 3 | drei |
| 4 | vier |
| 5 | fünf |
| 6 | sechs |
| 7 | sieben |
| 8 | acht |
| 9 | neun |
| 10 | zehn |
| 11 | elf |
| 12 | zwölf |

## Thirteen to nineteen

From 13 to 19 you simply add **-zehn** to the small number: **dreizehn, vierzehn, fünfzehn**. Watch out for two shortened forms: **sechzehn** (not sechszehn) and **siebzehn** (not siebenzehn).

## Twenty

20 is **zwanzig**. You'll need it soon, because German puts the ones before the tens: 21 is **einundzwanzig** ("one-and-twenty").

## Tip

On the phone, Germans often say **zwo** instead of **zwei** so it isn't confused with **drei**.`,
        vocabulary: [
          { german: 'eins', english: 'one', example: 'Ich habe eins.' },
          { german: 'zwölf', english: 'twelve', example: 'Es ist zwölf Uhr.' },
          { german: 'sechzehn', english: 'sixteen', example: 'Sie ist sechzehn Jahre alt.' },
          { german: 'siebzehn', english: 'seventeen', example: 'Bus Nummer siebzehn.' },
          { german: 'zwanzig', english: 'twenty', example: 'Das kostet zwanzig Euro.' },
        ],
        questions: [
          {
            prompt: 'How do you write 16 in German?',
            options: ['sechszehn', 'sechzehn', 'sechzig', 'sechs-zehn'],
            answerIndex: 1,
            explanation: 'The "s" of "sechs" is dropped: sechzehn.',
          },
          {
            prompt: 'What number is "elf"?',
            options: ['11', '12', '15', '5'],
            answerIndex: 0,
            explanation: '"elf" is 11 – not an elf from a fairy tale!',
          },
          {
            prompt: 'Which word means 7?',
            options: ['acht', 'sieben', 'neun', 'vier'],
            answerIndex: 1,
            explanation: 'sieben = 7, acht = 8, neun = 9, vier = 4.',
          },
        ],
      }),
      lesson({
        title: 'Pronunciation: Umlauts & ß',
        summary: 'Master ä, ö, ü, ß and the tricky ei/ie combinations.',
        durationMinutes: 12,
        content: `## The umlauts

German has three extra vowels marked with two dots, called **Umlaute**:

- **ä** sounds like the "e" in "bed" – *Mädchen* (girl)
- **ö** – say "e" while rounding your lips – *schön* (beautiful)
- **ü** – say "ee" while rounding your lips – *müde* (tired)

If you can't type them, write **ae, oe, ue** instead: *Mueller* = *Müller*.

## The Eszett: ß

**ß** (called *Eszett* or *scharfes S*) is a sharp "s" sound. It appears after long vowels and diphthongs: **Straße** (street), **heißen** (to be called). In Switzerland, people write **ss** instead.

## ei vs. ie

This is the classic trap for beginners. The rule: **say the second letter's English name**.

- **ei** sounds like English "eye": *mein, drei, Wein*
- **ie** sounds like English "ee": *sie, vier, Bier*

## Other sounds

- **w** sounds like English "v": *Wasser* (water)
- **v** usually sounds like "f": *Vater* (father)
- **z** sounds like "ts": *Zeit* (time)`,
        vocabulary: [
          { german: 'schön', english: 'beautiful', example: 'Das Wetter ist schön.' },
          { german: 'müde', english: 'tired', example: 'Ich bin sehr müde.' },
          { german: 'die Straße', english: 'the street', example: 'Ich wohne in der Goethestraße.' },
          { german: 'das Wasser', english: 'the water', example: 'Ein Glas Wasser, bitte.' },
          { german: 'die Zeit', english: 'the time', example: 'Ich habe keine Zeit.' },
        ],
        questions: [
          {
            prompt: 'How is "ei" in "drei" pronounced?',
            options: ['Like "ee" in "see"', 'Like "eye"', 'Like "ay" in "day"', 'Like "e" in "bed"'],
            answerIndex: 1,
            explanation: 'Say the name of the second letter: in "ei" that\'s "i" → "eye".',
          },
          {
            prompt: 'Which is a correct alternative spelling of "Müller"?',
            options: ['Muller', 'Mueller', 'Muhler', 'Miller'],
            answerIndex: 1,
            explanation: 'ü can be written as "ue" when the umlaut is unavailable.',
          },
          {
            prompt: 'The German "w" in "Wasser" sounds like the English...',
            options: ['"w"', '"v"', '"f"', '"b"'],
            answerIndex: 1,
            explanation: 'German "w" is pronounced like English "v".',
          },
        ],
      }),
      lesson({
        title: 'Articles: der, die, das',
        summary: 'Understand grammatical gender and learn tips to guess the right article.',
        durationMinutes: 12,
        xpReward: 25,
        content: `## Every noun has a gender

In German, every noun is **masculine (der)**, **feminine (die)** or **neuter (das)**. The plural is always **die**.

| Gender | Article | Example |
| --- | --- | --- |
| masculine | der | der Tisch (the table) |
| feminine | die | die Lampe (the lamp) |
| neuter | das | das Buch (the book) |
| plural | die | die Bücher (the books) |

Grammatical gender is not about meaning: **das Mädchen** (the girl) is neuter!

## Helpful patterns

Some endings almost always tell you the gender:

- **-ung, -heit, -keit, -schaft, -tion** → **die**: die Zeitung, die Freiheit, die Nation
- **-chen, -lein** → **das**: das Mädchen, das Brötchen
- **-er** (for people doing something), **-ismus** → **der**: der Lehrer, der Tourismus

## Indefinite articles

"A/an" is **ein** for masculine and neuter nouns and **eine** for feminine nouns: *ein Tisch, eine Lampe, ein Buch*.

## Study tip

Always learn a noun **together with its article**. Many learners color-code: blue for der, red for die, green for das.`,
        vocabulary: [
          { german: 'der Tisch', english: 'the table', example: 'Der Tisch ist groß.' },
          { german: 'die Lampe', english: 'the lamp', example: 'Die Lampe ist neu.' },
          { german: 'das Buch', english: 'the book', example: 'Das Buch ist interessant.' },
          { german: 'das Mädchen', english: 'the girl', example: 'Das Mädchen heißt Mia.' },
          { german: 'die Zeitung', english: 'the newspaper', example: 'Ich lese die Zeitung.' },
          { german: 'das Brötchen', english: 'the bread roll', example: 'Zwei Brötchen, bitte.' },
        ],
        questions: [
          {
            prompt: 'Which article goes with "Zeitung"?',
            options: ['der', 'die', 'das', 'den'],
            answerIndex: 1,
            explanation: 'Nouns ending in -ung are feminine: die Zeitung.',
          },
          {
            prompt: 'Why is it "das Mädchen"?',
            options: [
              'Because girls are neuter in real life',
              'Because nouns ending in -chen are neuter',
              'It is a mistake; it should be "die Mädchen"',
              'Because it starts with M',
            ],
            answerIndex: 1,
            explanation: 'The diminutive ending -chen always makes a noun neuter.',
          },
          {
            prompt: 'What is the article for all plural nouns?',
            options: ['der', 'das', 'die', 'ein'],
            answerIndex: 2,
            explanation: 'In the nominative plural, the article is always "die".',
          },
          {
            prompt: 'Choose the correct phrase for "a lamp".',
            options: ['ein Lampe', 'eine Lampe', 'einen Lampe', 'der Lampe'],
            answerIndex: 1,
            explanation: 'Lampe is feminine, so it takes "eine".',
          },
        ],
      }),
    ],
  },
  {
    slug: 'german-a2-everyday-life',
    title: 'German A2: Everyday Life',
    description:
      'Build on your foundation: talk about the past, express ability and obligation with modal verbs, and get comfortable with the dative case.',
    level: 'A2',
    category: 'General German',
    image: 'assets/images/german-a2.webp',
    instructor: 'Markus Becker',
    lessons: [
      lesson({
        title: 'Talking About the Past: Perfekt',
        summary: 'Use haben/sein + past participle to tell stories about your weekend.',
        durationMinutes: 14,
        xpReward: 25,
        content: `## The spoken past tense

In everyday conversation, Germans use the **Perfekt** to talk about the past. It has two parts:

**haben** or **sein** (conjugated, position 2) + **past participle** (at the end)

- Ich **habe** Pizza **gegessen**. – I ate pizza.
- Wir **sind** nach Berlin **gefahren**. – We drove to Berlin.

## Forming the participle

- Regular verbs: **ge- + stem + -t** → machen → **gemacht**, kaufen → **gekauft**
- Irregular verbs: **ge- + stem + -en** (stem often changes) → sehen → **gesehen**, trinken → **getrunken**
- Verbs ending in **-ieren** have no ge-: studieren → **studiert**

## haben or sein?

Most verbs use **haben**. Use **sein** for:

- movement from A to B: gehen, fahren, fliegen, kommen
- change of state: aufwachen, einschlafen, sterben
- the verbs **sein** and **bleiben** themselves

*Ich **bin** zu Hause **geblieben**.* – I stayed at home.`,
        vocabulary: [
          { german: 'gegessen', english: 'eaten', example: 'Hast du schon gegessen?' },
          { german: 'gefahren', english: 'driven / travelled', example: 'Wir sind nach Hamburg gefahren.' },
          { german: 'gemacht', english: 'done / made', example: 'Was hast du am Wochenende gemacht?' },
          { german: 'geblieben', english: 'stayed', example: 'Sie ist zu Hause geblieben.' },
          { german: 'das Wochenende', english: 'the weekend', example: 'Das Wochenende war super.' },
        ],
        questions: [
          {
            prompt: 'Complete: "Ich ___ ins Kino gegangen."',
            options: ['habe', 'bin', 'hat', 'ist'],
            answerIndex: 1,
            explanation: '"gehen" is movement, so it uses "sein": ich bin gegangen.',
          },
          {
            prompt: 'What is the past participle of "kaufen"?',
            options: ['gekaufen', 'gekauft', 'kaufte', 'gekauf'],
            answerIndex: 1,
            explanation: 'kaufen is regular: ge- + kauf + -t = gekauft.',
          },
          {
            prompt: 'What is the past participle of "studieren"?',
            options: ['gestudiert', 'studiert', 'gestudieren', 'studierte'],
            answerIndex: 1,
            explanation: 'Verbs ending in -ieren do not take "ge-".',
          },
        ],
      }),
      lesson({
        title: 'Modal Verbs',
        summary: 'Express what you can, must, want and are allowed to do.',
        durationMinutes: 12,
        content: `## The six modal verbs

| Verb | Meaning | ich / er, sie, es |
| --- | --- | --- |
| können | can, to be able to | kann |
| müssen | must, to have to | muss |
| wollen | to want to | will |
| dürfen | may, to be allowed to | darf |
| sollen | should, to be supposed to | soll |
| mögen | to like | mag |

Note: for **ich** and **er/sie/es**, the forms are identical and have **no ending**.

## Sentence structure

The modal verb is conjugated in **position 2**, and the main verb goes to the **end in the infinitive**:

- Ich **kann** gut **schwimmen**. – I can swim well.
- Du **musst** heute **arbeiten**. – You have to work today.
- Wir **wollen** nach Spanien **fliegen**. – We want to fly to Spain.

## Watch out

**Will** is a false friend! *Ich will* means "I want", not "I will".

**Möchten** ("would like") is the polite form you'll use most often: *Ich möchte einen Kaffee.*`,
        vocabulary: [
          { german: 'können', english: 'can / to be able to', example: 'Kannst du mir helfen?' },
          { german: 'müssen', english: 'to have to', example: 'Ich muss jetzt gehen.' },
          { german: 'dürfen', english: 'to be allowed to', example: 'Darf ich hier parken?' },
          { german: 'wollen', english: 'to want to', example: 'Sie will Ärztin werden.' },
          { german: 'möchten', english: 'would like', example: 'Ich möchte ein Wasser.' },
        ],
        questions: [
          {
            prompt: 'What does "Ich will schlafen" mean?',
            options: ['I will sleep', 'I want to sleep', 'I can sleep', 'I must sleep'],
            answerIndex: 1,
            explanation: '"wollen" = to want. "Will" is a classic false friend.',
          },
          {
            prompt: 'Choose the correct sentence.',
            options: [
              'Ich kann schwimmen gut.',
              'Ich kann gut schwimmen.',
              'Ich gut kann schwimmen.',
              'Ich schwimmen kann gut.',
            ],
            answerIndex: 1,
            explanation: 'Modal verb in position 2, infinitive at the end.',
          },
          {
            prompt: 'Complete: "Er ___ heute arbeiten." (has to)',
            options: ['müsst', 'muss', 'musst', 'müssen'],
            answerIndex: 1,
            explanation: 'er/sie/es muss – no ending, just like ich muss.',
          },
        ],
      }),
      lesson({
        title: 'The Dative Case',
        summary: 'Learn the dative articles and prepositions that always take the dative.',
        durationMinutes: 15,
        xpReward: 30,
        content: `## What is the dative?

The dative is mostly used for the **indirect object** – the person who receives something.

*Ich gebe **dem Mann** das Buch.* – I give the book **to the man**.

## Dative articles

| | masculine | feminine | neuter | plural |
| --- | --- | --- | --- | --- |
| definite | dem | der | dem | den (+n) |
| indefinite | einem | einer | einem | – |

In the plural, the noun gets an extra **-n**: *mit den Kinder**n***.

## Dative prepositions

These prepositions **always** take the dative. A popular way to remember them is the rhyme *"aus, bei, mit, nach, seit, von, zu"*:

- **mit** dem Bus – by bus
- **bei** der Arbeit – at work
- **nach** dem Essen – after the meal
- **zu** dem Arzt → **zum** Arzt – to the doctor
- **von** der Schule – from school

## Contractions

**zu + dem = zum**, **zu + der = zur**, **bei + dem = beim**, **von + dem = vom**.`,
        vocabulary: [
          { german: 'mit dem Bus', english: 'by bus', example: 'Ich fahre mit dem Bus zur Arbeit.' },
          { german: 'zum Arzt', english: 'to the doctor', example: 'Ich muss zum Arzt gehen.' },
          { german: 'bei der Arbeit', english: 'at work', example: 'Sie ist noch bei der Arbeit.' },
          { german: 'nach dem Essen', english: 'after the meal', example: 'Nach dem Essen gehen wir spazieren.' },
          { german: 'geben', english: 'to give', example: 'Ich gebe dir das Buch.' },
        ],
        questions: [
          {
            prompt: 'Complete: "Ich fahre mit ___ Zug." (der Zug)',
            options: ['der', 'den', 'dem', 'das'],
            answerIndex: 2,
            explanation: '"mit" takes the dative; masculine dative is "dem".',
          },
          {
            prompt: 'What is "zu + der" contracted to?',
            options: ['zum', 'zur', 'zun', 'zud'],
            answerIndex: 1,
            explanation: 'zu + der = zur (e.g. zur Schule).',
          },
          {
            prompt: 'Which preposition always takes the dative?',
            options: ['für', 'durch', 'mit', 'ohne'],
            answerIndex: 2,
            explanation: '"mit" is a dative preposition; für, durch and ohne take the accusative.',
          },
        ],
      }),
    ],
  },
  {
    slug: 'german-grammar-essentials',
    title: 'German Grammar Essentials',
    description:
      'Dive into sentence structure, the four cases and separable verbs with clear explanations and real examples.',
    level: 'A2',
    category: 'Grammar',
    image: 'assets/images/german-grammar.webp',
    instructor: 'Dr. Lena Hoffmann',
    lessons: [
      lesson({
        title: 'The Four Cases at a Glance',
        summary: 'Nominative, accusative, dative and genitive – what they do and how articles change.',
        durationMinutes: 15,
        xpReward: 30,
        content: `## Why cases?

German shows the role of a noun in the sentence by changing the **article** (and sometimes the noun). That's why word order can be more flexible than in English.

| Case | Role | Question |
| --- | --- | --- |
| Nominativ | subject | Wer? Was? |
| Akkusativ | direct object | Wen? Was? |
| Dativ | indirect object | Wem? |
| Genitiv | possession | Wessen? |

## Definite articles

| | masc. | fem. | neut. | plural |
| --- | --- | --- | --- | --- |
| Nom. | der | die | das | die |
| Akk. | den | die | das | die |
| Dat. | dem | der | dem | den |
| Gen. | des | der | des | der |

## Good news

Only the **masculine** changes between nominative and accusative (**der → den**). Feminine, neuter and plural stay the same.

*Der Hund sieht **den** Mann.* – The dog sees the man.
*Den Mann sieht **der** Hund.* – Same meaning! The articles tell you who does what.`,
        vocabulary: [
          { german: 'der Fall / der Kasus', english: 'the case (grammar)', example: 'Deutsch hat vier Fälle.' },
          { german: 'der Hund', english: 'the dog', example: 'Der Hund spielt im Park.' },
          { german: 'sehen', english: 'to see', example: 'Ich sehe den Bus.' },
          { german: 'wessen', english: 'whose', example: 'Wessen Tasche ist das?' },
        ],
        questions: [
          {
            prompt: 'In "Ich sehe den Mann", which case is "den Mann"?',
            options: ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'],
            answerIndex: 1,
            explanation: '"den Mann" is the direct object, so it\'s accusative.',
          },
          {
            prompt: 'Which gender changes its article from nominative to accusative?',
            options: ['masculine', 'feminine', 'neuter', 'plural'],
            answerIndex: 0,
            explanation: 'Only masculine: der → den.',
          },
          {
            prompt: 'What is the genitive article for "das Auto"?',
            options: ['dem', 'des', 'der', 'den'],
            answerIndex: 1,
            explanation: 'Neuter genitive is "des" (das Auto → des Autos).',
          },
        ],
      }),
      lesson({
        title: 'Word Order: Verb Second & Subordinate Clauses',
        summary: 'Place the verb correctly in main clauses and after weil, dass and wenn.',
        durationMinutes: 14,
        xpReward: 25,
        content: `## Rule 1: the verb is in position 2

In a German main clause, the conjugated verb is always the **second element**. Position 1 can be the subject, a time expression or an object.

- **Ich** *trinke* morgens Kaffee.
- **Morgens** *trinke* ich Kaffee.
- **Kaffee** *trinke* ich morgens.

Notice how the subject moves after the verb when something else is in position 1.

## Rule 2: verb at the end in subordinate clauses

After conjunctions like **weil** (because), **dass** (that), **wenn** (if/when) and **ob** (whether), the conjugated verb goes to **the end**:

- Ich lerne Deutsch, **weil** ich in Berlin *arbeite*.
- Ich glaube, **dass** sie heute *kommt*.

## Rule 3: TeKaMoLo

When you have several adverbs, the typical order is **Te**mporal (when) – **Ka**usal (why) – **Mo**dal (how) – **Lo**kal (where):

*Ich fahre **morgen** **wegen des Termins** **mit dem Zug** **nach München**.*`,
        vocabulary: [
          { german: 'weil', english: 'because', example: 'Ich bleibe zu Hause, weil ich krank bin.' },
          { german: 'dass', english: 'that', example: 'Ich weiß, dass du recht hast.' },
          { german: 'wenn', english: 'if / when', example: 'Wenn es regnet, bleibe ich hier.' },
          { german: 'morgens', english: 'in the morning(s)', example: 'Morgens trinke ich Tee.' },
        ],
        questions: [
          {
            prompt: 'Which sentence is correct?',
            options: [
              'Heute ich gehe ins Kino.',
              'Heute gehe ich ins Kino.',
              'Heute ich ins Kino gehe.',
              'Gehe heute ich ins Kino.',
            ],
            answerIndex: 1,
            explanation: 'The verb must be in position 2, so the subject moves after it.',
          },
          {
            prompt: 'Complete: "Ich lerne Deutsch, weil ich nach Wien ___."',
            options: ['ziehe', 'ziehe um', 'umziehe', 'umziehen'],
            answerIndex: 2,
            explanation: 'In subordinate clauses the verb goes to the end – and separable verbs join back together: umziehe.',
          },
          {
            prompt: 'In TeKaMoLo, what comes first?',
            options: ['Where', 'How', 'Why', 'When'],
            answerIndex: 3,
            explanation: 'Temporal (when) comes first, then Kausal, Modal, Lokal.',
          },
        ],
      }),
      lesson({
        title: 'Separable Verbs',
        summary: 'Understand verbs like anrufen and aufstehen whose prefix jumps to the end.',
        durationMinutes: 10,
        content: `## Verbs that split

Many German verbs have a **prefix** that separates in the present tense and moves to the **end of the sentence**:

- **anrufen** → Ich **rufe** dich morgen **an**. (I'll call you tomorrow.)
- **aufstehen** → Er **steht** um 7 Uhr **auf**. (He gets up at 7.)
- **einkaufen** → Wir **kaufen** im Supermarkt **ein**. (We shop at the supermarket.)

## Common separable prefixes

**ab-, an-, auf-, aus-, ein-, mit-, vor-, zu-, zurück-**. They are always stressed: *ANrufen, AUFstehen*.

## Inseparable prefixes

**be-, ge-, er-, ver-, zer-, ent-, emp-, miss-** never separate: *Ich **verstehe** dich.*

## In the Perfekt

The **ge-** goes between prefix and stem: angerufen, aufgestanden, eingekauft.`,
        vocabulary: [
          { german: 'anrufen', english: 'to call (phone)', example: 'Ich rufe dich später an.' },
          { german: 'aufstehen', english: 'to get up', example: 'Wann stehst du auf?' },
          { german: 'einkaufen', english: 'to go shopping', example: 'Wir kaufen am Samstag ein.' },
          { german: 'mitkommen', english: 'to come along', example: 'Kommst du mit?' },
          { german: 'verstehen', english: 'to understand', example: 'Ich verstehe das nicht.' },
        ],
        questions: [
          {
            prompt: 'Complete: "Ich ___ jeden Tag um 6 Uhr ___." (aufstehen)',
            options: ['aufstehe / –', 'stehe / auf', 'auf / stehe', 'stehe auf / –'],
            answerIndex: 1,
            explanation: 'The verb is in position 2 and the prefix "auf" goes to the end.',
          },
          {
            prompt: 'Which verb is NOT separable?',
            options: ['anrufen', 'mitkommen', 'verstehen', 'einkaufen'],
            answerIndex: 2,
            explanation: '"ver-" is an inseparable prefix.',
          },
          {
            prompt: 'What is the Perfekt participle of "einkaufen"?',
            options: ['geeinkauft', 'eingekauft', 'einkauft', 'eingekaufen'],
            answerIndex: 1,
            explanation: '"ge-" goes between the prefix and the stem: ein-ge-kauft.',
          },
        ],
      }),
    ],
  },
  {
    slug: 'conversational-german',
    title: 'Conversational German',
    description:
      'Practice speaking German in everyday scenarios like ordering at a café, asking for directions and shopping.',
    level: 'A1',
    category: 'Conversation',
    image: 'assets/images/german-conversation.webp',
    instructor: 'Jonas Richter',
    lessons: [
      lesson({
        title: 'At the Café',
        summary: 'Order drinks and cake, and ask for the bill like a local.',
        durationMinutes: 8,
        content: `## Ordering

The most natural and polite way to order is **Ich hätte gern ...** (I would like ...). **Ich möchte ...** works too.

> **Kellnerin:** Guten Tag! Was darf es sein?
> **Gast:** Ich hätte gern einen Cappuccino und ein Stück Apfelkuchen, bitte.
> **Kellnerin:** Gerne. Sonst noch etwas?
> **Gast:** Nein, danke. Das ist alles.

## Paying

When you're ready to pay, say **Die Rechnung, bitte!** or **Zahlen, bitte!**

The waiter will often ask **Zusammen oder getrennt?** – Together or separately? Splitting the bill is completely normal in Germany.

## Tipping

Round up or add about **5–10 %**. Tell the waiter the total you want to pay: if the bill is 8,40 €, say **"Neun Euro, bitte"** or **"Stimmt so"** (keep the change).`,
        vocabulary: [
          { german: 'Ich hätte gern ...', english: 'I would like ...', example: 'Ich hätte gern einen Tee.' },
          { german: 'die Rechnung', english: 'the bill', example: 'Die Rechnung, bitte!' },
          { german: 'zusammen', english: 'together', example: 'Wir zahlen zusammen.' },
          { german: 'getrennt', english: 'separately', example: 'Getrennt, bitte.' },
          { german: 'Stimmt so.', english: 'Keep the change.', example: 'Zehn Euro. Stimmt so!' },
          { german: 'der Kuchen', english: 'the cake', example: 'Der Kuchen ist lecker.' },
        ],
        questions: [
          {
            prompt: 'How do you ask for the bill?',
            options: ['Die Karte, bitte!', 'Die Rechnung, bitte!', 'Das Essen, bitte!', 'Die Kasse, bitte!'],
            answerIndex: 1,
            explanation: '"die Rechnung" means the bill.',
          },
          {
            prompt: 'The waiter asks "Zusammen oder getrennt?". What are they asking?',
            options: [
              'Do you want to sit inside or outside?',
              'Are you paying together or separately?',
              'Hot or cold drink?',
              'Small or large?',
            ],
            answerIndex: 1,
            explanation: 'zusammen = together, getrennt = separately.',
          },
          {
            prompt: 'What does "Stimmt so" mean when paying?',
            options: ['That\'s wrong', 'Keep the change', 'Can I have a receipt?', 'Card payment, please'],
            answerIndex: 1,
            explanation: '"Stimmt so" tells the waiter to keep the difference as a tip.',
          },
        ],
      }),
      lesson({
        title: 'Asking for Directions',
        summary: 'Find your way around town and understand the answers.',
        durationMinutes: 10,
        content: `## Asking politely

Start with **Entschuldigung!** (Excuse me!) and then ask:

- **Wo ist der Bahnhof?** – Where is the train station?
- **Wie komme ich zum Museum?** – How do I get to the museum?
- **Ist das weit von hier?** – Is it far from here?

## Understanding the answer

- **geradeaus** – straight ahead
- **links / rechts** – left / right
- **die erste Straße links** – the first street on the left
- **an der Ampel** – at the traffic light
- **gegenüber** – opposite

> Gehen Sie geradeaus und dann die zweite Straße rechts. Das Museum ist gegenüber der Kirche.

## If you didn't understand

**Können Sie das bitte wiederholen?** (Could you repeat that, please?) or **Langsamer, bitte.** (Slower, please.)`,
        vocabulary: [
          { german: 'Entschuldigung', english: 'Excuse me / sorry', example: 'Entschuldigung, wo ist die Post?' },
          { german: 'geradeaus', english: 'straight ahead', example: 'Gehen Sie immer geradeaus.' },
          { german: 'links', english: 'left', example: 'Biegen Sie links ab.' },
          { german: 'rechts', english: 'right', example: 'Der Bahnhof ist rechts.' },
          { german: 'die Ampel', english: 'the traffic light', example: 'An der Ampel rechts.' },
          { german: 'der Bahnhof', english: 'the train station', example: 'Wo ist der Bahnhof?' },
        ],
        questions: [
          {
            prompt: 'What does "geradeaus" mean?',
            options: ['Turn around', 'Straight ahead', 'On the left', 'Upstairs'],
            answerIndex: 1,
            explanation: 'geradeaus = straight ahead.',
          },
          {
            prompt: 'How do you politely start asking a stranger for help?',
            options: ['Hallo du!', 'Entschuldigung!', 'Tschüss!', 'Achtung!'],
            answerIndex: 1,
            explanation: '"Entschuldigung" = excuse me.',
          },
          {
            prompt: '"Das Café ist gegenüber der Bank." Where is the café?',
            options: ['Next to the bank', 'Behind the bank', 'Opposite the bank', 'Inside the bank'],
            answerIndex: 2,
            explanation: 'gegenüber = opposite.',
          },
        ],
      }),
      lesson({
        title: 'Shopping & Prices',
        summary: 'Ask for prices and sizes and pay at the checkout.',
        durationMinutes: 10,
        content: `## Useful questions

- **Was kostet das?** – How much does this cost?
- **Haben Sie das in Größe M?** – Do you have this in size M?
- **Kann ich das anprobieren?** – Can I try this on?
- **Kann ich mit Karte zahlen?** – Can I pay by card?

## Reading prices

Germans use a **comma** for decimals: **3,50 €** is read as **"drei Euro fünfzig"**.

## At the checkout (die Kasse)

> **Kassierer:** Das macht 12,80 €. Brauchen Sie eine Tüte?
> **Kunde:** Nein, danke. Kann ich mit Karte zahlen?
> **Kassierer:** Ja, natürlich.

## Good to know

Shopping bags (**Tüten**) usually cost extra, and many smaller shops and bakeries still prefer **cash (bar)**. Most shops are **closed on Sundays**.`,
        vocabulary: [
          { german: 'Was kostet das?', english: 'How much does it cost?', example: 'Entschuldigung, was kostet das?' },
          { german: 'die Kasse', english: 'the checkout', example: 'Bitte zahlen Sie an der Kasse.' },
          { german: 'die Tüte', english: 'the bag', example: 'Eine Tüte kostet 20 Cent.' },
          { german: 'bar zahlen', english: 'to pay in cash', example: 'Ich zahle bar.' },
          { german: 'anprobieren', english: 'to try on', example: 'Kann ich die Jacke anprobieren?' },
        ],
        questions: [
          {
            prompt: 'How do you read "4,50 €"?',
            options: ['vier Komma fünfzig', 'vier Euro fünfzig', 'fünfzig vier Euro', 'vier fünf null'],
            answerIndex: 1,
            explanation: 'Prices are read as "[euros] Euro [cents]".',
          },
          {
            prompt: 'What does "Brauchen Sie eine Tüte?" mean?',
            options: ['Do you need a bag?', 'Do you have a card?', 'Do you want a receipt?', 'Is that all?'],
            answerIndex: 0,
            explanation: 'die Tüte = the (shopping) bag.',
          },
          {
            prompt: 'How do you ask to pay by card?',
            options: [
              'Kann ich bar zahlen?',
              'Kann ich mit Karte zahlen?',
              'Haben Sie eine Karte?',
              'Wo ist die Karte?',
            ],
            answerIndex: 1,
            explanation: '"mit Karte zahlen" = to pay by card.',
          },
        ],
      }),
    ],
  },
  {
    slug: 'business-german',
    title: 'Business German',
    description:
      'Learn professional vocabulary and communication skills for German-speaking workplaces: emails, meetings and job interviews.',
    level: 'B1',
    category: 'Business',
    image: 'assets/images/german-business.webp',
    instructor: 'Claudia Schmidt',
    lessons: [
      lesson({
        title: 'Writing Formal Emails',
        summary: 'Openings, closings and phrases for professional emails.',
        durationMinutes: 12,
        xpReward: 30,
        content: `## Opening lines

- **Sehr geehrte Damen und Herren,** – Dear Sir or Madam, (recipient unknown)
- **Sehr geehrte Frau Schulz,** / **Sehr geehrter Herr Braun,** – Dear Ms Schulz / Mr Braun,
- **Liebe Frau Schulz,** – friendlier, once you know each other
- **Hallo Herr Braun,** – common in modern companies

After the comma, the email continues with a **lowercase** letter.

## Useful phrases

- **Vielen Dank für Ihre E-Mail.** – Thank you for your email.
- **Ich schreibe Ihnen, weil ...** – I'm writing to you because ...
- **Anbei finden Sie ...** – Please find attached ...
- **Ich freue mich auf Ihre Antwort.** – I look forward to your reply.

## Closings

- **Mit freundlichen Grüßen** – Kind regards (formal standard)
- **Viele Grüße** / **Beste Grüße** – Best regards (less formal)

No comma after the closing formula in German!

## Sie, not du

In business, always use **Sie** unless your colleague offers you **das Du**.`,
        vocabulary: [
          { german: 'Sehr geehrte Damen und Herren', english: 'Dear Sir or Madam', example: null },
          { german: 'Mit freundlichen Grüßen', english: 'Kind regards', example: null },
          { german: 'anbei', english: 'attached', example: 'Anbei finden Sie meinen Lebenslauf.' },
          { german: 'die Antwort', english: 'the reply / answer', example: 'Vielen Dank für Ihre schnelle Antwort.' },
          { german: 'der Anhang', english: 'the attachment', example: 'Bitte beachten Sie den Anhang.' },
        ],
        questions: [
          {
            prompt: 'How do you open a formal email when you don\'t know the recipient?',
            options: ['Hallo zusammen,', 'Liebe Freunde,', 'Sehr geehrte Damen und Herren,', 'Hi,'],
            answerIndex: 2,
            explanation: '"Sehr geehrte Damen und Herren" is the standard formal opening.',
          },
          {
            prompt: 'Which closing is the formal standard?',
            options: ['Tschüss', 'Mit freundlichen Grüßen', 'Bis bald', 'Liebe Grüße'],
            answerIndex: 1,
            explanation: '"Mit freundlichen Grüßen" is used in formal correspondence.',
          },
          {
            prompt: 'What does "Anbei finden Sie die Rechnung" mean?',
            options: [
              'Please pay the invoice',
              'Please find the invoice attached',
              'The invoice is missing',
              'We have received the invoice',
            ],
            answerIndex: 1,
            explanation: 'anbei = attached / enclosed.',
          },
        ],
      }),
      lesson({
        title: 'Meetings & Phone Calls',
        summary: 'Take part in meetings and handle professional calls with confidence.',
        durationMinutes: 12,
        xpReward: 30,
        content: `## Answering the phone

Germans answer work calls with their **surname** (and often the company): **"Firma Müller, Schmidt am Apparat."**

- **Kann ich bitte mit Frau Klein sprechen?** – May I speak to Ms Klein?
- **Einen Moment, ich verbinde Sie.** – One moment, I'll put you through.
- **Kann ich ihr etwas ausrichten?** – Can I take a message for her?

## In a meeting (die Besprechung)

- **Lassen Sie uns anfangen.** – Let's get started.
- **Darf ich kurz etwas dazu sagen?** – May I add something?
- **Da bin ich anderer Meinung.** – I see it differently.
- **Fassen wir zusammen.** – Let's summarize.

## Scheduling

- **der Termin** – the appointment / meeting
- **Passt Ihnen Dienstag um 10 Uhr?** – Does Tuesday at 10 work for you?
- **Ich muss den Termin leider verschieben.** – Unfortunately I have to reschedule.

Punctuality matters: arriving 5 minutes early is considered "on time".`,
        vocabulary: [
          { german: 'der Termin', english: 'the appointment', example: 'Ich habe morgen einen Termin.' },
          { german: 'die Besprechung', english: 'the meeting', example: 'Die Besprechung beginnt um neun.' },
          { german: 'verschieben', english: 'to postpone / reschedule', example: 'Können wir das Meeting verschieben?' },
          { german: 'verbinden', english: 'to connect (a call)', example: 'Ich verbinde Sie mit Herrn Kraus.' },
          { german: 'ausrichten', english: 'to pass on (a message)', example: 'Ich richte es ihm aus.' },
        ],
        questions: [
          {
            prompt: 'What does "Ich verbinde Sie" mean on the phone?',
            options: ["I'll call you back", "I'll put you through", "I can't hear you", "I'll hang up"],
            answerIndex: 1,
            explanation: 'verbinden = to connect.',
          },
          {
            prompt: 'You need to move a meeting. Which verb do you use?',
            options: ['verbinden', 'verschieben', 'verstehen', 'verkaufen'],
            answerIndex: 1,
            explanation: 'einen Termin verschieben = to reschedule an appointment.',
          },
          {
            prompt: 'How do you politely disagree in a meeting?',
            options: ['Das ist falsch!', 'Da bin ich anderer Meinung.', 'Nein, nein, nein.', 'Egal.'],
            answerIndex: 1,
            explanation: '"Da bin ich anderer Meinung" = I see it differently.',
          },
        ],
      }),
      lesson({
        title: 'The Job Interview',
        summary: 'Prepare answers to common interview questions in German.',
        durationMinutes: 15,
        xpReward: 35,
        content: `## Typical questions

- **Erzählen Sie etwas über sich.** – Tell us about yourself.
- **Warum möchten Sie bei uns arbeiten?** – Why do you want to work for us?
- **Was sind Ihre Stärken und Schwächen?** – What are your strengths and weaknesses?
- **Wo sehen Sie sich in fünf Jahren?** – Where do you see yourself in five years?

## Talking about your experience

- **Ich habe drei Jahre als Entwicklerin gearbeitet.** – I worked as a developer for three years.
- **Ich bin verantwortlich für ...** – I am responsible for ...
- **Ich habe Erfahrung mit ...** – I have experience with ...

## The application (die Bewerbung)

A German application usually contains:

1. **das Anschreiben** – cover letter
2. **der Lebenslauf** – CV, often with a photo and in reverse-chronological order
3. **die Zeugnisse** – certificates and references from previous employers

## Asking your own questions

**Wie sieht ein typischer Arbeitstag aus?** – What does a typical work day look like?`,
        vocabulary: [
          { german: 'die Bewerbung', english: 'the application', example: 'Ich schicke meine Bewerbung heute ab.' },
          { german: 'der Lebenslauf', english: 'the CV / résumé', example: 'Mein Lebenslauf ist zwei Seiten lang.' },
          { german: 'die Erfahrung', english: 'the experience', example: 'Ich habe viel Erfahrung im Vertrieb.' },
          { german: 'die Stärke', english: 'the strength', example: 'Teamarbeit ist meine Stärke.' },
          { german: 'verantwortlich', english: 'responsible', example: 'Ich bin für das Marketing verantwortlich.' },
        ],
        questions: [
          {
            prompt: 'What is a "Lebenslauf"?',
            options: ['A cover letter', 'A CV / résumé', 'A reference letter', 'A contract'],
            answerIndex: 1,
            explanation: 'der Lebenslauf = CV.',
          },
          {
            prompt: '"Erzählen Sie etwas über sich" means...',
            options: [
              'Tell us about yourself',
              'Tell us about the company',
              'What is your salary expectation?',
              'When can you start?',
            ],
            answerIndex: 0,
            explanation: 'über sich = about yourself.',
          },
          {
            prompt: 'Which document is the cover letter?',
            options: ['das Zeugnis', 'der Lebenslauf', 'das Anschreiben', 'der Vertrag'],
            answerIndex: 2,
            explanation: 'das Anschreiben = cover letter.',
          },
        ],
      }),
    ],
  },
  {
    slug: 'german-culture-etiquette',
    title: 'German Culture & Etiquette',
    description:
      'Understand German customs, traditions and social norms to boost your cultural fluency and avoid awkward moments.',
    level: 'A2',
    category: 'Culture',
    image: 'assets/images/german-culture.webp',
    instructor: 'Sophie Neumann',
    lessons: [
      lesson({
        title: 'Du or Sie?',
        summary: 'Know when to be formal and when it\'s fine to be casual.',
        durationMinutes: 8,
        content: `## Two ways to say "you"

- **du** – informal: friends, family, children, and usually among students and young people
- **Sie** – formal: strangers, older people, officials, most business situations

**Sie** is always capitalized and uses the same verb form as "they": *Wie heißen **Sie**? Kommen **Sie** aus Spanien?*

## Switching to du

Moving from Sie to du is a small social event. Usually the **older** or **higher-ranking** person offers it: **"Wollen wir uns duzen?"**

## Modern exceptions

Many start-ups, sports clubs and some brands (like IKEA) use **du** with everyone. On social media, du is the norm.

## When in doubt

Use **Sie**. Being too formal is never offensive – being too familiar can be.`,
        vocabulary: [
          { german: 'duzen', english: 'to address someone with "du"', example: 'Wollen wir uns duzen?' },
          { german: 'siezen', english: 'to address someone with "Sie"', example: 'Ich sieze meinen Chef.' },
          { german: 'höflich', english: 'polite', example: 'Er ist immer sehr höflich.' },
          { german: 'der Kollege / die Kollegin', english: 'the colleague', example: 'Meine Kollegin heißt Sara.' },
        ],
        questions: [
          {
            prompt: 'You meet your friend\'s grandmother for the first time. What do you use?',
            options: ['du', 'Sie', 'ihr', 'Either one'],
            answerIndex: 1,
            explanation: 'With older people you\'ve just met, use the formal Sie.',
          },
          {
            prompt: 'What does "Wollen wir uns duzen?" mean?',
            options: [
              'Shall we go out?',
              'Shall we use "du" with each other?',
              'Do you speak German?',
              'Shall we take a break?',
            ],
            answerIndex: 1,
            explanation: 'duzen = to use "du".',
          },
          {
            prompt: 'Who traditionally offers the "du"?',
            options: ['The younger person', 'The older or more senior person', 'Whoever speaks first', 'Nobody, it just happens'],
            answerIndex: 1,
            explanation: 'Traditionally the older or higher-ranking person offers it.',
          },
        ],
      }),
      lesson({
        title: 'Holidays & Traditions',
        summary: 'From Christmas markets to Karneval – the celebrations that shape the year.',
        durationMinutes: 10,
        content: `## Advent and Christmas

During **Advent**, cities fill with **Weihnachtsmärkte** (Christmas markets) serving **Glühwein** (mulled wine) and **Lebkuchen**. Germans celebrate Christmas mainly on the evening of **24 December – Heiligabend** – when presents are exchanged.

## Karneval / Fasching

In February, cities like **Köln**, Mainz and Düsseldorf celebrate the "fifth season" with costumes and parades. The highlight is **Rosenmontag**.

## Oktoberfest

The world's largest folk festival takes place in **München**. Despite its name, it starts in **September** and ends on the first weekend of October.

## Tag der Deutschen Einheit

On **3 October**, Germany celebrates the reunification of East and West Germany in 1990. It's the national holiday.

## Ostern (Easter)

Children hunt for eggs hidden by the **Osterhase** (Easter bunny), and many families decorate branches with painted eggs.`,
        vocabulary: [
          { german: 'der Weihnachtsmarkt', english: 'the Christmas market', example: 'Wir gehen auf den Weihnachtsmarkt.' },
          { german: 'Heiligabend', english: 'Christmas Eve', example: 'An Heiligabend gibt es Geschenke.' },
          { german: 'der Feiertag', english: 'the public holiday', example: 'Morgen ist ein Feiertag.' },
          { german: 'das Geschenk', english: 'the present', example: 'Danke für das Geschenk!' },
          { german: 'der Osterhase', english: 'the Easter bunny', example: 'Der Osterhase versteckt die Eier.' },
        ],
        questions: [
          {
            prompt: 'When do Germans usually exchange Christmas presents?',
            options: ['25 December, morning', '24 December, evening', '6 January', '31 December'],
            answerIndex: 1,
            explanation: 'Presents are exchanged on Heiligabend, the evening of 24 December.',
          },
          {
            prompt: 'What is celebrated on 3 October?',
            options: ['Oktoberfest', 'German Unity Day', 'Halloween', 'Labour Day'],
            answerIndex: 1,
            explanation: 'Tag der Deutschen Einheit marks reunification in 1990.',
          },
          {
            prompt: 'In which month does Oktoberfest begin?',
            options: ['August', 'September', 'October', 'November'],
            answerIndex: 1,
            explanation: 'Oktoberfest starts in September and ends in early October.',
          },
        ],
      }),
      lesson({
        title: 'Unwritten Rules of Everyday Life',
        summary: 'Punctuality, quiet hours, recycling and the bottle deposit.',
        durationMinutes: 10,
        content: `## Pünktlichkeit

Being on time is a sign of respect. For a meeting at 10:00, arrive at 9:55. If you're running late, send a message.

## Ruhezeiten (quiet hours)

Many apartment buildings have **quiet hours**, typically from **22:00 to 6:00** and all day on **Sunday**. No drilling, loud music or vacuuming then!

## Mülltrennung (waste separation)

Germans take recycling seriously. A typical household separates:

- **Gelber Sack / Gelbe Tonne** – plastic and packaging
- **Blaue Tonne** – paper and cardboard
- **Biomüll** – organic waste
- **Restmüll** – everything else
- **Glass** goes into containers sorted by colour

## Pfand (bottle deposit)

Most bottles and cans carry a **deposit of 8 to 25 cents**. Return them at the machine in the supermarket and you get a voucher.

## Sonntag

Almost all shops are closed on Sunday – plan your shopping for Saturday!`,
        vocabulary: [
          { german: 'pünktlich', english: 'on time', example: 'Der Zug ist heute pünktlich.' },
          { german: 'die Ruhezeit', english: 'the quiet hours', example: 'Ab 22 Uhr ist Ruhezeit.' },
          { german: 'der Müll', english: 'the rubbish / trash', example: 'Kannst du den Müll rausbringen?' },
          { german: 'das Pfand', english: 'the deposit', example: 'Auf der Flasche sind 25 Cent Pfand.' },
          { german: 'die Flasche', english: 'the bottle', example: 'Eine Flasche Wasser, bitte.' },
        ],
        questions: [
          {
            prompt: 'What is "Pfand"?',
            options: ['A type of bread', 'A bottle deposit', 'A parking fine', 'A shop opening time'],
            answerIndex: 1,
            explanation: 'Pfand is the deposit you get back when returning bottles and cans.',
          },
          {
            prompt: 'When is it NOT okay to drill holes in your apartment wall?',
            options: ['Saturday at 11:00', 'Wednesday at 15:00', 'Sunday at 14:00', 'Monday at 10:00'],
            answerIndex: 2,
            explanation: 'Sundays are quiet days (Ruhetag) in most buildings.',
          },
          {
            prompt: 'Where does paper go?',
            options: ['Gelbe Tonne', 'Blaue Tonne', 'Biomüll', 'Glass container'],
            answerIndex: 1,
            explanation: 'Paper and cardboard belong in the blue bin.',
          },
        ],
      }),
    ],
  },
];

export const seedFaqs = [
  {
    question: 'How does Deutschly work?',
    answer:
      'Enroll in a course, work through its lessons and pass the short quiz at the end of each lesson. Every completed lesson earns XP and keeps your daily streak alive.',
  },
  {
    question: 'Which course should I start with?',
    answer:
      'If you are a complete beginner, start with "German A1: First Steps" and pair it with "Conversational German". If you already know the basics, jump into A2 or Grammar Essentials.',
  },
  {
    question: 'What do the levels A1–C2 mean?',
    answer:
      'They follow the Common European Framework of Reference for Languages (CEFR). A1/A2 are beginner, B1/B2 intermediate and C1/C2 advanced.',
  },
  {
    question: 'How do I pass a quiz?',
    answer:
      'Answer at least 70% of the questions correctly. You can retake a quiz as often as you like; your best score is saved.',
  },
  {
    question: 'How do streaks work?',
    answer:
      'Complete at least one lesson per day to grow your streak. If you miss a day, your streak starts again from one.',
  },
  {
    question: 'Where do flashcards come from?',
    answer:
      'The Practice tab builds a flashcard deck from the vocabulary of every course you are enrolled in.',
  },
];
