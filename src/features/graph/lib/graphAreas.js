// Shapes and images on the graph (owner, 2026-12-07; not in production).
//
// A shape marks out an area (a section of the chart): a rectangle, ellipse
// or diamond with a soft fill, a border and a title along its top. An image
// is a picture brought in from a file, e.g. a map or a plan to lay the
// entities over. Both are components of the graph like the annotations
// (kept with it, copied, undone, filtered), with a width and a height of
// their own and a layer: behind the entities and links ("back", where they
// start) or over them ("front"). Layouts and physics leave them where they
// are put.
//
// Attributes: annotationType 'shape' | 'image'; areaWidth / areaHeight in
// graph units; areaOpacity 0.05-1 (a shape's fill, an image as a whole);
// layer 'back' | 'front'; zOrder (among those of one layer; higher is
// nearer); for an image, `image` (a data URL) and imageName.

export const AREA_TYPES = Object.freeze({ shape: 'Shape', image: 'Image' });
export const AREA_ACTIONS = Object.freeze(['add_shape', 'add_image']);
export const AREA_MENU_ACTIONS = Object.freeze(['area_resize', 'area_front', 'area_back']);

// A shape's outlines. `value` is what the shape is kept as (vis-network's
// name where it has one, so Customize ▸ Form keeps working), `points` the
// outline in a unit box
// (0-1 across and down) for the tiles and previews; those without points
// are a rectangle or an ellipse. `round`: drawn with rounded corners.
// `wide`: it starts wider than tall (an area to hold things); the others
// are regular figures and start as tall as they are wide.
const star = Array.from({ length: 10 }, (_, index) => {
  const angle = ((-90 + index * 36) * Math.PI) / 180;
  const radius = index % 2 ? 0.2 : 0.5;
  return [Number((0.5 + radius * Math.cos(angle)).toFixed(3)), Number((0.5 + radius * Math.sin(angle)).toFixed(3))];
});
const DIAMOND = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]];
const TRIANGLE = [[0.5, 0], [1, 1], [0, 1]];
const PENTAGON = [[0.5, 0], [1, 0.38], [0.81, 1], [0.19, 1], [0, 0.38]];
const HEXAGON = [[0.25, 0], [0.75, 0], [1, 0.5], [0.75, 1], [0.25, 1], [0, 0.5]];
const OCTAGON = [[0.29, 0], [0.71, 0], [1, 0.29], [1, 0.71], [0.71, 1], [0.29, 1], [0, 0.71], [0, 0.29]];
export const AREA_SHAPES = Object.freeze([
  { value: 'box', wide: true, label: 'Rounded rectangle' },
  { value: 'square', wide: true, label: 'Rectangle' },
  { value: 'ellipse', wide: true, label: 'Ellipse' },
  { value: 'diamond', label: 'Diamond', points: DIAMOND },
  { value: 'round-diamond', label: 'Rounded diamond', points: DIAMOND, round: true },
  { value: 'triangle', label: 'Triangle', points: TRIANGLE },
  { value: 'round-triangle', label: 'Rounded triangle', points: TRIANGLE, round: true },
  { value: 'pentagon', label: 'Pentagon', points: PENTAGON },
  { value: 'round-pentagon', label: 'Rounded pentagon', points: PENTAGON, round: true },
  { value: 'hexagon', label: 'Hexagon', points: HEXAGON },
  { value: 'round-hexagon', label: 'Rounded hexagon', points: HEXAGON, round: true },
  { value: 'octagon', label: 'Octagon', points: OCTAGON },
  { value: 'round-octagon', label: 'Rounded octagon', points: OCTAGON, round: true },
  { value: 'rhomboid', wide: true, label: 'Parallelogram', points: [[0, 0], [0.667, 0], [1, 1], [0.333, 1]] },
  { value: 'right-rhomboid', wide: true, label: 'Parallelogram, leaning right', points: [[0.333, 0], [1, 0], [0.667, 1], [0, 1]] },
  { value: 'tag', wide: true, label: 'Tag', points: [[0, 0], [0.625, 0], [1, 0.5], [0.625, 1], [0, 1]] },
  { value: 'concave-hexagon', wide: true, label: 'Banner', points: [[0, 0.025], [0.125, 0.5], [0, 0.975], [1, 0.975], [0.875, 0.5], [1, 0.025]] },
  { value: 'vee', label: 'Chevron', points: [[0, 0], [0.5, 0.333], [1, 0], [0.5, 1]] },
  { value: 'star', label: 'Star', points: star },
]);
// Names Customize ▸ Form may give a shape besides those above.
const SHAPE_ALIASES = { dot: 'ellipse', circle: 'ellipse', circularImage: 'ellipse' };
export const areaShape = (shape) => AREA_SHAPES.find((entry) => entry.value === (SHAPE_ALIASES[shape] || shape)) || AREA_SHAPES[0];
// The size a new shape starts at: { width, height }.
export const shapeSize = (shape) => (areaShape(shape).wide
  ? { width: AREA_DEFAULTS.width, height: AREA_DEFAULTS.height }
  : { width: AREA_DEFAULTS.side, height: AREA_DEFAULTS.side });

// A shape may have no fill at all; an image must stay visible.
export const AREA_LIMITS = Object.freeze({ MIN: 20, MAX: 20000, OPACITY_MIN: 0.05 });
export const opacityMin = (type) => (type === 'image' ? AREA_LIMITS.OPACITY_MIN : 0);
export const AREA_DEFAULTS = Object.freeze({ width: 320, height: 200, side: 240, shapeOpacity: 0, fillOpacity: 0.2, imageOpacity: 1, imageSide: 480 });
// An image file: how large it may be, and the longer side it is kept at.
export const IMAGE_LIMITS = Object.freeze({ FILE_BYTES: 12 * 1024 * 1024, SIDE: 2000, DATA_CHARS: 2_500_000 });

// 'shape' | 'image' | null
export const areaTypeOf = (node) => {
  const type = String(node?.annotationType || '').toLowerCase();
  return type === 'shape' || type === 'image' ? type : null;
};
export const isArea = (node) => areaTypeOf(node) !== null;

// A field left empty is not a value (it keeps the fallback).
const clamp = (value, min, max, fallback) => {
  const number = value == null || value === '' ? NaN : Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
};

// How a shape or image is drawn: { width, height, opacity, layer, zOrder }.
export const areaLook = (node = {}) => {
  const image = areaTypeOf(node) === 'image';
  return {
    width: Math.round(clamp(node.areaWidth, AREA_LIMITS.MIN, AREA_LIMITS.MAX, AREA_DEFAULTS.width)),
    height: Math.round(clamp(node.areaHeight, AREA_LIMITS.MIN, AREA_LIMITS.MAX, AREA_DEFAULTS.height)),
    opacity: clamp(node.areaOpacity, opacityMin(image ? 'image' : 'shape'), 1, image ? AREA_DEFAULTS.imageOpacity : AREA_DEFAULTS.shapeOpacity),
    layer: node.layer === 'front' ? 'front' : 'back',
    zOrder: Number.isFinite(Number(node.zOrder)) ? Number(node.zOrder) : 0,
  };
};

// A new shape: an outline with no fill (Resize… gives it one). It carries
// no colours of its own: it is drawn in the
// theme's (--graph-area-fill, --graph-area-border, --graph-area-title) and
// follows a change of theme, until Customize gives it its own.
export const shapeNode = ({ shape = 'box', label = '' } = {}) => {
  const kept = AREA_SHAPES.some((entry) => entry.value === shape) ? shape : 'box';
  const size = shapeSize(kept);
  return {
    label: String(label ?? ''),
    shape: kept,
    font: { size: 14 },
    annotationType: 'shape',
    areaWidth: size.width,
    areaHeight: size.height,
    areaOpacity: AREA_DEFAULTS.shapeOpacity,
    layer: 'back',
    zOrder: 0,
  };
};
// The size an image of `width` x `height` pixels is first shown at: its
// longer side no more than `side` graph units, its proportions kept.
export const fitImageSize = (width, height, side = AREA_DEFAULTS.imageSide) => {
  const w = Number(width) > 0 ? Number(width) : side;
  const h = Number(height) > 0 ? Number(height) : side;
  const scale = Math.min(1, side / Math.max(w, h));
  return { width: Math.max(AREA_LIMITS.MIN, Math.round(w * scale)), height: Math.max(AREA_LIMITS.MIN, Math.round(h * scale)) };
};

// A new image from what readImageFile gave.
export const imageNode = ({ dataUrl, width, height, name = '' } = {}) => {
  const size = fitImageSize(width, height);
  return {
    label: '',
    shape: 'square',
    image: String(dataUrl || ''),
    imageName: String(name || '').slice(0, 120),
    annotationType: 'image',
    areaWidth: size.width,
    areaHeight: size.height,
    areaOpacity: AREA_DEFAULTS.imageOpacity,
    layer: 'back',
    zOrder: 0,
  };
};

// Resize…'s answer as a patch. With `keepRatio`, the side that was changed
// leads and the other follows (the width when both were).
export const resizePatch = (node, { width, height, opacity, keepRatio = false } = {}) => {
  const now = areaLook(node);
  let nextWidth = clamp(width, AREA_LIMITS.MIN, AREA_LIMITS.MAX, now.width);
  let nextHeight = clamp(height, AREA_LIMITS.MIN, AREA_LIMITS.MAX, now.height);
  if (keepRatio && now.width > 0 && now.height > 0) {
    const ratio = now.width / now.height;
    if (Math.round(nextWidth) !== now.width) nextHeight = clamp(nextWidth / ratio, AREA_LIMITS.MIN, AREA_LIMITS.MAX, now.height);
    else if (Math.round(nextHeight) !== now.height) nextWidth = clamp(nextHeight * ratio, AREA_LIMITS.MIN, AREA_LIMITS.MAX, now.width);
  }
  // Opacity is asked in percent.
  const percent = opacity == null || opacity === '' ? NaN : Number(opacity);
  const nextOpacity = Number.isFinite(percent) ? clamp(percent / 100, opacityMin(areaTypeOf(node)), 1, now.opacity) : now.opacity;
  return { areaWidth: Math.round(nextWidth), areaHeight: Math.round(nextHeight), areaOpacity: Number(nextOpacity.toFixed(2)) };
};

// A shape's own colours: { fill, border }, each '' for the theme's. They
// are kept in `color` ({ background, border }) like an entity's, but each
// on its own (a fill does not give the border its colour).
export const areaColors = (node) => {
  const color = node?.color && typeof node.color === 'object' ? node.color : {};
  const own = (value) => (typeof value === 'string' && value.trim() ? value.trim() : '');
  return { fill: own(color.background), border: own(color.border) };
};

// The Customize popup's changes (GraphAreaBox: only the fields changed, of
// label, shape, fill, border, width, height, opacity in percent) as a patch
// for one shape or image.
export const areaEditPatch = (node, changes = {}) => {
  const patch = {};
  const shape = areaTypeOf(node) === 'shape';
  if (shape && 'label' in changes) patch.label = String(changes.label ?? '');
  if (shape && 'shape' in changes) patch.shape = areaShape(changes.shape).value;
  if (shape && ('fill' in changes || 'border' in changes)) {
    const now = areaColors(node);
    const fill = 'fill' in changes ? String(changes.fill || '') : now.fill;
    const border = 'border' in changes ? String(changes.border || '') : now.border;
    patch.color = fill || border ? { ...(fill ? { background: fill } : {}), ...(border ? { border } : {}) } : null;
  }
  if ('width' in changes || 'height' in changes || 'opacity' in changes) Object.assign(patch, resizePatch(node, changes));
  return patch;
};

// Dragging a corner handle. `from`: { width, height, position } when the
// drag began; `corner`: { sx, sy }, each -1 or 1 (left/right, top/bottom);
// `pointer`: where the pointer is, in graph units. The opposite corner
// stays where it is. With `keepRatio`, the proportions of `from` are kept
// (the side dragged further leads). -> { width, height, position }
export const cornerResize = (from, corner, pointer, { keepRatio = false } = {}) => {
  const anchor = { x: from.position.x - (corner.sx * from.width) / 2, y: from.position.y - (corner.sy * from.height) / 2 };
  let width = clamp(corner.sx * (pointer.x - anchor.x), AREA_LIMITS.MIN, AREA_LIMITS.MAX, from.width);
  let height = clamp(corner.sy * (pointer.y - anchor.y), AREA_LIMITS.MIN, AREA_LIMITS.MAX, from.height);
  if (keepRatio && from.width > 0 && from.height > 0) {
    const least = AREA_LIMITS.MIN / Math.min(from.width, from.height);
    const most = AREA_LIMITS.MAX / Math.max(from.width, from.height);
    const scale = Math.max(least, Math.min(most, Math.max(width / from.width, height / from.height)));
    width = from.width * scale;
    height = from.height * scale;
  }
  width = Math.round(width);
  height = Math.round(height);
  return { width, height, position: { x: anchor.x + (corner.sx * width) / 2, y: anchor.y + (corner.sy * height) / 2 } };
};

// Bring to Front / Send to Back: over or behind the entities and links,
// and past every other shape and image of that layer. `others`: the
// attributes of the graph's other shapes and images.
export const layerPatch = (layer, others = []) => {
  const target = layer === 'front' ? 'front' : 'back';
  const orders = others.map((node) => areaLook(node)).filter((look) => look.layer === target).map((look) => look.zOrder);
  if (!orders.length) return { layer: target, zOrder: 0 };
  return { layer: target, zOrder: target === 'front' ? Math.max(...orders) + 1 : Math.min(...orders) - 1 };
};

// An image file as a data URL no larger than IMAGE_LIMITS.SIDE on its
// longer side: -> Promise<{ dataUrl, width, height, name }>. Photographs
// stay JPEG; anything else keeps its transparency (PNG, or WebP when the
// PNG would be heavy). Rejects with a message that can be shown.
export const readImageFile = (file) => new Promise((resolve, reject) => {
  if (!file || !/^image\//.test(file.type || '')) {
    reject(new Error('Choose an image file (PNG, JPEG, WebP, GIF or SVG).'));
    return;
  }
  if (file.size > IMAGE_LIMITS.FILE_BYTES) {
    reject(new Error(`The image is too large (at most ${Math.round(IMAGE_LIMITS.FILE_BYTES / (1024 * 1024))} MB).`));
    return;
  }
  const failed = () => reject(new Error('The image could not be read.'));
  const reader = new FileReader();
  reader.onerror = failed;
  reader.onload = () => {
    const picture = new Image();
    picture.onerror = failed;
    picture.onload = () => {
      const naturalWidth = picture.naturalWidth || 300;
      const naturalHeight = picture.naturalHeight || 150;
      // A drawing (SVG) is kept as it is: it stays sharp at any size.
      // (Drawn as a picture, nothing inside it can run.)
      const source = String(reader.result || '');
      if (file.type === 'image/svg+xml' && source.length <= IMAGE_LIMITS.DATA_CHARS) {
        resolve({ dataUrl: source, width: naturalWidth, height: naturalHeight, name: String(file.name || '').replace(/\.[a-z0-9]+$/i, '') });
        return;
      }
      const scale = Math.min(1, IMAGE_LIMITS.SIDE / Math.max(naturalWidth, naturalHeight));
      const width = Math.max(1, Math.round(naturalWidth * scale));
      const height = Math.max(1, Math.round(naturalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d');
      if (!context) {
        failed();
        return;
      }
      context.drawImage(picture, 0, 0, width, height);
      let dataUrl = file.type === 'image/jpeg' ? canvas.toDataURL('image/jpeg', 0.88) : canvas.toDataURL('image/png');
      if (dataUrl.length > IMAGE_LIMITS.DATA_CHARS && file.type !== 'image/jpeg') {
        const lighter = canvas.toDataURL('image/webp', 0.9);
        if (lighter.startsWith('data:image/webp') && lighter.length < dataUrl.length) dataUrl = lighter;
      }
      resolve({ dataUrl, width, height, name: String(file.name || '').replace(/\.[a-z0-9]+$/i, '') });
    };
    picture.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
});
