import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { demoGeoGraph } from '../../../dev/demo/demoData.js';
import { toCyNode } from './graphElements.js';
import { easeStrength, pictureSize, countryAt, decodeWorld, fromPlusCode, GEO_DEFAULTS, geoOf, geoText, haloAt, haloFade, normalizeGeo, normalizeSpan, GEO_SPAN, slideToSpan, spanToSlide, plusCode, plusCodeText, projection, townOf } from './graphGeo.js';
import { DEFAULT_GRAPH_SETTINGS, normalizeGraphSettings } from './graphSettings.js';

describe('finding an entity’s coordinates', () => {
  it('reads the property names in use internationally, in any of their spellings', () => {
    expect(geoOf({ latitude: 9.0054, longitude: 38.7636 })).toEqual({ lat: 9.0054, lon: 38.7636 });
    expect(geoOf({ lat: -1.2864, lon: 36.8172 })).toEqual({ lat: -1.2864, lon: 36.8172 });
    expect(geoOf({ lat: 41.0082, lng: 28.9784 })).toEqual({ lat: 41.0082, lon: 28.9784 });
    expect(geoOf({ LATITUDE: '25.2048', LONGITUDE: '55.2708' })).toEqual({ lat: 25.2048, lon: 55.2708 });
    expect(geoOf({ Latitude: 1.3521, Longitude: 103.8198 })).toEqual({ lat: 1.3521, lon: 103.8198 });
  });

  it('reads one property holding both: text, a pair, an object, a GeoJSON point', () => {
    expect(geoOf({ location: '23.1291, 113.2644' })).toEqual({ lat: 23.1291, lon: 113.2644 });
    expect(geoOf({ gps: '11.5880 N, 43.1450 E' })).toEqual({ lat: 11.588, lon: 43.145 });
    expect(geoOf({ gps: '23.55° S; 46.63° W' })).toEqual({ lat: -23.55, lon: -46.63 });
    expect(geoOf({ latlng: [40.7128, -74.006] })).toEqual({ lat: 40.7128, lon: -74.006 });
    expect(geoOf({ geo: { lat: -23.5505, lon: -46.6333 } })).toEqual({ lat: -23.5505, lon: -46.6333 });
    // GeoJSON is longitude first.
    expect(geoOf({ coordinates: { type: 'Point', coordinates: [-0.1276, 51.5072] } })).toEqual({ lat: 51.5072, lon: -0.1276 });
  });

  it('is not fooled: no place, half a place, out of range, 0 and 0, text that is not a place, annotations', () => {
    expect(geoOf({ label: 'x' })).toBeNull();
    expect(geoOf({ latitude: 9 })).toBeNull();
    expect(geoOf({ latitude: 91, longitude: 10 })).toBeNull();
    expect(geoOf({ latitude: 10, longitude: 181 })).toBeNull();
    expect(geoOf({ latitude: 0, longitude: 0 })).toBeNull();
    expect(geoOf({ location: 'Addis Ababa, Ethiopia' })).toBeNull();
    expect(geoOf({ latitude: '', longitude: '' })).toBeNull();
    expect(geoOf({ annotationType: 'shape', latitude: 9, longitude: 38 })).toBeNull();
    expect(geoOf(null)).toBeNull();
  });

  it('writes and reads plus codes (Open Location Code), with no service asked', () => {
    // Known codes of the standard.
    expect(plusCode({ lat: 47.0000625, lon: 8.0000625 }).slice(0, 11)).toBe('8FVC2222+22');
    expect(plusCode({ lat: -41.2730625, lon: 174.7859375 }).slice(0, 11)).toBe('4VCPPQGP+Q9');
    expect(plusCode({ lat: 90, lon: 1 }).slice(0, 11)).toBe('CFX3X2X2+X2');
    // A code read back names the same cell.
    const place = fromPlusCode('6GXW2Q84+M5J');
    expect(place.lat).toBeCloseTo(9.0167, 3);
    expect(place.lon).toBeCloseTo(38.7554, 3);
    expect(plusCode(place)).toBe('6GXW2Q84+M5J');
    // With its town, the short form; the full code without one.
    expect(plusCodeText(place, 'Addis Ababa')).toBe('2Q84+M5J, Addis Ababa');
    expect(plusCodeText(place)).toBe('6GXW2Q84+M5J');
    expect(townOf({ City: ' Addis Ababa ' })).toBe('Addis Ababa');
    expect(townOf({ label: 'x' })).toBe('');
    // In a property: a full code, alone or with its town after it.
    expect(geoOf({ plus_code: '6GXW2Q84+M5J' })).toEqual(place);
    expect(geoOf({ location: '6gxw2q84+m5j, Addis Ababa' })).toEqual(place);
    // A short code alone does not say which town's it is.
    expect(fromPlusCode('2Q84+M5J')).toBeNull();
    expect(geoOf({ plus_code: '2Q84+M5J, Addis Ababa' })).toBeNull();
    expect(toCyNode('a', { plus_code: '6GXW2Q84+M5J', city: 'Addis Ababa' }, { geo: true }).data).toMatchObject({ geo: 1, town: 'Addis Ababa' });
  });

  it('says it in words', () => {
    expect(geoText({ lat: 9.0054, lon: 38.7636 })).toBe('9.01° N, 38.76° E');
    expect(geoText({ lat: -23.5505, lon: -46.6333 })).toBe('23.55° S, 46.63° W');
  });

  it('located entities carry their place for the drawing, only while the halo is on', () => {
    expect(toCyNode('a', { latitude: 9, longitude: 38 }, { geo: true }).data).toMatchObject({ geo: 1, lat: 9, lon: 38 });
    expect(toCyNode('a', { latitude: 9, longitude: 38 }).data).not.toHaveProperty('geo');
    expect(toCyNode('a', { label: 'x' }, { geo: true }).data).not.toHaveProperty('geo');
  });

  it('the demo graph: ten located in different spellings, two not', () => {
    const { nodes } = demoGeoGraph();
    expect(nodes.filter((node) => geoOf(node))).toHaveLength(10);
    expect(nodes.filter((node) => !geoOf(node)).map((node) => node.id)).toEqual(['GEO-011', 'GEO-012']);
  });
});

describe('the geo setting', () => {
  it('follows the pointer by default; anything unreadable is the default', () => {
    expect(DEFAULT_GRAPH_SETTINGS.geo).toEqual(GEO_DEFAULTS);
    expect(normalizeGraphSettings({}).geo).toEqual({ show: 'pointer', span: 1500 });
    expect(normalizeGeo({ show: 'off', span: '4000' })).toEqual({ show: 'off', span: 4000 });
    expect(normalizeGeo({ show: 'selected', span: 800 })).toEqual({ show: 'selected', span: 800 });
    expect(normalizeGeo({ show: 'everything', span: 'wide' })).toEqual({ show: 'pointer', span: 1500 });
    // Any figure between the ends; past them, the nearest end.
    expect(normalizeSpan(730)).toBe(730);
    expect(normalizeSpan(2.5)).toBe(2.5);
    expect(normalizeSpan(0.2)).toBe(GEO_SPAN.MIN);
    expect(normalizeSpan(1e9)).toBe(GEO_SPAN.MAX);
    expect(normalizeSpan('')).toBe(1500);
    // The slider covers the whole range and comes back to where it was.
    expect(slideToSpan(0)).toBe(GEO_SPAN.MIN);
    expect(slideToSpan(GEO_SPAN.SLIDE)).toBe(GEO_SPAN.MAX);
    for (let slide = 0; slide <= GEO_SPAN.SLIDE; slide += 1) expect(spanToSlide(slideToSpan(slide))).toBe(slide);
  });
});

describe('the outline map kept with the app', () => {
  const world = decodeWorld(JSON.parse(readFileSync('public/graph_maps/world-50m.json', 'utf8')));

  it('decodes to countries with closed outlines', () => {
    expect(world.length).toBeGreaterThan(200);
    const ethiopia = world.find((country) => country.name === 'Ethiopia');
    expect(ethiopia.rings).toHaveLength(1);
    const ring = ethiopia.rings[0];
    expect(ring.length).toBeGreaterThan(40);
    expect([ring[0], ring[1]]).toEqual([ring[ring.length - 2], ring[ring.length - 1]]);
    // West, south, east, north.
    const box = ethiopia.boxes[0];
    expect(box[0]).toBeGreaterThan(32);
    expect(box[2]).toBeLessThan(49);
    expect(box[1]).toBeGreaterThan(3);
    expect(box[3]).toBeLessThan(15.5);
  });

  it('knows the country a place is in', () => {
    expect(countryAt(world, { lat: 9.0054, lon: 38.7636 })).toBe('Ethiopia');
    expect(countryAt(world, { lat: -1.2864, lon: 36.8172 })).toBe('Kenya');
    expect(countryAt(world, { lat: 51.5072, lon: -0.1276 })).toBe('United Kingdom');
    expect(countryAt(world, { lat: -23.5505, lon: -46.6333 })).toBe('Brazil');
    // At sea, and with no map.
    expect(countryAt(world, { lat: 0, lon: -30 })).toBe('');
    expect(countryAt(null, { lat: 9, lon: 38 })).toBe('');
  });
});

describe('the halo', () => {
  it('maps degrees around the place to pixels, the nearest way round the globe', () => {
    // 1,113.2 km across in a radius of 100 px: 5 degrees of latitude to the edge.
    const map = projection({ lat: 0, lon: 0 }, 1113.2, 100);
    expect(map.y(5)).toBeCloseTo(-100);
    expect(map.x(5)).toBeCloseTo(100);
    expect(map.reach.lat).toBeCloseTo(5);
    // At 60 degrees north a degree of longitude is half as wide.
    const north = projection({ lat: 60, lon: 10 }, 1113.2, 100);
    expect(north.x(15)).toBeCloseTo(50);
    expect(north.reach.lon).toBeCloseTo(10);
    // Across the date line.
    expect(projection({ lat: 0, lon: 179 }, 1113.2, 100).x(-179)).toBeCloseTo(40);
  });

  it('fades in from the entity and out at its outer edge', () => {
    const stops = haloFade(0.2);
    expect(stops[0]).toEqual([0, 0]);
    expect(stops[1]).toEqual([0.2, 0]);
    expect(stops.at(-1)).toEqual([1, 0]);
    expect(stops.filter(([, alpha]) => alpha === 1)).toHaveLength(2);
    expect(stops.map(([offset]) => offset)).toEqual([...stops.map(([offset]) => offset)].sort((a, b) => a - b));
  });

  it('knows the halo the pointer is over', () => {
    const node = (id, x, y) => ({ id: () => id, position: () => ({ x, y }) });
    const nodes = [node('a', 0, 0), node('b', 1000, 0)];
    expect(haloAt(nodes, { x: 50, y: 50 }, 170)).toBe('a');
    expect(haloAt(nodes, { x: 900, y: 0 }, 170)).toBe('b');
    expect(haloAt(nodes, { x: 500, y: 0 }, 170)).toBeNull();
  });
});

describe('a halo fading in, up and out', () => {
  it('moves toward where it is going by the share of the time passed, and stops there', () => {
    expect(easeStrength(0, 0.45, 65, 260)).toBeCloseTo(0.25);
    expect(easeStrength(0.4, 0.45, 65, 260)).toBe(0.45);
    expect(easeStrength(1, 0, 130, 260)).toBeCloseTo(0.5);
    expect(easeStrength(0.1, 0, 130, 260)).toBe(0);
    // No time given to it: at once.
    expect(easeStrength(0, 1, 16, 0)).toBe(1);
  });
});

describe('the size a halo’s picture is made at', () => {
  it('is one of a ladder of sizes, never smaller than shown, up to a limit', () => {
    expect(pictureSize(300)).toBeGreaterThanOrEqual(300);
    expect(pictureSize(300)).toBe(pictureSize(290));
    expect(pictureSize(300)).toBeLessThan(300 * 1.25 + 1);
    expect(pictureSize(9000)).toBe(1600);
  });
});
