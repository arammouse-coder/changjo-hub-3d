// 10차 생성 작업표 — 3D 캡처를 자리 · 구도의 유일한 기준으로, 마감은 finish-r16.json 한 곳의 문장으로
// node tools/mk-r16.mjs → work/rev1212/fix-r16.json (wave 1 = 구역 기준 장면, wave 2 = 다른 앵글: 기준 장면 결과를 참고로 붙임)
import fs from 'node:fs';
const F = JSON.parse(fs.readFileSync('work/rev1212/finish-r16.json', 'utf8'));
const IMG = (id, r = 'r16') => `generated/rev1212/img/${id}_nano-banana-3_${r}.png`;
const HECHI = 'generated/rev1212/ref/hechi-official.png', FRIENDS = 'generated/rev1212/ref/friends-official.png', CEIL = 'work/rev1212/loved/ref-ceiling.png';
const LOVED = 'work/rev1212/loved/f1-curation-loved.jpg';

// id: [wave, 기준 그림, 마감 열쇠, 장면 문장, 캐릭터]
const S = {
 "f1_ext": [
  1,
  "r15:f1_reading",
  "showShelf windowSeat walnut barCanopy barRed nicheWall nicheLight",
  "From the plain pale INDOOR lobby through clean clear glass into the library: double-sided amber bookcases alternating with an oak portal window seat, the glowing content bar behind. Everything seen through glass here is the INDOOR lobby of the same building: plain pale floor, flat white ceiling with light panels, plain walls and columns; no trees, no daylight, no street."
 ],
 "f1_new3": [
  1,
  "r15:f1_barfront",
  "facadeRibs facadeDoor facadeSign facadeWindow",
  "The new entrance facade of the library seen straight on from the plain INDOOR lobby: one bold red front that hooks people like a good restaurant, but what is served in the window is books. There is NO text anywhere. Left: plain glazing into the library. Right: the plain white wall with an ordinary door. The plain lobby floor and ceiling stay exactly as simple as in Image 1."
 ],
 "f1_entry": [
  1,
  "r15:f1_curation",
  "nicheWall nicheRing nicheLight doorNiche globeLamp tableau amberFamily",
  "Inside the entrance hall looking back to the doors: one continuous tan panel wall with round back-lit niches, two low convex glass showcases at left, the double doors framed as the biggest niche, two round niches right of them, at right the shop-window tableau in front of the glass. No text. Everything seen through glass here is the INDOOR lobby of the same building: plain pale floor, flat white ceiling with light panels, plain walls; no trees, no daylight."
 ],
 "f1_curation": [
  1,
  "r15:f1_entry",
  "nicheWall nicheRing nicheLight globeLamp amberFamily",
  "The tan panel wall with round back-lit niches, one book or object per niche, and the low convex glass showcase in front. Flush doors disappear in the same panelling."
 ],
 "f1_digital": [
  2,
  "f1_entry",
  "nicheWall nicheRing nicheLight specialsDrum barCanopy barRed amberFamily",
  "Hall of digital and art books: ring tables on thin legs, each with three upright portrait screens, art-book lecterns, the bar in the distance."
 ],
 "f1_hall_w": [
  2,
  "f1_entry",
  "nicheWall nicheRing nicheLight specialsDrum specialsTop barCanopy amberFamily film",
  "The hall looking west: the \"Today's Special\" column with its ring of tilted book trays at left, the big ring table with an upright portrait screen, a second one behind, tan niche wall with art-book lecterns at right, far behind the stair window with transparent coloured film."
 ],
 "f1_table": [
  2,
  "f1_stair",
  "amberFamily globeLamp meshGuard oakBench film",
  "The tilted galvanised-steel book tables with art books face up, at left the low oak bookcase with its attached leather bench in front of the mesh guard, coloured film on the stair window behind it, a thin halo ring light above, ring table with screens and the niche wall at right."
 ],
 "f1_bar_diag": [
  2,
  "f1_bar",
  "specialsDrum specialsTop newRack barFront barRed barCanopy barBack globeLamp amberFamily film",
  "The \"Today's Special\" column with its tilted ring of face-up books and projecting lightboxes in front, the book rack, and the bar behind."
 ],
 "f1_bar": [
  1,
  "r15:f1_barfront",
  "barFront barTop barRed barStool barCanopy barBack globeLamp skyShelf",
  "The long content bar seen from its rounded east end. Cinema-marquee lightbox canopy: the grid of thin black lines and the few words sit in exactly the cells shown in Image 1."
 ],
 "f1_barfront": [
  2,
  "f1_bar",
  "barFront barTop barRed barStool barCanopy barBack globeLamp",
  "Wide front view of the bar counter: orange menu lightboxes, glass cloches with a book inside, service bell, row of red stools."
 ],
 "f1_tables": [
  2,
  "f1_reading",
  "oak terrazzoLeg chair skyShelf amberFamily lounger barFront barRed barCanopy",
  "Four-seat reading tables in the middle hall with small mint cone table lamps, reserved lounger bays at the west window. This is an UPPER floor: the outside glass looks out at the level of tree crowns, with a plain pale low parapet only where Image 1 shows it; no pavement or tree trunks next to the glass."
 ],
 "f1_new2": [
  2,
  "f1_reading",
  "skyShelf walnut coneLamp oak terrazzoLeg barFront barRed barCanopy globeLamp",
  "Between two powder-blue bookcases towards the bar: face-out covers on the blue shelves, the round dark-walnut book tree around the column with small red cone lamps on top, the steel bar with its red band and cream canopy behind, at right the curved oak ring table with tall thin white-shade lamps."
 ],
 "f1_reserved": [
  1,
  "r15:f1_bar",
  "amberFamily lounger oak skyShelf",
  "The reserved bays along the west window: pairs of low wave-shaped camel loungers with a small oak box and an amber mushroom lamp between them, separated by the amber-fin bookcases. This is an UPPER floor: the outside glass looks out at the level of tree crowns, with a plain pale low parapet only where Image 1 shows it; no pavement or tree trunks next to the glass."
 ],
 "f1_winrow": [
  2,
  "f1_reading",
  "armchair walnut oak terrazzoLeg chair skyShelf",
  "Window seats along the south glazing: low bookshelf ledge, caramel armchairs around small round tables, tall walnut dividers, stools. This is an UPPER floor: the outside glass looks out at the level of tree crowns, with a plain pale low parapet only where Image 1 shows it; no pavement or tree trunks next to the glass. Where Image 1 shows a ceiling with light panels beyond glass it is the indoor lobby: no trees there."
 ],
 "f1_window": [
  2,
  "f1_reading",
  "armchair walnut oak terrazzoLeg chair skyShelf",
  "The oak ring table with curved benches around the SQUARE white column, tall thin lamps with white cone shades standing on it, four-seat tables and window lounge around. This is an UPPER floor: the outside glass looks out at the level of tree crowns, with a plain pale low parapet only where Image 1 shows it; no pavement or tree trunks next to the glass."
 ],
 "f1_new1": [
  2,
  "f1_reading",
  "walnut armchair showShelf windowSeat coneLamp oak terrazzoLeg chair",
  "The round walnut book tree with its tan tufted ring bench, behind it along the glass the amber bookcases and the oak portal window seat with two facing caramel leather seats. Everything seen through glass here is the INDOOR lobby of the same building: plain pale floor, flat white ceiling with light panels, plain walls and columns; no trees, no daylight, no street."
 ],
 "f1_reading": [
  1,
  "r15:f1_window",
  "walnut armchair showShelf windowSeat coneLamp terrazzoLeg oak chair skyShelf",
  "Reading aisle with round walnut book trees wrapped around SQUARE columns with a tan bench; amber bookcases and oak portal window seats along the glass. Everything seen through glass here is the INDOOR lobby of the same building: plain pale floor, flat white ceiling with light panels, plain walls and columns; no trees, no daylight, no street."
 ],
 "f1_stair": [
  1,
  "r15:f1_table",
  "amberFamily meshGuard oakBench globeLamp film lines",
  "The stair opening to the lower floor: the low oak bookcase with face-out art books in front of the dark wire-mesh guard; the guard opens to the descending stair and the coloured directional floor bands begin only at the first stair tread; the hall floor in front is completely plain. Beyond, one continuous glass wall with transparent coloured film per bay and trees outside rising from the plaza below. At the left the thin galvanised-steel book table; at the right edge the amber bookcase."
 ],
 "f1_stair_light": [
  2,
  "f1_stair",
  "meshGuard film lines",
  "Inside the stairwell: the tall window wall with one transparent film colour per bay, sunlight throwing soft patches of the same colours on landings and walls, the coloured directional floor bands running down landings, treads and risers, dark steel mesh railings."
 ],
 "b1_stair_up": [
  2,
  "f1_stair",
  "meshStair film lines",
  "Looking up the stair from the lower floor: the coloured directional bands flow down the treads and risers and end in three arrowheads just after the last step, the rest of the floor is plain; coloured light from the filmed window wall, dark steel mesh railings."
 ],
 "b1_north": [
  1,
  "ref:work/rev1212/loved/ref-b1-tiershelf-a.png",
  "tierShelf twinLamp waveShelf carpet bigCushion bookWall terra meshStair nook",
  "North aisle: the long curved walnut tiered face-out shelf with black twin-globe lamps, the wave benches and round carpet, the stair at the end."
 ],
 "b1_hall": [
  2,
  "b1_north",
  "tunnel rings carpet waveShelf bigCushion bookWall puzzle tierShelf twinLamp nook pendant meshStair terra film lines",
  "The lounge: round cream carpet with big floor cushions hugged by three wave-backed walnut bench-shelves; behind it the single long barrel-vaulted tunnel clad in reddish-brown walnut with its row of round coloured-ring holes; the dense walnut book wall; opal globe pendants. Beyond the glass is the plain white INDOOR corridor: no trees, no daylight. Flat Hechi, Moo or Hou boards are glimpsed exactly where Image 1 shows them. In the background the steel stair carries its painted colour bands and the stair windows have yellow and orange film, as in Image 1.",
  "I"
 ],
 "b1_arrive": [
  2,
  "b1_north",
  "tunnel rings waveShelf carpet bigCushion nook pendant tierShelf twinLamp",
  "First view from the stair: the mustard reading rug with two moon rockers, the round carpet island with wave benches, the walnut tunnel behind it. Beyond the glass is the plain white INDOOR corridor: no trees, no daylight. Flat character boards only exactly where Image 1 shows them.",
  "I"
 ],
 "b1_tunnel_in": [
  2,
  "b1_north",
  "tunnel rings cobalt carpet",
  "Inside the long tunnel, tall enough to walk in: reddish-brown walnut side walls, cream-painted barrel vault, the real square corridor windows on one side, the round coloured holes to the lounge on the other. Beyond the glass is the plain white INDOOR corridor: no trees, no daylight. Flat character boards only exactly where Image 1 shows them.",
  "I"
 ],
 "b1_door": [
  2,
  "b1_north",
  "bookWall puzzle houWindow",
  "The dense walnut book wall; in its door-sized middle leaf four square picture books that can be turned like dials. Beyond the glass is the plain white INDOOR corridor: no trees, no daylight.",
  "I"
 ],
 "b1_door_open": [
  3,
  "b1_door",
  "bookWall puzzle haechiPlatform maple tomato",
  "The same wall with its secret door open: the leaf carrying the puzzle books has swung on brass hinges INTO the room behind; inside, the seated Hechi on its low platform. The room behind has a smooth plain ceiling without light panels.",
  "H"
 ],
 "b1_hidden": [
  2,
  "b1_north",
  "maple tomato oak haechiPlatform chalk",
  "The hidden hideout room: walnut above, tomato red below; the large Hechi sits on the low platform reading. The ceiling is plain warm-white plaster exactly as Image 1 shows.",
  "H"
 ],
 "b1_hidden_books": [
  3,
  "b1_hidden",
  "maple tomato oak chalk hiddenBookcase haechiPlatform",
  "The hideout seen from the reading steps: Hechi on its platform, the chalkboard wall with chalk drawings, plain SQUARE white columns. The ceiling is completely plain. The ceiling is one plain plaster surface WITHOUT rectangular light panels. There is exactly ONE pink figure, where Image 1 shows it, none inside the arch.",
  "H"
 ],
 "b1_secret": [
  3,
  "b1_hidden",
  "maple tomato oak caveYellow caveCream caveFloor cushion film",
  "The low doorless red arch with a vertical light slit on each side; through it the story cave with empty round cushions. Curved reading steps with cobalt and mustard cushions at left, tall glazing with magenta and orange transparent film; at the right edge only a part of the big Hechi is visible, cropped by the frame exactly as in Image 1. The ceiling is one plain plaster surface WITHOUT rectangular light panels. There is exactly ONE pink figure, where Image 1 shows it, none inside the arch.",
  "H"
 ],
 "b1_new1": [
  3,
  "b1_hidden",
  "maple tomato oak haechiPlatform",
  "Low view from the arch up to the big seated Hechi in its hideout: walnut above, tomato red below, the round ceiling light disc above it only as Image 1 shows. The ceiling is one plain plaster surface WITHOUT rectangular light panels. There is exactly ONE pink figure, where Image 1 shows it, none inside the arch.",
  "H"
 ],
 "b1_cave_in": [
  2,
  "b1_cave",
  "caveYellow caveCream caveFloor cushion",
  "Inside the low story cave: warm yellow low ceiling, cream walls with a ledge of picture books, round felt cushions. The white figure wears nothing on its head: two plain white round ears.",
  "HF"
 ],
 "b1_cave": [
  1,
  "r15:b1_secret",
  "terra caveYellow caveMint caveCream caveFloor cushion meshStair film lines",
  "The story cave fitted under the stair landing: terracotta wall with two slim arches, one big arch, the white SQUARE column, then small arches and round holes under the descending stair. The stair above has dark steel wire-mesh railings, NOT glass. The tall glazing at the back is covered with transparent violet and teal colour film exactly as in Image 1: the film colours are clearly visible on the glass.",
  "HF"
 ],
 "b1_entryB": [
  2,
  "b1_north",
  "oakPanelWall fridge bookWall terra meshStair",
  "The flat walnut panel wall with the secret cream refrigerator door with a round porthole; the terracotta cave wall."
 ],
 "b1_digital": [
  2,
  "b1_north",
  "cobalt oak lightbox fridge",
  "Nostalgia digital corner: fluted walnut wall under a cream lightbox band reading \"PLAY\" and \"DIAL-A-STORY\", wall arcade screens, CRT tower, red telephones in small walnut hoods on posts, cream retro book-refrigerator, curved cobalt shelf, round walnut table with pale blue stools."
 ],
 "b1_shop": [
  3,
  "b1_digital",
  "cobalt oak lightbox fridge tierShelf twinLamp",
  "The shop corner: counter with a cobalt top in two heights, walnut tiered face-out shelf with twin-globe lamps, glazed main door. Beyond the glass is the plain white INDOOR corridor: no trees, no daylight."
 ],
 "b1_entry": [
  2,
  "b1_north",
  "tunnel rings waveShelf carpet bigCushion tierShelf twinLamp pegs nook pendant meshStair",
  "Entering from the main door: the round-topped walnut end wall of the tunnel with its round orange-tinted porthole, the carpet island and the long curved tiered shelf beyond."
 ],
 "b1_ext": [
  2,
  "b1_tunnel_in",
  "pictureFrame tunnel rings houWindow letterSign cobalt",
  "Wide view from the plain INDOOR corridor: a plain warm-white wall with the existing windows in thin dark-grey metal frames and the glazed double entrance door at right, through which the cobalt and walnut shop corner is seen. In front of the wall hangs the globe letter sign. Behind the windows the reddish-brown walnut tunnel and book wall. In three windows a flat character board plays a photo-bomb just behind the glass: Hou, Moo, Hechi exactly as in Image 1. Wall, floor and ceiling are plain.",
  "P"
 ],
 "b1_photo": [
  2,
  "b1_tunnel_in",
  "pictureFrame tunnel rings cobalt",
  "Photo spot: straight-on view from the corridor of one ordinary window in a thin dark-grey metal frame. The flat Hechi board leans in from behind the window edge, waving; the rest is left free for a visitor. Behind the glass the reddish-brown WALNUT tunnel with cream vault and its round holes.",
  "P"
 ]
};
for (const v of Object.values(S)) { if (v[1].startsWith("r15:")) v[1] = IMG(v[1].slice(4), "r15"); else if (v[1].startsWith("ref:")) v[1] = v[1].slice(4); }
const out = [];
for (const [id, [wave, ref, keys, text, ch = '']] of Object.entries(S)) {
  const fl = id.slice(0, 2), T = F[fl], refPath = S[ref] ? IMG(ref) : ref;
  const images = [`generated/rev1212/3d/${id}.png`, refPath];
  const p = [];
  p.push('Image 1 is the exact 3D model view of a real project. Turn it into a photograph of the finished, built space. This is a MATERIAL AND LIGHT pass only.');
  p.push('LOCKED to Image 1, pixel for pixel: camera, perspective, crop, every wall, column, opening, window mullion, ceiling light panel, piece of furniture, lamp, shelf, book position and sign. Same count, same place, same size, same outline, same colour. Do not add, remove, move, merge, resize, mirror or restyle anything. If you overlaid your photo on Image 1 every edge would line up. Plain areas in Image 1 stay plain. Hair-thin stray diagonal lines in Image 1 are model errors: leave them out.');
  p.push(`Image 2 is ${S[ref] ? 'another photograph of this same finished space' : 'an earlier photograph'}: take only its surface realism, material finish and light quality. Its camera and layout are different - never copy positions from it.`);
  p.push('If any wording below differs from Image 1, Image 1 wins.');
  if (ch === 'P') {
    images.push('generated/rev1212/ref/peek-2d-official.jpg');
    p.push('Image 3 is the official flat 2D artwork of Hechi (pink), Hou (white) and Moo (green). The figures in Image 1 are FLAT cut-out boards printed with exactly this artwork: 18 mm board, brown outline, flat colours. Keep each drawing exactly as in Image 1 - same face, pose, tilt, crop, place and size. The boards stand INSIDE the room, a few centimetres BEHIND the glass; the real window frame and the wall cover the rest of the body. Nothing of a character crosses the frame or lies on the wall: no paws, feet or tails outside the window opening. The wall around the windows is plain and empty: no shutters, no coloured or wider frames, no decoration. Do not turn the boards into plush or 3D figures, do not complete hidden parts, do not add characters.');
  } else if (ch === 'I') {
    images.push('generated/rev1212/ref/peek-2d-official.jpg');
    p.push('Image 3 is the official flat 2D artwork of Hechi (pink), Hou (white) and Moo (green). The character figures in Image 1 are FLAT cut-out boards printed with this official artwork (18 mm board, brown outline, flat colours), seen here from INSIDE the room. Keep every drawing exactly as Image 1 shows it: same face, markings, pose, tilt, size, crop and place, including the body, belt and tail where Image 1 shows them. Never turn them into plush or 3D figures, never redesign, complete or add characters.');
  } else if (ch) {
    images.push(HECHI);
    p.push(`Image 3 is the official design sheet of the character Hechi. Where the pink figure stands in Image 1, show exactly this official character (same face, red rounded-rectangle nose, upright eyes, two pairs of small fangs at the ends of the mouth, teal-tipped ear horns, dark teal bell, teal arm bands, magenta wings, banded tail, cream belly), in the pose, size, direction and place given by Image 1. ${F.characters.haechi}`);
    if (ch.includes('F')) {
      images.push(FRIENDS);
      p.push(`Image 4 is the official design sheet of its two friends. The green figure in Image 1 is Moo; the white figure in Image 1 is Hou. Show exactly these official characters at the place and size of Image 1. Moo: ${F.characters.friend} Hou: ${F.characters.tiger}`);
    }
    p.push('The characters are large soft-fur sculptures. Never redesign, simplify or invent characters; no extra characters, no extra limbs, no second book.');
  } else if (fl === 'b1') p.push('No characters or mascots anywhere unless clearly visible in Image 1.');
  const fin = ['floor', 'wall', 'ceiling', 'column', 'window', ...(fl === 'b1' ? ['wood'] : []), ...keys.split(' ')].map((k) => T[k] && T[k].en).filter(Boolean);
  p.push(`What it is: ${text}`);
  p.push(`Fixed finishes: ${[...new Set(fin)].join('; ')}.`);
  p.push('Text: keep exactly the English words visible in Image 1, crisp and correctly spelled, nothing more. Book covers are simple graphic art without readable lettering. Where Image 1 has no words, there are no words. No people, no silhouettes, no logos, no watermarks.');
  out.push({ id, wave, images, prompt: p.join('\n') });
}
const miss = out.flatMap((j) => j.images.filter((f) => !f.includes('_r16') && !fs.existsSync(f)).map((f) => j.id + ' ← ' + f));
fs.writeFileSync('work/rev1212/fix-r16.json', JSON.stringify(out, null, 1));
const ids = JSON.parse(fs.readFileSync('work/rev1212/scenes-r12.json', 'utf8')).scenes.map((s) => s.id);
console.log('작업', out.length, '· 빠진 장면', ids.filter((i) => !S[i]).join(',') || '없음', '· 없는 파일', miss.join(' | ') || '없음');
console.log('wave1', out.filter((j) => j.wave === 1).map((j) => j.id).join(','));
for (const w of [2, 3]) console.log('wave' + w, out.filter((j) => j.wave === w).map((j) => j.id).join(','));
for (const [id, v] of Object.entries(S)) for (const k of v[2].split(' ')) if (!F[id.slice(0, 2)][k]) console.log('마감 열쇠 없음', id, k);
