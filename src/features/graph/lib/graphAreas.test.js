import { describe, expect, it } from 'vitest';

import { nodeFilterKey, nodeTypeOf } from './graphAnalysis.js';
import { AREA_SHAPES, areaColors, areaEditPatch, areaLook, areaTypeOf, cornerResize, fitImageSize, imageNode, isArea, layerPatch, resizePatch, shapeNode } from './graphAreas.js';
import { contextMenuItems, flattenMenuItems, READ_ONLY_HINT } from './graphContextMenu.js';
import { drawAreas } from './graphAreaDrawing.js';
import { buildStylesheet, labelFor, toCyNode } from './graphElements.js';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==';

describe('shapes and images', () => {
  it('a new shape: an area behind the entities, see-through, with its title', () => {
    const shape = shapeNode({ shape: 'ellipse', label: 'Suspects' });
    expect(shape).toMatchObject({ annotationType: 'shape', shape: 'ellipse', label: 'Suspects', areaWidth: 320, areaHeight: 200, layer: 'back' });
    expect(shapeNode({ shape: 'blob' }).shape).toBe('box');
    // Regular figures start as tall as wide; the areas wider than tall.
    expect(shapeNode({ shape: 'diamond' })).toMatchObject({ areaWidth: 240, areaHeight: 240 });
    expect(AREA_SHAPES.filter((entry) => entry.wide).map((entry) => entry.value)).toEqual(['box', 'square', 'ellipse', 'rhomboid', 'right-rhomboid', 'tag', 'concave-hexagon']);
    // Every shape offered is one Cytoscape draws; names from Customize ▸ Form are understood.
    expect(toCyNode('s', shapeNode({ shape: 'star' })).data).toMatchObject({ shape: 'rectangle', areaShape: 'star' });
    expect(toCyNode('s', { ...shapeNode(), shape: 'dot' }).data.areaShape).toBe('ellipse');
    expect(isArea(shape)).toBe(true);
    expect(areaTypeOf({})).toBeNull();
    expect(areaTypeOf({ annotationType: 'label' })).toBeNull();
  });

  it('a new image keeps its proportions within the first size', () => {
    expect(fitImageSize(2000, 1000)).toEqual({ width: 480, height: 240 });
    expect(fitImageSize(200, 100)).toEqual({ width: 200, height: 100 });
    const image = imageNode({ dataUrl: PNG, width: 960, height: 480, name: 'plan' });
    expect(image).toMatchObject({ annotationType: 'image', image: PNG, imageName: 'plan', areaWidth: 480, areaHeight: 240, areaOpacity: 1, layer: 'back' });
  });

  it('is drawn at its own size, on its layer; an image as its picture', () => {
    const shape = toCyNode('s', { ...shapeNode({ label: 'Area' }), zOrder: 3 }).data;
    // Cytoscape holds it (no label, no picture of its own); the title and colours are for the drawing.
    expect(shape).toMatchObject({ area: 'shape', shape: 'rectangle', areaShape: 'box', areaWidth: 320, areaHeight: 200, areaOpacity: 0, layer: 'back', z: 3, label: '', areaTitle: 'Area' });
    expect(shape).not.toHaveProperty('image');
    // No colours of its own: the theme's, until Customize gives it some.
    expect(shape).not.toHaveProperty('fill');
    expect(shape).not.toHaveProperty('fontColor');
    expect(toCyNode('s', { ...shapeNode(), color: { background: '#ff0000', border: '#00ff00' } }).data).toMatchObject({ fill: '#ff0000', border: '#00ff00' });
    const image = toCyNode('i', imageNode({ dataUrl: PNG, width: 100, height: 50 })).data;
    expect(image).toMatchObject({ area: 'image', shape: 'rectangle', areaSrc: PNG, areaWidth: 100, areaHeight: 50 });
    expect(image).not.toHaveProperty('image');
    // A picture from elsewhere is never loaded.
    expect(toCyNode('i', { ...imageNode({ dataUrl: 'https://example.org/a.png' }) }).data).not.toHaveProperty('areaSrc');
    const sheet = buildStylesheet({}, {});
    expect(sheet.find((rule) => rule.selector === 'node[area]').style).toMatchObject({ 'background-opacity': 0, 'border-width': 0 });
    expect(sheet.find((rule) => rule.selector === 'node[area][layer = "back"]').style).toEqual({ 'z-compound-depth': 'bottom' });
    expect(sheet.find((rule) => rule.selector === 'node[area][layer = "front"]').style).toEqual({ 'z-compound-depth': 'top' });
  });

  it('is drawn by its own drawing: the layer asked for, the furthest first, no fill unless it has one', () => {
    const calls = [];
    const ctx = new Proxy({}, {
      get: (target, name) => (name in target ? target[name] : (...args) => calls.push([name, ...args])),
      set: (target, name, value) => {
        target[name] = value;
        if (name === 'strokeStyle' || name === 'fillStyle') calls.push([name, value]);
        return true;
      },
    });
    const node = (data, selected = false) => ({ data: (key) => (key ? data[key] : data), position: () => ({ x: 100, y: 100 }), selected: () => selected });
    const theme = { areaFill: 'fill', areaBorder: 'border', areaTitle: 'title', selected: 'selected' };
    const nodes = [
      node({ area: 'shape', areaShape: 'square', areaWidth: 100, areaHeight: 50, areaOpacity: 0, layer: 'back', z: 2, areaTitle: 'Near' }),
      node({ area: 'shape', areaShape: 'diamond', areaWidth: 100, areaHeight: 100, areaOpacity: 0.5, layer: 'back', z: 1, fill: 'own' }, true),
      node({ area: 'shape', areaShape: 'ellipse', areaWidth: 10, areaHeight: 10, areaOpacity: 0, layer: 'front', z: 0 }),
    ];
    drawAreas(ctx, nodes, { layer: 'back', toPx: (point) => ({ x: point.x * 2, y: point.y * 2 }), unit: 2, theme });
    // The diamond (further) first, filled in its own colour and outlined as selected; then the rectangle, outline only.
    expect(calls.filter(([name]) => name === 'fillStyle' || name === 'strokeStyle' || name === 'rect' || name === 'ellipse' || name === 'fillText').map((call) => call.slice(0, 2))).toEqual([
      ['fillStyle', 'own'], ['strokeStyle', 'selected'], ['rect', 100], ['strokeStyle', 'border'], ['fillStyle', 'title'], ['fillText', 'Near'],
    ]);
    expect(calls.find(([name]) => name === 'rect')).toEqual(['rect', 100, 150, 200, 100]);
    // The border is an entity's: 1.3 px on screen (2 selected), whatever the zoom.
    expect([ctx.lineWidth]).toEqual([1.3]);
  });

  it('flagged by an alert: a shape glows along its own outline; a label turns red, a note or pill gets a thin ring of its outline', () => {
    const calls = [];
    const ctx = new Proxy({}, {
      get: (target, name) => (name in target ? target[name] : (...args) => calls.push([name, ...args])),
      set: (target, name, value) => {
        target[name] = value;
        if (name === 'strokeStyle' || name === 'shadowColor') calls.push([name, value]);
        return true;
      },
    });
    const node = (data) => ({ data: (key) => (key ? data[key] : data), position: () => ({ x: 100, y: 100 }), selected: () => false });
    drawAreas(ctx, [node({ area: 'shape', areaShape: 'diamond', areaWidth: 100, areaHeight: 100, areaOpacity: 0, layer: 'back', marker: 'alert' })], { layer: 'back', toPx: (point) => point, unit: 1, theme: { areaBorder: 'border' } });
    expect(calls.filter(([name]) => name === 'strokeStyle' || name === 'shadowColor')).toEqual([['strokeStyle', '#dc2626'], ['shadowColor', 'rgb(220,38,38)'], ['shadowColor', 'transparent']]);
    expect(calls.some(([name]) => name === 'rect')).toBe(false);
    const sheet = buildStylesheet({ selected: 'sel' });
    const rule = (selector) => sheet.find((entry) => entry.selector === selector)?.style;
    expect(rule('node[marker][area]')).toEqual({ 'border-width': 0, 'underlay-opacity': 0 });
    expect(rule('node[marker][textOnly]')).toEqual({ 'border-width': 0, 'underlay-opacity': 0 });
    expect(rule('node[marker = "alert"][textOnly]')).toEqual({ color: '#dc2626' });
    expect(rule('node[marker][annotation]')['underlay-shape']).toBe('round-rectangle');
    expect(toCyNode('n', { label: 'A note', annotationType: 'comment', shape: 'box' }).data.annotation).toBe(1);
    expect(toCyNode('e', { label: 'Kebede' }).data.annotation).toBeUndefined();
  });

  it('Resize: within limits; with proportions kept, the changed side leads', () => {
    const image = imageNode({ dataUrl: PNG, width: 400, height: 200 });
    expect(resizePatch(image, { width: '800', height: '200', opacity: '50', keepRatio: true })).toEqual({ areaWidth: 800, areaHeight: 400, areaOpacity: 0.5 });
    expect(resizePatch(image, { width: '400', height: '100', opacity: '100', keepRatio: true })).toEqual({ areaWidth: 200, areaHeight: 100, areaOpacity: 1 });
    expect(resizePatch(image, { width: '300', height: '300', opacity: '100', keepRatio: false })).toEqual({ areaWidth: 300, areaHeight: 300, areaOpacity: 1 });
    expect(resizePatch(image, { width: '1', height: '9999999', opacity: '0' })).toEqual({ areaWidth: 20, areaHeight: 20000, areaOpacity: 0.05 });
    // A shape may have no fill at all.
    expect(resizePatch(shapeNode(), { opacity: '0' }).areaOpacity).toBe(0);
    expect(resizePatch(shapeNode(), { opacity: '30' }).areaOpacity).toBe(0.3);
    expect(resizePatch(image, { width: 'x', height: '', opacity: 'y' })).toEqual({ areaWidth: 400, areaHeight: 200, areaOpacity: 1 });
  });

  it('Customize: only what was changed, the fill and the border each on its own', () => {
    const shape = shapeNode({ label: 'Area' });
    expect(areaEditPatch(shape, { label: 'Zone', shape: 'star' })).toEqual({ label: 'Zone', shape: 'star' });
    expect(areaEditPatch(shape, { fill: '#ff0000' })).toEqual({ color: { background: '#ff0000' } });
    const filled = { ...shape, color: { background: '#ff0000' } };
    // A fill does not colour the border; a border leaves the fill.
    expect(toCyNode('s', filled).data).not.toHaveProperty('border');
    expect(areaEditPatch(filled, { border: '#00ff00' })).toEqual({ color: { background: '#ff0000', border: '#00ff00' } });
    expect(areaEditPatch(filled, { fill: '' })).toEqual({ color: null });
    expect(areaColors({ color: { background: '#ff0000', border: '#00ff00' } })).toEqual({ fill: '#ff0000', border: '#00ff00' });
    expect(areaEditPatch(shape, { width: '400', opacity: 30 })).toEqual({ areaWidth: 400, areaHeight: 200, areaOpacity: 0.3 });
    // An image has a size and an opacity, nothing else.
    expect(areaEditPatch(imageNode({ dataUrl: PNG, width: 100, height: 50 }), { label: 'x', shape: 'star', fill: '#ff0000', height: '80' })).toEqual({ areaWidth: 100, areaHeight: 80, areaOpacity: 1 });
    expect(areaEditPatch(shape, {})).toEqual({});
  });

  it('a corner handle: the opposite corner stays, limits hold, proportions on request', () => {
    const from = { width: 200, height: 100, position: { x: 0, y: 0 } };
    // Bottom right dragged out: the top left corner (-100, -50) stays.
    expect(cornerResize(from, { sx: 1, sy: 1 }, { x: 200, y: 150 })).toEqual({ width: 300, height: 200, position: { x: 50, y: 50 } });
    // Top left dragged in.
    expect(cornerResize(from, { sx: -1, sy: -1 }, { x: 0, y: 0 })).toEqual({ width: 100, height: 50, position: { x: 50, y: 25 } });
    // Past the opposite corner: no smaller than the least.
    expect(cornerResize(from, { sx: 1, sy: 1 }, { x: -500, y: -500 })).toMatchObject({ width: 20, height: 20 });
    // Proportions kept: the side dragged further leads.
    expect(cornerResize(from, { sx: 1, sy: 1 }, { x: 300, y: 0 }, { keepRatio: true })).toEqual({ width: 400, height: 200, position: { x: 100, y: 50 } });
    expect(cornerResize(from, { sx: 1, sy: 1 }, { x: -500, y: -500 }, { keepRatio: true })).toMatchObject({ width: 40, height: 20 });
  });

  it('Bring to Front / Send to Back: the layer, and past the others on it', () => {
    const others = [{ annotationType: 'shape', layer: 'back', zOrder: -2 }, { annotationType: 'image', layer: 'back', zOrder: 4 }, { annotationType: 'image', layer: 'front', zOrder: 7 }];
    expect(layerPatch('back', others)).toEqual({ layer: 'back', zOrder: -3 });
    expect(layerPatch('front', others)).toEqual({ layer: 'front', zOrder: 8 });
    expect(layerPatch('front', [])).toEqual({ layer: 'front', zOrder: 0 });
    expect(areaLook({ annotationType: 'shape', layer: 'sideways', zOrder: 'x' })).toMatchObject({ layer: 'back', zOrder: 0 });
  });

  it('link labels sit on a plate of the canvas colour, faintly ringed, and pick their link; a selected one is ringed in the selection colour', () => {
    const sheet = buildStylesheet({ canvas: '#fff', edge: '#999', selected: 'sel', linkLabelBg: '#fafafa', linkLabelBorder: '#888', linkLabelBgOpacity: 0.9, linkLabelBorderOpacity: 0.5 });
    expect(sheet.find((rule) => rule.selector === 'edge[label]').style).toMatchObject({
      'text-background-color': '#fafafa', 'text-background-opacity': 0.9, 'text-background-shape': 'round-rectangle',
      'text-border-color': '#888', 'text-border-opacity': 0.5, 'text-events': 'yes',
    });
    expect(sheet.find((rule) => rule.selector === 'edge[label]:selected').style['text-border-color']).toBe('sel');
    const menu = (selectionAreaCount) => contextMenuItems({ kind: 'node', nodeId: 'a', selection: ['a', 'b'], selectionAreaCount }).items.find((entry) => entry.group === 'edit').items.map((entry) => entry.label);
    expect(menu(0)).toContain('Bring to Front');
    expect(menu(0)).not.toContain('Send to Back');
    expect(menu(1)).toEqual(expect.arrayContaining(['Bring to Front', 'Send to Back']));
  });

  it('is a component of its own kind: filtered and typed apart, never labelled as an entity', () => {
    expect(nodeFilterKey(shapeNode())).toBe('shapes');
    expect(nodeFilterKey(imageNode({ dataUrl: PNG }))).toBe('images');
    expect(nodeTypeOf(shapeNode())).toBe('Shapes');
    expect(labelFor({ ...shapeNode({ label: 'Area' }), NAME: 'x' }, { byType: { Entity: 'NAME' } })).toBe('Area');
  });

  it('the menu: Add has Shape and Image; a right-clicked one gets its group over the canvas menu', () => {
    const canvas = contextMenuItems({ kind: 'canvas' });
    expect(canvas.items.find((entry) => entry.group === 'add').items.map((entry) => entry.label)).toEqual(expect.arrayContaining(['Shape…', 'Image…']));
    const menu = contextMenuItems({ kind: 'node', nodeId: 'i', area: 'image', selection: ['i'] });
    expect(menu.items[0]).toMatchObject({ group: 'area', label: 'Image', enabled: true });
    expect(menu.items[0].items.map((entry) => entry.label)).toEqual(['Customize and Resize…', 'Bring to Front', 'Send to Back', 'Copy', 'Delete Image']);
    // The canvas's own groups follow, so Add and the rest stay in reach.
    expect(menu.items.slice(1).map((entry) => entry.label)).toEqual(canvas.items.map((entry) => entry.label));
    // Among other selected components it is one of them.
    expect(contextMenuItems({ kind: 'node', nodeId: 'i', area: 'image', selection: ['i', 'a'] }).items[0].group).not.toBe('area');
    // An account that can only view gets none of it.
    const viewer = flattenMenuItems(contextMenuItems({ kind: 'node', nodeId: 's', area: 'shape', selection: ['s'], readOnly: true }).items);
    ['area_resize', 'area_front', 'area_back', 'add_shape', 'add_image'].forEach((action) => {
      expect(viewer.find((entry) => entry.action === action)).toMatchObject({ enabled: false, hint: READ_ONLY_HINT });
    });
  });
});
