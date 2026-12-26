import type { Evidence, Scenario, Task } from '../../game/types';
import { encode, formatCode, keyLines } from '../../utils/cipher';

// English edition of he/ben-gurion-mission.ts. Keep ids, answers and structure identical; only the wording (and the code words) differ.

const field = (id: string, key: string, value: string) => ({ id, key, value });

const TEL_AVIV = { lat: 32.0853, lon: 34.7818 };
const JERUSALEM = { lat: 31.7683, lon: 35.2137 };
const SDE_BOKER = { lat: 30.8735, lon: 34.7925 };
const FOCUS = { lat: 31.55, lon: 34.95, zoom: 40 };

const bioMatch: Task = {
  id: 'bio-match', type: 'match', module: 'analysis', score: 'evidence', title: 'Getting to know him',
  prompt: 'Match each question to the right answer from the personal file.',
  left: [{ id: 'born', label: 'Where was he born?' }, { id: 'aliyah', label: 'When did he move to the Land of Israel?' }, { id: 'role', label: 'What was his job in the first government?' }, { id: 'home', label: 'Where did he move at the end of 1953?' }],
  right: [{ id: 'plonsk', label: 'In Płońsk' }, { id: 'y1906', label: 'In 1906' }, { id: 'pm', label: 'Prime Minister' }, { id: 'sde', label: 'To Kibbutz Sde Boker in the Negev' }, { id: 'president', label: 'President' }],
  pairs: { born: 'plonsk', aliyah: 'y1906', role: 'pm', home: 'sde' },
  hints: ['Every answer is in the personal file.', 'Careful: one answer is left over.', 'The first president was Chaim Weizmann, not Ben-Gurion.'],
  evidenceRefs: ['bio'], feedback: 'Open the personal file and read it again line by line.',
  explanation: 'Ben-Gurion was born in Płońsk, arrived in 1906, was the first Prime Minister and moved to Sde Boker in December 1953. The first president was Chaim Weizmann.',
};
const declarationFacts: Task = {
  id: 'declaration-facts', type: 'match', module: 'analysis', score: 'evidence', title: 'When, where and who?',
  prompt: 'Fill in the details of the day of the declaration.',
  left: [{ id: 'when', label: 'When?' }, { id: 'where', label: 'Where?' }, { id: 'who', label: 'Who declared it?' }],
  right: [{ id: 'may48', label: '14 May 1948, 5 Iyar 5708' }, { id: 'nov47', label: '29 November 1947' }, { id: 'ta', label: 'In Tel Aviv' }, { id: 'jlm', label: 'In Jerusalem' }, { id: 'bg', label: 'David Ben-Gurion' }],
  pairs: { when: 'may48', where: 'ta', who: 'bg' },
  hints: ['The date and the place are written at the end of the Declaration.', 'On 29 November 1947 there was a vote at the UN, before the declaration.', 'It happened in the city by the sea.'],
  evidenceRefs: ['declaration', 'bio'], feedback: 'Look for the date and the city in the “Declaration of Independence” evidence.',
  explanation: 'David Ben-Gurion declared the state in Tel Aviv on 14 May 1948, 5 Iyar 5708.',
};
const osintMatch: Task = {
  id: 'osint-match', type: 'match', module: 'analysis', score: 'evidence', title: 'What kind of source is it?',
  prompt: 'A primary source was made at the time of the event. A secondary source was written later and sums it up. Sort the three sources.',
  left: [{ id: 'a', label: 'Source A: scanned document in an archive' }, { id: 'b', label: 'Source B: anonymous post' }, { id: 'c', label: 'Source C: encyclopedia article' }],
  right: [{ id: 'primary', label: 'Primary source' }, { id: 'secondary', label: 'Secondary source' }, { id: 'unverified', label: 'Unverified claim' }],
  pairs: { a: 'primary', b: 'unverified', c: 'secondary' },
  hints: ['Ask: was it made during the event or after it?', 'An encyclopedia sums up information from other sources.', 'The post has no author and no evidence, so it cannot be verified.'],
  evidenceRefs: ['sources'], feedback: 'For each source, check who wrote it, when, and based on what.',
  explanation: 'A document from the time is a primary source, an encyclopedia is a secondary source, and an anonymous post is a claim to verify. Good investigators compare several sources.',
};
const exifTruth: Task = {
  id: 'exif-truth', type: 'choice', module: 'analysis', score: 'evidence', title: 'What does EXIF really prove?',
  prompt: 'A friend says: “From the data in the file I know for sure who took it and when.” What do you answer?',
  options: [
    { id: 'sure', label: 'Right, whatever is written in a file is always true.', feedback: 'EXIF data can be changed with simple software, so it is not always true.' },
    { id: 'clue', label: 'It is a good clue, but it can be changed. We should check other sources too.' },
    { id: 'useless', label: 'EXIF data never helps.', feedback: 'It can help, as long as you check it against other evidence.' },
  ],
  correct: ['clue'],
  hints: ['Can the details of a file be changed?', 'Look in the picture for things that do not fit what is written.', 'One clue is not enough. What do you do with it?'],
  evidenceRefs: ['photo'],
  explanation: 'EXIF data is a clue. It can be changed, and on its own it does not prove that a picture is authentic or who took it.',
};
const placesMatch: Task = {
  id: 'places-match', type: 'match', module: 'map', score: 'geo', title: 'What happened where?',
  prompt: 'Match each place to its description.',
  left: [{ id: 'ta', label: 'Tel Aviv' }, { id: 'hall', label: 'Independence Hall' }, { id: 'jlm', label: 'Jerusalem' }, { id: 'sde', label: 'Sde Boker' }],
  right: [{ id: 'city', label: 'The city where the state was declared' }, { id: 'building', label: 'The building where the ceremony was held' }, { id: 'knesset', label: 'The capital, home of the Knesset' }, { id: 'hut', label: 'The kibbutz with Ben-Gurion’s hut' }],
  pairs: { ta: 'city', hall: 'building', jlm: 'knesset', sde: 'hut' },
  hints: ['Read the explanations in the “Map of places” evidence.', 'One of the places is a building inside another city on the list.', 'The hut is in the Negev desert.'],
  evidenceRefs: ['places'], feedback: 'Each place is explained in the “Map of places”.',
  explanation: 'The state was declared at Independence Hall in Tel Aviv. The Knesset, Israel’s parliament, is in Jerusalem. Paula and David Ben-Gurion’s hut is preserved in Sde Boker and you can visit it.',
};

const youngTasks: Task[] = [
  {
    id: 'who', type: 'choice', module: 'analysis', score: 'identification', title: 'Who was David Ben-Gurion?',
    prompt: 'What did Ben-Gurion do on the day the state was founded?',
    options: [
      { id: 'a', label: 'He declared the State of Israel, and was its first Prime Minister.' },
      { id: 'b', label: 'He was elected the first president.', feedback: 'The first president was Chaim Weizmann.' },
      { id: 'c', label: 'He wrote the whole Declaration alone.', feedback: 'Several people worked on the wording, not just one.' },
    ],
    correct: ['a'],
    hints: ['Open the personal file and look for 14 May 1948.', 'He led the government.', 'The first president was someone else: Chaim Weizmann.'],
    evidenceRefs: ['bio'],
    explanation: 'David Ben-Gurion declared the state and was Israel’s first Prime Minister.',
  },
  bioMatch,
  {
    id: 'timeline', type: 'timeline', module: 'timeline', score: 'timeline', title: 'Journey through time',
    prompt: 'Put the events in order: what came first and what came later?',
    items: [
      { id: 'birth', label: 'David Ben-Gurion was born', detail: '1886' },
      { id: 'aliyah', label: 'He moved to the Land of Israel', detail: '1906' },
      { id: 'state', label: 'The State of Israel was declared', detail: '1948' },
      { id: 'sde', label: 'He moved to Sde Boker', detail: '1953' },
    ],
    order: ['birth', 'aliyah', 'state', 'sde'],
    hints: ['The smallest number is the earliest year.', 'Start with his birth, in 1886.', 'The last event is the move to Sde Boker.'],
    evidenceRefs: ['bio'], feedback: 'Compare the years: a smaller year comes first.',
    explanation: 'The order is 1886, 1906, 1948 and 1953. Ben-Gurion was 61 when he declared the state.',
  },
  {
    id: 'declaration-clue', type: 'choice', module: 'analysis', score: 'reasoning', title: 'What does the Declaration promise?',
    prompt: 'Which important promise is in the Declaration?',
    options: [
      { id: 'equal', label: 'Equal rights for all citizens, whatever their religion, race or sex.' },
      { id: 'one', label: 'Rights only for people born in one city.', feedback: 'The Declaration speaks about all citizens, not one city.' },
      { id: 'none', label: 'It says nothing about rights.', feedback: 'Read it again: there is a whole sentence about equal rights.' },
    ],
    correct: ['equal'],
    hints: ['Open the “Declaration of Independence” evidence.', 'Look for the word “equal”.', 'The promise is for all citizens.'],
    evidenceRefs: ['declaration'],
    explanation: 'The Declaration promises equal rights to all citizens, whatever their religion, race or sex.',
  },
  declarationFacts,
  {
    id: 'osint', type: 'choice', module: 'analysis', score: 'evidence', title: 'Which source can you trust?',
    prompt: 'You want to check what really happened in 1948. Where is a good place to start?',
    options: [
      { id: 'official', label: 'An official archive with an original document, a date and the publisher’s name.' },
      { id: 'anonymous', label: 'A post with no author and no proof.', feedback: 'If you do not know who wrote it or why, you cannot check it.' },
      { id: 'rumor', label: 'A message a friend forwarded, and nobody knows who wrote it.', feedback: 'Even a good friend can pass on a mistake. Look for the source.' },
    ],
    correct: ['official'],
    hints: ['Ask: who wrote this?', 'Ask: is there a date and is there evidence?', 'An original document lets you check for yourself.'],
    evidenceRefs: ['sources'],
    explanation: 'OSINT means investigating information that is open to everyone. Check who published it, when and based on what, then compare with another source.',
  },
  osintMatch,
  {
    id: 'exif', type: 'flag', neutral: true, module: 'analysis', score: 'evidence', title: 'Secrets of the picture',
    prompt: 'A picture file keeps details called EXIF. Pick the three details that are really recorded in the file.',
    items: [
      { id: 'date', source: 'EXIF', key: 'Date taken', value: '2026-04-20 10:30' },
      { id: 'author', source: 'EXIF', key: 'Photographer', value: 'David Ben-Gurion' },
      { id: 'device', source: 'EXIF', key: 'Device', value: 'School Camera 01' },
      { id: 'event', source: 'EXIF', key: 'Taken in 1948?', value: 'Yes' },
      { id: 'gps', source: 'EXIF', key: 'Location', value: 'Tel Aviv' },
    ],
    correct: ['date', 'device', 'gps'],
    hints: ['Open the picture evidence and compare its table with this list.', 'EXIF can keep a date, a device and a location.', 'A guess is not a detail recorded in the file.'],
    evidenceRefs: ['photo'], feedback: 'Pick only details that appear in the picture’s table.',
    explanation: 'The file records a date, a device and a location. The photographer’s name and the year 1948 are guesses. All the data here was invented for practice.',
  },
  exifTruth,
  {
    id: 'map', type: 'mapPin', module: 'map', score: 'geo', title: 'Where was the state declared?',
    prompt: 'Drop a pin on Tel Aviv, the home of Independence Hall.',
    target: TEL_AVIV, radiusKm: 25, focus: FOCUS,
    hints: ['Tel Aviv is by the sea.', 'Open the “Map of places” and see where it is marked.', 'You can also copy the numbers from the “Map of places” into the boxes under the map.'],
    evidenceRefs: ['places'], feedback: 'Compare with the spot marked on the “Map of places”.',
    explanation: 'The state was declared in Tel Aviv, in the building at 16 Rothschild Boulevard. Today it is called Independence Hall.',
  },
  {
    id: 'map-jerusalem', type: 'mapPin', module: 'map', score: 'geo', title: 'Where is Jerusalem?',
    prompt: 'Drop a pin on Jerusalem, the capital.',
    target: JERUSALEM, radiusKm: 25, focus: FOCUS,
    hints: ['Jerusalem is in the hills, away from the sea.', 'It is south-east of Tel Aviv.', 'The exact numbers are in the “Map of places”.'],
    evidenceRefs: ['places'], feedback: 'Compare with the spot marked on the “Map of places”.',
    explanation: 'Jerusalem is Israel’s capital and the home of the Knesset, its parliament.',
  },
  {
    id: 'map-sde', type: 'mapPin', module: 'map', score: 'geo', title: 'Where is Sde Boker?',
    prompt: 'Drop a pin on Sde Boker, the kibbutz where Ben-Gurion lived.',
    target: SDE_BOKER, radiusKm: 25, focus: FOCUS,
    hints: ['Sde Boker is in the Negev desert.', 'The Negev is in the south of the country.', 'The exact numbers are in the “Map of places”.'],
    evidenceRefs: ['places'], feedback: 'Compare with the spot marked on the “Map of places”.',
    explanation: 'Ben-Gurion believed it was important to settle the Negev, and moved to Sde Boker.',
  },
  placesMatch,
  {
    id: 'cipher-key', type: 'match', module: 'analysis', score: 'evidence', title: 'Start decoding',
    prompt: 'Every number is a letter. Find the letters with the cipher key.',
    left: [{ id: 'n1', label: '19' }, { id: 'n2', label: '20' }, { id: 'n3', label: '1' }],
    right: [{ id: 'l1', label: 'S' }, { id: 'l2', label: 'T' }, { id: 'l3', label: 'A' }, { id: 'l4', label: 'R' }],
    pairs: { n1: 'l1', n2: 'l2', n3: 'l3' },
    hints: ['A=1, B=2, C=3. What comes next?', 'Open the “Secret code envelope”. The whole key is there.', 'The letter R is 18, so it is left over.'],
    evidenceRefs: ['cipher'], feedback: 'Look up each number in the key in the envelope.',
    explanation: '19 is S, 20 is T and 1 is A. You have the first three letters!',
  },
  {
    id: 'cipher-task', type: 'choice', module: 'analysis', score: 'identification', title: 'Crack the secret code',
    prompt: `Which word is hiding in the code ${formatCode(encode('STATE', 'en'))}?`,
    options: [
      { id: 'a', label: 'STATE' },
      { id: 'b', label: 'STAND', feedback: 'The first three letters fit. Now check the fourth number: 20.' },
      { id: 'c', label: 'STREET', feedback: 'Count: the code has five numbers and this word has six letters.' },
    ],
    correct: ['a'],
    hints: ['Count the numbers in the code. That is how many letters the word has.', 'The first three letters are S, T, A.', 'The fourth letter is the same as the second.'],
    evidenceRefs: ['cipher'],
    explanation: 'The code is “STATE”. We made this cipher up for the game; it is not a historical one.',
  },
];

const advancedTasks: Task[] = [
  {
    id: 'age', type: 'choice', module: 'analysis', score: 'identification', title: 'How old was he?',
    prompt: 'How old was David Ben-Gurion on the day he declared the state? Use the exact dates.',
    options: [
      { id: 'a61', label: '61' },
      { id: 'a62', label: '62', feedback: 'That is the difference between the years. Had his birthday passed yet that year?' },
      { id: 'a42', label: '42', feedback: 'That is the number of years since he arrived in the country, not his age.' },
    ],
    correct: ['a61'],
    hints: ['You need two full dates: his birthday and the day of the declaration.', '1948 minus 1886 is 62. But in which month was he born?', 'In May 1948 he had not had his birthday that year yet.'],
    evidenceRefs: ['bio', 'declaration'],
    explanation: 'He was born on 16 October 1886. On 14 May 1948 that year’s birthday had not come yet, so he was 61.',
  },
  bioMatch,
  {
    id: 'timeline-adv', type: 'timeline', module: 'timeline', score: 'timeline', title: 'Journey through time: six events',
    prompt: 'Put the events in order from earliest to latest. The dates are not shown here; find them in the evidence.',
    items: [
      { id: 'birth', label: 'David Ben-Gurion was born' },
      { id: 'aliyah', label: 'Ben-Gurion moved to the Land of Israel' },
      { id: 'un', label: 'The UN voted on the partition plan' },
      { id: 'state', label: 'The State of Israel was declared' },
      { id: 'vote', label: 'Israel’s first general election' },
      { id: 'sde', label: 'Ben-Gurion moved to Sde Boker' },
    ],
    order: ['birth', 'aliyah', 'un', 'state', 'vote', 'sde'],
    hints: ['Open the “Event log”. Its entries are mixed up.', 'The UN vote came before the declaration.', 'The election was held when the state already existed, and before the move to Sde Boker.'],
    evidenceRefs: ['events', 'bio'], feedback: 'Write down a year next to each event, then compare.',
    explanation: 'Birth in 1886, arrival in 1906, the UN vote on 29 November 1947, the declaration on 14 May 1948, the election on 25 January 1949 and the move to Sde Boker in December 1953.',
  },
  {
    id: 'principles', type: 'choice', multi: true, module: 'analysis', score: 'reasoning', title: 'What is in the Declaration, and what is not?',
    prompt: 'Choose the three principles that appear in the Declaration of Independence.',
    options: [
      { id: 'equal', label: 'Equal rights for all citizens, whatever their religion, race or sex' },
      { id: 'capital', label: 'Choosing the capital city' },
      { id: 'freedom', label: 'Freedom of religion, conscience, language, education and culture' },
      { id: 'pm', label: 'Appointing Ben-Gurion as Prime Minister' },
      { id: 'holy', label: 'Protecting the holy places of all religions' },
    ],
    correct: ['equal', 'freedom', 'holy'],
    hints: ['Look for principles, not decisions about people or cities.', 'The Declaration does not say which city is the capital.', 'Ben-Gurion signed the Declaration, but it does not state his job.'],
    evidenceRefs: ['declaration'], feedback: 'Some things are true in history but simply not written in this document.',
    explanation: 'The Declaration promises equality, freedom and protection of the holy places. The capital and Ben-Gurion’s job are not in it. Investigators separate what is true from what a document says.',
  },
  declarationFacts,
  {
    id: 'osint-claims', type: 'elimination', module: 'board', score: 'evidence', title: 'OSINT detectives: the claim that survived',
    prompt: 'Four claims came from the internet. Cross-check them with the personal file and the Declaration, and eliminate every claim the evidence contradicts.',
    theories: [
      { id: 'jlm', label: 'The state was declared in Jerusalem.', detail: 'The Declaration says: Tel Aviv.' },
      { id: 'ok', label: 'The state was declared in Tel Aviv on 14 May 1948.', detail: 'Two different sources confirm it.' },
      { id: 'y49', label: 'The state was declared after the 1949 election.', detail: 'The election was held about eight months after the declaration.' },
      { id: 'pres', label: 'Ben-Gurion was the first president.', detail: 'The first president was Chaim Weizmann. Ben-Gurion was Prime Minister.' },
    ],
    keep: 'ok',
    hints: ['Check each claim separately: place, date and job.', 'The place and date are at the end of the Declaration.', 'Only one claim should be left when you finish.'],
    evidenceRefs: ['claims', 'declaration', 'bio', 'events'], feedback: 'Eliminate a claim only if evidence contradicts it. Which evidence did you check?',
    explanation: 'Only one claim fits both the Declaration and the personal file. Comparing sources like this is called cross-checking.',
  },
  osintMatch,
  {
    id: 'exif-adv', type: 'flag', module: 'analysis', score: 'evidence', title: 'Secrets of the picture: what does not fit?',
    prompt: 'The sender claims the picture was taken on the day of the declaration, and the file says 1948 too. Flag the three details that show the claim cannot be true.',
    items: [
      { id: 'title', source: 'EXIF', key: 'ImageDescription', value: 'Tel Aviv street' },
      { id: 'model', source: 'EXIF', key: 'Model', value: 'School Digital Camera 01' },
      { id: 'orientation', source: 'EXIF', key: 'Orientation', value: 'Horizontal' },
      { id: 'modified', source: 'EXIF', key: 'ModifyDate', value: '2026:04:21 09:15:00' },
      { id: 'software', source: 'EXIF', key: 'Software', value: 'Learning Photo Lab' },
    ],
    correct: ['model', 'modified', 'software'],
    hints: ['Ask about each detail: did this exist in 1948?', 'In 1948 people took pictures on film, without computers.', 'One line shows when the file was changed.'],
    evidenceRefs: ['photo-adv', 'photo'], feedback: 'Look for details that could not have existed in 1948.',
    explanation: 'A digital camera, editing software and a 2026 modification date do not fit 1948. Someone wrote a false date in the file. All the data was invented for practice.',
  },
  exifTruth,
  {
    id: 'map', type: 'mapPin', module: 'map', score: 'geo', title: 'First target',
    prompt: 'Riddle: a city by the sea, with a building at 16 Rothschild Boulevard where a state was born. Drop a pin there.',
    target: TEL_AVIV, radiusKm: 15, focus: FOCUS,
    hints: ['In which city was the Declaration signed?', 'Check the address in the “Map of places”.', 'You can type the coordinates instead of tapping the map.'],
    evidenceRefs: ['places', 'declaration'], feedback: 'Zoom in to be precise, or use the coordinates.',
    explanation: 'Tel Aviv. The building was the home of Meir Dizengoff, the first mayor, and later a museum. Today it is Independence Hall.',
  },
  {
    id: 'map-jerusalem', type: 'mapPin', module: 'map', score: 'geo', title: 'Second target',
    prompt: 'Riddle: a city in the hills where the Knesset, Israel’s parliament, meets. Drop a pin there.',
    target: JERUSALEM, radiusKm: 15, focus: FOCUS,
    hints: ['In which city is the Knesset?', 'It is about 55 km south-east of Tel Aviv.', 'The coordinates are in the “Map of places”.'],
    evidenceRefs: ['places'], feedback: 'Zoom in to be precise, or use the coordinates.',
    explanation: 'Jerusalem is Israel’s capital and the home of the Knesset.',
  },
  {
    id: 'map-sde', type: 'mapPin', module: 'map', score: 'geo', title: 'Third target',
    prompt: 'Riddle: a kibbutz in the Negev with a simple hut where a prime minister lived. Drop a pin there.',
    target: SDE_BOKER, radiusKm: 15, focus: FOCUS,
    hints: ['Where did Ben-Gurion move in 1953?', 'It is south of Beersheba.', 'The coordinates are in the “Map of places”.'],
    evidenceRefs: ['places', 'bio'], feedback: 'Zoom in to be precise, or use the coordinates.',
    explanation: 'Sde Boker. Ben-Gurion wanted to set a personal example for settling the Negev.',
  },
  placesMatch,
  {
    id: 'cipher-shift', type: 'choice', module: 'analysis', score: 'evidence', title: 'Find the key',
    prompt: 'The advanced envelope says the shift key is the last digit of the year Ben-Gurion moved to Sde Boker. What is the key?',
    options: [
      { id: 'k3', label: '3' },
      { id: 'k6', label: '6', feedback: 'That is the last digit of the year he arrived, 1906.' },
      { id: 'k8', label: '8', feedback: 'That is the last digit of the year of the declaration, 1948.' },
    ],
    correct: ['k3'],
    hints: ['You only need one digit of the year.', 'The year of the move is in the personal file.', 'He moved in December 1953.'],
    evidenceRefs: ['cipher-adv', 'bio'],
    explanation: 'Ben-Gurion moved to Sde Boker in 1953, so every letter was moved three places forward.',
  },
  {
    id: 'cipher-word', type: 'choice', module: 'analysis', score: 'identification', title: 'Crack the shift cipher',
    prompt: `Decode ${formatCode(encode('FREEDOM', 'en', 3))}. Subtract the key from every number, then turn it into a letter.`,
    options: [
      { id: 'w1', label: 'JUSTICE', feedback: 'Check the first number: after subtracting you get 6. Which letter is 6?' },
      { id: 'w2', label: 'FREEDOM' },
      { id: 'w3', label: 'COUNTRY', feedback: 'Check the first number: after subtracting you get 6. Which letter is 6?' },
      { id: 'w4', label: 'FOREVER', feedback: 'The first letter is right. Go on to the second number: 21 minus 3.' },
    ],
    correct: ['w2'],
    hints: ['Example: 9 minus 3 is 6, and the 6th letter is F.', 'Two numbers in a row are the same, so two letters in a row are the same.', 'The second letter is 21 minus 3, the 18th letter.'],
    evidenceRefs: ['cipher-adv', 'cipher'],
    explanation: 'The word is “FREEDOM”. A shift cipher is an ancient idea, but this code was made up for the game.',
  },
];

const advancedEvidence: Evidence[] = [
  {
    id: 'events', title: 'Event log', kind: 'log', provenance: 'history', summary: 'Entries with dates. The order got mixed up!',
    rows: [
      { time: '25 January 1949', text: 'The first general election in the State of Israel.' },
      { time: '16 October 1886', text: 'David Ben-Gurion was born in Płońsk.' },
      { time: '29 November 1947', text: 'The UN General Assembly voted for the partition plan.' },
      { time: 'December 1953', text: 'Ben-Gurion moved to Sde Boker.' },
      { time: '14 May 1948', text: 'The State of Israel was declared in Tel Aviv.' },
      { time: '1906', text: 'Ben-Gurion moved to the Land of Israel.' },
    ],
  },
  {
    id: 'claims', title: 'Claims from the internet', kind: 'log', provenance: 'demo', summary: 'Four claims with no author. One is right and the others are wrong.',
    rows: [
      { time: 'Claim 1', text: 'The state was declared in Jerusalem.' },
      { time: 'Claim 2', text: 'The state was declared in Tel Aviv on 14 May 1948.' },
      { time: 'Claim 3', text: 'The state was declared after the 1949 election.' },
      { time: 'Claim 4', text: 'Ben-Gurion was the first president.' },
    ],
  },
  {
    id: 'photo-adv', title: 'Suspicious copy of the picture', kind: 'metadata', provenance: 'demo', summary: 'The same picture arrived from another sender, with different EXIF data.',
    fields: [field('t', 'ImageDescription', 'Tel Aviv street'), field('d', 'DateTimeOriginal', '1948:05:14 16:00:00'), field('m', 'Model', 'School Digital Camera 01'), field('o', 'Orientation', 'Horizontal'), field('s', 'Software', 'Learning Photo Lab'), field('md', 'ModifyDate', '2026:04:21 09:15:00')],
    body: ['The data was invented for practice. It shows how easy it is to write a wrong date in a file.'],
  },
  {
    id: 'cipher-adv', title: 'Advanced envelope', kind: 'document', provenance: 'demo', summary: 'A shift cipher: every letter moves forward in the alphabet.',
    body: [
      `The code: ${formatCode(encode('FREEDOM', 'en', 3))}`,
      'The key: the last digit of the year Ben-Gurion moved to Sde Boker.',
      'How to decode: subtract the key from every number and find the letter in the list. If you get 0, go back to the end of the alphabet, to Z.',
      ...keyLines('en'),
    ],
  },
];

export const benGurionMission: Scenario = {
  id: 'ben-gurion-digital-mission',
  caseNumber: 'BG-1948',
  title: 'The Digital Journey to the Founding of Israel',
  location: 'Tel Aviv, Jerusalem and Sde Boker',
  region: 'Asia',
  coords: TEL_AVIV,
  difficulty: 'Rookie',
  categories: ['osint', 'forensics', 'mystery', 'explorer', 'report'],
  parMinutes: 30,
  tagline: 'Seven stops, one evidence file and a historic mission: find out how the State of Israel was founded.',
  coverArt: 'telavivhall',
  certificate: true,
  intro: [
    'Welcome to the investigation room of Ben-Gurion School! You have a special mission: find out how the State of Israel was founded.',
    'You will visit seven stops. At each one you will examine evidence, solve tasks and collect points. At the end you will write a report and get a certificate.',
    'All the codes and pictures are exercises that work only inside this game. You never need to give any personal details, and we never try codes or passwords on real websites.',
  ],
  objectives: [
    'Get to know David Ben-Gurion.',
    'Put historical events in order on the timeline.',
    'Discover what the Declaration of Independence promises.',
    'Check whether a source is reliable.',
    'Understand what picture data reveals, and what it does not.',
    'Find important places on the map.',
    'Crack a secret code.',
  ],
  stations: [
    { id: 's1', title: 'Who was David Ben-Gurion?', guide: 'Hi, I’m Omer! First let’s meet the man our school is named after. Open the personal file and look for the important details.', tasks: ['who', 'age', 'bio-match'] },
    { id: 's2', title: 'Journey through time', guide: 'Great start! Now for some order: what came first and what came later? The years will help you.', tasks: ['timeline', 'timeline-adv'] },
    { id: 's3', title: 'Declaration of Independence', guide: 'This is a very important document. Read slowly and look for what it promises people.', tasks: ['declaration-clue', 'principles', 'declaration-facts'] },
    { id: 's4', title: 'OSINT detectives', guide: 'Not everything online is true. Before believing it, ask: who wrote it, when, and how do they know?', tasks: ['osint', 'osint-claims', 'osint-match'] },
    { id: 's5', title: 'Secrets of the picture', guide: 'Zoom into the picture and look closely. Some things in it did not exist in 1948. Can you find them?', tasks: ['exif', 'exif-adv', 'exif-truth'] },
    { id: 's6', title: 'Mission map', guide: 'Out into the field! The “Map of places” will help you find every target.', tasks: ['map', 'map-jerusalem', 'map-sde', 'places-match'] },
    { id: 's7', title: 'Crack the secret code', guide: 'Last stop! A word is hiding behind the numbers. Work slowly, one letter at a time.', tasks: ['cipher-key', 'cipher-task', 'cipher-shift', 'cipher-word'] },
  ],
  evidence: [
    {
      id: 'bio', title: 'Personal file: David Ben-Gurion', kind: 'document', provenance: 'history', summary: 'The man who declared the state.',
      body: ['David Ben-Gurion was born in the town of Płońsk, then part of the Russian Empire. As a child his family name was Grün.', 'He moved to the Land of Israel in 1906 and became one of the leaders of its Jewish community.', 'On 14 May 1948 he declared the State of Israel, and he was its first Prime Minister.', 'In December 1953 he moved with his wife Paula to a simple hut in Kibbutz Sde Boker in the Negev.'],
      fields: [field('birth', 'Date of birth', '16 October 1886'), field('aliyah', 'Arrived in the country', '1906'), field('declaration', 'Declaration of the state', '14 May 1948'), field('sde', 'Moved to Sde Boker', 'December 1953')],
    },
    {
      id: 'declaration', title: 'Declaration of Independence', kind: 'document', provenance: 'history', summary: 'The main ideas in simple words. Its official name is the Declaration of the Establishment of the State of Israel.',
      body: ['The Declaration announces a Jewish state in the Land of Israel: the State of Israel.', 'It promises equal social and political rights to all citizens, whatever their religion, race or sex.', 'It promises freedom of religion, conscience, language, education and culture, and protection of the holy places of all religions.', 'It says that the state will be open to Jewish immigration.', 'The place and date are at the end, followed by the signatures. David Ben-Gurion is the first name on the list.'],
      fields: [field('date', 'Date', '14 May 1948, 5 Iyar 5708'), field('place', 'Place', 'Tel Aviv'), field('promise', 'Important principle', 'Equal rights for all citizens')],
    },
    {
      id: 'photo', title: 'The mystery picture', kind: 'photo', provenance: 'demo', art: 'telavivhall', summary: 'An illustration used as a practice photo, with invented EXIF data.',
      hotspots: [
        { id: 'scooter', x: 588, y: 440, r: 46, label: 'Electric scooter', detail: 'There were no electric scooters like this in 1948. The picture cannot be from then.' },
        { id: 'camera', x: 192, y: 180, r: 28, label: 'Security camera', detail: 'Cameras like this also came many years after 1948.' },
        { id: 'flags', x: 418, y: 88, r: 40, label: 'Israeli flags', detail: 'A flag can fit many different years, so it does not prove a date.' },
      ],
      body: ['Zoom in and look for things that did not exist in 1948.', 'The picture and its data were made for this game. It is not a historical photograph.'],
      fields: [field('filename', 'File name', 'independence-hall-demo.jpg'), field('date', 'Date taken', '2026-04-20 10:30'), field('device', 'Device', 'School Camera 01'), field('gps', 'Location', 'Tel Aviv'), field('software', 'Software', 'Learning Photo Lab')],
    },
    {
      id: 'sources', title: 'OSINT log: three sources', kind: 'log', provenance: 'demo', summary: 'Three example sources, invented for practice. Which can you trust?',
      rows: [
        { time: 'Source A', text: 'Website of an official archive: a scanned document from 1948, with a date and the publisher’s name.' },
        { time: 'Source B', text: 'Social media post: no author, no link, and a surprising claim.' },
        { time: 'Source C', text: 'Encyclopedia article: written years after the event, and lists the sources it used.' },
      ],
    },
    {
      id: 'places', title: 'Map of places', kind: 'map', provenance: 'history', summary: 'The important places on the journey, with a short explanation of each.',
      fields: [
        field('ta', 'Tel Aviv', 'The State of Israel was declared here.'),
        field('hall', 'Independence Hall', 'The building at 16 Rothschild Boulevard, Tel Aviv, where the ceremony was held. Today it is a museum.'),
        field('jlm', 'Jerusalem', 'Israel’s capital and the home of the Knesset, its parliament.'),
        field('sde', 'Sde Boker', 'A kibbutz in the Negev. Ben-Gurion lived here, and his hut is open to visitors.'),
      ],
      points: [{ ...TEL_AVIV, label: 'Tel Aviv' }, { ...JERUSALEM, label: 'Jerusalem' }, { ...SDE_BOKER, label: 'Sde Boker' }],
      mapZoom: 40,
    },
    {
      id: 'cipher', title: 'Secret code envelope', kind: 'document', provenance: 'demo', summary: 'A note with numbers, and a key that turns them into letters.',
      body: [`The code: ${formatCode(encode('STATE', 'en'))}`, 'The key: every letter has a number, by its place in the alphabet.', ...keyLines('en')],
    },
    {
      id: 'refs', title: 'For teachers and the curious: where is this from?', kind: 'log', provenance: 'sources', summary: 'The real sources used to check the facts in the game.',
      rows: [
        { time: 'Declaration text', text: 'Hebrew Wikisource, from Official Gazette no. 1: he.wikisource.org' },
        { time: 'Ben-Gurion’s life', text: 'en.wikipedia.org/wiki/David_Ben-Gurion' },
        { time: 'Independence Hall', text: 'jewishvirtuallibrary.org/independence-hall' },
        { time: 'Sde Boker', text: 'Council for Conservation of Heritage Sites: shimur.org/sites/ben-gurions-hut-sde-boker' },
        { time: 'UN vote', text: 'en.wikipedia.org/wiki/United_Nations_Partition_Plan_for_Palestine' },
        { time: '1949 election', text: 'en.wikipedia.org/wiki/1949_Israeli_Constituent_Assembly_election' },
      ],
    },
  ],
  tasks: youngTasks,
  report: {
    prompt: 'What did we learn on the journey? Choose the conclusion the evidence supports.',
    options: [
      { id: 'a', label: 'Ben-Gurion declared the state in Tel Aviv in 1948, the Declaration promises equality, and a good investigator checks every source.' },
      { id: 'b', label: 'If a picture has a date and a place, it is always real.' },
      { id: 'c', label: 'You can believe any message, even if you do not know who wrote it.' },
    ],
    correct: 'a', requiredEvidence: ['bio', 'declaration', 'sources'], acceptableEvidence: ['photo', 'places', 'cipher', 'refs'],
    explanation: 'The personal file and the Declaration tell us what happened, and the source log teaches us how to check it. That is how a conclusion is built: facts, evidence and comparison.',
  },
  levels: [
    { id: 'young', label: 'Young investigators', ages: 'Ages 8–10', description: 'Short instructions, easy puzzles and clear hints.' },
    {
      id: 'advanced', label: 'Advanced investigators', ages: 'Ages 11–13', description: 'Cross-checking sources, analysing metadata and a harder cipher.',
      parMinutes: 35, difficulty: 'Agent', tasks: advancedTasks, extraEvidence: advancedEvidence,
      report: {
        prompt: 'Choose the conclusion in which every part is supported by evidence.',
        options: [
          { id: 'a', label: 'The state was declared in Tel Aviv on 14 May 1948. Both the Declaration and the personal file confirm it, while a date written in a picture file needs more checking.' },
          { id: 'b', label: 'The state was declared on 14 May 1948, and the suspicious picture proves it because that date is written in it.' },
          { id: 'c', label: 'The Declaration made Jerusalem the capital and appointed Ben-Gurion as Prime Minister.' },
        ],
        correct: 'a', requiredEvidence: ['bio', 'declaration', 'photo-adv'], acceptableEvidence: ['photo', 'sources', 'events', 'claims', 'places', 'refs'],
        explanation: 'In conclusion B the date is right but the proof is bad: the picture’s data was faked. Conclusion C credits the Declaration with things it does not say. Only conclusion A rests on two sources that confirm each other.',
      },
    },
  ],
  epilogue: 'Well done, investigators! You found out how the state was founded, and you learned to check, compare and think before reaching a conclusion.',
};
