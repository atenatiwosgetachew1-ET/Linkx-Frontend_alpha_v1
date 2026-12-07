#!/usr/bin/env node
// Builds the detailed map kept with Linkx (public/graph_maps/detail/): the
// roads, railways, rivers, lakes and place names the geo location halo draws
// when it is narrow enough to show them (src/features/graph/lib/graphGeoDetail.js).
//
//   node --max-old-space-size=6144 scripts/build-geo-detail.mjs <folder of layers> [output folder]
//
// The layers are OpenStreetMap data as GeoJSON with one feature a line, as
// the Humanitarian OpenStreetMap Team publishes them per country (roads
// lines, waterways lines, waterways polygons, populated places points,
// railways lines), each unzipped anywhere under the folder given. That
// places layer leaves out suburbs, neighbourhoods and some cities, so a
// places*.json in the Overpass API's JSON form (nodes with a place and a
// name) is read as well when it is there. Nothing is fetched here: download
// the layers first, on a machine that may.
//
// The map is cut into three levels, each into square cells, so a halo loads
// only the few cells around its place:
//   country   4° cells      main roads, railways, rivers, large lakes, towns
//   district  1° cells      roads down to tertiary, rivers, lakes, villages
//   street    0.1° cells    every road and path with its name, streams, all places
// A cell is one JSON file, detail/<level>/<column>/<row>.json; index.json
// lists the cells there are, so none is asked for that is not.
//
// Licence: the data is © OpenStreetMap contributors, under the Open Database
// License. Wherever the map is shown, that credit is shown with it.
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join, resolve } from 'node:path';

const [, , inputArg, outputArg] = process.argv;
if (!inputArg) {
  console.error('usage: build-geo-detail.mjs <folder of layers> [output folder]');
  process.exit(1);
}
const INPUT = resolve(inputArg);
const OUTPUT = resolve(outputArg || 'public/graph_maps/detail');

// `below`: the level is used for halos narrower than this (km across); the
// same figures are read by the app from index.json.
// tolerance: how far a line may move when it is thinned (degrees).
const LEVELS = [
  { id: 'country', cell: 4, scale: 1e4, below: null, roads: 2, places: 1, tolerance: 0.003, water: { tolerance: 0.002, area: 4e-4 }, streams: false, names: 2 },
  { id: 'district', cell: 1, scale: 1e5, below: 400, roads: 4, places: 3, tolerance: 0.0003, water: { tolerance: 0.0002, area: 4e-6 }, streams: false, names: 4 },
  { id: 'street', cell: 0.1, scale: 1e5, below: 40, roads: 7, places: 5, tolerance: 0.00002, water: { tolerance: 0.00002, area: 0 }, streams: true, names: 7 },
];

// Roads by weight: 0 motorway … 7 footpath.
const ROAD_CLASS = {
  motorway: 0, motorway_link: 0, trunk: 1, trunk_link: 1, primary: 2, primary_link: 2,
  secondary: 3, secondary_link: 3, tertiary: 4, tertiary_link: 4,
  unclassified: 5, residential: 5, living_street: 5, road: 5, pedestrian: 5,
  service: 6, track: 6,
  path: 7, footway: 7, steps: 7, bridleway: 7, cycleway: 7,
};
// Places by size: 0 city … 5 hamlet.
const PLACE_RANK = { city: 0, town: 1, suburb: 2, village: 3, quarter: 4, neighbourhood: 4, hamlet: 5 };
// Rivers 0, smaller water 1.
const WATER_KIND = { river: 0, canal: 0, stream: 1, drain: 1, ditch: 1 };

const nameOf = (properties) => String(properties['name:en'] || properties.name || '').trim().slice(0, 60);

/* ── Geometry ───────────────────────────────────────────────────────── */

// Douglas-Peucker: the points of a line that keep it within `tolerance`.
const thin = (points, tolerance) => {
  if (points.length <= 2 || !(tolerance > 0)) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  const limit = tolerance * tolerance;
  while (stack.length) {
    const [first, last] = stack.pop();
    const [ax, ay] = points[first];
    const [bx, by] = points[last];
    const dx = bx - ax;
    const dy = by - ay;
    const length = dx * dx + dy * dy;
    let worst = 0;
    let at = -1;
    for (let index = first + 1; index < last; index += 1) {
      const [px, py] = points[index];
      let t = length ? ((px - ax) * dx + (py - ay) * dy) / length : 0;
      t = Math.max(0, Math.min(1, t));
      const ox = px - (ax + t * dx);
      const oy = py - (ay + t * dy);
      const off = ox * ox + oy * oy;
      if (off > worst) {
        worst = off;
        at = index;
      }
    }
    if (worst > limit && at > 0) {
      keep[at] = 1;
      stack.push([first, at], [at, last]);
    }
  }
  return points.filter((_, index) => keep[index]);
};

const ringArea = (ring) => {
  let sum = 0;
  for (let index = 0, last = ring.length - 1; index < ring.length; last = index, index += 1) {
    sum += (ring[last][0] - ring[index][0]) * (ring[last][1] + ring[index][1]);
  }
  return Math.abs(sum) / 2;
};

// Sutherland-Hodgman: a ring cut to a box [west, south, east, north].
const clipRing = (ring, [west, south, east, north]) => {
  const edges = [
    [(p) => p[0] >= west, (a, b) => [west, a[1] + ((b[1] - a[1]) * (west - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= east, (a, b) => [east, a[1] + ((b[1] - a[1]) * (east - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= south, (a, b) => [a[0] + ((b[0] - a[0]) * (south - a[1])) / (b[1] - a[1]), south]],
    [(p) => p[1] <= north, (a, b) => [a[0] + ((b[0] - a[0]) * (north - a[1])) / (b[1] - a[1]), north]],
  ];
  let out = ring;
  for (const [inside, cross] of edges) {
    const input = out;
    out = [];
    for (let index = 0; index < input.length; index += 1) {
      const current = input[index];
      const previous = input[(index + input.length - 1) % input.length];
      if (inside(current)) {
        if (!inside(previous)) out.push(cross(previous, current));
        out.push(current);
      } else if (inside(previous)) out.push(cross(previous, current));
    }
    if (out.length < 3) return [];
  }
  return out;
};

/* ── Cells ──────────────────────────────────────────────────────────── */

const cellOf = (level, lon, lat) => [Math.floor(lon / level.cell + 1e-9), Math.floor(lat / level.cell + 1e-9)];
const stores = new Map(LEVELS.map((level) => [level.id, new Map()]));
const cellAt = (level, column, row) => {
  const store = stores.get(level.id);
  const key = `${column}_${row}`;
  let cell = store.get(key);
  if (!cell) {
    cell = { column, row, r: [], t: [], w: [], p: [], n: [] };
    store.set(key, cell);
  }
  return cell;
};

// Points as whole numbers from the cell's south-west corner: the first as it
// is, each next as its step from the one before. Points that land on the
// same spot are kept once.
const pack = (level, column, row, points) => {
  const out = [];
  let lastX = 0;
  let lastY = 0;
  points.forEach(([lon, lat], index) => {
    const x = Math.round((lon - column * level.cell) * level.scale);
    const y = Math.round((lat - row * level.cell) * level.scale);
    if (index && x === lastX && y === lastY) return;
    out.push(index ? x - lastX : x, index ? y - lastY : y);
    lastX = x;
    lastY = y;
  });
  return out;
};

// A line, cut where it leaves a cell: each run goes to its cell with one
// point beyond on each side, so the runs meet when drawn.
const addLine = (level, list, head, points) => {
  let from = 0;
  let current = cellOf(level, points[0][0], points[0][1]);
  for (let index = 1; index <= points.length; index += 1) {
    const next = index < points.length ? cellOf(level, points[index][0], points[index][1]) : null;
    if (next && next[0] === current[0] && next[1] === current[1]) continue;
    const run = points.slice(Math.max(0, from - 1), Math.min(points.length, index + 1));
    if (run.length > 1) {
      const packed = pack(level, current[0], current[1], run);
      if (packed.length > 2) cellAt(level, current[0], current[1])[list].push([...head, packed]);
    }
    from = index;
    current = next;
  }
};

/* ── Layers ─────────────────────────────────────────────────────────── */

const walk = (folder) => readdirSync(folder).flatMap((name) => {
  const path = join(folder, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const find = (pattern, ending = '.geojson') => walk(INPUT).find((path) => path.endsWith(ending) && pattern.test(path)) || null;

// One feature a line.
const features = async function* features(path) {
  const lines = createInterface({ input: createReadStream(path), crlfDelay: Infinity });
  for await (const line of lines) {
    if (!line.startsWith('{ "type": "Feature"')) continue;
    yield JSON.parse(line.endsWith(',') ? line.slice(0, -1) : line);
  }
};

const counts = {};
const count = (name) => {
  counts[name] = (counts[name] || 0) + 1;
};
const linesOf = (geometry) => (geometry?.type === 'LineString' ? [geometry.coordinates] : geometry?.type === 'MultiLineString' ? geometry.coordinates : []);

const layers = {
  roads: find(/roads_lines/),
  rail: find(/railways_lines/),
  waterLines: find(/waterways_lines/),
  waterAreas: find(/waterways_polygons/),
  places: find(/populated_places_points/),
};
Object.entries(layers).forEach(([name, path]) => {
  if (!path) {
    console.error(`missing layer: ${name}`);
    process.exit(1);
  }
});

for await (const feature of features(layers.roads)) {
  const weight = ROAD_CLASS[feature.properties.highway];
  if (weight === undefined) continue;
  count('roads');
  const name = nameOf(feature.properties);
  linesOf(feature.geometry).forEach((points) => {
    LEVELS.forEach((level) => {
      if (weight > level.roads) return;
      addLine(level, 'r', [weight, weight <= level.names ? name : ''], thin(points, level.tolerance));
    });
  });
}

for await (const feature of features(layers.rail)) {
  if (!['rail', 'light_rail', 'narrow_gauge', 'tram', 'subway'].includes(feature.properties.railway)) continue;
  count('railways');
  linesOf(feature.geometry).forEach((points) => {
    LEVELS.forEach((level) => addLine(level, 't', [], thin(points, level.tolerance)));
  });
}

for await (const feature of features(layers.waterLines)) {
  const kind = WATER_KIND[feature.properties.waterway];
  if (kind === undefined) continue;
  count('waterways');
  const name = kind === 0 ? nameOf(feature.properties) : '';
  linesOf(feature.geometry).forEach((points) => {
    LEVELS.forEach((level) => {
      if (kind === 1 && !level.streams) return;
      addLine(level, 'w', [kind, level.id === 'country' ? '' : name], thin(points, level.tolerance));
    });
  });
}

for await (const feature of features(layers.waterAreas)) {
  const { properties, geometry } = feature;
  if (properties.natural !== 'water' && !['riverbank', 'dock'].includes(properties.waterway) && properties.natural !== 'bay') continue;
  const polygons = geometry?.type === 'Polygon' ? [geometry.coordinates] : geometry?.type === 'MultiPolygon' ? geometry.coordinates : [];
  if (!polygons.length) continue;
  count('water areas');
  polygons.forEach((polygon) => {
    const area = ringArea(polygon[0]);
    LEVELS.forEach((level) => {
      if (area < level.water.area) return;
      // The outline and its islands; an island too small to see is left out.
      const rings = polygon
        .map((ring, index) => (index && ringArea(ring) < level.water.area ? [] : thin(ring, level.water.tolerance)))
        .filter((ring) => ring.length >= 4);
      if (!rings.length || ringArea(rings[0]) === 0) return;
      const lons = rings[0].map((point) => point[0]);
      const lats = rings[0].map((point) => point[1]);
      const [west, south] = cellOf(level, Math.min(...lons), Math.min(...lats));
      const [east, north] = cellOf(level, Math.max(...lons), Math.max(...lats));
      for (let column = west; column <= east; column += 1) {
        for (let row = south; row <= north; row += 1) {
          // A little past the cell, so neighbours overlap and no seam shows.
          const pad = level.cell * 0.002;
          const box = [column * level.cell - pad, row * level.cell - pad, (column + 1) * level.cell + pad, (row + 1) * level.cell + pad];
          const cut = rings.map((ring) => clipRing(ring, box)).filter((ring) => ring.length >= 3);
          // Only islands left: this cell is not in the water's outline.
          if (!cut.length || clipRing(rings[0], box).length < 3) continue;
          const packed = cut.map((ring) => pack(level, column, row, ring)).filter((ring) => ring.length >= 6);
          if (packed.length) cellAt(level, column, row).p.push(packed);
        }
      }
    });
  });
}

// A place once, whichever list it came from: the same name within about a
// kilometre is the same place.
const placed = new Set();
const addPlace = (properties, lon, lat) => {
  const rank = PLACE_RANK[properties.place];
  const name = nameOf(properties);
  if (rank === undefined || !name || !Number.isFinite(lon) || !Number.isFinite(lat)) return;
  const key = `${name.toLowerCase()}|${Math.round(lon * 100)}|${Math.round(lat * 100)}`;
  if (placed.has(key)) return;
  placed.add(key);
  count('places');
  LEVELS.forEach((level) => {
    if (rank > level.places) return;
    const [column, row] = cellOf(level, lon, lat);
    cellAt(level, column, row).n.push([rank, name, Math.round((lon - column * level.cell) * level.scale), Math.round((lat - row * level.cell) * level.scale)]);
  });
};
// The fuller list first: its names win.
const morePlaces = find(/places[^/]*$/, '.json');
if (morePlaces) {
  JSON.parse(readFileSync(morePlaces, 'utf8')).elements.forEach((element) => {
    if (element.type === 'node' && element.tags) addPlace(element.tags, element.lon, element.lat);
  });
}
for await (const feature of features(layers.places)) {
  if (feature.geometry?.type === 'Point') addPlace(feature.properties, feature.geometry.coordinates[0], feature.geometry.coordinates[1]);
}

/* ── Writing ────────────────────────────────────────────────────────── */

if (existsSync(OUTPUT)) rmSync(OUTPUT, { recursive: true });
let files = 0;
let bytes = 0;
const index = {
  version: 1,
  credit: '© OpenStreetMap contributors',
  licence: 'Open Database License (ODbL) 1.0',
  built: new Date().toISOString().slice(0, 10),
  levels: LEVELS.map((level) => {
    const cells = [...stores.get(level.id).values()].sort((a, b) => a.column - b.column || a.row - b.row);
    cells.forEach((cell) => {
      // Main roads last, so they are drawn over the small ones.
      cell.r.sort((a, b) => b[0] - a[0]);
      cell.n.sort((a, b) => a[0] - b[0]);
      const folder = join(OUTPUT, level.id, String(cell.column));
      mkdirSync(folder, { recursive: true });
      const text = JSON.stringify({ r: cell.r, t: cell.t, w: cell.w, p: cell.p, n: cell.n });
      writeFileSync(join(folder, `${cell.row}.json`), text);
      files += 1;
      bytes += text.length;
    });
    return { id: level.id, cell: level.cell, scale: level.scale, below: level.below, cells: cells.map((cell) => `${cell.column}_${cell.row}`) };
  }),
};
writeFileSync(join(OUTPUT, 'index.json'), JSON.stringify(index));
console.log(counts);
console.log(`${files} cells, ${(bytes / 1048576).toFixed(1)} MB, in ${OUTPUT}`);
index.levels.forEach((level) => console.log(`  ${level.id}: ${level.cells.length} cells`));
