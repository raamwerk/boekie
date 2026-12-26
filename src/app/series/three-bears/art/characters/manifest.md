# Characters: the three-bears series

What a page generator needs to place the characters, so it does not have to read the sheets. Drawing rules and colours are in `../style-guide.md`; the sheets in this folder are the source of truth for shapes.

Bounds are at scale 1, relative to the origin of the pose (x to the right, y down; negative y is above the origin). The origin is on the floor, between the feet.

## Tim

- **Sheets:** `tim.svg` (front, 3/4, side, back and sitting, paws, feet), `tim-poses.svg` (four poses, five faces), `tim-surprised.svg` (his face `surprised`), `tim-count.svg` (the pose `count`, his face `counting`), `tim-chase.svg` (the pose `chase`, his face `alarmed`) and `tim-pull.svg` (the pose `pull`, his face `straining`). All come from `../generators/tim.mjs`; one file with everything would be over the 150 KB limit.
- **Use:** `tim(pose, { face, facing, day, id, seed })` from `../generators/tim.mjs`. It returns two drawings:
  - `figure.svg({ attrs: 'transform="translate(x y) scale(s)"' })`, for the `subject` layer;
  - `shadow.svg({ attrs })`, with the same transform, for the layer of the floor.

  Mark it `<!-- from characters/tim-poses.svg#pose-walk + expression-glad -->`. Always pass the page's `day` from `palette.mjs`. The default `id` is `tim-<pose>`.
- **Facing:** everything faces right. `facing: 'left'` turns him around and keeps the light, the shadows and his pencil (on his own right side) where they belong. Never use a negative `scale()`.
- **Size:** 300 units from floor to ears; the tallest of the three. Use one scale for all bears on the same ground.
- **Weight in the file:** 15–24 KB per figure.

| Pose | View | Own face | Bounds (x, y) |
| --- | --- | --- | --- |
| `front` | front | calm | -94..94, -299..6 |
| `quarter` | 3/4 | calm | -70..83, -298..7 |
| `side` | side | calm | -65..90, -301..5 |
| `back` | back | none | -94..94, -299..5 |
| `think` | front, paw at the side of his head | thinking | -95..112, -299..5 |
| `walk` | body from the side, head 3/4, pointing ahead | glad | -78..142, -299..5 |
| `call` | 3/4, paw beside his mouth | calling | -50..97, -299..9 |
| `count` | front, head 3/4: counting on his fingers, one paw up beside him with two fingers raised, the forefinger of the other pointing at it | counting | -76..125, -301..6 |
| `chase` | 3/4, running, leaning forward, both feet off the ground, both arms up; his right leg, near, reaches ahead with a bent knee, toes a little up, his left, far, is kicked back, the sole behind him | alarmed | -106..154, -308..-3; shadow to 8 |
| `pull` | 3/4, standing, hanging back from something large that he pulls towards him, one arm round the front of it, the other round behind | straining | -150..51, -287..6; with `arm` to x 74 |
| `sit` | front, on the floor, legs forward, lap free | glad | -99..98, -252..5 |
| `tumble` | front, fallen on his bottom, arms flung out, feet in the air | startled | -168..147, -236..5 |

**Faces:** all of `bear-head.mjs`, and four that only Tim has (in `tim.mjs`). `surprised`: eyes wide on something lower down in front of him, brows up, mouth fallen open; page 2 of `egg-in-the-attic` uses it with the pose `quarter`. `counting`: eyes on his own fingers, talking; for the pose `count`, on page 3. `alarmed`: calling "Stop!", eyes wide on something straight ahead, worried brows; for the pose `chase`, on page 4. `straining`: teeth clenched, brows low, eyes on what he pulls; for the pose `pull`, on page 5.

**Fixed details:** straight blue trousers with one row of stitches above the hem, two cream buttons, a breast pocket with a yellow pencil on his own right side, straps that cross on his back, two back pockets.

**Paws in the poses**, as seen on the page when he faces right:

| Pose | Paw | Shape | Seen from | Thumb |
| --- | --- | --- | --- | --- |
| `think` | his left, page right | `rest`, closed against his head | back | not shown |
| `walk` | his left, far | `point`, forefinger on top | thumb side | folded over the curled fingers |
| `call` | his right, near | upright beside his mouth like a screen, fingers up, little finger next to the mouth (`screen()` in `tim.mjs`, not the shared `cup`) | back | page left, towards his ear |
| `count` | his left, page right, forearm up | `two`, forefinger and middle finger up, little finger curled | palm | page left, folded over the palm |
| `count` | his right, page left, across his bib | `indicate`, pointing at the other paw | back | up |
| `chase` | his right, near, elbow out and down, forearm up | `open` | palm | page right, towards his head |
| `chase` | his left, far, elbow out and down, forearm up | `open` | palm | page left, towards his head |
| `pull` | his right, near, elbow down, round the front of what he pulls | `open` | back | up |
| `pull` | his left, far, round behind it | `rest`, out of sight | | |
| `tumble` | both | `open` | palm | up, towards his head |
| others | both | `rest`, hanging or on the floor | back | not shown |

**Placing `pull`:** for something large and round, such as the egg. `tim('pull')` returns `{ figure, arm, shadow }`: draw `arm` (his far arm), then what he pulls, then `figure`, all with the same transform. Always draw `arm` and always put something between the two; without it that arm floats. The edge of what he pulls lies at about x 13 at the height of the paw, y -110, so that the whole paw is on it; the paw ends at about x 43. His toes end at about x 51: that is where a step may end. On page 5 of `egg-in-the-attic` the egg stands one step lower (60), tipped towards him by 32 degrees, with its middle 126 from his origin. The trunk tips back over his hips (`tip`); arms, legs and trousers keep the measures of the other poses.

**His legs in `chase`:** the trousers and feet of `walk` and the standing poses, only swung apart: trouser legs as wide and as short, and the foot straight under the hem with hardly any shin. `limbs` gives each leg a hip and the directions of `thigh`, `shin` and foot (`sole`); `runningLeg` in `tim.mjs` draws it, with the measures in `LEG`. Never make the legs longer or thinner to show the run. The hem is square to the leg. The near leg lies over the far one, which is darker, with a notch of background between the hems.

## Benny

- **Sheets:** `benny.svg` (front, 3/4, side, back and sitting), `benny-poses.svg` (four poses, four faces), `benny-lean.svg` (the pose `lean`), `benny-rock.svg` (the pose `rock`) and `benny-pushing.svg` (`lean` with his face `pushing`). All come from `../generators/benny.mjs`. His paw shapes and his feet are those of Tim's sheet.
- **Use:** `benny(pose, { face, facing, day, id, seed })` from `../generators/benny.mjs`, exactly as `tim()`: it returns `{ figure, shadow }`. Mark it `<!-- from characters/benny-poses.svg#pose-push + expression-grinning -->`. Always pass the page's `day`. The default `id` is `benny-<pose>`.
- **Facing:** everything faces right. `facing: 'left'` turns him around and keeps the light, the shadows, the loose strap (his own right) and the patch (his own left) where they belong. Never use a negative `scale()`.
- **Size:** 283 units from floor to ears; a little shorter than Tim (300) and clearly broader. Use one scale for all bears on the same ground.
- **Faces:** all of `bear-head.mjs`, and two that only Benny has (in `benny.mjs`). `indignant`: getting the blame, brows down, looking aside. `pushing`: `grinning` with his eyes on what he pushes, and in 3/4 the far brow clear of his ear; for `push` and `lean`.
- **Weight in the file:** 17–28 KB per figure; `sit` and `tumble` are the heaviest.

| Pose | View | Own face | Bounds (x, y) |
| --- | --- | --- | --- |
| `front` | front | grinning | -111..111, -283..6 |
| `quarter` | 3/4 | grinning | -97..101, -282..10 |
| `side` | side | grinning | -66..92, -286..4 |
| `back` | back | none | -111..111, -283..6 |
| `sit` | front, on the floor, legs wide, lap free | laughing | -132..133, -242..11 |
| `hips` | front, paws on his hips, elbows out | grinning | -124..124, -282..5 |
| `rock` | `hips` with his feet closer together, to stand on something round | grinning | -124..124, -282..5 |
| `push` | body from the side, head 3/4, leaning in, both arms stretched ahead | grinning | -87..149, -264..5 |
| `lean` | `push` with other arms: the near shoulder and a bent elbow show, both paws flat on what he leans on | grinning | -87..130, -264..5 |
| `cheer` | 3/4, running, both arms up | laughing | -115..162, -299..4 |
| `tumble` | front, fallen on his bottom, arms flung out, feet in the air | startled | -133..162, -229..5 |

**Fixed details:** green trousers with two equally long legs, each ending halfway down the shin in an equal pale green turn-up, with a bit of bare shin below; an ochre patch with big stitches on the front of his own left knee; the strap on his own left buttoned (cream button), the one on his own right loose, over his shoulder from behind and hanging down his front with an ochre end; the bib corner on that side flopped down, with its pale inside showing; straps that cross on his back; one back pocket, on his own right.

**Where the patch and the strap may show:** the patch is only on the front of his trousers. It is out of sight from behind, from the side when that leg is the far one, and in `tumble`, where we see the back of his trouser legs. The loose strap with its ochre end lies on his front or his tummy, never over a leg.

**His legs in action:** `push`, `cheer`, `tumble` and `sit` have `limbs` instead of `legs`. A hip and an ankle per leg (`push`, `cheer`; the knee follows, thigh and shin keep their length), or a hip and the centre of the sole (`tumble`, `sit`). A new running or falling pose for a page is made the same way, in `benny.mjs`.

**Paws in the poses**, as seen on the page when he faces right:

| Pose | Paw | Shape | Seen from | Thumb |
| --- | --- | --- | --- | --- |
| `hips`, `rock` | both | `rest`, closed on his hips | back | not shown |
| `push` | both; his left, far, a little higher | `rest`, closed, straight ahead | back | not shown |
| `lean` | his right, near | `relax`, ahead and a little up | back | up |
| `lean` | his left, far, higher | `relax`, ahead and up | back | down |
| `cheer` | both | `open` | palm | towards his head |
| `tumble` | both | `open` | palm | up, towards his head |
| others | both | `rest`, hanging or on the floor | back | not shown |

**Placing `rock`:** his soles are together 112 wide. On the egg of `egg-in-the-attic`, at the same scale, his origin lies about 23 below its highest point, so that both soles are on the shell. Draw their shadows on the shell yourself; the `shadow` of the pose is for a flat floor.

**Placing `push`:** what he pushes goes to the right. The near paw ends at about x 131, y -115, the far one at about x 146, y -141. Let it cover the tips of the paws a little.

**Placing `lean`:** for something large and round that he leans on, such as the egg. Draw it behind him, with its edge at about x 70 to 80 at the height of the paws, so that both paws lie on it. The near paw ends at about x 118, y -120, the far one at about x 130, y -160.

## Pom

- **Sheets:** `pom.svg` (front, 3/4, side, back, sitting, tumbled), `pom-poses.svg` (four poses, four faces, her paws, the apple), `pom-cuddle.svg` (the pose `cuddle`, alone and with Jimmy), `pom-listen.svg` (the pose `listen`, against something round), `pom-run.svg` (the pose `run`) and `pom-watching.svg` (`eat` with her face `watching`). All come from `../generators/pom.mjs`.
- **Use:** `pom(pose, { face, facing, day, id, seed })` from `../generators/pom.mjs`, exactly as `tim()`: it returns `{ figure, shadow }`. Mark it `<!-- from characters/pom-poses.svg#pose-walk + expression-delighted -->`. Always pass the page's `day`. The default `id` is `pom-<pose>`. Leave `seed` out, unless the same pose must look a little different; then check the armpits.
- **Facing:** everything faces right; `facing: 'left'` turns her around. Never use a negative `scale()`.
- **Size:** 268 units from floor to ears, next to 300 for Tim; the smallest of the three. Use one scale for all bears on the same ground.
- **Weight in the file:** 16–28 KB per figure.

| Pose | View | Own face | Bounds (x, y) |
| --- | --- | --- | --- |
| `front` | front | calm | -75..74, -266..5 |
| `quarter` | 3/4 | calm | -64..73, -267..6 |
| `side` | side | calm | -61..83, -269..1 |
| `back` | back | none | -75..74, -268..5 |
| `dream` | front, paws together low in front of her, gazing up | dreaming | -74..74, -272..4 |
| `eat` | front, the apple beside her mouth | munching | -75..80, -268..4 |
| `hush` | front, forefinger over her lips | whispering | -76..77, -271..4 |
| `walk` | body from the side, head 3/4, looking down at the floor ahead | curious | -56..80, -270..2 |
| `run` | 3/4, running, leaning forward, both feet off the ground, arms bent and swinging; her right leg, near, reaches ahead, toes a little up, her left, far, is kicked back, the sole behind her | delighted | -74..93, -275..-5; shadow to 8 |
| `sit` | front, on the floor, legs forward, lap free | delighted | -79..78, -219..4 |
| `tumble` | front, fallen on her bottom, arms flung out, feet in the air | startled | -125..135, -211..5 |
| `listen` | body 3/4, head from the front and tilted, her ear and a paw against something large and round | listening | -65..116, -274..6 |
| `cuddle` | page 9: front, on the floor, leaning away from Jimmy on her lap, head 3/4 to him, one arm around him | loving | -127..106, -221..13 |

**Faces:** her own `calm`, `curious`, `delighted`, `startled`, `whispering`, `munching`, `watching` (`munching` with her eyes open and to the page right, when she has to see something while she eats), `loving` and `listening` are in `pom.mjs`; `dreaming` comes from the shared head. She always has big eyes and a blush. The other shared faces work too, but `thinking`, `glad` and `calling` have smaller eyes and no blush: add her own version to `FACES` in `pom.mjs` before using one.

**Fixed details:** short lilac dungarees with round, puffed legs, gathered into a pale band just above the knee; bare shins; two cream buttons; a big pale pocket in the middle of the bib with a three-leaf clover sticking out; straps that cross on her back, no back pockets. No lashes, bows or other girl clichés.

**Her legs in `run`:** the bloomers, bands, legs and feet of `walk`, only swung apart. `limbs` gives each leg a hip and the direction of the puff (`turn`), the bare leg (`shin`) and the foot (`sole`); `shortLeg` in `pom.mjs` draws it. The puff hides thigh and knee, the band is at its lower end, square to it, and out of the band comes a short, thick stub with the foot: no long shin and no visible knee. The near leg lies over the far one, which is darker.

**The apple:** `apple(d, x, y, { turn, scale, bitten })`, green, about 46 wide, x, y its middle. In every book she eats one once: `pom('eat')`. The bite is on the upper left, towards her mouth. `bitten: false` gives a whole one.

**Paws in the poses**, as seen on the page when she faces right:

| Pose | Paw | Shape | Seen from | Thumb |
| --- | --- | --- | --- | --- |
| `eat` | her left, page right | `grip`, around the front of the apple | back | behind the apple |
| `hush` | her left, page right | closed, the forefinger straight up (`ssh()` in `pom.mjs`, not the shared `point`) | back | hidden behind the curled fingers |
| `dream` | both, her left over her right | `rest` | back | not shown |
| `tumble` | both | `open` | palm | up, towards her head |
| `listen` | her left, far, page right | `open`, flat on what she listens to, fingers up and to the page right | back | page right, below |
| `cuddle` | her right, page left | `relax`, on Jimmy's belly | back | up |
| `run` | her right, near, elbow back, beside her bib; her left, far, ahead | `rest`, forearms forward | back | not shown |
| others | both | `rest`, hanging or on the floor | back | not shown |

**Placing `listen`:** draw what she listens to first, and her over it. Its edge must run along the circle `POSES.listen.press`, `[222, -133, 168]` (middle and radius) from her origin at scale 1, between about y -220 and -130; her ear is flattened against that line. It reaches further left than her paw, which ends at x 116, y -150. For another shape, change `press` in a copy of the pose. `facing: 'left'` mirrors all of it.

**With Jimmy on her lap (`cuddle`):** `pom('cuddle')` returns `{ figure, arm, shadow }`. Everything faces right, so she looks to the right; on page 9 Jimmy looks to the right, so she gets `facing: 'left'`. Use his pose `lap` as it is, at the same scale. `CUDDLE` from `pom.mjs` is his place, `[-58, -17]` from her origin at scale 1. With her origin at x, y and scale s, from back to front:
1. on the floor: `jimmy.shadow` at `x - 58 * s, y` (on the floor, not at his seat) and `pom.shadow` at `x, y`;
2. behind him: `pom.figure` at `x, y`, with her head, trunk, legs and feet. He covers her chest, the tops of her legs and her other arm, which is behind his back;
3. `jimmy.figure` at `x - 58 * s, y - 17 * s`;
4. in front of him: `pom.arm` at `x, y`, from her shoulder to the paw on his belly.

Always draw `arm`, also without Jimmy: `figure` alone has only the stump of that arm. Keep the three drawings next to each other, with nothing in between, and move them together. The other way round it works too: she faces right, he `facing: 'left'` at `x + 58 * s`. Her feet come towards us and stand up to 15 lower than her seat. Do not use this pose without someone on her lap: her other arm then reaches into nothing.

**Evening:** her lilac is close to `mauve`. Put a light or gold plane, `dusk` or `haze` behind her legs. On `gold` her fur needs the ink to stand out.

## Willem

- **Sheets:** `willem.svg` (front, 3/4, side and back, with Tim beside him for scale), `willem-poses.svg` (reading, climbing, screaming in 3/4 and from the side), `willem-faces.svg` (five faces, the newspaper, the pan and the pose with it), `willem-thumb.svg` (the pose `thumb`) and `willem-pancake.svg` (the pose `pancake`). All come from `../generators/willem.mjs`; his head is in `../generators/willem-head.mjs`.
- **Use:** `willem(pose, { face, facing, day, id, seed })` from `../generators/willem.mjs`, exactly as `tim()`: it returns `{ figure, shadow }`. Mark it `<!-- from characters/willem-poses.svg#pose-step + expression-surprised -->`. Always pass the page's `day`. The default `id` is `willem-<pose>`.
- **Facing:** everything faces right; `facing: 'left'` turns him around. Never use a negative `scale()`.
- **Size:** 450 units from floor to ears at scale 1, one and a half times Tim (300); a little more in side view, where his neck shows. Use one scale for him and the young bears on the same ground.
- **Weight in the file:** 24–46 KB per figure; the checks of his shirt take the most. Keep room for it on pages with all the bears.

| Pose | View | Own face | Bounds (x, y) |
| --- | --- | --- | --- |
| `front` | front | friendly | -192..190, -453..7 |
| `quarter` | 3/4 | friendly | -164..174, -455..11 |
| `side` | side | friendly | -78..101, -462..5 |
| `back` | back | none | -192..190, -455..6 |
| `read` | front, on a chair that is not drawn, behind an open newspaper | reading | -217..214, -431..22 |
| `step` | 3/4, leaning in and looking up, climbing, one foot on the next step | surprised | -171..240, -485..6 |
| `scream` | 3/4, both arms up, mouth wide open | screaming | -200..212, -483..11 |
| `scream-side` | side, the same from the side, to stand nose to nose | screaming | -167..179, -478..5 |
| `pan` | 3/4, a frying pan held level beside him at the height of a table, the other paw on his hip | winking | -195..373, -454..11 |
| `thumb` | front, as `front` with a thumb up, forearm out beside his chest | friendly | -191..274, -453..8 |
| `pancake` | 3/4, exactly `pan`, with a pancake he has just tossed in the air above it | friendly, both eyes on the pancake | -195..373, -454..11 |

**Faces:** `friendly`, `reading`, `surprised` (looking up), `screaming` and `winking`, in front, 3/4 and side view. They are his own; those of `bear-head.mjs` do not work for him. He winks with the near eye; in front view with the one on the left of the page. `friendlyTowards([x, y])` from `willem-head.mjs` is `friendly` with the pupils moved, page right and down.

**Fixed details:** chestnut fur, darker and redder than Benny; heavy jaw with two tufts on each cheek; soft bushy brows; dark, square glasses, askew when he screams. Green shirt with dark and ochre checks, a pale green collar and pale sleeves rolled up to just past the elbow; two cream shirt buttons. Sand work trousers with two slanted front pockets, a fly and a row of stitches above the hem; two back pockets. Brown braces with a button at the front, crossed on his back, without buttons there. **From the side only the front brace shows,** from the button up to the top of the near shoulder, where it ends; never one down his back. From behind no glasses show.

**Placing the poses** (at scale 1):
- `read`: his seat is at about y -62 and 225 wide; his feet stand at y 17. The paper runs from x -126 to 126 and from y -294 to -111. Draw the chair behind the figure, with the arms outside x -210 and 210 or below y -150.
- `step`: the back foot stands at y 0, x -55; the front one 29 higher, at x 97. Make a step of the stairs 29 times the scale high, with its edge at about x 45. His far paw, at about x 210, y -297, reaches for a banister: let that end just below it, or draw it behind the paw.
- `scream`: the tip of the nose is at about x 78, y -375, the front of the muzzle at x 92. For nose to nose, put the other one's nose just to the right of it. Better for that is `scream-side`.
- `scream-side`: the tip of the nose is at about x 98, y -397. His left arm, far, goes up in front of him, from x 75 to 179: what he is nose to nose with goes in front of it.
- `pan`: his fist is at x 171, y -151; the pan is empty and level, with its middle at x 308, y -164. A table goes below it, from about y -110 down.
- `pancake`: as `pan`. The pancake is in the figure's group, from x 248 to 369 and y -302 to -226; keep what is behind it calm. Made for a card of the memory game.

**Things he holds:** `newspaper(d, x, y, { turn, scale })`, x, y the middle of the fold, 188 × 132, lines only and never letters; `fryingPan(d, x, y, { turn, scale, flipped })`, x, y where a paw closes around the handle, the middle of the pan 94 to the right; `pancake(d, x, y, { turn, scale })`, x, y its middle, 82 × 51, seen from a little above. `d` is a `drawing()`. At `scale: SIZE` (1.47, exported) they are as large as in his poses. The poses `read`, `pan` and `pancake` draw them already.

**Paws in the poses**, as seen on the page when he faces right. He has a paw of his own at rest, `relax`, with a thumb. In `POSES` every arm says from which side we see the paw (`view`) and where its thumb is on the page (`thumbTo`); the generator works out the thumb from left or right, view and forearm, and stops when they do not agree.

| Pose | Paw | Shape | Seen from | Thumb | Fingers |
| --- | --- | --- | --- | --- | --- |
| `front` | both, hanging | `relax` | back | inside, towards his body | down |
| `quarter` | his right, near | `relax` | back | page right, ahead | down |
| `quarter` | his left, far | `relax` | palm | page right, ahead | down |
| `side` | his right, near | `relax` | back | page right, ahead | down |
| `back` | both, hanging | `relax` | palm side | inside, towards his body | down |
| `read` | both, holding the side edges of the paper | `relax`, three fingers drawn over the paper | back | up, just outside the edge, its tip behind the paper | inwards, in front of the paper |
| `step` | his right, near, hanging and swinging back a little | `relax` | back | page right, ahead | down |
| `step` | his left, far, elbow down, reaching ahead and up | `relax` | palm, with its pad | up | page right, ahead |
| `scream` | his right, near | `open` | palm | page right, towards his head | up |
| `scream` | his left, far | `open` | palm | page left, towards his head | up |
| `scream-side` | his right, near | `open` | palm | page right, towards his head | up and back |
| `scream-side` | his left, far | `open` | back | page right, ahead | up |
| `pan` | his left, far, forearm down | `hold`: the handle level (5 degrees up to the right), across the palm, square to the forearm | palm | page right, over the handle, on the side of the pan | around the handle from below, in front of it |
| `pan` | his right, near, on his hip | `relax` | back | up | page right and down |
| `pancake` | both | as `pan` | as `pan` | as `pan` | as `pan` |
| `thumb` | his left, page right, elbow down and a little out | `thumb` | palm, the curled fingers to us | straight up | curled, page right |
| `thumb` | his right, page left, hanging | `relax` | back | inside, towards his body | down |

**Body and clothes are separate.** Frame, poses, arms, lower body and head know nothing of what he wears; `OUTFITS.work` in `willem.mjs` holds his clothes and his glasses. The comment above `OUTFITS` explains every part.

## Superbear

> **Secret: he is uncle Willem.** Until the book with the reveal, nothing on a page may link the two, unless its approved description asks for it: not in one picture as a hint, no glasses, checked shirt or braces near Superbear, no cape, mask, gloves or paw-print clasp near Willem, and nothing in a `label`. In book 1 only the tip of the cape on page 6 shows (`capeCorner`, below), without the clasp.

- **Sheets:** `superbear.svg` (front, 3/4, side and back), `superbear-poses.svg` (thumb up, proud, lifting, flying) and `superbear-details.svg` (three faces, the clasp, the corner of the cape). All come from `../generators/superbear.mjs`, which puts another outfit on the body of `willem.mjs`.
- **Use:** `superbear(pose, { face, facing, day, id, seed })` from `../generators/superbear.mjs`, exactly as `tim()`: it returns `{ figure, shadow }`. Mark it `<!-- from characters/superbear-poses.svg#pose-fly + expression-determined -->`. Always pass the page's `day`. The default `id` is `superbear-<pose>`.
- **Facing:** everything faces right; `facing: 'left'` turns him around. Never use a negative `scale()`.
- **Size:** 450 units from floor to ears at scale 1, one and a half times Tim, on the same scale.
- **Weight in the file:** 22–39 KB per figure.

| Pose | View | Own face | Bounds (x, y) |
| --- | --- | --- | --- |
| `front` | front | proud | -211..209, -454..8 |
| `quarter` | 3/4 | proud | -179..183, -455..10 |
| `side` | side | proud | -146..102, -463..4 |
| `back` | back, the whole cape | none | -208..209, -455..6 |
| `thumb` | front, thumb up, the other paw on his hip | proud | -200..264, -455..8 |
| `proud` | 3/4, both paws on his hips, wind in the cape | proud | -214..167, -458..10 |
| `lift` | front, both paws carrying something heavy that is not drawn | determined | -233..232, -508..8 |
| `fly` | body from the side, tipped forward, head 3/4, one arm stretched ahead, cape streaming behind | determined | -279..384, -346..56 |

**Faces:** `proud`, `determined` and `startled`, in front, 3/4 and side view. They are in `superbear.mjs`; the names of Willem's faces do not work.

**Fixed details:** teal shirt with long sleeves and three cream buttons; teal long johns with knitted ends; ochre shorts with two short, straight legs and a cream drawstring in a bow; long yellow washing-up gloves with a wide end; bare feet; a dark blue mask around the eyes, up to the sides of the head. No glasses, no hood. From behind only the cape, the sleeves, the gloves and his legs show: no mask, buttons, bow or clasp.

**The cape:** an old curtain. Outside bright red (`#d9402f`), inside deep red (`#94202c`). Straight, down to his shins, with a hem 22 wide and big cream stitches in it; along the sides a strip of the bright cloth is turned over to the inside. It closes with a round golden clasp with a paw print. From the clasp one narrow edge runs straight to the middle of the top of each shoulder and goes over it; from there the cape hangs behind him. It never lies on the caps of his shoulders, his sleeves or his chest. From the front we see the inside behind him, from the side and the back the outside. In a pose, `cape` is how far the wind takes the hem, in units, or `'stream'` for flight.

**The loose tip of the cape:** `capeCorner(d, x, y, { turn, scale, flipped })`, with `d` a `drawing()`. It uses the same cloth, hem, stitches and line weights as the worn cape, and is as large as the worn cape at the same scale.
- x, y is the middle of the slit it comes out of, about 135 wide and level; the tip hangs down to 132 below it, a little left of the middle. Bounds -73..67, -12..136. The upper edge is loose: draw the lid, or whatever it sticks out of, over the first 10 units.
- On the right is the hem with its stitches, on the left the side of the cape, folded over so that the deep red inside shows. `flipped: true` mirrors it and keeps the light. `turn` turns it around x, y.
- Scale the group (`svg({ attrs })`), not `scale`, to keep the lines in proportion. For book 1, page 6, use the scale of the bears on that page and an id that says nothing, such as `red-cloth`. It weighs 4 KB.

**Placing the poses** (at scale 1):
- `lift`: the hollows of the palms are at y -485, x -165 and 165; the fingertips curl up to y -508 on the outside. Let what he lifts sink into the palms, about to y -487, and draw it over the fingertips or let them show at its ends.
- `fly`: the origin is on the page, not a floor; lift the figure by a transform of its own and leave the shadow on the floor below, or out. The fist ends at about x 384, the hem of the cape is at x -279 to -253. Only a small piece of neck shows, between his jaw and his shoulder. The author approved this pose as it is: do not redraw it.

**Paws in the poses**, as seen on the page when he faces right. As for Willem the generator works out each thumb and stops when it does not agree with the pose.

| Pose | Paw | Shape | Seen from | Thumb | Fingers |
| --- | --- | --- | --- | --- | --- |
| `front` | both, hanging a little away from him | `relax` | back | inside, towards his body | down |
| `quarter` | his right, near / his left, far | `relax` | back / palm | page right, ahead | down |
| `side` | his right, near | `relax` | back | page right, ahead | down |
| `back` | both, hanging | `relax` | palm side | inside, towards his body | down |
| `thumb` | his left, page right | `thumb`, forearm out and up | palm, the curled fingers to us | straight up | curled |
| `thumb`, `proud` | on his hips | `relax` | back | up | inwards and down |
| `lift` | both, bent back at the wrist, a little cupped | `carry` | heel of the palm, the pad above it | towards his head, curled up | three, apart, outwards and up |
| `fly` | his right, near, stretched ahead from the shoulder, below his chin | `fist` | back | on top | curled, knuckles ahead |
| `fly` | his left, far, along the other side of his body | not shown | | | |

## Jimmy

- **Sheets:** `jimmy.svg` (front, 3/4, side and back), `jimmy-poses.svg` (seven poses) and `jimmy-faces.svg` (seven faces, the end of his tail, the sock). All come from `../generators/jimmy.mjs`; his head is in `../generators/jimmy-head.mjs`. The pose `hatch` is Jimmy of the style sample.
- **Use:** `jimmy(pose, { face, facing, day, id, seed, shell })` from `../generators/jimmy.mjs`, exactly as `tim()`: it returns `{ figure, shadow }`. Mark it `<!-- from characters/jimmy-poses.svg#pose-roar + expression-roaring -->`. Always pass the page's `day`. The default `id` is `jimmy-<pose>`.
- **Facing:** everything faces right; `facing: 'left'` turns him around. Never use a negative `scale()`. From the front his tail comes out on the right of the page, with `facing: 'left'` on the left.
- **Size:** 257 units from floor to eyes, on the scale of the others: Pom 268, Tim 300, uncle Willem 450. His head is 180 wide, wider than that of any young bear; with his tail he is about 240 wide. Use one scale for all of them on the same ground.
- **Weight in the file:** 13–24 KB per figure.

| Pose | Page | View | Own face | Bounds (x, y) |
| --- | --- | --- | --- | --- |
| `front` | | front | hatching | -92..150, -257..9 |
| `quarter` | | 3/4 | hatching | -146..113, -257..9 |
| `side` | | side | hatching | -150..119, -264..8 |
| `back` | | back | none | -145..91, -257..4 |
| `hatch` | 8 | front, standing, arms flung out and up | hatching | -93..150, -260..9; with the shell from y -308 |
| `lap` | 9 | 3/4, on his bottom, leaning back, legs ahead, looking up | content | -144..140, -236..4 |
| `roar` | 10 | 3/4, standing, head back, arms flung out, tail stiff | roaring | -166..128, -275..9 |
| `chase` | 11 | body from the front, whirling to the right, head 3/4 diving at the tip of his tail | chasing | -119..163, -253..9 |
| `sock` | 12 | front, sitting, soles to us, a sock between his teeth | nibbling | -96..150, -234..2 |
| `scream` | 14 | side, upright, both arms up, mouth wide open | screaming | -143..118, -266..8 |
| `eat` | 16 | front, sitting, a napkin around his neck, cheeks full | munching | -105..150, -235..2 |

Page 13 shows only the end of his tail: `tailTip`, below. He is not on page 15.

**Faces:** `hatching`, `content` (looking up), `roaring` (eyes screwed up), `chasing` (looking down at his tail), `nibbling` (looking aside), `screaming` (tiny pupils) and `munching` (full cheeks, eyes shut), in front, 3/4 and side view. They are his own; those of `bear-head.mjs` do not work for him. A face alone does not add the sock or the napkin: those belong to the poses. The yawn, the sneeze and the lick are only in the text, not in a description, so they are not drawn.

**Fixed details:** blue-green with a cream belly with three folds; eyes in two bumps on top of a broad head; a blush on each cheek; three dark spots by his eyes and four strokes on his jaw; a thick tail that curls up. Two claws on each tiny hand and no thumb, three toes on each foot. Standing he shows the top of his feet; the soles, with cream pads, only when he sits with his legs towards us.

**Teeth:** white triangles, 10 above and 8 below, from the front and in 3/4. From the side we see his near half: 5 above and 4 below. With his mouth closed the upper ones stick out over his lip. Full cheeks and the sock cover some.

**The shell:** `shell: true` puts the cap of eggshell on his head. Only on page 8; it is off by default. The other pieces of the egg are not part of him; the style sample has them.

**Things of his:** `d` is a `drawing()`.
- `sock(d, x, y, { turn, scale, flipped })`: ochre with two cream stripes, x, y the middle of its open end, bounds -19..46, -14..79. The pose `sock` draws one already; use this for the second one on page 12.
- `tailTip(d, x, y, { turn, scale, flipped })`: the last part of his tail, bounds -27..71, -87..25. It curls up to the right. The root, on the left, has no outline: let it go behind the door.

**Placing the poses** (at scale 1):
- `lap`: his seat is at y 0, about x -40 to 30. For page 9 he sits on Pom's lap in her pose `cuddle`; her entry says how to place the two.
- `chase`: he stands on his left foot, at x 46. The tip of his tail is at x 137, y -114, just under his snout.
- `sock`, `eat`: he sits at y 0, about 150 wide between his feet. The rim of a drawer can come up to y -50, a table to about y -60, without hiding the sock or the napkin.
- `scream`: the tip of his nose is at about x 112, y -196. Uncle Willem's in `scream-side` is at x 98, y -397, so for nose to nose Jimmy has to stand about 200 higher, or Willem lower. His far arm goes in front of Willem's. On page 14 he stands on the chest.
- From the side his open mouth has no inside: what is behind him shows between his jaws (`side`, `scream`). Keep that; do not fill it.

## The house

The house of uncle Willem and the bears, at the edge of the wood: stone below, timber above, a wide slate-violet roof with a few patches (ochre tiles, two boards), a skylight in the attic, a round-topped green front door, a workshop against the right side.

- **Sheet:** `house.svg`, with uncle Willem and Tim at the front door, and beside it the house as it looks far away. From `../generators/house.mjs`.
- **Use:** `house({ scale, line, day, id, seed })` returns `{ figure, shadow }`. It is drawn at its final size, so place both with a translate only: `svg({ attrs: 'transform="translate(x y)"' })`. The origin is on the ground in the middle of the front door. Mark it `<!-- from characters/house.svg#house-far -->`.
- **`scale`** is the scale of a bear who stands at the front door. **`line`** is the weight of the outlines: 4.4 close by, about 2.2 at scale 0.07 (page 4 of `egg-in-the-attic`). Below scale 0.2 the boards, stones, tiles, door knobs and glints are left out.
- **Real sizes** (Tim 300, uncle Willem 450): front door 400 wide and 520 high, front wall 1600 wide, ridge at 1600, side wall 1100 deep, workshop 500 wide with doors of 465. Tim comes a little over halfway up the door; uncle Willem walks in upright.
- **Bounds** at scale 1: -1330..1430, -2020..50.
- **View:** the front from a little to the left and from above, the workshop on the right. There is one view so far. It has no `facing`: do not mirror it, the door and the workshop would change sides.
- **Never:** a red roof, or anything that hints at Superbear.
- **Weight in the file:** 18 KB far away, about 50 KB close by.

## Things in the attic

From `../generators/attic.mjs`; the comments there explain the room, the door, the lamp, the bags and the old chest.

- **Chest of drawers:** `drawers(d, x, y, { scale, only })`, low and sturdy, the upper drawer shut and the lower one pulled out. x, y is the middle of the front of the open drawer, on the floor; at the scale of the bears it is 282 wide and 212 high. Without `only` it is whole and empty. For someone in it: `only: 'back'`, then the figure at `y + DRAWER.seat * scale`, then `only: 'front'`. `DRAWER` is `{ seat: -22, half: 112, rim: -73 }`: the bottom, half the room between the sides, and the upper edge of the front. `knobs: [1]` leaves out the left knob of the shut drawer (`[-1]` the right one), for when only a scrap of it would show behind someone.
- **The door without the rail of the stairs:** `attic({ day, door: true, rail: false })` leaves only the post of the banister, without the light from below, for someone who stands in front of it in the doorway.

The small basket for the berries is a thing of `egg-in-the-attic`: `basket(d, x, y, { turn, scale, low })` in `generators/basket.mjs` of that book. x, y is the top of the handle, where a paw closes around it; 68 wide and 84 high, `low` less with a lower handle, empty. For a paw that carries it see Tim on page 12: the figure, then the basket over it, then `fist()` over the handle, the back of the paw to us, fingers down over the outside of the handle, the thumb hidden behind them.

## The shared rig

`../generators/bear.mjs` draws the body of every bear and `../generators/bear-head.mjs` the head. The comment at the top of each explains all options. A character module (such as `tim.mjs`) holds a frame, clothes and poses, and nothing else.

### Views
`front`, `quarter` (3/4), `side` and `back`. Everything is drawn facing right; `facing: 'left'` mirrors the points before they are washed. The head may have its own view, at most one step from the body: `head: { view: 'quarter' }` on a side body.

In `quarter` and `side` the arms and legs are called `near` and `far`. The near side is the bear's own right, on the left of the page. In `front` and `back` they are `left` and `right`, as seen on the page.

### Frame
One object per bear with the shoulders, arms, legs and feet in front view, and a `profile`: how far the trunk sticks out to the side, the front and the back at each height. The turned views are cut out of that profile, so they need no frames of their own.

### Drawing order
1. `b.back()`: the far arm (turned views).
2. `b.torso()`.
3. Feet and trousers. Turned or sitting: `b.trousers(cloth, { top, to, w })` draws the feet too. Standing in front and back view: `b.legs({ bare: false })`, then the trousers as a form of the character itself.
4. `b.near()`: the near arm (turned views), then `b.strap()`. From the side the strap comes first: the arm is closer to us and lies over it. The strap stops on top of the shoulder; the part on the back is never shown from the side.
5. In the back view the straps go before the trousers, so that they end behind them.
6. `bearHead(...)`, then `b.frontArms()` for forearms that cross the body or the head.

Draw clothes with `b.d`, never with the bare drawing, or they will not lean and turn along.

### Clothes in a turned view
`b.wrap(points)` takes points on the front of the clothes, as drawn in front view, and wraps them around the body for the current view. A bib, pocket or patch is therefore drawn once. `b.rim(side, y)` is the outline of the trunk at a height, for what runs along the edge. For something on one side of the body in a turned view use `b.own * side`, as Tim's straps do, so it stays on the same side when the bear faces left.

### Trousers in a turned view
`b.trousers` makes a round seat and tummy with legs that go straight down to nearly level hems. The legs always show a split: a gap, or from the side the near leg in front with a glimpse of the far one.
- `to`: where a leg ends, 0.5 the knee, 1 the ankle, about 0.42 for short bloomers. It may differ per leg: `{ near, far }`, or `{ left, right }` for a bear that sits.
- `w`: half the width of a leg at the hip, halfway and at the hem. A larger middle value makes the leg puff.
- `bare: true` for trousers that end above the ankle.
- Benny draws his own legs when he runs, pushes, sits or tumbles (`stride()` and `legToUs()` in `benny.mjs`).
- Pom draws her own round bloomers in 3/4 and side view (`puffs()` in `pom.mjs`) and only takes the position of the hems from `b.trousers`.
- It returns `{ near, far, left, right }`. Each has `left[2]`, `hem` and `right[2]` along the hem, and `down`, for turn-ups, bands and stitches.

### Sitting and tumbling
`seated: true` in a pose, front view only. The trunk, arms and head keep the coordinates of the standing figure and come down together; `tip`, `squash` and `drop` change how. The legs come towards us: `legs: { left: { foot: [x, y], turn }, right }`, with `foot` the centre of the sole on the page. At y about -20 it rests on the floor, higher it is in the air; further from the middle, more of the leg shows.

Clothes: test `b.seated` and call `b.trousers(cloth, { top, over })` with the bib in front view as `top`. Draw the bib line, waist and pockets in `over`, so the legs come in front of them. Copy `sit` and `tumble` from `tim.mjs` and fit the paws to the arm lengths of the bear.

### Feet
- `b.leg(side)` draws a foot that stands: the top of it, flat on the floor, with two toe lines. `yaw` turns it to any direction, `pitch` lifts the heel (positive) or the toes (negative). `bare: false` draws only what comes out of long trousers.
- `sole(d, colors, x, y, r, turn)` is the underside with its pads. Only for a foot that really faces us; a bear that sits or tumbles gets it by itself.
- `contact(drawing, b.ground())` draws the shadow right under the feet.

### Paws
Three fingers and a thumb. `hand`: `rest`, `relax`, `point`, `open`, `cup`, `grip`, `hold`, `fist`, `thumb` (thumb up), `carry` (palm up under a load), `indicate` (pointing at something close by, from the back; `point` is from the thumb side) or `two` (forefinger and middle finger up, the thumb folded over the palm, seen from the palm); `thumb`: 1 for the upper (outer) edge of the arm, -1 for the lower; `palm: true` shows the pad (`open`, `cup`). `rest` is a closed mitten without a visible thumb, as in the approved sketch.

`relax` is a resting paw with a thumb. `hold` is only the palm behind something with a handle; the thing goes over it, and then the fingers and the thumb (`closeAround()` in `willem.mjs`).

### Shoulders from the side
With `aside: { joint, top }` in the frame the near shoulder sits there in side view, on the page, instead of following from the front view. Willem uses it: under his ear, halfway the depth of his chest, below his collar.

### Sleeves
`b.sleeve(side, { to })` gives the points of an arm in a sleeve: the sleeve, the bare forearm with the paw, and where the sleeve ends. The rig draws bare arms only; a bear with sleeves draws its own torso and arms with these points, as `willem.mjs` does.

### Faces
`calm`, `thinking`, `glad`, `startled`, `calling`, `whispering`, `grinning`, `laughing`, `dreaming`. Each works for every bear in front, 3/4 and side view; from behind there is no face. An expression is written once, in front view; where that does not fit a view, `f.view` tells which one is drawn (see `surprised` in `tim.mjs`).

### Adding a bear
1. Copy the structure of `tim.mjs`: colours, frame, `POSES`, clothes, the function that puts them together, the sheets.
2. Take `neck` to `r` of the frame from the approved sketch; then set `profile` so that its widths match them, and `hip`, `leg`, `cloth`, `foot` and `stance`.
3. Check the four views first, then the poses, with crops of shoulders, armpits, elbows, paws and feet.
4. The core (`bear.mjs`, `bear-head.mjs`) should not need changes for a new bear. A change there can change every bear: run all character generators and look at the result.

### Not there yet
Sitting in 3/4, side or back view, and lying down. In front view the standing trousers are a fixed form; a bear that walks or runs uses `quarter` or `side`.
