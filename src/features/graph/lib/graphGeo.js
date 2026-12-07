// Geo location of entities (owner, 2026-12-07; not in production).
//
// An entity whose properties hold coordinates is "located". A located
// entity that is selected gets a halo: a ring of map around it, centred on
// its place, fading out toward the entity on the inside and again at its
// outer edge; faint until the pointer is over it. The map is served with
// the app: an outline of the world (public/graph_maps/world-50m.json:
// countries at 1:50 million) and, where it is installed, a detailed map down
// to the streets (lib/graphGeoDetail.js). No outside map service is asked
// anything, so where a subject is never leaves the network.
import { detailFor, drawDetail } from './graphGeoDetail.js';

/* ── Plus codes ─────────────────────────────────────────────────────── */

// A plus code (Open Location Code, an open standard: no service is asked)
// names a place by letters and digits, e.g. "6GXW2Q84+M5J": about 3 metres
// at eleven digits. Within a town the first four are left off and the town
// is said instead: "2Q84+M5J, Addis Ababa".
const OLC = '23456789CFGHJMPQRVWX';
const OLC_FULL = /^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2,7}$/i;
const LAT_UNITS = 2.5e7; // per degree: 8000 (the pairs) x 5^5 (the grid)
const LON_UNITS = 8.192e6; // per degree: 8000 x 4^5

// { lat, lon } -> the full code, eleven digits.
export const plusCode = ({ lat, lon }) => {
  let latValue = Math.floor(Math.round((Math.min(90, Math.max(-90, lat)) + 90) * LAT_UNITS * 1e6) / 1e6);
  let lonValue = Math.floor(Math.round((((((lon + 180) % 360) + 360) % 360)) * LON_UNITS * 1e6) / 1e6);
  latValue = Math.min(latValue, 180 * LAT_UNITS - 1);
  let code = '';
  // The last five digits: each a cell of a 4 x 5 grid inside the one before.
  for (let step = 0; step < 5; step += 1) {
    code = OLC[(latValue % 5) * 4 + (lonValue % 4)] + code;
    latValue = Math.floor(latValue / 5);
    lonValue = Math.floor(lonValue / 4);
  }
  // The first ten: latitude and longitude in turn, twenty to a digit.
  for (let step = 0; step < 5; step += 1) {
    code = OLC[latValue % 20] + OLC[lonValue % 20] + code;
    latValue = Math.floor(latValue / 20);
    lonValue = Math.floor(lonValue / 20);
  }
  return `${code.slice(0, 8)}+${code.slice(8, 11)}`;
};

// A full code -> the middle of its cell, { lat, lon }; null when it is not one.
export const fromPlusCode = (value) => {
  const code = String(value ?? '').trim().toUpperCase();
  if (!OLC_FULL.test(code)) return null;
  const digits = code.replace('+', '');
  let lat = -90;
  let lon = -180;
  let latStep = 400;
  let lonStep = 400;
  for (let index = 0; index < Math.min(10, digits.length); index += 2) {
    latStep /= 20;
    lonStep /= 20;
    lat += OLC.indexOf(digits[index]) * latStep;
    lon += OLC.indexOf(digits[index + 1]) * lonStep;
  }
  for (let index = 10; index < digits.length; index += 1) {
    latStep /= 5;
    lonStep /= 4;
    const cell = OLC.indexOf(digits[index]);
    lat += Math.floor(cell / 4) * latStep;
    lon += (cell % 4) * lonStep;
  }
  return { lat: Number((lat + latStep / 2).toFixed(7)), lon: Number((lon + lonStep / 2).toFixed(7)) };
};

// The town an entity's properties name, for the short form of its code.
const TOWN_KEYS = ['city', 'town', 'locality', 'municipality', 'city_name', 'town_name'].flatMap((name) => [name, name.toUpperCase(), name[0].toUpperCase() + name.slice(1)]);
export const townOf = (node) => {
  if (!node || typeof node !== 'object') return '';
  for (let index = 0; index < TOWN_KEYS.length; index += 1) {
    const value = node[TOWN_KEYS[index]];
    if (typeof value === 'string' && value.trim()) return value.trim().slice(0, 60);
  }
  return '';
};

// How a place is written: "2Q84+M5J, Addis Ababa" with its town, the full
// code without one.
export const plusCodeText = (at, town = '') => {
  const code = plusCode(at);
  return town ? `${code.slice(4)}, ${town}` : code;
};

/* ── Finding the coordinates ────────────────────────────────────────── */

// The property names in use internationally, any letter case: a pair, or
// one property holding both.
const LAT_NAMES = ['latitude', 'lat', 'geo_lat', 'geo_latitude', 'y_coordinate'];
const LON_NAMES = ['longitude', 'lon', 'lng', 'long', 'geo_lon', 'geo_lng', 'geo_longitude', 'x_coordinate'];
const BOTH_NAMES = ['location', 'coordinates', 'coordinate', 'geo', 'geolocation', 'geo_location', 'gps', 'latlng', 'latlon', 'lat_lng', 'lat_lon', 'position_gps'];
const cased = (names) => names.flatMap((name) => [name, name.toUpperCase(), name[0].toUpperCase() + name.slice(1)]);
const LAT_KEYS = cased(LAT_NAMES);
const LON_KEYS = cased(LON_NAMES);
const BOTH_KEYS = cased(BOTH_NAMES);
// A property holding a full plus code.
const CODE_KEYS = cased(['plus_code', 'pluscode', 'plus_codes', 'olc', 'open_location_code', 'location_code']);

const degrees = (value) => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string' || !value.trim()) return null;
  // "9.03", "9.03 N", "38.74°E", "-1.29".
  const match = /^\s*([+-]?\d+(?:\.\d+)?)\s*°?\s*([NSEW])?\s*$/i.exec(value);
  if (!match) return null;
  const number = Number(match[1]);
  return /[SW]/i.test(match[2] || '') ? -Math.abs(number) : number;
};
const place = (lat, lon) => (
  lat != null && lon != null && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0) ? { lat, lon } : null
);
const first = (node, keys) => {
  for (let index = 0; index < keys.length; index += 1) {
    const value = node[keys[index]];
    if (value != null && value !== '') return value;
  }
  return undefined;
};
// One property with both: "lat, lon" (also "lat lon", "lat;lon"), { lat,
// lon } and the like, [lat, lon], or GeoJSON ({ type: 'Point',
// coordinates: [lon, lat] }).
const both = (value) => {
  if (typeof value === 'string') {
    // A full plus code, with or without a town after it.
    const coded = fromPlusCode(value.split(/[\s,]/)[0]);
    if (coded) return coded;
    const parts = value.split(/\s*[,;]\s*|\s+(?=[+-]?\d)/).filter(Boolean);
    return parts.length === 2 ? place(degrees(parts[0]), degrees(parts[1])) : null;
  }
  if (Array.isArray(value)) return value.length === 2 ? place(degrees(value[0]), degrees(value[1])) : null;
  if (value && typeof value === 'object') {
    if (Array.isArray(value.coordinates) && value.coordinates.length >= 2) return place(degrees(value.coordinates[1]), degrees(value.coordinates[0]));
    return place(degrees(first(value, LAT_KEYS)), degrees(first(value, LON_KEYS)));
  }
  return null;
};

// Where an entity is: { lat, lon } in degrees, or null. (0, 0) is "not
// filled in", not a place.
export const geoOf = (node) => {
  if (!node || typeof node !== 'object' || node.annotationType) return null;
  const pair = place(degrees(first(node, LAT_KEYS)), degrees(first(node, LON_KEYS)));
  if (pair) return pair;
  const combined = first(node, BOTH_KEYS);
  const found = combined === undefined ? null : both(combined);
  if (found) return found;
  const code = first(node, CODE_KEYS);
  return typeof code === 'string' ? fromPlusCode(code.split(/[\s,]/)[0]) : null;
};

// "9.03° N, 38.74° E"
export const geoText = ({ lat, lon }) => (
  `${Math.abs(lat).toFixed(2)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon).toFixed(2)}° ${lon < 0 ? 'W' : 'E'}`
);

/* ── Settings ───────────────────────────────────────────────────────── */

// How much of the map the halo shows, across (kilometres): any figure
// between the two ends, from a few streets to half the globe. Roads, rivers
// and names come from the detailed map (lib/graphGeoDetail.js) where there
// is one; elsewhere the outline map holds coasts and country borders only.
export const GEO_SPAN = Object.freeze({ MIN: 1, MAX: 20000, SLIDE: 200 });
// From this width up, the outline map's country borders and names are drawn.
const OUTLINE_FROM_KM = 400;
// Whose location is shown: the selected entities', the one under the
// pointer's (it follows the pointer from entity to entity), or nobody's.
export const GEO_SHOWS = Object.freeze([
  { value: 'pointer', label: 'Follow pointer' },
  { value: 'selected', label: 'Selected entities' },
  { value: 'off', label: 'Off' },
]);
export const GEO_DEFAULTS = Object.freeze({ show: 'pointer', span: 1500 });
// Three figures kept (1.23, 123, 1,530, 12,300): finer than a step of the slider,
// so each step is its own figure and the thumb stays where it is put.
const roundSpan = (km) => {
  const step = 10 ** (Math.floor(Math.log10(km)) - 2);
  return Number((Math.round(km / step) * step).toFixed(2));
};
export const normalizeSpan = (value) => {
  const km = value === '' || value == null ? NaN : Number(value);
  if (!Number.isFinite(km) || km <= 0) return GEO_DEFAULTS.span;
  return Math.min(GEO_SPAN.MAX, Math.max(GEO_SPAN.MIN, Math.round(km * 100) / 100));
};
// The slider is even in ratio, not in kilometres: each step widens the view
// by the same share, so 50 to 500 km gets as much travel as 2,000 to 20,000.
const SPAN_RATIO = Math.log(GEO_SPAN.MAX / GEO_SPAN.MIN);
export const spanToSlide = (km) => Math.round((Math.log(normalizeSpan(km) / GEO_SPAN.MIN) / SPAN_RATIO) * GEO_SPAN.SLIDE);
export const slideToSpan = (slide) => normalizeSpan(roundSpan(GEO_SPAN.MIN * Math.exp((Math.min(GEO_SPAN.SLIDE, Math.max(0, Number(slide) || 0)) / GEO_SPAN.SLIDE) * SPAN_RATIO)));
export const normalizeGeo = (input) => ({
  show: GEO_SHOWS.some((entry) => entry.value === input?.show) ? input.show : GEO_DEFAULTS.show,
  span: normalizeSpan(input?.span),
});
// No more halos than this at once (the first selected ones).
export const GEO_MAX_HALOS = 8;

/* ── The outline map ────────────────────────────────────────────────── */

// TopoJSON -> [{ name, rings: [Float32Array of lon, lat, lon, lat, …],
// boxes: [[west, south, east, north]] }]. Arcs are shared border lines,
// kept as steps from one point to the next; a ring is arcs end to end (a
// negative index: that arc, the other way).
export const decodeWorld = (topology) => {
  const { scale, translate } = topology.transform;
  const arcs = topology.arcs.map((arc) => {
    const points = new Float32Array(arc.length * 2);
    let x = 0;
    let y = 0;
    arc.forEach(([dx, dy], index) => {
      x += dx;
      y += dy;
      points[index * 2] = x * scale[0] + translate[0];
      points[index * 2 + 1] = y * scale[1] + translate[1];
    });
    return points;
  });
  const ringOf = (indexes) => {
    const out = [];
    indexes.forEach((index, part) => {
      const arc = arcs[index < 0 ? ~index : index];
      const count = arc.length / 2;
      // Each arc begins where the last ended: that point once.
      for (let step = part ? 1 : 0; step < count; step += 1) {
        const at = (index < 0 ? count - 1 - step : step) * 2;
        out.push(arc[at], arc[at + 1]);
      }
    });
    return Float32Array.from(out);
  };
  const boxOf = (ring) => {
    const box = [180, 90, -180, -90];
    for (let at = 0; at < ring.length; at += 2) {
      box[0] = Math.min(box[0], ring[at]);
      box[1] = Math.min(box[1], ring[at + 1]);
      box[2] = Math.max(box[2], ring[at]);
      box[3] = Math.max(box[3], ring[at + 1]);
    }
    return box;
  };
  return topology.objects.countries.geometries.map((geometry) => {
    const polygons = geometry.type === 'Polygon' ? [geometry.arcs] : geometry.type === 'MultiPolygon' ? geometry.arcs : [];
    // The outer ring of each part (lakes and enclaves are not drawn).
    const rings = polygons.map((polygon) => ringOf(polygon[0]));
    return { name: String(geometry.properties?.name || ''), rings, boxes: rings.map(boxOf) };
  });
};

const inRing = (ring, lon, lat) => {
  let inside = false;
  for (let at = 0, last = ring.length - 2; at < ring.length; last = at, at += 2) {
    const x1 = ring[at];
    const y1 = ring[at + 1];
    const x2 = ring[last];
    const y2 = ring[last + 1];
    if ((y1 > lat) !== (y2 > lat) && lon < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) inside = !inside;
  }
  return inside;
};
// The country a place is in ('' at sea, or when the map is not there).
export const countryAt = (world, { lat, lon }) => {
  if (!world) return '';
  for (let index = 0; index < world.length; index += 1) {
    const country = world[index];
    for (let part = 0; part < country.rings.length; part += 1) {
      const box = country.boxes[part];
      if (lon >= box[0] && lon <= box[2] && lat >= box[1] && lat <= box[3] && inRing(country.rings[part], lon, lat)) return country.name;
    }
  }
  return '';
};

// The map, fetched once from the app's own files. -> Promise<world | null>
let world = null;
let loading = null;
export const worldMap = () => world;
export const loadWorldMap = () => {
  if (world) return Promise.resolve(world);
  if (!loading) {
    const url = `${(import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')}graph_maps/world-50m.json`;
    loading = fetch(url)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`map ${response.status}`))))
      .then((topology) => {
        world = decodeWorld(topology);
        return world;
      })
      .catch(() => {
        loading = null; // asked again next time
        return null;
      });
  }
  return loading;
};

/* ── Drawing ────────────────────────────────────────────────────────── */

const KM_PER_DEGREE = 111.32;
// Around a place, a flat map is near enough: degrees to pixels from the
// centre, east-west narrowed by the latitude. -> { x(lon), y(lat), reach }
export const projection = ({ lat, lon }, spanKm, radius) => {
  const perDegree = radius / (spanKm / 2 / KM_PER_DEGREE);
  const narrow = Math.max(0.05, Math.cos((lat * Math.PI) / 180));
  // The nearest way round the globe.
  const turn = (value) => ((((value - lon + 180) % 360) + 360) % 360) - 180;
  return {
    x: (value) => turn(value) * narrow * perDegree,
    y: (value) => (lat - value) * perDegree,
    // Degrees from the centre still inside the halo: north-south, east-west.
    reach: { lat: radius / perDegree, lon: Math.min(180, radius / perDegree / narrow) },
  };
};

// Where the halo is see-through: clear at the entity (`inner`, 0-1 of the
// radius), full from a quarter of the way out to most of the way, clear
// again at the outer edge. -> [[offset, alpha], …] for a radial gradient.
export const haloFade = (inner) => {
  const start = Math.min(0.6, Math.max(0, inner));
  return [[0, 0], [start, 0], [start + (1 - start) * 0.28, 1], [start + (1 - start) * 0.62, 1], [1, 0]];
};

// One halo's picture: the map around `at`, `size` pixels square, faded.
// detail: lib/graphGeoDetail.js detailFor(), the roads and names there.
const haloPicture = (at, { spanKm, size, inner, colors, fontPx, detail }) => {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const radius = size / 2;
  const map = projection(at, spanKm, radius);
  ctx.translate(radius, radius);
  ctx.fillStyle = colors.water;
  ctx.fillRect(-radius, -radius, size, size);
  const names = [];
  if (world) {
    ctx.fillStyle = colors.land;
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = Math.max(1, size / 420);
    ctx.lineJoin = 'round';
    // The outline map's borders are true to a few kilometres: drawn only
    // where that cannot be seen.
    const outlined = spanKm >= OUTLINE_FROM_KM;
    const east = (value) => ((((value - at.lon + 180) % 360) + 360) % 360) - 180;
    world.forEach((country) => {
      let largest = null;
      ctx.beginPath();
      country.rings.forEach((ring, part) => {
        const box = country.boxes[part];
        // Not near the halo: left out (east-west only when it does not go
        // round the date line).
        if (box[1] > at.lat + map.reach.lat || box[3] < at.lat - map.reach.lat) return;
        if (box[2] - box[0] < 180 && (east(box[0]) > map.reach.lon || east(box[2]) < -map.reach.lon) && east(box[0]) <= east(box[2])) return;
        let last = 0;
        for (let index = 0; index < ring.length; index += 2) {
          const x = map.x(ring[index]);
          const y = map.y(ring[index + 1]);
          // A step across the date line is not a line on the map.
          if (index === 0 || Math.abs(x - last) > radius * 2) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          last = x;
        }
        const area = (box[2] - box[0]) * (box[3] - box[1]);
        if (!largest || area > largest.area) largest = { area, x: map.x((box[0] + box[2]) / 2), y: map.y((box[1] + box[3]) / 2) };
      });
      ctx.fill();
      if (outlined) ctx.stroke();
      if (outlined && largest && country.name) names.push({ name: country.name, ...largest });
    });
    // Each country's name at the middle of its largest part, where that is
    // inside the ring's clear band.
    ctx.font = `${fontPx}px Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = colors.text;
    names.forEach((entry) => {
      const distance = Math.hypot(entry.x, entry.y) / radius;
      if (distance > inner + 0.12 && distance < 0.8) ctx.fillText(entry.name, entry.x, entry.y);
    });
  }
  if (detail) drawDetail(ctx, detail, { map, at, radius, inner, spanKm, colors, fontPx });
  // The fade: what is kept of the picture, from the centre out.
  const fade = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  haloFade(inner).forEach(([offset, alpha]) => fade.addColorStop(offset, `rgba(0, 0, 0, ${alpha})`));
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = fade;
  ctx.fillRect(-radius, -radius, size, size);
  return canvas;
};

// The halos' pictures, kept until what they show changes:
// id -> { look, size, canvas }. Each drawer (a Graph window's layer, the
// benchmark) keeps its own, so two windows do not throw out each other's;
// this one is for the rest (pictures of the graph).
const sharedPictures = new Map();
const MAX_PICTURE_PX = 1600;
// A picture is made at one of a ladder of sizes (each a quarter larger) and
// scaled to the size shown, so zooming the graph does not draw the map again
// at every step.
export const pictureSize = (shown) => Math.min(MAX_PICTURE_PX, Math.ceil(1.25 ** Math.ceil(Math.log(Math.max(1, shown)) / Math.log(1.25))));

// Draws the halos of `nodes` (Cytoscape nodes with data lat / lon).
//   toPx: a graph point to the context's pixels; unit: pixels per graph unit;
//   theme: geoLand, geoWater, geoBorder, geoText, geoRadius (graph units),
//          geoOpacity (0-1, while not hovered), label;
//   spanKm; hovered: the id under the pointer (drawn at full strength);
//   pixel: the context's pixels per screen pixel (a picture of the graph is
//   drawn larger); density: the screen's pixels per CSS pixel; clip:
//   { width, height } of the context; fullStrength: all at full strength
//   (a picture of the graph); strengthOf: (id) -> 0-1, each halo's strength
//   when the caller eases it itself (the layer on screen), in place of
//   hovered and fullStrength;
//   pictures: the drawer's own Map of halo pictures, kept between calls;
//   settled: false while the view is moving (pictures are stretched, not
//   made again); budget: the most pictures made in this call.
// -> { stale }: true when a picture shown is not the one due (draw again:
//    next frame, or once the view has settled).
export const drawGeoHalos = (ctx, nodes, { toPx, unit, theme = {}, spanKm = GEO_DEFAULTS.span, hovered = null, pixel = 1, density = 1, clip = null, fullStrength = false, strengthOf = null, pictures = sharedPictures, settled = true, budget = Infinity }) => {
  const seen = new Set();
  let made = 0;
  let stale = false;
  nodes.slice(0, GEO_MAX_HALOS).forEach((node) => {
    const at = { lat: node.data('lat'), lon: node.data('lon') };
    const centre = toPx(node.position());
    const radius = (theme.geoRadius || 170) * unit;
    if (radius < 24 * pixel) return; // too small to read
    if (clip && (centre.x + radius < 0 || centre.y + radius < 0 || centre.x - radius > clip.width || centre.y - radius > clip.height)) return;
    const id = node.id();
    seen.add(id);
    // The picture is made at the size it is shown (up to a limit).
    const size = pictureSize(radius * 2 * density);
    const inner = Math.min(0.6, (((node.data('diameter') || 30) / 2 + 6) * unit) / radius);
    const colors = { land: theme.geoLand, water: theme.geoWater, border: theme.geoBorder, text: theme.geoText, road: theme.geoRoad, roadMajor: theme.geoRoadMajor, river: theme.geoRiver };
    const fontPx = Math.max(8, Math.round(size / 34));
    // The roads and names there, as far as they have arrived.
    const detail = detailFor(at, spanKm);
    const look = [at.lat, at.lon, spanKm, inner.toFixed(3), ...Object.values(colors), world ? 1 : 0, detail?.stamp || ''].join('|');
    let entry = pictures.get(id);
    if (!entry || entry.look !== look || entry.size !== size) {
      // Drawing a map is the costly part, so it is not done at every step
      // of a zoom or for every halo in one frame: while the view moves the
      // picture there is is stretched, and only so many are made a frame.
      // The caller draws again for what is left (`stale`).
      const due = entry ? settled : true;
      if (due && made < budget) {
        made += 1;
        entry = { look, size, canvas: haloPicture(at, { spanKm, size, inner, colors, fontPx, detail }) };
        pictures.set(id, entry);
      } else stale = true;
    }
    if (!entry?.canvas) return;
    const strength = strengthOf ? strengthOf(id) : fullStrength || hovered === id ? 1 : theme.geoOpacity ?? 0.45;
    ctx.save();
    ctx.globalAlpha = strength;
    ctx.drawImage(entry.canvas, centre.x - radius, centre.y - radius, radius * 2, radius * 2);
    // Under the halo, where it is.
    // Its precise place as a plus code (with its town when it has one),
    // then the country and the coordinates.
    const caption = [countryAt(world, at), geoText(at)].filter(Boolean).join(' · ');
    const captionPx = Math.max(9 * pixel, Math.min(13 * pixel, 11 * unit));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = theme.geoText;
    ctx.font = `600 ${captionPx}px Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.fillText(plusCodeText(at, node.data('town') || ''), centre.x, centre.y + radius * 0.9);
    ctx.font = `${captionPx * 0.88}px Helvetica Neue, Helvetica, Arial, sans-serif`;
    ctx.fillText(caption, centre.x, centre.y + radius * 0.9 + captionPx * 1.35);
    ctx.restore();
  });
  // Pictures of halos no longer drawn are let go.
  pictures.forEach((_, id) => {
    if (!seen.has(id)) pictures.delete(id);
  });
  return { stale };
};

// One step of a halo's strength toward where it is going: `elapsed` ms of a
// change that takes `duration` ms from nothing to full. -> the new strength
export const easeStrength = (value, target, elapsed, duration) => {
  if (!(duration > 0)) return target;
  const step = Math.max(0, elapsed) / duration;
  return value < target ? Math.min(target, value + step) : Math.max(target, value - step);
};

// The halo the pointer is over: the id of the first of `nodes` within its
// radius of `point` (graph units), or null.
export const haloAt = (nodes, point, radius) => {
  const found = nodes.slice(0, GEO_MAX_HALOS).find((node) => {
    const at = node.position();
    return Math.hypot(at.x - point.x, at.y - point.y) <= radius;
  });
  return found ? found.id() : null;
};
