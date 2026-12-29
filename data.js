// Everything you might want to edit lives here.

// Add future gigs like: { date: '2027-02-14', city: 'Mumbai', venue: 'Venue name' }
// Past ones hide themselves. While the list is empty, the page says nothing is announced.
window.UPCOMING = [];

// Your own copy of RED (full song or instrumental). Put the file in place, then set this to 'audio/red.mp3'.
window.OWN_RED = '';

// Chef's Special: what plays, in order, once the intro ends. Reorder or swap freely using the names in VIDEOS below.
// Songs that already have a record on the History page are left out, except RED. Loud first, TT into SHUTDOWN, slow ones last.
window.MENU = ['luka', 'red', 'champions', 'namastute', 'elevenk', 'asalg', 'madira', 'tourshit', 'hola', 'akatsuki', 'tt', 'shutdown', 'buredin', 'rkr'];

// Seconds to skip at the start of a video. RED opens with a skit; the music itself comes in at 0:54.
// The TT video holds both diss tracks, SHUTDOWN first; TT begins at 1:56.
window.STARTS = { red: 54, tt: 116 };

// Uploads that are just the square cover with black bars: the stage screen carries the artwork out to its full width.
window.SQUARE = ['anthem', 'royalty', 'luka', 'asalg', 'swah', 'gourmet', 'akatsuki', 'bajenge', 'mehenga', 'madira', 'shutdown', 'champions'];

// Official YouTube uploads used for full-length playback.
window.VIDEOS = {
  red: 'XCIYHCXQoxQ', anthem: 'WP0HVK9Kj7c', royalty: 'YPGImEVcRXs', shaktimaan: 'ZEN3KMdIVZM', nanchaku: 'VjJtH7xM8G4', namastute: 'BAr-KBVnhfY', nayaab: 'blJQvjUfDdg',
  lunch: 'qVcHlaFZf6A', elevenk: 'VEQ-XJWiQMM', rkr: 'mGwz92koI6o', luka: '9mH-57TvCGo', asalg: 'imaDr8QausY', swah: 'Ky-QenzQD6U', pancake: 'H6H39VUGYYw', buzz: 'EtRDi6HhCfg',
  gourmet: 'xe7JzRgpy7M', buredin: 'YlGTkStN5dw', noenema: '_R_A4NYXapY', akatsuki: '5Jmhm3LoKao', chalo: 'Y-hO1jT7FOg', hola: 'De9VIp37CjY', bajenge: 'C5pbk6etTBw', kodak: 'Ecs-foVS74Q',
  bhussi: 'HP_PCp0X91Q', guddi: '-ZkvBj7lmsQ', holi: '5QFL3JzEgrc', mehenga: 'Te0VVDn-tpQ', shaayar: 'rhPDRGjw7XU', good: 'cvyMQMcisqg', sanki: '7f6IslT4qDA', jama: 'xiLgwcZuwuI',
  sensitive: '02OPySK0jsA', mudda: 'ctJmboUzD9o', kuch: '5HuiDJeSjvw', bazaar: '4jkYZMnDTEE',
  madira: 'CgK2iGxNy7M', tt: 'vgpH9go537Q', shutdown: '57BIO_XLTPk', champions: 'WGlu7qJCOIk', tourshit: 't_QZPzg-kTE'
};

window.CHAPTERS = [
  { y: 2015, h: 'Two strangers at a rap battle', k: 'anthem', logo: 1,
    p: 'Spit Dope Inc. runs underground battles at Deer Park in Hauz Khas Village, organised by MC Kode and Encore ABJ. Calm turns up and freestyles. Encore ABJ notices. They become a duo, named after slang Calm’s brother used for giving something everything you’ve got.' },
  { y: 2017, h: 'The first record', k: 'royalty',
    p: '“Seedhe Maut Anthem” arrives in May, followed days later by 2 Ka Pahada, produced by Sez on the Beat. The same year they sign with Azadi Records, next to fellow Spit Dope regular Prabh Deep.' },
  { y: 2018, h: 'Calm switches to Hindi, and it clicks', k: 'shaktimaan',
    p: 'Calm had been writing in English. “Class-Sikh Maut, Vol. II” with Prabh Deep changes that. “Shaktimaan” lands in August, and on 28 December the debut album Bayaan comes out to critical acclaim.' },
  { y: 2021, h: 'न, and “Nanchaku” goes off', k: 'nanchaku',
    p: 'After two years of singles, the mixtape न brings the commercial breakthrough: “Nanchaku” with MC STAN. It also has “No Enema” with UK veterans Foreign Beggars. YouTube picks them for its Foundry class of 2021.' },
  { y: 2022, h: 'Nayaab, the slow-cooked one', k: 'nayaab',
    p: 'Two years in the making with Sez on the Beat. Rolling Stone India puts it among the 15 best Indian albums of the year, and “Anaadi” wins best music video at the Radio City Freedom Awards.' },
  { y: 2023, h: 'Thirty tracks for lunch', k: 'lunch',
    p: 'Lunch Break is the crossover: KR$NA, Badshah, Raga, Faris Shafi, Sonnyjim and more on one mixtape. Mint names it one of the ten best albums of 2023. It is also their last project with Azadi.' },
  { y: 2024, h: 'Independent, and RED', k: 'red',
    p: 'They start their own label, DL91. Two linked EPs follow, Shakti in August and Kshama in December, named after a Ramdhari Singh Dinkar poem. Kshama gives us RED, produced by Hisab. In between comes the summer of diss tracks with SOS.' },
  { y: 2025, h: 'Ten years in, a tour of their own', k: 'pancake',
    p: 'DL91 FM packs 30 tracks and the whole label roster into a radio-show album. They play Glastonbury in June, then spend November and December taking SMX around India. The Dehradun date is cancelled after objections from the Bajrang Dal.' },
  { y: 2026, h: 'The world tour year', k: 'buzz',
    p: 'SMX goes global from Singapore onwards. Don’t Try This At Home, a joint EP with KR$NA, drops on 20 November. December has two more: a guest spot at Fred again..’s Gurugram show, and a Rolling Loud India debut.' }
];

window.SHOWS = [
  { d: 'June 2025', n: 'Glastonbury', v: 'Worthy Farm, UK', t: 'The biggest event yet: a Delhi rap set at a festival of about 200,000 people.', big: 1 },
  { d: '13 Dec 2026', n: 'Rolling Loud India', v: 'Loud Park, Navi Mumbai', t: 'Their Rolling Loud debut, closing the community stage on day two.' },
  { d: '27 Dec 2025', n: 'SMX tour finale', v: 'Gurugram, Delhi NCR', t: 'Home crowd, last night of the ten-year tour.' },
  { d: '3 Sep 2026', n: 'KOKO', v: 'London, UK', t: 'The London stop on the first world tour.' },
  { d: '23 Nov 2024', n: 'Wireless Festival', v: 'Etihad Park, Abu Dhabi', t: 'On the bill for the Middle East edition.' }
];

window.CITIES = [
  { c: 'Mumbai', n: 6, v: 'SAUCE at Bayview Lawns, YouTube Fanfest, R City, NESCO, Jio World Convention Centre, Loud Park' },
  { c: 'Delhi NCR', n: 5, v: 'CyberHub, Talkatora Indoor Stadium, IGI Airport, SMX finale in Gurugram, NSIC Grounds' },
  { c: 'London', n: 3, v: 'XOYO, Scala, KOKO' },
  { c: 'Bengaluru', n: 3, v: 'Forum South, Phoenix Marketcity, Sunburn Union' },
  { c: 'Manchester', n: 2, v: 'The Deaf Institute, The Blues Kitchen' },
  { c: 'Birmingham', n: 2, v: 'Mama Roux’s, O2 Academy' }
];

// name, latitude, longitude, label side on the map (l/r/none)
window.STOPS = [
  ['Singapore', 1.35, 103.8, 'r'], ['Melbourne', -37.8, 145, 'l'], ['Sydney', -33.9, 151.2, 'r'], ['Brisbane', -27.5, 153, 'r'], ['Perth', -31.95, 115.9, 'l'],
  ['Paris', 48.9, 2.35], ['Amsterdam', 52.4, 4.9], ['Frankfurt', 50.1, 8.7, 'r'], ['Edinburgh', 55.95, -3.2], ['Dublin', 53.35, -6.3, 'l'], ['Manchester', 53.5, -2.2], ['Birmingham', 52.5, -1.9], ['London', 51.5, -0.1],
  ['Philadelphia', 39.95, -75.2], ['New York', 40.7, -74, 'r'], ['Toronto', 43.65, -79.4], ['Chicago', 41.9, -87.6, 'l'], ['Vancouver', 49.3, -123.1, 'l'], ['Seattle', 47.6, -122.3], ['San Francisco', 37.8, -122.4], ['Los Angeles', 34, -118.2, 'l']
];

window.COLLABS = [
  { n: 'KR$NA', k: 'buzz', t: 'From “Khatta Flow” and “Hola Amigo” to a full joint EP, Don’t Try This At Home, in 2026.' },
  { n: 'MC STAN', k: 'nanchaku', t: 'Pune meets Delhi on “Nanchaku”, the song that opened the door in 2021.' },
  { n: 'Raftaar', k: 'gourmet', t: '“Gourmet Shit!”, on the same EP as RED.' },
  { n: 'Badshah', k: 'swah', t: '“Swah!” on Lunch Break, “Moon Comes Up” on Kshama, and “Bajenge” on his own album.' },
  { n: 'Mick Jenkins', k: 'buredin', t: 'The Chicago rapper joins “Bure Din” in June 2024.' },
  { n: 'Faris Shafi & Talal Qureshi', k: 'asalg', t: '“Asal G”, a link-up across the border on Lunch Break.' },
  { n: 'Foreign Beggars', k: 'noenema', t: 'UK hip-hop veterans on “No Enema”, back in January 2021.' },
  { n: 'Raga', k: 'akatsuki', t: '“Akatsuki” brings two Delhi camps together. They ran it back twice on his 2026 album, No Formula.' }
];

window.FEATURES = ['chalo','hola','bajenge','kodak','bhussi','holi','guddi','sensitive','mehenga','shaayar','good','sanki','jama','mudda','kuch','bazaar'];

window.ORBIT = ['red','nanchaku','namastute','elevenk','rkr','shaktimaan','luka','hola','pancake','buzz'];
