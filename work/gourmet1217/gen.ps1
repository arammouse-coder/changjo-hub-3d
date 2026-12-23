# 1F 컬처고멧 3안 연출컷 생성(나노바나나 3). .\gen.ps1 -Ids c5,c1 [-Extra '추가 지시']   결과: generated\gourmet1217\<id>.png
param([string[]]$Ids = @('c5','c1'), [string]$Extra = '')
$g = "$env:USERPROFILE\.claude\tools\openrouter-gen.ps1"; $root = 'G:\창조산업허브\3d-space'; $b = "$root\work\gourmet1217\base2"; $t = "$root\레퍼런스\1F컬처고멧톤_1217"; $out = "$root\generated\gourmet1217"
$ref = @{ c5 = @("$b\c5.png", "$root\generated\rev1212\img\m19_f1_entry_blade_codex.png", "$t\07_바정면_메뉴라이트박스.png"); c1 = @("$b\c1.png", "$t\01_스틸바_LED띠.png", "$t\07_바정면_메뉴라이트박스.png") }
$common = @'
Image 1 is a plain, untextured 3D layout view. Turn it into a photorealistic architectural interior photograph, as if shot on site with a full-frame camera.
KEEP EXACTLY from image 1: camera position, perspective, framing and crop; the position, size, shape and number of walls, columns, windows, doors, counters, shelves, seats and ceiling fixtures. Do not add, remove, move or enlarge any of them. Every ceiling light panel, round air diffuser and sprinkler stays where it is; panels glow soft white.
Image 1 is ONLY geometry. Its flat colours, blank books, blank signs and plastic greys are placeholders: replace every one of them with real materials and real finished detail.
MATERIAL QUALITY (most important): brushed stainless steel is warm grey with a fine directional hairline, soft vertical light streaks, and clearly reflects nearby red, cream and window light; edges have a small rolled radius that catches a thin highlight; thin dark shadow gaps between panels. Red is ONE deep vermilion with a slight brick tone, never neon, and it differs by material: satin lacquer, fine-grain leather with a stitched seam, or painted metal. Cream leather is soft with seams and slight creases. Small real-world imperfections, real contact shadows.
LIGHT: calm natural daylight from the windows at neutral white balance, layered with small warm light sources (lightboxes, globe lamps, shelf and under-counter strips) that fade gently onto neighbouring surfaces. Medium-low contrast, no blown highlights, no crushed blacks, no leaf-shaped sun patches on the floor, no haze, no vignette, no orange colour cast on white walls.
FLOOR: light warm-greige seamless mineral floor, satin, with soft blurred reflections. Not white, not dark, not carpet.
Mood: a refined, slightly kitsch story diner for books; expensive, restrained, editorial interior magazine photo. Never fast-food, never CGI-looking. No people. No Korean text, no exit signs, no gibberish lettering.
'@
$per = @{
  c5 = @'
THIS VIEW: the entrance front of the library, seen from the lobby.
Image 2 is the ORIGINAL DESIGN of this same entrance. Bring back its character and craftsmanship, adjusted to the layout of image 1:
- The row of twelve lightboxes is the hero. Each one is a separate deep metal cube, turned at an angle as in image 1, so its solid red side face is clearly visible beside the glowing front. Each has a slim red metal frame with mitred corners, an opal acrylic front set slightly back inside the frame, softly brighter in the centre and dimmer at the edges; warm light spills on the neighbour's red side, on the shelf below and on the ceiling, with real dark gaps and shadows between cubes. The lightbox fronts are blank.
- The red wall is made of thick, round, half-pipe vertical flutes side by side, as in image 2, touching each other with deep shadow grooves and a soft vertical highlight on each one, sweeping outward at the top under a red shelf with a small scalloped edge where the flutes end. No flat black gaps between flutes.
- Stainless steel double door with a deep steel portal, visible hinge plates, oval windows with red rims, red bar handles, and a slim warm light line under the portal head. Through the ovals you see the library inside.
- Two small opal globe wall lamps with short steel arms, glowing gently on the red flutes.
- The rounded display window keeps the shape of image 1: a thin red front rim with a fine steel line and a steel inner reveal (NOT a wooden frame). Inside: a warm cream lit niche, one thin red shelf, graphic art-book covers, small cake stands and glass domes holding stacked colour-block objects, with real glass reflections.
- Do NOT include the fork, the book sculpture or the side door of image 2. The right wall is plain matte white with a slim skirting.
- Image 3 is only a reference for the quality of steel, red and warm light.
Lobby floor: large-format pale warm terrazzo tiles with hairline joints as in image 2, softly reflecting the red wall and the lightboxes.
'@
  c1 = @'
THIS VIEW: the two-sided content bar, the centrepiece of the library.
Images 2 and 3 show the exact tone, materials and light wanted. Do not copy their layout.
- Bar: body in warm brushed stainless steel panels with thin shadow joints, reflecting the stools; thick rolled stainless bullnose around the steel top; one slim deep-vermilion satin band below the top; a steel foot rail and a soft amber light line at the recessed base that fades on the floor.
- Oval canopy above: its dark outer band is a black LED dot-matrix ticker between polished steel trims, with crisp orange-red dotted capitals reading "ART BOOKS / LP / ZINE / OBJECTS / TODAY'S SPECIAL", following the curve. Underside satin vermilion with small warm downlights. Slim posts.
- Tall bookcase behind the counter: stainless frame and shelves, a warm light strip under every shelf, filled with REAL books: varied spines, sizes and muted colours with a few reds, some face-out art-book and magazine covers with graphic images, small gaps and leaning books. The two orange panels are glowing orange menu lightboxes with neat dark text lines: "Essay 220p", "Novel 384p", "Poetry 120p", "Comics 180p".
- On the counter only a few small props: one glass cloche with a book inside, a chrome service bell, one open book.
- Stools: polished chrome trumpet base, slim column and foot ring that mirror the floor; thick round cushions in fine-grain leather with a stitched seam and chrome ring, vermilion or ivory exactly as in image 1.
- The ceiling well above the bar is plain matte white with the thin orange-red line around its edge.
- Background: cream leather channel-back booths, translucent acrylic bookshelves filled with real books, white columns, large windows with dark slim mullions and soft ordinary city buildings and trees outside, slightly overexposed. Right foreground: ivory stools at the window counter, as in image 1.
'@
}
# 12-17 밤 2차(사용자 핀): c1b = 전경 수정, m1 = 주황 메뉴판 클로즈업. 밑그림 base3(patch2.cjs)
$b3 = "$root\work\gourmet1217\base3"; $rf = "$root\work\gourmet1217\ref"
$ref.c1b = @("$b3\c1.png", "$out\c1.png", "$t\01_스틸바_LED띠.png", "$rf\cart.png", "$rf\shelf.png", "$rf\column.png")
$ref.m1 = @("$b3\m1.png", "$t\07_바정면_메뉴라이트박스.png", "$out\c1b.png", "$rf\shelf.png")
$per.c1b = @'
THIS VIEW: the two-sided content bar, the centrepiece of the library.
Image 2 is the PREVIOUS PHOTO from the same camera. Match its photographic look exactly: exposure, white balance, floor, ceiling, windows, city view, cream channel-back booths, acrylic bookshelves with real books, stools, lens. But wherever image 1 and image 2 differ, image 1 is right; build what image 1 shows:
- CANOPY SIGN: it is a LIGHTBOX sign, NOT an LED ticker. A smooth matte-black face with one single line of evenly backlit, solid, clean orange letters (no dots, no pixels, no grid): "ART BOOKS / LP / ZINE / OBJECTS / TODAY'S SPECIAL". The line is centred on the long straight side, exactly where image 1 has it, and vertically centred in the band with equal black margin above and below. The curved end is plain black with no letters. Slim steel trims above and below.
- CANOPY UNDERSIDE: brushed stainless steel, as in image 3. NO red anywhere on the canopy. One continuous thin glowing orange light line runs along its lower outer edge all the way round, softly reflected in the steel underside. Keep the small round downlights.
- BAR BODY: all brushed stainless steel, as in image 3, with five thin continuous horizontal glowing orange light lines wrapping around the curved end, spaced as in image 1, each with a faint orange glow on the steel beside it. NO red band. Thick rolled steel bullnose, foot rail, and the soft warm glow at the recessed base.
- COUNTERTOP: one closed, continuous, flat stainless surface from the curved front edge right up to the foot of the bookcase. There is no hole, no opening, no recess and no dark gap anywhere in it, especially at the left end beside the bookcase.
- BOOKCASE BEHIND THE BAR: image 5 is the reference for its construction, lighting and books, but its colour is warm IVORY / off-white satin paint instead of pale blue: ivory back, sides, dividers and thin shelves. A slim soft warm-white light strip under the front of every shelf washes the ivory back panel. Exactly five tiers. Counting from the top: tier 2 and tier 3 display FRONT-FACING art-book covers, three per bay with space between them, bold and colourful contemporary graphic covers as in image 5. Tiers 1, 4 and 5 are filled with ordinary books standing upright, spines out, in varied natural colours and heights.
- The two glowing orange menu lightboxes stay where they are, with the text exactly as in image 1, sharp and correctly spelled. The small pill sign on the white column reads "Order Here".
- TWO BOOK TROLLEYS on the open floor at the left, exactly where image 1 has them: built as in image 4, with a slim brushed stainless square-tube frame, pale maple shelves, frosted translucent acrylic side panels softly glowing from inside with blurred stacks of books behind, a steel tray on top packed with LP sleeves and art books standing upright, black rubber castors with steel brakes.
- WHITE COLUMNS with display fittings (the one at the far right beside the booths and the one at the far left): as in image 6, slim vertical metal profiles at the corners from floor to ceiling; one face carries one LARGE rounded-corner cream board with a few small pinned photographs, the neighbouring face carries two thin steel ledges with front-facing books; a small winged lamp above each. The column itself stays smooth white.
- The ceiling well above the bar is plain matte white inside, with NO cove light and no glow, only the thin orange-red line around its lower edge.
Stool cushions stay vermilion and ivory as in image 1; the vermilion now appears only on stools, books and the ceiling line.
'@
$per.m1 = @'
THIS VIEW: a straight frontal close-up of the content bar and its orange menu lightboxes.
Image 2 is the reference for the composition, calm mood, steel quality, lightbox glow, glass cloche, service bell and typography. Do not copy its walnut wood, its grey books or its red band.
Image 3 is the wide photo of the SAME bar; materials, colours and light must match it.
- Two large orange lightboxes, set flush in thin dark frames: even, luminous orange acrylic, slightly deeper at the edges, spilling soft orange light on the ivory shelf around them and a faint reflection on the steel counter. Dark brown condensed sans-serif text with hairline rules, exactly as in image 1, perfectly sharp and correctly spelled. Left: Essay 220p, Short Story 96p, Novel 384p, Poetry 120p, Comics 180p. Right: Art 240p, Science 312p, Picture Book 40p, Travel 260p, and GOURMET large at the bottom.
- Between them the smooth white column with a cream glowing pill sign on short steel pins: "Order Here".
- Bookcase: warm IVORY satin paint (image 4 shows construction, lighting and book style, but not the colour), a slim warm-white light strip under the front of every shelf washing the ivory back. The two upper rows show front-facing colourful contemporary art-book covers, as in image 4; the two lower rows are ordinary books standing upright, spines out, in varied natural colours and heights.
- Counter: brushed stainless top with a thick rolled bullnose; on it a glass cloche with a book inside, a chrome service bell, an open book with a closed book beside it, a small opal globe lamp on a steel stem, placed as in image 1.
- Bar front below: brushed stainless steel with thin continuous horizontal glowing orange light lines, as in image 3, softly reflecting the stools. NO red band.
- Round stool cushions in fine-grain leather with a stitched seam and chrome ring, vermilion and ivory as in image 1.
'@
# c1c = c1b 보정(사진 고치기: 공통 문구 없이)
$edit = @('c1c'); $ref.c1c = @("$out\c1b.png", "$b3\c1.png", "$rf\shelf.png", "$rf\column.png")
$per.c1c = @"
Retouch image 1, a finished interior photograph. Keep camera, framing, every object, material, light, colour, sign lettering and grain identical, pixel for pixel, except for these corrections. Image 2 is the plain 3D layout of the same view and shows the correct shapes.
1. COUNTERTOP HOLE: at the left end of the bar, between the two steel posts, just left of the tall bookcase, there is a dark rectangular cut-out in the steel countertop with a raised inner worktop behind it. This is an error. Remove it completely: fill it with the same flat brushed stainless countertop at one level, so the steel top runs unbroken from the curved front edge to the ivory foot of the bookcase and on to the far edge, with only soft reflections. No dark opening, no step, no inner worktop.
2. CEILING WELL above the bar: switch off the hidden cove light. The inside faces of the recess become plain matte white ceiling paint in even neutral daylight, with no warm glow or gradient. Keep the red line around the edge.
3. BOOKS in the ivory bookcase behind the bar: they are too uniformly red and black. Keep the shelves, the lights and the arrangement (tier 1, 4 and 5 spines, tier 2 and 3 front-facing covers). Recolour the books like a real curated art-book shop: mostly off-white, sand, pale grey, sage, ochre, dusty blue and charcoal spines of varied thickness and height, with only a few red ones. Front covers are bold contemporary graphic art-book covers like image 3: yellow, cobalt, pink, orange, cream, black and white. No food photos.
4. GLASS CLOCHE: add one clear glass cloche with a book inside on the front part of the counter, to the left of the service bell, where image 2 shows it.
5. COLUMN at the right, beside the cream booths: the left face keeps its two thin steel ledges with front-facing books; on its right face mount one large rounded-corner cream pin board with a thin steel frame and two or three small photographs, as in image 4, with slim vertical metal profiles at the corners.
"@
# 12-18 3차: 실제 골조(SKP) + 서가 목재 머리판 · 꺾이는 간판 + 스틸/오크 통일. 밑그림 base4(patch3.cjs)
$b4 = "$root\work\gourmet1217\base4"; $fx = "$root\work\gourmet1217\fix"
$ref.c1g = @("$b4\c1.png", "$fx\c1f.png", "$rf\corner_sign.png", "$rf\shelf.png", "$fx\WS.png", "$t\09_창가석_레드유광테이블_스틸테.jpg")
$ref.m1c = @("$b4\m1.png", "$out\m1b.png", "$rf\tickets.png")
$per.c1g = @"
THIS VIEW: the two-sided content bar, the centrepiece of the library. Image 1 is the accurate 3D model made from the real building; every edge in it is correct and must be traced exactly.
Image 2 is the PREVIOUS PHOTO from the same camera. Match its photographic look exactly: exposure, white balance, warm-greige mineral floor, matte white ceiling, steel quality, stools, daylight, city view, lens. Wherever image 1 and image 2 differ, image 1 is right.
- BAR and CANOPY: identical to image 2. Matte-black lightbox band with one clean line of solid backlit orange letters "ART BOOKS / LP / ZINE / OBJECTS / TODAY'S SPECIAL" (no LED dots), brushed steel underside with a thin orange light line, all-steel body with five thin orange light lines, closed flat steel countertop with no hole or step. The steel side panel of the bookcase stands straight on the countertop exactly along the line shown in image 1.
- BAR BOOKCASE: vertical parts brushed steel, horizontal shelves oak, warm light strip under each shelf, real curated books in natural colours (off-white, sand, grey, sage, ochre, dusty blue, charcoal, a few reds), tiers 2 and 3 from the top with front-facing graphic art-book covers. Row of small white paper order tickets clipped to a steel rail below it.
- REAR LIBRARY SHELVES behind the bar (Essay, Novel and the rest, plus the two low shelves): the SAME furniture family as the bar bookcase. Slim brushed stainless steel frame edges and uprights, natural oak shelves, matte ivory back panel and ivory end panel set inside the steel frame, a warm light strip under each shelf, real books: tiers 2 and 3 front-facing covers as in image 4, the others spines out.
- WOODEN HEADER: on top of every rear shelf sits a solid natural oak fascia, as in image 1, with visible fine grain and a thin dark shadow gap below it.
- CATEGORY SIGNS: on that oak fascia, a slim glowing lightbox WRAPS AROUND THE CORNER of the shelf, exactly like image 3: one continuous warm cream-yellow acrylic bar folding 90 degrees from the end face onto the long side, projecting a few centimetres from the wood, evenly lit, with a soft warm halo on the oak around it. Elegant dark serif lettering on the face toward us: "Essay", "Novel"; small dark condensed capitals on the folded side. The low shelf in front reads "Comics". Lettering exactly where image 1 has it, sharp and correctly spelled. No hanging white boards on the shelf ends.
- WINDOW BOOTHS: light, slim diner seats as in image 1: thin ivory leather seat and back pads on slender steel tube legs, open underneath, with a glossy deep-red table top, polished steel edge band, steel column and large round brushed steel base, as in image 6.
- WINDOW COUNTER at the far right, as in image 5: ivory round seats, steel stem, terracotta-leather wrapped post, round steel base; pill-shaped lightbox sign "READ BAR" on a short black arm.
- STAIR VOID in the left background: an opening in the floor with a light grey steel guard rail with fine diamond mesh, steel posts and handrail, as in image 1; daylight falls into the stairwell behind it.
- TWO BOOK TROLLEYS at the left as in image 2. WHITE COLUMNS and their display fittings as in image 1.
- CEILING: matte white, flush square light panels, round ring diffusers and sprinklers only where image 1 has them; the recessed well above the bar is plain white inside with the thin red line around its edge. Outside the windows: real city buildings, trees and stone terrace as in image 2, not blank white volumes.
"@
$per.m1c = @"
THIS VIEW: a straight frontal close-up of the content bar and its orange menu lightboxes. Image 1 is the accurate 3D model; trace its edges exactly. Image 2 is the PREVIOUS PHOTO from the same camera: match its look, materials, books, props, light and lettering exactly; wherever they differ, image 1 is right.
- Bookcase: vertical dividers brushed stainless steel, shelves natural oak with fine grain and a warm light strip below each one. Upper two rows: front-facing contemporary art-book covers with Latin lettering or pure graphics only, never Asian characters. Lower two rows: books standing upright, spines out, natural colours.
- Two glowing orange menu lightboxes with sharp dark brown condensed text and hairline rules, exactly as in image 1. Left: Essay 220p, Short Story 96p, Novel 384p, Poetry 120p, Comics 180p. Right: Art 240p, Science 312p, Picture Book 40p, Travel 260p, GOURMET large at the bottom. Between them the white column with the glowing pill sign "Order Here".
- ORDER TICKETS: a thin polished steel rail runs below the bookcase with a row of small white paper order slips clipped to it side by side, slightly curled, with faint printed lines, as in image 3.
- Steel counter with rolled edge, glass cloche with a book, chrome service bell, open book, small globe lamp; steel bar front with thin orange light lines; leather stools, all placed as in image 1.
"@
# 12-18 4차: 앰버 · 오렌지 아크릴 서가/렉, 나무 없음, 천장 빨간 사각 삭제, 팝 오렌지 스툴. 밑그림 base6(patch5.cjs)
$b6 = "$root\work\gourmet1217\base6"
$ref.c1h = @("$b6\c1.png", "$out\c1g.png", "$rf\amber_shelf.png", "$rf\corner_sign.png", "$fx\WS.png")
$ref.m1d = @("$b6\m1.png", "$out\m1c.png")
$per.c1h = @"
THIS VIEW: the two-sided content bar, the centrepiece of the library. Image 1 is the accurate 3D model made from the real building; every edge in it is correct and must be traced exactly.
Image 2 is the PREVIOUS PHOTO from the same camera. Match its photographic look exactly: exposure, white balance, warm-greige mineral floor, steel quality, daylight, city view, booths, lens. But these things are CHANGED; follow image 1:
- NO WOOD ANYWHERE in the room. Every wooden surface of image 2 is gone.
- REAR LIBRARY SHELVES (Essay, Novel and the others), the TWO LOW SHELVES (Comics) and the TWO BOOK TROLLEYS are now made of TRANSLUCENT AMBER-ORANGE ACRYLIC, exactly like image 3: tall frosted acrylic upright sheets about 12 mm thick, alternating honey amber, bright orange and deep burnt orange, rising above the top shelf; thin acrylic shelves with a fine steel front edge; polished edges that catch light as a bright line; small steel foot brackets. Daylight and lamp light pass through them: the sheets glow, overlap into deeper orange, show blurred silhouettes of books behind, and cast a soft amber tint on the floor beside them. In the middle tiers acrylic boards lean together like an A-frame tent and carry front-facing book covers; the other tiers hold real books standing spines out in cream, grey, sand and charcoal; here and there a round opal globe lamp sits on two lying books, as in image 3.
- TROLLEYS: slim brushed steel square-tube frame and castors as in image 2, steel tray on top with LP sleeves, but amber-orange acrylic side panels and shelves.
- CATEGORY SIGNS: a slim glowing warm cream lightbox WRAPS AROUND THE CORNER at the top of each rear shelf, like image 4, folding 90 degrees from the end sheet onto the long side, mounted on the amber acrylic. Dark elegant serif letters "Essay", "Novel" on the end, "Comics" on the low shelf; small plain dark capitals on the folded side. Sharp and correctly spelled, placed as in image 1.
- BAR BOOKCASE: brushed steel uprights, thin shelves in matte ivory painted metal, ivory back panel, a warm light strip under each shelf. Same books and covers as image 2.
- BAR STOOLS: cushions in POP ORANGE leather, a fresh saturated tangerine (hex F0700F), not red, not brown; the ivory ones stay ivory. Order as in image 1.
- CEILING: the red line around the recessed well is REMOVED. The ceiling and the recess are entirely plain matte white, the step of the recess visible only through soft shadow. No red, no orange, no light on the ceiling. Light panels, round ring diffusers and sprinklers stay exactly as in image 1.
- STAIR VOID in the left background: guard rail of light grey steel posts and handrail filled with fine diamond steel mesh, as in image 1, not glass.
- WINDOW COUNTER at the far right: matte ivory counter top; stools as in image 5 with ivory round seats, a steel stem beside a terracotta-leather wrapped post, round steel base; "READ BAR" pill sign.
- BAR and CANOPY otherwise identical to image 2: black lightbox band with one clean line "ART BOOKS / LP / ZINE / OBJECTS / TODAY'S SPECIAL", steel underside, thin orange light lines, closed steel countertop, orange menu lightboxes, "Order Here" pill, white paper order tickets on a steel rail.
"@
$per.m1d = @"
Retouch image 2, a finished interior photograph. Image 1 is the plain 3D layout of the same view and shows the correct new materials. Keep the camera, framing, composition, menu lightboxes and their lettering, pill sign, order tickets, props, steel counter, orange light lines, book covers, books and light of image 2 identical, except:
1. NO WOOD. Every oak shelf board becomes a thin shelf of matte ivory painted metal with a crisp edge, and the oak back panels become matte ivory painted panels, gently washed by the warm light strips. The vertical dividers stay brushed stainless steel.
2. The red stool cushions become POP ORANGE leather, a fresh saturated tangerine (hex F0700F), not red, not brown, with the same seams and chrome ring; their reflections in the steel change to orange as well. The ivory cushions stay ivory.
3. The pale yellow book cover with Asian-looking characters in the top row right of the column becomes an abstract graphic cover without any text.
Everything stays photorealistic and sharp.
"@
$edit += 'm1d'
# 12-18 5차: 흡음 패널 천장(도면 사양) + 팝 오렌지 스툴 보정. 밑그림 base7
$edit += 'c1j'; $ref.c1j = @("$fx\c1i.png", "$root\work\gourmet1217\base7\c1.png")
$per.c1j = @"
Retouch image 1, a finished interior photograph. Keep camera, framing, every object, sign lettering, shelf, book, window view, floor, light and colour identical, pixel for pixel, except for these two corrections. Image 2 is the accurate plain 3D layout of the same view and shows the correct ceiling.
1. ACOUSTIC PANEL CEILING. The smooth plaster ceiling becomes a real suspended acoustic panel ceiling exactly as drawn in image 2, following its perspective and joint lines:
- General ceiling: matte off-white square 600 x 600 mm perforated acoustic panels with a regular grid of small round holes, a plain border around each panel and fine, flush, dark hairline joints. The joints form one continuous square grid across the whole room that lines up with the square light panels, so each light fills exactly one panel. Holes are clearly readable near the camera and melt into a fine soft texture in the distance.
- The raised rectangular recesses (above the bar and further back): the top surface is linear slotted acoustic panels with fine, parallel, closely spaced grooves running in the direction shown in image 2, with the same 600 mm joints. The vertical step around the recess stays smooth matte white.
- Material: mineral acoustic board, completely matte, soft and tactile, gentle shading from daylight and from the light panels, tiny irregular shadows at the joints. No glossy metal, no exposed metal T-bar frames, no moire, no beams. Lights, round ring diffusers, speakers and sprinklers stay exactly where they are and sit neatly in the panels.
2. ORANGE BAR STOOL CUSHIONS: change the dull brick orange into a fresh, saturated POP ORANGE tangerine leather (hex FF7A1A in the light, F0700F in the shade), clean and cheerful, not red, not brown. Keep seams, shape, chrome rings and highlights. Ivory cushions stay ivory.
"@
# 12-18 6차: 렌더 톤(사용자 기준 이미지 tone_sun · tone_day) — 납작한 조명 대신 방향 있는 햇빛
$edit += 'c1m','c1n','m1e'; $b7 = "$root\work\gourmet1217\base7"
$ref.c1m = @("$out\c1k.png", "$rf\tone_sun.png", "$rf\tone_day.png", "$b7\c1.png"); $ref.c1n = @("$out\c1k.png", "$rf\tone_day.png", "$rf\tone_sun.png", "$b7\c1.png"); $ref.m1e = @("$out\m1d.png", "$rf\tone_sun.png", "$rf\tone_day.png")
$tone = @"
Image 1 currently looks like a flat computer image: every ceiling light is blown white, light is even everywhere, nothing has a real shadow. Re-photograph exactly this room with REAL LIGHT, so that it has the look of the tone reference photographs. Take from the references ONLY the light, exposure, contrast, colour depth, material response and photographic finish. Do NOT copy their furniture, columns, people, silhouettes, trees, layout or signs.
KEEP from image 1: camera, perspective, framing, every object, its position, size, material and colour, all lettering, the perforated and slotted acoustic ceiling panels and their joints.
HOW THE LIGHT WORKS:
- The square ceiling panels are dimmed: soft, slightly warm off-white surfaces only a little brighter than the ceiling, never pure white, no glow around them. The ceiling itself falls into calm warm-grey half shade, darker than the floor and windows, and its perforation reads through soft grazing light.
- Sunlight is the main light and has ONE clear direction. It rakes across the floor in crisp, long shapes of window bays and mullions, with stools and tables throwing long, soft-edged shadows. Where it passes amber acrylic it throws glowing transparent ORANGE patches on the floor and nearby surfaces.
- Away from the sun the room drops one to two stops into rich, natural shade with deep contact shadows beneath the bar, stools, trolleys, shelves and booths. Small lamps, lightboxes and shelf lights then read as real warm accents and tint the surfaces next to them.
- Windows are bright but hold detail: pale sky, trees and buildings with light haze, slightly out of focus.
MATERIAL RESPONSE: brushed steel shows broad dark-to-light gradients with real reflections of orange stools, floor and windows, never uniform grey; acrylic glows from within, with saturated dense edges and blurred shapes behind; leather has pores, slight wrinkles and a soft sheen; paper covers have matte bends; the floor is polished mineral concrete in warm greige with subtle trowel clouds, hairline scratches and long blurred reflections.
CAMERA: full-frame architectural photograph, 24 mm tilt-shift, f/8, natural film-like contrast curve, true blacks in the deepest corners, gentle highlight roll-off, very fine grain, no HDR look, no oversharpening, no plastic smoothness, no bloom haze, no vignette. No people. No Asian characters.
"@
$per.c1m = "$tone`nTHIS PHOTO: late afternoon. A low golden sun comes in from the right, through the glazing behind the window counter beside and behind the camera, rakes over the ivory stools, the floor and the steel bar front, and fades toward the back. Warm sunlit zones against neutral-cool shade, as in image 2. Image 3 shows the ceiling and shade quality. Image 4 is the plain 3D layout to verify shapes and lettering: sign ""ART BOOKS / LP / ZINE / OBJECTS / TODAY'S SPECIAL""; menus Essay 220p, Short Story 96p, Novel 384p, Poetry 120p, Comics 180p and Art 240p, Science 312p, Picture Book 40p, Travel 260p, GOURMET; Essay, Novel, Comics; READ BAR; Order Here."
$per.c1n = "$tone`nTHIS PHOTO: clear late morning. Clean white sun with crisp window-shaped patches on the floor comes from the glazing on the left and behind the amber shelves, so the amber shelves and the trolleys are backlit, glowing, and throw bright orange patches on the floor toward the camera. Neutral white balance, quiet grey-beige shade, as in image 2. Image 3 shows the depth of the amber acrylic. Image 4 is the plain 3D layout to verify shapes and lettering: sign ""ART BOOKS / LP / ZINE / OBJECTS / TODAY'S SPECIAL""; menus Essay 220p, Short Story 96p, Novel 384p, Poetry 120p, Comics 180p and Art 240p, Science 312p, Picture Book 40p, Travel 260p, GOURMET; Essay, Novel, Comics; READ BAR; Order Here."
$per.m1e = "$tone`nTHIS PHOTO: the frontal close-up of the bar, late afternoon. Low golden sun enters from the right behind the camera and falls across part of the bar front, the counter edge, the stool cushions and some of the books as a diagonal, window-shaped patch with soft edges; the rest stays in natural shade so that the two orange menu lightboxes, the Order Here pill, the globe lamp and the shelf lights glow. The glass dome and the bell catch small sharp highlights. Menu lettering stays exactly as in image 1. No ceiling is visible in this view."
$H = @{ Authorization = "Bearer $([Environment]::GetEnvironmentVariable('OPENROUTER_API_KEY','User'))" }
$u0 = (Invoke-RestMethod 'https://openrouter.ai/api/v1/key' -Headers $H).data.usage
$jobs = foreach ($id in $Ids) { $p = $(if ($edit -contains $id) { '' } else { $common }) + "`n" + $per[$id] + "`n" + $Extra
  Start-Job -ArgumentList $g, $p, $ref[$id], "$out\$id.png" -ScriptBlock { param($g, $p, $r, $o) & $g -Kind image -Model google/gemini-nano-banana-3 -AspectRatio 16:9 -Resolution 2K -Images $r -Prompt $p -Out $o } }
$jobs | Wait-Job | ForEach-Object { Receive-Job $_ -ErrorAction Continue; Remove-Job $_ }
Start-Sleep 2; $u1 = (Invoke-RestMethod 'https://openrouter.ai/api/v1/key' -Headers $H).data.usage; 'usage diff USD: {0:N3} (다른 세션 사용분이 섞일 수 있음)' -f ($u1 - $u0)
