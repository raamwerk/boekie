/*
 * The browser half of `pnpm art bake` (see bake.mjs). It is loaded into a page
 * that holds one SVG and defines two globals:
 *
 *   bakePlan(options)      splits the SVG into layers; returns { layers: count } or { error }
 *   bakeLayer(options, i)  renders layer i; returns { box, images, opacity?, motion? }, { empty } or { error }
 *
 * The plan:
 * - Every element the art animates becomes a sprite layer.
 * - Static content becomes layers in between, in paint order. A static element
 *   moves down past a sprite when it can't cover it anywhere along its motion,
 *   so most static content ends up in the bottom layer.
 * - Elements that only change the colour of everything under them are folded
 *   into the layers under them instead of becoming layers: paper textures over
 *   the whole canvas and `mix-blend-mode: multiply` overlays. Both are a
 *   per-pixel affine map of colour (C → A·C + B), and applying that map to each
 *   layer gives exactly the same picture as applying it to all of them.
 */
(() => {
  const NOT_PAINTED = 'defs, mask, clipPath, pattern, marker, symbol, filter, linearGradient, radialGradient';
  const SHAPES = 'path, rect, circle, ellipse, line, polyline, polygon, text, image, use';
  const BAKE_STYLE =
    '*, *::before, *::after { animation: none !important; transition: none !important; }\n' +
    '[data-bake-hide] { display: none !important; }\n' +
    '[data-bake-solid] { opacity: 1 !important; }';
  /** Canvas units added around boxes for strokes and filter spread. */
  const MARGIN = 12;

  let state = null;

  window.bakePlan = (options) => {
    try {
      state = plan(options);
      return { layers: state.layers.length };
    } catch (error) {
      return { error: error.message };
    }
  };

  window.bakeLayer = async (options, i) => {
    try {
      if (i === 0) {
        const nothing = await draw(options, new Set());
        if (paintedBounds(nothing)) {
          throw new Error('a group paints pixels of its own (e.g. a filter that ignores SourceGraphic)');
        }
      }
      return await renderLayer(options, state.layers[i]);
    } catch (error) {
      return { error: error.message };
    }
  };

  function plan({ canvas }) {
    const root = document.querySelector('svg');
    if (root.getAttribute('viewBox') !== `0 0 ${canvas.width} ${canvas.height}`) {
      throw new Error(`viewBox must be 0 0 ${canvas.width} ${canvas.height}`);
    }
    // One canvas unit per CSS pixel, so client boxes are in canvas units.
    root.setAttribute('width', String(canvas.width));
    root.setAttribute('height', String(canvas.height));

    const painted = [...root.querySelectorAll(SHAPES)].filter((el) => !el.parentElement.closest(NOT_PAINTED));
    painted.forEach((el, i) => el.setAttribute('data-bake', String(i)));
    const index = (el) => Number(el.getAttribute('data-bake'));

    // A <use> of painted content shows whatever of it is visible, so it must
    // land in the same layer as that content (checked once layers are known).
    const reuses = painted
      .filter((el) => el.tagName === 'use')
      .map((use) => {
        const id = (use.getAttribute('href') ?? use.getAttribute('xlink:href') ?? '').replace(/^#/, '');
        const target = root.querySelector(`[id="${CSS.escape(id)}"]`);
        return { use, id, target };
      })
      .filter(({ target }) => target && !target.closest(NOT_PAINTED));

    const animated = [...root.querySelectorAll('*')].filter((el) => el.getAnimations().length);
    for (const el of animated) {
      if (animated.some((other) => other !== el && other.contains(el))) {
        throw new Error(`nested animation in ${describe(el)}; animate only elements without animated ancestors`);
      }
    }
    const motions = new Map(animated.map((el) => [el, el.getAnimations().map(readAnimation)]));

    // Stop all animations, so the styles and boxes read below are resting values.
    const still = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    still.textContent = BAKE_STYLE;
    root.prepend(still);

    const ownerOf = (el) => animated.find((a) => a.contains(el)) ?? null;
    const members = (a) => painted.filter((el) => a.contains(el));
    const sprites = animated
      .filter((a) => members(a).length)
      .sort((a, b) => index(members(a)[0]) - index(members(b)[0]));
    const firstMoving = sprites.length ? index(members(sprites[0])[0]) : Infinity;

    // Sort every painted element into sprites, folds and static content.
    const folds = new Map();
    // A blend inside an isolated group (clip-path, mask, filter, opacity) only
    // mixes with that group's own content; it stays in the layer of that content.
    const localBlends = [];
    for (const el of painted) {
      const blend = blendOf(el, root);
      if (blend.mode !== 'normal' && blend.mode !== 'multiply') {
        throw new Error(`mix-blend-mode ${blend.mode} in ${describe(el)}; only multiply can be baked`);
      }
      if (ownerOf(el)) {
        if (blend.mode !== 'normal') throw new Error(`${describe(el)} blends inside an animated element`);
        continue;
      }
      if (index(el) < firstMoving) continue; // Under every sprite: drawn in the bottom layer as it is.
      const group = isolatingAncestor(blend.node ?? el, root);
      if (blend.mode === 'multiply') {
        if (group) localBlends.push({ el, group });
        else folds.set(index(el), 'multiply');
      } else if (!group && coversCanvas(el.getBoundingClientRect(), canvas)) {
        folds.set(index(el), 'over');
      }
    }

    // Barriers split the paint order: sprites (layers of their own) and folds.
    const barriers = [
      ...sprites.map((el) => ({ at: index(members(el)[0]), sprite: el })),
      ...[...folds.keys()].map((at) => ({ at, fold: true })),
    ].sort((a, b) => a.at - b.at);
    const segments = Array.from({ length: barriers.length + 1 }, () => []);
    const envelopes = new Map(sprites.map((el) => [el, envelope(el, motions.get(el))]));

    for (const el of painted) {
      if (ownerOf(el) || folds.has(index(el))) continue;
      const box = inflate(el.getBoundingClientRect(), MARGIN);
      let k = barriers.filter((b) => b.at < index(el)).length;
      // Move down past sprites this element can't cover, as long as it stays
      // above every static element it overlaps.
      while (k > 0) {
        const barrier = barriers[k - 1];
        if (barrier.fold || overlaps(box, envelopes.get(barrier.sprite))) break;
        const passed = segments.slice(k).flat();
        if (passed.some((other) => index(other) < index(el) && overlaps(box, inflate(other.getBoundingClientRect(), MARGIN)))) break;
        k--;
      }
      segments[k].push(el);
    }

    const layers = [];
    const foldsAbove = (top) => [...folds].filter(([at]) => at > top);
    segments.forEach((segment, k) => {
      if (segment.length) {
        const sorted = segment.map(index).sort((a, b) => a - b);
        layers.push({ members: sorted, folds: foldsAbove(sorted.at(-1)) });
      }
      const sprite = barriers[k]?.sprite;
      if (sprite) layers.push(spriteLayer(sprite, layers.length));
    });

    const layerOf = new Map(layers.flatMap((layer, i) => layer.members.map((m) => [m, i])));
    for (const { el, group } of localBlends) {
      const under = painted.filter((other) => group.contains(other) && index(other) < index(el));
      if (under.some((other) => layerOf.get(index(other)) !== layerOf.get(index(el)))) {
        throw new Error(`${describe(el)} blends with content in another layer; keep moving parts out of its group`);
      }
    }
    for (const { use, id, target } of reuses) {
      const parts = [target, ...target.querySelectorAll(SHAPES)].filter((el) => el.hasAttribute('data-bake'));
      if (parts.some((el) => layerOf.get(index(el)) !== layerOf.get(index(use)))) {
        throw new Error(`<use href="#${id}"> and #${id} end up in different layers; reuse content from <defs> instead`);
      }
    }

    still.remove();
    return { svg: new XMLSerializer().serializeToString(root), layers, foldMaps: new Map() };

    function spriteLayer(el, key) {
      const own = members(el).map(index);
      const layer = { members: own, folds: foldsAbove(own.at(-1)) };
      const animations = motions.get(el);
      const keys = new Set(animations.flatMap((a) => a.keyframes.flatMap((k) => Object.keys(k))));
      const unsupported = [...keys].find((key) => !['offset', 'easing', 'transform', 'opacity'].includes(key));
      if (unsupported) throw new Error(`${describe(el)} animates ${unsupported}; only transform and opacity can be baked`);
      if (keys.has('transform') && el.getAttribute('transform')) {
        throw new Error(`${describe(el)} has a transform attribute and a transform animation; wrap it in a <g>`);
      }
      // Keyframe lengths are in the parent's units, so they scale with it; the
      // parent must not rotate or stretch.
      const parent = el.parentElement.getCTM();
      const uniform = Math.abs(parent.b) < 1e-6 && Math.abs(parent.c) < 1e-6 && Math.abs(parent.a - parent.d) < 1e-6;
      if (keys.has('transform') && !uniform) {
        throw new Error(`${describe(el)} animates transform inside a rotated or stretched group`);
      }
      const style = getComputedStyle(el);
      const [ox, oy] = style.transformOrigin.split(' ').map(parseFloat);
      const ref = style.transformBox === 'fill-box' ? el.getBBox() : { x: 0, y: 0 };
      const local = { x: ref.x + ox, y: ref.y + oy };
      layer.origin = {
        x: parent.a * local.x + parent.c * local.y + parent.e,
        y: parent.b * local.x + parent.d * local.y + parent.f,
      };
      layer.animations = animations.map((a) => ({
        keyframes: a.keyframes.map((k) =>
          'transform' in k ? { ...k, transform: containerUnits(k.transform, parent.a, canvas.width, el) } : k,
        ),
        timing: a.timing,
      }));
      // A fading element is drawn opaque; its layer carries the resting opacity.
      if (keys.has('opacity')) {
        el.setAttribute('data-bake-solid-key', String(key));
        layer.solid = String(key);
        const opacity = parseFloat(style.opacity);
        if (opacity !== 1) layer.opacity = opacity;
      }
      return layer;
    }
  }

  function readAnimation(animation) {
    const timing = animation.effect.getTiming();
    return {
      keyframes: animation.effect.getKeyframes().map((frame) => {
        const out = {};
        for (const [key, value] of Object.entries(frame)) {
          if (key === 'computedOffset' || key === 'composite' || value === null) continue;
          if (key === 'easing' && value === 'linear') continue;
          out[key] = value;
        }
        return out;
      }),
      timing: {
        duration: timing.duration,
        delay: timing.delay,
        iterations: timing.iterations === Infinity ? 'infinite' : timing.iterations,
        direction: timing.direction,
        easing: timing.easing,
        fill: timing.fill,
      },
    };
  }

  /** The area a sprite can reach while it moves, in canvas units. */
  function envelope(el, animations) {
    const rect = el.getBoundingClientRect();
    const scale = el.parentElement.getCTM().a;
    let shift = 0;
    let turn = 0;
    let grow = 0;
    for (const { keyframes } of animations) {
      for (const { transform } of keyframes) {
        if (!transform) continue;
        for (const [, n] of transform.matchAll(/(-?[\d.]+)px/g)) shift = Math.max(shift, Math.abs(n * scale));
        for (const [, n] of transform.matchAll(/rotate\((-?[\d.]+)deg\)/g)) turn = Math.max(turn, Math.abs(n));
        for (const [, args] of transform.matchAll(/scale[XY]?\(([^)]*)\)/g)) {
          for (const n of args.split(',')) grow = Math.max(grow, Math.abs(parseFloat(n) - 1));
        }
      }
    }
    const reach = Math.hypot(rect.width, rect.height);
    return inflate(rect, MARGIN + shift + reach * ((turn * Math.PI) / 180 + grow));
  }

  function blendOf(el, root) {
    for (let node = el; node && node !== root; node = node.parentElement) {
      const mode = getComputedStyle(node).mixBlendMode;
      if (mode !== 'normal') return { mode, node };
    }
    return { mode: 'normal', node: null };
  }

  /** The nearest ancestor that composites its content on its own, below the root. */
  function isolatingAncestor(el, root) {
    for (let node = el.parentElement; node && node !== root; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (
        parseFloat(style.opacity) < 1 ||
        style.filter !== 'none' ||
        style.clipPath !== 'none' ||
        style.maskImage !== 'none' ||
        (style.mask && style.mask !== 'none') ||
        style.isolation === 'isolate' ||
        style.mixBlendMode !== 'normal'
      ) {
        return node;
      }
    }
    return null;
  }

  function coversCanvas(rect, canvas) {
    return rect.left <= 1 && rect.top <= 1 && rect.right >= canvas.width - 1 && rect.bottom >= canvas.height - 1;
  }

  function inflate(rect, by) {
    return { left: rect.left - by, top: rect.top - by, right: rect.right + by, bottom: rect.bottom + by };
  }

  function overlaps(a, b) {
    return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
  }

  function describe(el) {
    const id = el.id ? ` id="${el.id}"` : '';
    const cls = el.getAttribute('class') ? ` class="${el.getAttribute('class')}"` : '';
    return `<${el.tagName}${id}${cls}>`;
  }

  /** `translate(6px, -3px)` in local units → canvas lengths in container query units. */
  function containerUnits(transform, scale, width, el) {
    if (/matrix|perspective|%/.test(transform)) throw new Error(`${describe(el)}: transform ${transform} can't be baked`);
    return transform.replace(
      /(-?[\d.]+(?:e-?\d+)?)px/g,
      (_, n) => `${+((parseFloat(n) * scale * 100) / width).toFixed(4)}cqw`,
    );
  }

  /** Draws the SVG at the largest width with only the given painted elements. */
  async function draw({ canvas, scale }, visible, solid) {
    const full = { width: canvas.width * scale, height: canvas.height * scale };
    const doc = new DOMParser().parseFromString(state.svg, 'image/svg+xml');
    const root = doc.documentElement;
    root.setAttribute('width', String(full.width));
    root.setAttribute('height', String(full.height));
    const style = doc.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = BAKE_STYLE;
    root.prepend(style);
    for (const el of root.querySelectorAll('[data-bake]')) {
      if (!visible.has(Number(el.getAttribute('data-bake')))) el.setAttribute('data-bake-hide', '');
    }
    if (solid) root.querySelector(`[data-bake-solid-key="${solid}"]`)?.setAttribute('data-bake-solid', '');
    const blob = new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const out = new OffscreenCanvas(full.width, full.height);
      out.getContext('2d', { willReadFrequently: true }).drawImage(img, 0, 0, full.width, full.height);
      return out;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /** The smallest box around pixels that aren't fully transparent, or null. */
  function paintedBounds(source) {
    const { data, width, height } = source.getContext('2d').getImageData(0, 0, source.width, source.height);
    let x0 = width;
    let y0 = height;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < height; y++) {
      const row = y * width * 4;
      for (let x = 0; x < width; x++) {
        if (data[row + x * 4 + 3] > 1) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          y1 = y;
        }
      }
    }
    return x1 < 0 ? null : { x0, y0, x1, y1 };
  }

  async function foldMap(options, at) {
    if (!state.foldMaps.has(at)) {
      const picture = await draw(options, new Set([at]));
      state.foldMaps.set(at, picture.getContext('2d').getImageData(0, 0, picture.width, picture.height).data);
    }
    return state.foldMaps.get(at);
  }

  /** Renders one layer, folds the colour maps above it in, trims it and encodes every width. */
  async function renderLayer(options, layer) {
    const { canvas, widths, scale, snap, quality } = options;
    const full = { width: canvas.width * scale, height: canvas.height * scale };
    const picture = await draw(options, new Set(layer.members), layer.solid);
    const bounds = paintedBounds(picture);
    if (!bounds) return { empty: true };

    const x0 = Math.floor(bounds.x0 / snap) * snap;
    const y0 = Math.floor(bounds.y0 / snap) * snap;
    const x1 = Math.min(full.width, Math.ceil((bounds.x1 + 1) / snap) * snap);
    const y1 = Math.min(full.height, Math.ceil((bounds.y1 + 1) / snap) * snap);

    if (layer.folds.length) {
      const ctx = picture.getContext('2d');
      const image = ctx.getImageData(x0, y0, x1 - x0, y1 - y0);
      const px = image.data;
      for (const [at, mode] of layer.folds) {
        const map = await foldMap(options, at);
        for (let y = 0; y < y1 - y0; y++) {
          for (let x = 0; x < x1 - x0; x++) {
            const i = (y * (x1 - x0) + x) * 4;
            if (!px[i + 3]) continue;
            const j = ((y + y0) * full.width + x + x0) * 4;
            const a = map[j + 3] / 255;
            if (!a) continue;
            for (let c = 0; c < 3; c++) {
              px[i + c] = mode === 'multiply' ? px[i + c] * (1 - a + (a * map[j + c]) / 255) : px[i + c] * (1 - a) + map[j + c] * a;
            }
          }
        }
      }
      ctx.putImageData(image, x0, y0);
    }

    const images = [];
    for (const pageWidth of widths) {
      const f = pageWidth / full.width;
      const w = Math.round((x1 - x0) * f);
      const h = Math.round((y1 - y0) * f);
      const out = new OffscreenCanvas(w, h);
      const ctx = out.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(picture, x0, y0, x1 - x0, y1 - y0, 0, 0, w, h);
      const bytes = new Uint8Array(await (await out.convertToBlob({ type: 'image/webp', quality })).arrayBuffer());
      let binary = '';
      for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      images.push({ width: w, data: btoa(binary) });
    }

    const box = [x0 / scale, y0 / scale, (x1 - x0) / scale, (y1 - y0) / scale];
    const result = { box, images };
    if (layer.opacity !== undefined) result.opacity = layer.opacity;
    if (layer.animations) {
      const pct = (v) => `${+v.toFixed(3)}%`;
      result.motion = {
        origin: `${pct(((layer.origin.x - box[0]) / box[2]) * 100)} ${pct(((layer.origin.y - box[1]) / box[3]) * 100)}`,
        animations: layer.animations,
      };
    }
    return result;
  }
})();
