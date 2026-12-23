# Characters: the bear-brothers series

What a page generator needs to place the characters, so it does not have to read the sheets. Drawing rules and colours are in `../style-guide.md`; the sheets in this folder are the source of truth for shapes.

Bounds are at scale 1, relative to the origin of the pose (x to the right, y down; negative y is above the origin). The origin is on the floor, between the feet.

## Tim

- **Sheets:** `tim.svg` (front, 3/4, side, back and sitting, paws, feet) and `tim-poses.svg` (four poses, five faces). Both come from `../generators/tim.mjs`; one file with everything would be over the 150 KB limit.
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
| `sit` | front, on the floor, legs forward, lap free | glad | -99..98, -252..5 |
| `tumble` | front, fallen on his bottom, arms flung out, feet in the air | startled | -168..147, -236..5 |

**Fixed details:** straight blue trousers with one row of stitches above the hem, two cream buttons, a breast pocket with a yellow pencil on his own right side, straps that cross on his back, two back pockets.

**Paws in the poses**, as seen on the page when he faces right:

| Pose | Paw | Shape | Seen from | Thumb |
| --- | --- | --- | --- | --- |
| `think` | his left, page right | `rest`, closed against his head | back | not shown |
| `walk` | his left, far | `point`, forefinger on top | thumb side | folded over the curled fingers |
| `call` | his right, near | `cup`, upright beside his mouth | back | page right, towards the mouth |
| `tumble` | both | `open` | palm | up, towards his head |
| others | both | `rest`, hanging or on the floor | back | not shown |

## Benny

- **Sheets:** `benny.svg` (front, 3/4, side, back and sitting) and `benny-poses.svg` (four poses, four faces). Both come from `../generators/benny.mjs`. His paw shapes and his feet are those of Tim's sheet.
- **Use:** `benny(pose, { face, facing, day, id, seed })` from `../generators/benny.mjs`, exactly as `tim()`: it returns `{ figure, shadow }`. Mark it `<!-- from characters/benny-poses.svg#pose-push + expression-grinning -->`. Always pass the page's `day`. The default `id` is `benny-<pose>`.
- **Facing:** everything faces right. `facing: 'left'` turns him around and keeps the light, the shadows, the loose strap (his own right) and the patch (his own left) where they belong. Never use a negative `scale()`.
- **Size:** 283 units from floor to ears; a little shorter than Tim (300) and clearly broader. Use one scale for all bears on the same ground.
- **Faces:** all of `bear-head.mjs`, and `indignant`, which only Benny has (in `benny.mjs`): getting the blame, brows down, looking aside.
- **Weight in the file:** 17–28 KB per figure; `sit` and `tumble` are the heaviest.

| Pose | View | Own face | Bounds (x, y) |
| --- | --- | --- | --- |
| `front` | front | grinning | -111..111, -283..6 |
| `quarter` | 3/4 | grinning | -97..101, -282..10 |
| `side` | side | grinning | -66..92, -286..4 |
| `back` | back | none | -111..111, -283..6 |
| `sit` | front, on the floor, legs wide, lap free | laughing | -132..133, -242..11 |
| `hips` | front, paws on his hips, elbows out | grinning | -124..124, -282..5 |
| `push` | body from the side, head 3/4, leaning in, both arms stretched ahead | grinning | -87..149, -264..5 |
| `cheer` | 3/4, running, both arms up | laughing | -115..162, -299..4 |
| `tumble` | front, fallen on his bottom, arms flung out, feet in the air | startled | -133..162, -229..5 |

**Fixed details:** green trousers with two equally long legs, each ending halfway down the shin in an equal pale green turn-up, with a bit of bare shin below; an ochre patch with big stitches on the front of his own left knee; the strap on his own left buttoned (cream button), the one on his own right loose, over his shoulder from behind and hanging down his front with an ochre end; the bib corner on that side flopped down, with its pale inside showing; straps that cross on his back; one back pocket, on his own right.

**Where the patch and the strap may show:** the patch is only on the front of his trousers. It is out of sight from behind, from the side when that leg is the far one, and in `tumble`, where we see the back of his trouser legs. The loose strap with its ochre end lies on his front or his tummy, never over a leg.

**His legs in action:** `push`, `cheer`, `tumble` and `sit` have `limbs` instead of `legs`. A hip and an ankle per leg (`push`, `cheer`; the knee follows, thigh and shin keep their length), or a hip and the centre of the sole (`tumble`, `sit`). A new running or falling pose for a page is made the same way, in `benny.mjs`.

**Paws in the poses**, as seen on the page when he faces right:

| Pose | Paw | Shape | Seen from | Thumb |
| --- | --- | --- | --- | --- |
| `hips` | both | `rest`, closed on his hips | back | not shown |
| `push` | both; his left, far, a little higher | `rest`, closed, straight ahead | back | not shown |
| `cheer` | both | `open` | palm | towards his head |
| `tumble` | both | `open` | palm | up, towards his head |
| others | both | `rest`, hanging or on the floor | back | not shown |

**Placing `push`:** what he pushes goes to the right. The near paw ends at about x 131, y -115, the far one at about x 146, y -141. Let it cover the tips of the paws a little.

## Pom

- **Sheets:** `pom.svg` (front, 3/4, side, back, sitting, tumbled) and `pom-poses.svg` (four poses, four faces, her paws, the apple). Both come from `../generators/pom.mjs`.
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
| `sit` | front, on the floor, legs forward, lap free | delighted | -79..78, -219..4 |
| `tumble` | front, fallen on her bottom, arms flung out, feet in the air | startled | -125..135, -211..5 |

**Faces:** her own `calm`, `curious`, `delighted`, `startled`, `whispering` and `munching` are in `pom.mjs`; `dreaming` comes from the shared head. She always has big eyes and a blush. The other shared faces work too, but `thinking`, `glad` and `calling` have smaller eyes and no blush: add her own version to `FACES` in `pom.mjs` before using one.

**Fixed details:** short lilac dungarees with round, puffed legs, gathered into a pale band just above the knee; bare shins; two cream buttons; a big pale pocket in the middle of the bib with a three-leaf clover sticking out; straps that cross on her back, no back pockets. No lashes, bows or other girl clichés.

**The apple:** `apple(d, x, y, { turn, scale, bitten })`, green, about 46 wide, x, y its middle. In every book she eats one once: `pom('eat')`. The bite is on the upper left, towards her mouth. `bitten: false` gives a whole one.

**Paws in the poses**, as seen on the page when she faces right:

| Pose | Paw | Shape | Seen from | Thumb |
| --- | --- | --- | --- | --- |
| `eat` | her left, page right | `grip`, around the front of the apple | back | behind the apple |
| `hush` | her left, page right | closed, the forefinger straight up (`ssh()` in `pom.mjs`, not the shared `point`) | back | hidden behind the curled fingers |
| `dream` | both, her left over her right | `rest` | back | not shown |
| `tumble` | both | `open` | palm | up, towards her head |
| others | both | `rest`, hanging or on the floor | back | not shown |

**Evening:** her lilac is close to `mauve`. Put a light or gold plane, `dusk` or `haze` behind her legs. On `gold` her fur needs the ink to stand out.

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
4. `b.near()`: the near arm (turned views), then `b.strap()`. When `b.reaches` is true (side view, near arm forward) the strap comes first.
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
Three fingers and a thumb. `hand`: `rest`, `point`, `open`, `cup` or `grip`; `thumb`: 1 for the upper (outer) edge of the arm, -1 for the lower; `palm: true` shows the pad (`open`, `cup`). `rest` is a closed mitten without a visible thumb, as in the approved sketch.

### Faces
`calm`, `thinking`, `glad`, `startled`, `calling`, `whispering`, `grinning`, `laughing`, `dreaming`. Each works for every bear in front, 3/4 and side view; from behind there is no face. An expression is written once, in front view.

### Adding a bear
1. Copy the structure of `tim.mjs`: colours, frame, `POSES`, clothes, the function that puts them together, the sheets.
2. Take `neck` to `r` of the frame from the approved sketch; then set `profile` so that its widths match them, and `hip`, `leg`, `cloth`, `foot` and `stance`.
3. Check the four views first, then the poses, with crops of shoulders, armpits, elbows, paws and feet.
4. The core (`bear.mjs`, `bear-head.mjs`) should not need changes for a new bear. A change there can change every bear: run all character generators and look at the result.

### Not there yet
Sitting in 3/4, side or back view, and lying down. In front view the standing trousers are a fixed form; a bear that walks or runs uses `quarter` or `side`.
