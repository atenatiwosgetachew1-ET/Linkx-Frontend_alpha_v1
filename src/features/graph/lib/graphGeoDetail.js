// The detailed map kept with Linkx (public/graph_maps/detail/, made by
// scripts/build-geo-detail.mjs): roads, railways, rivers, lakes and place
// names, drawn inside a geo location halo (lib/graphGeo.js) when it is narrow
// enough to show them. The map is cut into levels (country, district,
// street) and each level into square cells, one small file each, so a halo
// asks only for the few cells around its place, and only of the app's own
// files: no outside map service is contacted. Where there is no detailed map
// (outside the countries built, or when the files are not installed) the
// halo keeps its outline map and nothing is said.

/* ── The index: which levels and cells there are ────────────────────── */

const baseUrl = () => `${(import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/')}graph_maps/detail/`;

// index.json -> { credit, levels: [{ id, cell, scale, below, has: Set }] },
// widest level first. `below`: used for halos narrower than this (km).
// `credit`: whose map it is. The licence asks that it be said where the map
// is used: today Libraries ▸ Graph defaults ▸ Geo location says it (owner,
// 2026-12-07: not under each halo; a logo or name elsewhere may come later).
export const readDetailIndex = (json) => {
  const levels = (Array.isArray(json?.levels) ? json.levels : [])
    .filter((level) => level && typeof level.id === 'string' && level.cell > 0 && level.scale > 0 && Array.isArray(level.cells))
    .map((level) => ({ id: level.id, cell: level.cell, scale: level.scale, below: Number.isFinite(level.below) ? level.below : Infinity, has: new Set(level.cells) }))
    .sort((a, b) => b.below - a.below);
  return levels.length ? { credit: String(json.credit || ''), levels } : null;
};

// The level a halo `spanKm` across is drawn from: the finest it is narrow
// enough for.
export const detailLevel = (index, spanKm) => {
  if (!index) return null;
  const fitting = index.levels.filter((level) => spanKm < level.below);
  return fitting[fitting.length - 1] || null;
};

const KM_PER_DEGREE = 111.32;
// The cells of `level` a halo around `at` reaches, of those there are.
// -> [{ column, row }]
export const detailCells = (level, { lat, lon }, spanKm) => {
  if (!level) return [];
  const north = spanKm / 2 / KM_PER_DEGREE;
  const east = north / Math.max(0.05, Math.cos((lat * Math.PI) / 180));
  const cells = [];
  const first = (value) => Math.floor(value / level.cell + 1e-9);
  // A halo wider than the world of cells there could be asks for none past
  // those there are: the walk is over the index, not the globe.
  if ((2 * east) / level.cell > 64 || (2 * north) / level.cell > 64) {
    level.has.forEach((key) => {
      const [column, row] = key.split('_').map(Number);
      const west = column * level.cell;
      const south = row * level.cell;
      if (west + level.cell >= lon - east && west <= lon + east && south + level.cell >= lat - north && south <= lat + north) cells.push({ column, row });
    });
    return cells;
  }
  for (let column = first(lon - east); column <= first(lon + east); column += 1) {
    for (let row = first(lat - north); row <= first(lat + north); row += 1) {
      if (level.has.has(`${column}_${row}`)) cells.push({ column, row });
    }
  }
  return cells;
};

/* ── A cell ─────────────────────────────────────────────────────────── */

// Whole-number steps from the cell's corner -> Float32Array of lon, lat, …
// with its box [west, south, east, north].
const unpack = (packed, west, south, scale) => {
  const points = new Float32Array(packed.length);
  const box = [180, 90, -180, -90];
  let x = 0;
  let y = 0;
  for (let at = 0; at < packed.length; at += 2) {
    x += packed[at];
    y += packed[at + 1];
    const lon = west + x / scale;
    const lat = south + y / scale;
    points[at] = lon;
    points[at + 1] = lat;
    if (lon < box[0]) box[0] = lon;
    if (lat < box[1]) box[1] = lat;
    if (lon > box[2]) box[2] = lon;
    if (lat > box[3]) box[3] = lat;
  }
  return { points, box };
};

// A cell file -> what is drawn from it:
//   roads [{ weight 0 motorway … 7 footpath, name, points, box }] (small first)
//   rail [{ points, box }]; rivers [{ kind 0 river / 1 stream, name, points, box }]
//   waters [{ rings: [points], box }] (the outline, then its islands)
//   places [{ rank 0 city … 5 hamlet, name, lon, lat }] (large first)
export const decodeCell = (json, level, column, row) => {
  const west = column * level.cell;
  const south = row * level.cell;
  const line = (packed) => unpack(packed, west, south, level.scale);
  const list = (value) => (Array.isArray(value) ? value : []);
  return {
    roads: list(json?.r).map(([weight, name, packed]) => ({ weight, name, ...line(packed) })),
    rail: list(json?.t).map(([packed]) => line(packed)),
    rivers: list(json?.w).map(([kind, name, packed]) => ({ kind, name, ...line(packed) })),
    waters: list(json?.p).map((rings) => {
      const read = rings.map(line);
      return { rings: read.map((ring) => ring.points), box: read[0].box };
    }),
    places: list(json?.n).map(([rank, name, x, y]) => ({ rank, name, lon: west + x / level.scale, lat: south + y / level.scale })),
  };
};

/* ── Loading ────────────────────────────────────────────────────────── */

let index = null; // read; false: there is none
let indexLoading = null;
// 'level/column_row' -> the cell read, null while it is on its way, false
// when it could not be read. The newest used are kept.
const cells = new Map();
const MAX_CELLS = 120;
const listeners = new Set();
const tell = () => listeners.forEach((listener) => listener());

// Called when more of the map has arrived (a halo is drawn again). -> undo
export const onGeoDetail = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const loadIndex = () => {
  if (index !== null || indexLoading) return;
  indexLoading = fetch(`${baseUrl()}index.json`)
    .then((response) => (response.ok ? response.json() : null))
    .then((json) => {
      index = readDetailIndex(json) || false;
      if (index) tell();
    })
    .catch(() => {
      index = false; // not installed: the outline map alone
    });
};

const loadCell = (level, column, row) => {
  const key = `${level.id}/${column}_${row}`;
  if (cells.has(key)) {
    // Used again: the last to be let go.
    const kept = cells.get(key);
    cells.delete(key);
    cells.set(key, kept);
    return kept;
  }
  cells.set(key, null);
  fetch(`${baseUrl()}${level.id}/${column}/${row}.json`)
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`map cell ${response.status}`))))
    .then((json) => {
      cells.set(key, decodeCell(json, level, column, row));
      while (cells.size > MAX_CELLS) cells.delete(cells.keys().next().value);
      tell();
    })
    .catch(() => {
      cells.set(key, false); // left out of the picture
      tell();
    });
  return null;
};

// The detailed map for a halo around `at`, `spanKm` across: what has
// arrived of it (the rest is asked for, and onGeoDetail tells when it is
// here). -> { level, cells: [cell], stamp } | null when there is no
// detailed map there. `stamp` changes as more arrives.
export const detailFor = (at, spanKm) => {
  loadIndex();
  if (!index) return null;
  const level = detailLevel(index, spanKm);
  const wanted = detailCells(level, at, spanKm);
  if (!wanted.length) return null;
  const read = wanted.map(({ column, row }) => loadCell(level, column, row)).filter(Boolean);
  return { level: level.id, cells: read, stamp: `${level.id}:${read.length}/${wanted.length}` };
};

// Whether more of the map for that halo is still on its way (the index, or
// a cell asked for): a halo measured before then is measured without it.
export const detailPending = (at, spanKm) => {
  loadIndex();
  if (index === null) return true;
  if (!index) return false;
  const level = detailLevel(index, spanKm);
  return detailCells(level, at, spanKm).some(({ column, row }) => loadCell(level, column, row) === null);
};

/* ── Drawing ────────────────────────────────────────────────────────── */

// What is drawn at a width: the smallest road weight shown, the smallest
// place rank, and whether streams are. A wide halo of a level leaves out
// what would only be a smudge.
export const detailShown = (spanKm) => ({
  roads: spanKm < 6 ? 7 : spanKm < 15 ? 6 : spanKm < 40 ? 5 : spanKm < 150 ? 4 : spanKm < 400 ? 3 : spanKm < 1200 ? 2 : spanKm < 4000 ? 1 : -1,
  roadNames: spanKm < 4 ? 7 : spanKm < 15 ? 5 : spanKm < 40 ? 4 : spanKm < 400 ? 2 : -1,
  places: spanKm < 15 ? 5 : spanKm < 40 ? 4 : spanKm < 120 ? 3 : spanKm < 400 ? 1 : spanKm < 2500 ? 0 : -1,
  streams: spanKm < 15,
  rivers: spanKm < 4000,
  rail: spanKm < 4000,
});

const FONT = 'Helvetica Neue, Helvetica, Arial, sans-serif';

// Draws the detailed map into a halo's picture (the context's origin is the
// halo's centre). map: lib/graphGeo.js projection(); radius: the picture's,
// in pixels; inner: where the picture is see-through at the centre (0-1);
// colors: water, river, road, roadMajor, border, text, land; fontPx: the
// size of the smallest names.
export const drawDetail = (ctx, detail, { map, at, radius, inner, spanKm, colors, fontPx }) => {
  const shown = detailShown(spanKm);
  const reach = map.reach;
  const near = (box) => box[2] >= at.lon - reach.lon && box[0] <= at.lon + reach.lon && box[3] >= at.lat - reach.lat && box[1] <= at.lat + reach.lat;
  const trace = (points) => {
    ctx.moveTo(map.x(points[0]), map.y(points[1]));
    for (let index = 2; index < points.length; index += 2) ctx.lineTo(map.x(points[index]), map.y(points[index + 1]));
  };
  // Lines thicken a little as the view narrows, and with the picture's size.
  const unit = (radius / 300) * Math.min(2.2, Math.max(1, (12 / spanKm) ** 0.3));
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Lakes and wide rivers, then rivers and streams.
  ctx.fillStyle = colors.water;
  ctx.strokeStyle = colors.river;
  ctx.lineWidth = 0.6 * unit;
  ctx.beginPath();
  detail.cells.forEach((cell) => cell.waters.forEach((water) => {
    if (!near(water.box)) return;
    water.rings.forEach((ring) => {
      trace(ring);
      ctx.closePath();
    });
  }));
  ctx.fill('evenodd');
  ctx.stroke();
  if (shown.rivers) {
    [[0, 1.5], [1, 0.8]].forEach(([kind, width]) => {
      if (kind === 1 && !shown.streams) return;
      ctx.lineWidth = width * unit;
      ctx.beginPath();
      detail.cells.forEach((cell) => cell.rivers.forEach((river) => {
        if (river.kind === kind && near(river.box)) trace(river.points);
      }));
      ctx.stroke();
    });
  }

  // Roads, the small under the main: paths, streets, through roads, highways.
  const passes = [
    { from: 7, to: 7, color: colors.road, width: 0.5, dash: [2, 2] },
    { from: 5, to: 6, color: colors.road, width: 0.8 },
    { from: 3, to: 4, color: colors.road, width: 1.4 },
    { from: 0, to: 2, color: colors.roadMajor, width: 2.1 },
  ];
  passes.forEach((pass) => {
    if (pass.from > shown.roads) return;
    ctx.strokeStyle = pass.color;
    ctx.lineWidth = pass.width * unit;
    ctx.setLineDash((pass.dash || []).map((step) => step * unit));
    ctx.beginPath();
    detail.cells.forEach((cell) => cell.roads.forEach((road) => {
      if (road.weight >= pass.from && road.weight <= pass.to && road.weight <= shown.roads && near(road.box)) trace(road.points);
    }));
    ctx.stroke();
  });

  // Railways: a dashed line.
  if (shown.rail) {
    ctx.strokeStyle = colors.border;
    ctx.lineWidth = 1.1 * unit;
    ctx.setLineDash([5 * unit, 3 * unit]);
    ctx.beginPath();
    detail.cells.forEach((cell) => cell.rail.forEach((rail) => {
      if (near(rail.box)) trace(rail.points);
    }));
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Names: places first (large first), then roads, none over another, and
  // only in the band of the ring that is not faded away.
  const taken = [];
  const free = (box) => !taken.some((other) => box[0] < other[2] && box[2] > other[0] && box[1] < other[3] && box[3] > other[1]);
  const inBand = (x, y) => {
    const distance = Math.hypot(x, y) / radius;
    return distance > inner + 0.1 && distance < 0.86;
  };
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(2, fontPx / 3.5);
  ctx.strokeStyle = colors.land;
  ctx.fillStyle = colors.text;
  const write = (text, x, y) => {
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  };
  if (shown.places >= 0) {
    const places = detail.cells.flatMap((cell) => cell.places).filter((place) => place.rank <= shown.places).sort((a, b) => a.rank - b.rank);
    let written = 0;
    for (let index = 0; index < places.length && written < 48; index += 1) {
      const place = places[index];
      const x = map.x(place.lon);
      const y = map.y(place.lat);
      if (!inBand(x, y)) continue;
      const size = fontPx * (place.rank === 0 ? 1.45 : place.rank === 1 ? 1.2 : place.rank <= 3 ? 1.05 : 0.95);
      ctx.font = `${place.rank <= 1 ? '600 ' : ''}${size}px ${FONT}`;
      const half = ctx.measureText(place.name).width / 2 + 3;
      const box = [x - half, y - size * 0.7, x + half, y + size * 0.7];
      if (!free(box)) continue;
      taken.push(box);
      write(place.name, x, y);
      written += 1;
    }
  }
  if (shown.roadNames >= 0) {
    ctx.font = `${fontPx * 0.9}px ${FONT}`;
    const named = new Set();
    let written = 0;
    // Main roads' names first.
    for (let weight = 0; weight <= shown.roadNames && written < 36; weight += 1) {
      detail.cells.forEach((cell) => cell.roads.forEach((road) => {
        if (written >= 36 || road.weight !== weight || !road.name || named.has(road.name) || !near(road.box)) return;
        // The road in pixels, and how long it is.
        const { points } = road;
        const count = points.length / 2;
        const xs = new Float32Array(count);
        const ys = new Float32Array(count);
        let length = 0;
        for (let index = 0; index < count; index += 1) {
          xs[index] = map.x(points[index * 2]);
          ys[index] = map.y(points[index * 2 + 1]);
          if (index) length += Math.hypot(xs[index] - xs[index - 1], ys[index] - ys[index - 1]);
        }
        const width = ctx.measureText(road.name).width;
        if (length < width * 1.15) return;
        // The name at the road's middle, along the road there.
        const pointAt = (distance) => {
          let left = distance;
          for (let index = 1; index < count; index += 1) {
            const step = Math.hypot(xs[index] - xs[index - 1], ys[index] - ys[index - 1]);
            if (left <= step || index === count - 1) {
              const share = step ? Math.min(1, left / step) : 0;
              return [xs[index - 1] + (xs[index] - xs[index - 1]) * share, ys[index - 1] + (ys[index] - ys[index - 1]) * share];
            }
            left -= step;
          }
          return [xs[0], ys[0]];
        };
        const [x, y] = pointAt(length / 2);
        if (!inBand(x, y)) return;
        const [fromX, fromY] = pointAt(length / 2 - width / 2);
        const [toX, toY] = pointAt(length / 2 + width / 2);
        let angle = Math.atan2(toY - fromY, toX - fromX);
        // Never upside down.
        if (angle > Math.PI / 2) angle -= Math.PI;
        else if (angle < -Math.PI / 2) angle += Math.PI;
        const high = fontPx * 1.2;
        const halfX = (Math.abs(Math.cos(angle)) * width + Math.abs(Math.sin(angle)) * high) / 2 + 2;
        const halfY = (Math.abs(Math.sin(angle)) * width + Math.abs(Math.cos(angle)) * high) / 2 + 2;
        const box = [x - halfX, y - halfY, x + halfX, y + halfY];
        if (!free(box)) return;
        taken.push(box);
        named.add(road.name);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        write(road.name, 0, 0);
        ctx.restore();
        written += 1;
      }));
    }
  }
  ctx.restore();
};
