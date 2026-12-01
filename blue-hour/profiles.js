// Local staging fixtures. Placement and profile identity have separate lifecycles.
export const wallRevision = 'blue-hour-mixed-v1';
export const geometry = [
  [-198, 312, 187, 237, .48, 16],
  [-159, 649, 151, 195, .58, 11],
  [1690, 686, 227, 151, .64, 8],
  [351, 91, 229, 158, .22, 34],
  [76, 253, 310, 252, .24, 39],
  [1244, 151, 151, 422, .28, 24],
  [1268, 136, 126, 441, .31, 25],
  [1409, 97, 216, 245, .23, 28],
  [64, 709, 258, 198, .49, 28],
  [244, 339, 121, 149, .35, 13],
  [53, 380, 146, 297, .49, 14],
  [121, 76, 217, 248, .55, 29],
  [370, 110, 183, 143, .39, 27],
  [594, 95, 242, 163, .4, 40],
  [863, 98, 215, 193, .36, 31],
  [1424, 126, 188, 207, .42, 31],
  [1594, 286, 217, 194, .36, 28],
  [1619, 519, 155, 207, .39, 10],
  [1395, 349, 194, 192, .57, 18],
  [734, 291, 244, 247, .55, 27],
  [374, 271, 314, 251, .85, 27],
  [175, 489, 185, 225, .76, 15],
  [402, 556, 141, 170, .56, 7],
  [574, 560, 239, 149, .53, 10],
  [826, 556, 184, 163, .52, 10],
  [340, 737, 357, 186, .59, 7],
  [714, 735, 222, 198, .51, 14],
  [969, 659, 206, 224, .82, 2],
  [1209, 668, 172, 210, .37, 12],
  [1393, 566, 223, 323, .69, 19],
  [1023, 169, 337, 471, 1.05, 42]
];

export const assignments = [
  "jo-vale", "pia-north", "sol-meyer", "ira-moss",
  "oli-moon", "liv-dove", "remi-park", "lou-bell",
  null, "ari-bloom", "kit-arden", "ren-march",
  "kai-finch", "sam-wynn", "noa-reed", "drew-lane",
  "jules-linn", "alex-rowan", "ellis-hart", "toni-dale",
  "jakub", "aya", "lee-west", "max-lake",
  null, "dani-grey", "casey-ford", "luca",
  "morgan-rain", "ash-ellis", "rin"
];

const records = [
  ["jo-vale","Jo Vale","Art direction","","creative","portrait-01"],
  ["pia-north","Pia North","Book design","","creative","portrait-02"],
  ["sol-meyer","Sol Meyer","Photography","","creator","portrait-03"],
  ["ira-moss","Ira Moss","Creative coding","","creative","portrait-04"],
  ["oli-moon","Oli Moon","Typeface design","","creative","portrait-05"],
  ["liv-dove","Liv Dove","Ceramics","","creator","portrait-06"],
  ["remi-park","Remi Park","Printmaking","","creator","portrait-07"],
  ["lou-bell","Lou Bell","Set design","","creative","portrait-08"],
  ["ari-bloom","Ari Bloom","Film editing","","creator","portrait-09"],
  ["kit-arden","Kit Arden","Illustration","","creator","portrait-10"],
  ["ren-march","Ren March","Interaction design","","creative","portrait-11"],
  ["kai-finch","Kai Finch","Photography","","creator","portrait-12"],
  ["sam-wynn","Sam Wynn","Sound design","","creative","portrait-13"],
  ["noa-reed","Noa Reed","Art direction","","creative","portrait-14"],
  ["drew-lane","Drew Lane","Motion design","","creative","portrait-15"],
  ["jules-linn","Jules Linn","Web design","","creative","portrait-16"],
  ["alex-rowan","Alex Rowan","Independent publishing","","creative","portrait-17"],
  ["ellis-hart","Ellis Hart","Film","","creator","portrait-18"],
  ["toni-dale","Toni Dale","Type design","","creative","portrait-19"],
  ["lee-west","Lee West","Creative direction","","creative","portrait-20"],
  ["max-lake","Max Lake","Textile design","","creative","portrait-21"],
  ["dani-grey","Dani Grey","Architecture","","creative","portrait-22"],
  ["casey-ford","Casey Ford","Animation","","creative","portrait-23"],
  ["morgan-rain","Morgan Rain","Portraiture","","creator","portrait-24"],
  ["ash-ellis","Ash Ellis","Graphic design","","creative","portrait-25"],
  ["jakub","Jakub Orlowski","Photographer","Warsaw","creator","jakub-near"],
  ["aya","Aya Moreno","Filmmaker","London","creator","aya"],
  ["luca","Luca Perrin","Artist","Marseille","creator","luca"],
  ["rin","Rin K.","Photographer / Textile / Installation","","creator","rin-face"]
];
export const profiles = new Map(records.map(([id, name, discipline, city, type, media]) =>
  [id, {id, name, discipline, city, type, media}]));

// Only bundled, reviewed media references can resolve to an image URL.
const mediaFiles = new Map([
  ...Array.from({length: 25}, (_, i) => {
    const key = 'portrait-' + String(i + 1).padStart(2, '0');
    return [key, key + '.jpg'];
  }),
  ['jakub-near', 'jakub-near.jpg'], ['aya', 'aya.png'],
  ['luca', 'luca.png'], ['rin-face', 'rin-face.png'],
]);
export function portraitUrl(key) {
  const file = mediaFiles.get(key);
  return file ? new URL('./assets/' + file, import.meta.url).href : null;
}

export const channel = index => 'CAM ' + String(index + 1).padStart(2, '0');

export const legacyProfiles = [
{id:'mara-sol',name:'Mara Sol',role:'Photographer & storyteller',city:'Berlin',type:'creator',bio:'A photographer drawn to the in-between: honest portraits, familiar places and the small details that make a story feel real.',tags:['Photography','Culture','Editorial']},
{id:'jules-kim',name:'Jules Kim',role:'Creative director',city:'London',type:'creative',bio:'Building thoughtful visual worlds with independent teams, from first idea to the final frame.',tags:['Creative direction','Art direction','Campaigns']},
{id:'amara-okafor',name:'Amara Okafor',role:'Performer & maker',city:'Amsterdam',type:'talent',bio:'A multidisciplinary performer exploring movement, identity and the joy of showing up as yourself.',tags:['Performance','Movement','Film']},
{id:'noah-reyes',name:'Noah Reyes',role:'Filmmaker',city:'Mexico City',type:'creator',bio:'Making films with warmth, texture and a curiosity for the people on the other side of the lens.',tags:['Film','Documentary','Culture']},
{id:'sasha-vale',name:'Sasha Vale',role:'Stylist & art director',city:'Copenhagen',type:'creative',bio:'A visual collaborator with a love of expressive objects, unexpected colour and stories with a point of view.',tags:['Styling','Art direction','Fashion']},
{id:'inez-laurent',name:'Inez Laurent',role:'Voice & on-camera talent',city:'Paris',type:'talent',bio:'A voice and presence for stories that feel personal, playful and a little bit unexpected.',tags:['Voice','On camera','Storytelling']}];

