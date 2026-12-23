# Hands, limbs and facing

The two most common drawing errors are hands that are wrong (swapped left and right, upside down, thumb on the wrong side, not attached to the wrist) and bodies that do not agree with themselves (legs turned one way, torso another, shoulders a third). Both come from drawing each part as a separate shape and judging it by eye afterwards. They are prevented by **building** characters so that the mistake cannot happen, and by **deciding** the facing and the hands before drawing anything.

## 1. Build characters as rigs

Every character with arms or legs, main or side, recurring or not, is a small skeleton that a function turns into shapes, not a pile of hand-placed paths. The skeleton has joints (hip, shoulder, elbow, wrist, knee, ankle, neck), the limbs are computed from joint positions, and the hands are built in a frame attached to the wrist. Write this as a generator module of the character (`generators/<name>.mjs`) that the sheet and every page import. **There is no tier of characters exempt from these rules**: side characters, background figures that show their hands and characters that appear on a single page get the same rig, hand function, pose spec and hand table as the main characters. Only the design process differs (sketches and a model sheet for recurring characters). Give it a small rig module, or at least a documented local rig in the page generator, that follows the rules below (joints, wrist frame, one hand function with `side`, `view` and `shape`).

- **One facing flip per pose.** A pose is built facing one way (right, say) and mirrored as a whole group *before* shading and highlights, so the light stays where the style guide says. Never flip single parts, and never flip a finished pose with a negative `scale()` (that breaks the light and the shading).
- **Near and far side.** In any view that is not straight on or from behind, one side of the body faces the viewer: the near arm and the near leg are the same body side. The far arm and far leg are drawn first (behind the torso), the torso with its clothes next, the near arm and leg last. So the near arm lies over a strap, never under it.
- **Hands live in a wrist frame.** A hand is drawn in a local frame: origin at the wrist, x along the forearm, thumb side at one fixed local side (say y negative). The arm's direction then rotates the hand with it, so it can never be upside down or detached. The hand starts just inside the wrist and shares the forearm's fill and outline; arm and hand are one form.
- **Shape, view and side are three independent parameters of a hand.** *Shape* is what the hand does (relax, open, point, grip, hold-an-object, ...), *view* is back of the hand or palm as seen by the viewer, *side* is the character's left or right hand. Mirroring is only the left/right flip of the geometry in the wrist frame, and it is valid only for the **same shape and the same view**. A palm view is a different drawing from a back view (not a mirror of it), and a hand holding an object is a different shape from an empty one. So "right hand = mirror of left hand" does not hold when one hand holds something and the other does not, or when one shows the palm and the other the back. The skeleton decides side and view (the palm normal follows from the elbow direction and the forearm twist, see section 2b); the mirror only produces the silhouette.
- **One hand function takes `side`, `view` and `shape`** (for example `hand({ side, view, shape })`), with one set of geometry per shape and view. A hand without a side cannot be drawn. Never reuse one path for all hands with a hard-coded thumb side (`if (n[1] < 0) flip` is the tell).
- **A fixed set of hand shapes per character**, drawn and approved on the model sheet: relaxed, open, pointing, holding, whatever the pages need. Pages pick from the set. A page that needs a new hand shape adds it to the sheet first.
- **Digit count and style are fixed per character** (three fingers and a thumb, a mitten with a thumb notch, a paw with pads) and recorded in the character's manifest entry. Hands on every page use the same count.
- **Pose parameters, not coordinates.** Poses are described by angles or targets (shoulder-to-wrist target plus which way the elbow bends). The elbow bends so the forearm folds forwards, the knee bends forwards; the generator takes a bend direction of +1 or -1, so check that it is the right one.
- **Code blocks only what is always wrong.** A generator may throw on something no body can do, such as an elbow that folds backwards in a pure side view. Don't add checks on style, pose or composition, or on anything that has exceptions: they cost good drawings. When in doubt, leave it to the eye.

## 2. Thumb and hand rules

Check each hand against this table before choosing its shape; the first two lines cover most pages.

| Situation | What is visible and where the thumb is |
| --- | --- |
| Arm hanging, character seen from the front | The hand is seen from the side or slightly from the back. The thumb is on the **inner** side (towards the body), pointing forwards. |
| Arm hanging, character seen from the side | The near hand's thumb points **forwards** (the direction the character faces). |
| Hand raised with the palm towards the viewer (a wave, "stop") | The thumb is on the **inner** side (towards the body's centre line), the little finger outside. |
| Hand raised with the back of the hand towards the viewer | The thumb is on the **outer** side. |
| Pointing | Index finger extended along the forearm's direction, thumb tucked on the side towards the body. |
| Holding something | The fingers wrap round the object on its far side from the viewer, so what you see is the back of the fingers and the thumb on the near side; the object sits in the palm, not behind the wrist. |
| Left and right hand together | They mirror each other; when one shows the palm the other normally shows the palm too (palms facing each other, or both facing the viewer). |

**Gripping an object (broom, handle, rope, branch):** the hand is oriented to the object, not the other way round. The fingers curl around an axis; the object's long axis must be **parallel to that curl axis**, which in the wrist frame runs across the palm, roughly perpendicular to the forearm. A hand rotated 90 degrees from this has its fingers cutting through the shaft instead of wrapping it.
1. Write the object's axis in page terms ("broom shaft vertical, bristles down") and convert it to the wrist frame; the grip's curl axis must match it.
2. The grip function takes the object's axis angle as an argument and rotates the hand about the object (`hand({ side, view, shape: 'grip', objectAxis })`); the forearm then follows from the wrist, not the reverse.
3. The shaft passes through the closed hand between palm and fingers: palm and the thumb's base on the near side, fingertips and thumb tip closing round the far side. Draw the object so the fingers overlap it where they wrap (in front of it) and the palm sits behind it, so the fingers never pass through it.
4. Check in the crop: the shaft enters and leaves the hand on opposite sides, parallel to the knuckle line.

Every hand shape has a **readable thumb**, also the relaxed hand (a hand without a thumb cannot be checked). Draw it as part of the palm's one outline, not as a separate blob: the thumb base widens out of the palm, with notches only at the tip and at the web between thumb and index finger. Also: keep a visible gap between the thumb and the fingers (a thumb pressed into the fingers turns the silhouette into a blob); fingers differ a little in length and spacing, never a perfect starfish; fingers never bend backwards; the thumb attaches on the wrist side of the palm, closer to the wrist than the fingers; the hand is about as long as the face is tall (stylised smaller for children's books, but not smaller than a quarter of the forearm).

### Elbow first (when the arm is bent or the palm matters)

Wrist twist (pronation/supination) is not a free choice: it follows from where the elbow points and where the palm has to face. An elbow direction that makes the needed twist anatomically impossible (a forearm turned more than about 90 degrees from its natural position) cannot be rescued by the hand; change the elbow.

1. Put the arm in 3D: shoulder, elbow and wrist points (x right, y up, z towards the viewer).
2. Decide where the palm must face (towards the body, the viewer, the object): the palm normal.
3. Thumb direction = palm normal x forearm axis (elbow to wrist) for a left hand; flip the sign for a right hand. Check the sign convention once against a known case (left arm hanging, palm towards the thigh: thumb forwards).
4. Project to the page: the thumb's x gives the **thumb side in page terms**, and the sign of the normal's z gives palm or back view.
5. Write these numbers in the generator comment, and let the code **assert** that the thumb side on the page equals the derived one (throw if not).

A throw-away debug overlay helps: render shoulder-elbow-wrist lines and a thumb arrow once, look, then delete it. Keep this proportionate: simple hanging hands need only the table above.

## 3. Decide the facing before drawing

Write a **pose spec** for every character on the page *before* drawing, as a comment at the top of the generator. It costs nothing and removes the guesswork:

```
// Fox: facing right, 3/4 view. Head turned a little more to the right than the torso (looking at the hare).
//      Near side = his left side (the one facing us). Weight on the near foot.
//      Near arm: reaches forward-right, hand 'open'. Far arm: hangs, hand 'relax', mostly hidden by the torso.
//      Feet: both point right (the way the hips face). Tail: behind him, to the left.
```

**Per visible hand, the spec must say:** which hand (left or right of the character's own body, and near or far), shape, view (palm or back, as seen by the viewer), the thumb side **in page terms**, what it holds (for a grip: the object's axis in page terms, parallel to the hand's curl axis), and the elbow direction. A hand described only as a shape ("thumb on top, finger lines below") does not count: nothing forces you to derive the thumb side. Example:

```
//   Near arm = his right (we see his right side). Elbow points down-back.
//   Right hand, near, 'grip' holding the lantern handle, BACK view; thumb on the viewer's left, pointing up.
//   Far arm = his left. Elbow down. Left hand, far, 'relax', PALM view towards the thigh;
//   thumb on the viewer's right, pointing forward. Empty, so not a mirror of the right hand.
```

Use one of these views for the whole body: **front, 3/4 left, 3/4 right, side left, side right, back**.

**Rules that keep the body consistent**
- Think of the body as a chain: head → shoulders → ribcage → hips → feet. Neighbours may differ by **one step** at most (front → 3/4, 3/4 → side). The head may lead the torso by one step (looking over the shoulder), and the shoulders may tilt against the hips (the classic weight-shift pose: weight on one leg, hips tilted one way, shoulders the other way), but the *facing* of shoulders and hips never differs by more than a step in total.
- **The torso and the hips are never turned in opposite directions.** Facing right at the shoulders and facing left at the hips is the mistake to avoid.
- **Feet point where the hips face** or where the character is moving. A character walking right has toes pointing right.
- **Arms hang from the shoulders** that the torso shows: in side view both arms attach at the same side of the chest, the near one in front, the far one hidden or just peeking out behind.
- **Feet stand on the ground.** A character that stands or walks shows the top of its feet, flat on the floor. A sole shows only when it really faces the viewer: sitting with the legs forward, lying, falling, or the lifted back foot of a run seen from behind.
- Construct on a **centre line**: a vertical line from head to feet that curves towards the facing direction, with the shoulder line and hip line crossing it (perpendicular in a front view, narrowing as the body turns away). Quadrupeds work the same: head, spine, hips and tail follow one line, and all four feet point the way the animal faces.
- The face direction, the gaze and the body direction should support the story and the page turn (the checklist's composition gate): decide them together.

**Joints: every part grows out of the next**

A skeleton with the right joints can still look like loose parts. The drawn form has to run on over each joint:
- **Shoulder:** the torso has real shoulders. The arm starts at the top of the shoulder and its outer line continues the shoulder line; no closed outline and no gap between arm and body.
- **Neck:** there is always some neck, or fur, or collar, that joins head and trunk, however short. Background never shows between them, also when the body tips forward or the head turns. From the side the shoulder sits under the head, not behind it.
- **Hip:** the thigh grows out of the hips, and both legs match in thickness and length as far as the view allows, also when they are lifted.
- **Elbow and knee:** the inside of a bend is one short crease. Outlines never cross themselves or fill in to a dark wedge.

**Clothes follow the body, per view**

Clothes are worn by the rig, not pasted on the front view. For each part (straps, collar, pocket, patch, buckle, hems) decide on which side of the body it sits, and draw it only in the views and poses where that side is visible:
- Straps lie on the shoulders, between neck and arm; never floating above them. From the side no strap shows on the back: it ends on top of the shoulder.
- A pair stays a pair: sleeves and trouser legs have the same length in every pose, unless the design says otherwise.
- Nothing that hangs loose covers a joint or a limb by accident.

## 4. Use approved views

Turnaround views share horizontal guide lines (top of head, eyes, shoulders, hips, knees, ground), so the same part sits at the same height in every view. The model sheet shows each character as a **turnaround** (the views the pages need, at least front, 3/4 and side) and the hand set. Pages use only views and hands that exist on the sheet, via the pose function or `sheetPose`. If a page needs a view or a gesture that the sheet does not have, stop and add it to the sheet (and its manifest entry) first, instead of inventing it on the page. Record the available facings and hand shapes in `art/characters/manifest.md`.

## 5. Check

After rendering, check these with the pose spec in hand, first on the review image's **silhouette and colour views**, then **for each pose by itself on enlarged `--crop` renders**. An overview of a whole sheet hides errors. Start with the poses furthest from standing (falling, climbing, flying, reaching, sitting): the turnaround is usually right, and the errors sit there.
- Do neck, shoulders, elbows, hips and knees run on over the joint, without a gap, a closed outline or a dark wedge?
- Does every piece of clothing sit where this view of the body shows it?
- Does each hand sit at the end of its arm, with the thumb where the pose spec says (and section 2 agrees)? Write the per-hand table from the checklist.
- Do head, torso, hips and feet agree with the pose spec's facing?
- Is the near side the same body side for arm and leg, and drawn in front?
