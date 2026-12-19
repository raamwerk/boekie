# Hands, limbs and facing

The two most common drawing errors are hands that are wrong (swapped left and right, upside down, thumb on the wrong side, not attached to the wrist) and bodies that do not agree with themselves (legs turned one way, torso another, shoulders a third). Both come from drawing each part as a separate shape and judging it by eye afterwards. They are prevented by **building** characters so that the mistake cannot happen, and by **deciding** the facing and the hands before drawing anything.

## 1. Build characters as rigs

Every recurring character is a small skeleton that a function turns into shapes, not a pile of hand-placed paths. The skeleton has joints (hip, shoulder, elbow, wrist, knee, ankle, neck), the limbs are computed from joint positions, and the hands are built in a frame attached to the wrist. Write this as a generator module of the character (`generators/<name>.mjs`) that the sheet and every page import.

- **One facing flip per pose.** A pose is built facing one way (right, say) and mirrored as a whole group *before* shading and highlights, so the light stays where the style guide says. Never flip single parts, and never flip a finished pose with a negative `scale()` (that breaks the light and the shading).
- **Near and far side.** In any view that is not straight on or from behind, one side of the body faces the viewer: the near arm and the near leg are the same body side. The far arm and far leg are drawn first (behind the torso), the torso next, the near arm and leg last. Do not mix them up.
- **Hands live in a wrist frame.** A hand is drawn in a local frame: origin at the wrist, x along the forearm, thumb side at one fixed local side (say y negative). The arm's direction then rotates the hand with it, so it can never be upside down or detached. The hand starts just inside the wrist and shares the forearm's fill and outline; arm and hand are one form.
- **Left and right hands are mirrors, not copies.** Define each hand shape once for one side. The other side is the same shape mirrored in the local frame (flip the thumb side), never the same path reused.
- **A fixed set of hand shapes per character**, drawn and approved on the model sheet: relaxed, open, pointing, holding, whatever the pages need. Pages pick from the set. A page that needs a new hand shape adds it to the sheet first.
- **Digit count and style are fixed per character** (three fingers and a thumb, a mitten with a thumb notch, a paw with pads) and recorded in the character's manifest entry. Hands on every page use the same count.
- **Pose parameters, not coordinates.** Poses are described by angles or targets (shoulder-to-wrist target plus which way the elbow bends). The elbow bends so the forearm folds forwards, the knee bends forwards, and the generator keeps that by taking only a bend direction of +1 or -1.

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

Also: draw the thumb as its own smaller shape coming off the side of the hand, with a visible gap between it and the fingers (a thumb pressed into the fingers turns the silhouette into a blob); fingers differ a little in length and spacing, never a perfect starfish; fingers never bend backwards; the thumb attaches on the wrist side of the palm, closer to the wrist than the fingers; the hand is about as long as the face is tall (stylised smaller for children's books, but not smaller than a quarter of the forearm).

## 3. Decide the facing before drawing

Write a **pose spec** for every character on the page *before* drawing, as a comment at the top of the generator. It costs nothing and removes the guesswork:

```
// Fox: facing right, 3/4 view. Head turned a little more to the right than the torso (looking at the hare).
//      Near side = his left side (the one facing us). Weight on the near foot.
//      Near arm: reaches forward-right, hand 'open'. Far arm: hangs, hand 'relax', mostly hidden by the torso.
//      Feet: both point right (the way the hips face). Tail: behind him, to the left.
```

Use one of these views for the whole body: **front, 3/4 left, 3/4 right, side left, side right, back**.

**Rules that keep the body consistent**
- Think of the body as a chain: head → shoulders → ribcage → hips → feet. Neighbours may differ by **one step** at most (front → 3/4, 3/4 → side). The head may lead the torso by one step (looking over the shoulder), and the shoulders may tilt against the hips (the classic weight-shift pose: weight on one leg, hips tilted one way, shoulders the other way), but the *facing* of shoulders and hips never differs by more than a step in total.
- **The torso and the hips are never turned in opposite directions.** Facing right at the shoulders and facing left at the hips is the mistake to avoid.
- **Feet point where the hips face** or where the character is moving. A character walking right has toes pointing right.
- **Arms hang from the shoulders** that the torso shows: in side view both arms attach at the same side of the chest, the near one in front, the far one hidden or just peeking out behind.
- Construct on a **centre line**: a vertical line from head to feet that curves towards the facing direction, with the shoulder line and hip line crossing it (perpendicular in a front view, narrowing as the body turns away). Quadrupeds work the same: head, spine, hips and tail follow one line, and all four feet point the way the animal faces.
- The face direction, the gaze and the body direction should support the story and the page turn (the checklist's composition gate): decide them together.

## 4. Use approved views

Turnaround views share horizontal guide lines (top of head, eyes, shoulders, hips, knees, ground), so the same part sits at the same height in every view. The model sheet shows each character as a **turnaround** (the views the pages need, at least front, 3/4 and side) and the hand set. Pages use only views and hands that exist on the sheet, via the pose function or `sheetPose`. If a page needs a view or a gesture that the sheet does not have, stop and add it to the sheet (and its manifest entry) first, instead of inventing it on the page. Record the available facings and hand shapes in `art/characters/manifest.md`.

## 5. Check

After rendering, check these on the review image's **silhouette and colour views**, with the pose spec in hand:
- Does each hand sit at the end of its arm, with the thumb where section 2 says?
- Do head, torso, hips and feet agree with the pose spec's facing?
- Is the near side the same body side for arm and leg, and drawn in front?
