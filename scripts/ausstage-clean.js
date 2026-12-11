// Cleaning rules for AusStage musical records (run in the browser on the
// search results collected from ausstage.edu.au; see the "Behind the data"
// section of the tour story). Input rows: {id, name, venue, date}.

export const METRO = {
  SYD: { state: 'NSW', places: ['Sydney','Haymarket','Darlinghurst','Moore Park','Parramatta','Frenchs Forest','Newtown','Camperdown','Chippendale','Kensington','Surry Hills','Enmore','Pyrmont','Glebe','Killara','Castle Hill','Kirribilli','Kings Cross','Chatswood','Kogarah','Woolloomooloo','Paddington','North Sydney','Cammeray','Gymea','Lakemba','Riverwood','Bondi Beach','Bankstown','Rockdale','Milsons Point','Potts Point','Erskineville','Concord','Eveleigh','Leichhardt','Leichardt','Casula','Campbelltown','Bossley Park','Menai','Hornsby','Wentworthville','Mount Pritchard','Rooty Hill','Dee Why','Sutherland','Ultimo','Marrickville','The Domain','Walsh Bay','Balmain','Petersham','Liverpool','Dawes Point','Redfern','Kingsford','Roselands','North Ryde','Merrylands','Brookvale','Penrith'] },
  MEL: { state: 'VIC', places: ['Melbourne','Southbank','North Fitzroy','Carlton','Clayton','South Melbourne','South Yarra','Prahran','Collingwood','Clifton Hill','West Melbourne','The University of Melbourne (Parkville)','St Kilda','Brunswick','East Melbourne','Abbotsford','Caulfield','Pakenham','Frankston','Moonee Ponds','Ringwood','Werribee','Kew','Fitzroy','Nunawading','Williamstown','Preston','Dandenong','North Melbourne','Carlton South','Moorabbin','Ringwood East','Ascot Vale','Footscray','Oakleigh','Docklands','Hawthorn','South Morang','Burwood','Altona','Lilydale','Parkville','Healesville','Warburton'] },
  BNE: { state: 'QLD', places: ['Brisbane','South Brisbane','Woolloongabba','West End','South Bank','St Lucia','Bowen Hills','Milton','New Farm','Kelvin Grove','Fortitude Valley','Cleveland','Ipswich','Redcliffe','Logan Central','Buranda','Boondall','Chermside'] },
  PER: { state: 'WA', places: ['Perth','Crawley','Subiaco','Rivervale','Northbridge','Sorrento','North Perth','Burswood','Leederville','Thornlie','Kwinana','Mount Claremont','Parmelia'] },
  ADL: { state: 'SA', places: ['Adelaide','The University of Adelaide','Goodwood','Thebarton','Norwood','Hilton','Hindmarsh','Daw Park','Netley','Golden Grove','Elizabeth','Noarlunga','Port Adelaide','Pt Noarlunga','Oaklands Park','Noarlunga Centre','Parkside','Angle Park','Gilberton','Evanston Park','Evanston South','Bowden','Prospect'] },
  CBR: { state: 'ACT', places: ['Canberra','Acton','Civic Square','Mitchell','Tuggeranong','Barton','Ainslie','Deakin','Belconnen','Forrest','Bruce','Phillip','Mawson','Parkes','Yarralumla','Wanniassa','Queanbeyan'] },
  HBA: { state: 'TAS', places: ['Hobart','Glenorchy','Sandy Bay','Glebe','Mount Nelson','Howrah'] },
  DRW: { state: 'NT', places: ['Darwin','Darwin City','Fannie Bay','Parramatta Park'] },
};
const STATES = ['NSW','VIC','QLD','WA','SA','ACT','TAS','NT'];

// Venue strings look like "Name (years), Suburb, STATE"
export function cityOf(venue) {
  const parts = venue.split(',').map((s) => s.trim());
  const state = parts.at(-1);
  const suburb = parts.at(-2) || '';
  if (!STATES.includes(state)) return null; // overseas or unknown
  for (const [code, m] of Object.entries(METRO)) {
    if (m.state === state && m.places.includes(suburb)) return code;
  }
  if (state === 'QLD' && suburb === 'Parramatta Park') return 'REG-QLD';
  return 'REG-' + state;
}

const NOT_A_MUSICAL = /concert|recital|midday music|bennelong|programme|ensemble|gala|musical bang bang|revue|sing-a-long|in conversation|master ?class|synergy|seymour group|cabaret|on ice|live!|ice tour|dorothy the dinosaur|wiggles|sesame street|scooby|dora live|\bworkshop\b|evening with|night on broadway|from broadway|beyond the barricade|the music of/i;
const CANCELLED = /\[(cancelled|abandoned)\]/i;

export function normaliseTitle(name) {
  return name
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\[.*?\]/g, '')
    .split(/:| - | – /)[0]
    .toLowerCase()
    .replace(/^(disney's|the)\s+/, '')
    .replace(/\b(the )?musical\b/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function classify(name) {
  if (CANCELLED.test(name)) return 'cancelled';
  if (NOT_A_MUSICAL.test(name)) return 'not-a-musical';
  return 'keep';
}
