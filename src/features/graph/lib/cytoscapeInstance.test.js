// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GPU_CONTEXT_OPTIONS, createGraph, keepPickingTextureUnbound, releaseGraph, withGpuContexts } from './cytoscapeInstance.js';

const calls = [];
let native;

beforeEach(() => {
  calls.length = 0;
  native = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function getContext(type, options) {
    calls.push([type, options]);
    return { type };
  };
});
afterEach(() => {
  HTMLCanvasElement.prototype.getContext = native;
  vi.restoreAllMocks();
});

describe('withGpuContexts', () => {
  it('GPU graphs ask for the faster card', () => {
    withGpuContexts(true, () => document.createElement('canvas').getContext('webgl2'));
    expect(calls).toEqual([['webgl2', GPU_CONTEXT_OPTIONS]]);
  });

  it('standard graphs never open a WebGL context', () => {
    const context = withGpuContexts(false, () => document.createElement('canvas').getContext('webgl2'));
    expect(context.type).toBe('2d');
    expect(calls.map(([type]) => type)).toEqual(['2d']);
  });

  it('puts getContext back, also after an error', () => {
    const before = HTMLCanvasElement.prototype.getContext;
    expect(() => withGpuContexts(true, () => { throw new Error('x'); })).toThrow('x');
    expect(HTMLCanvasElement.prototype.getContext).toBe(before);
  });
});

describe('createGraph', () => {
  it('a standard graph made after a failed GPU one opens no WebGL context, and the failure leaves nothing behind', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    // No WebGL here: Cytoscape's GPU mode throws.
    HTMLCanvasElement.prototype.getContext = function getContext(type) {
      calls.push([type]);
      return type === '2d' ? new Proxy({}, { get: () => () => ({ width: 0 }), set: () => true }) : null;
    };
    const container = document.createElement('div');
    document.body.appendChild(container);
    expect(() => createGraph({ container, layout: { name: 'preset' } }, { gpu: true })).toThrow();
    expect(container.children.length).toBe(0);
    expect(calls.some(([type]) => type === 'webgl2')).toBe(true);
    calls.length = 0;
    const cy = createGraph({ container, layout: { name: 'preset' } });
    expect(container.querySelectorAll('canvas').length).toBe(4); // Cytoscape's leftover 4th layer
    expect(calls.every(([type]) => type === '2d')).toBe(true);
    releaseGraph(cy);
    container.remove();
  });
});

describe('keepPickingTextureUnbound', () => {
  // The few WebGL calls it uses, over plain state.
  const fakeGl = (target) => {
    const state = { active: 0, units: [null, null, null, null], framebuffer: null };
    return {
      state,
      TEXTURE0: 100, TEXTURE_2D: 1, ACTIVE_TEXTURE: 2, MAX_COMBINED_TEXTURE_IMAGE_UNITS: 3, TEXTURE_BINDING_2D: 4,
      FRAMEBUFFER: 5, FRAMEBUFFER_BINDING: 6, COLOR_ATTACHMENT0: 7, FRAMEBUFFER_ATTACHMENT_OBJECT_NAME: 8,
      getParameter(name) {
        if (name === 2) return 100 + state.active;
        if (name === 3) return state.units.length;
        if (name === 4) return state.units[state.active];
        if (name === 6) return state.framebuffer;
        return null;
      },
      activeTexture(unit) { state.active = unit - 100; },
      bindTexture(kind, texture) { state.units[state.active] = texture; },
      bindFramebuffer(kind, buffer) { state.framebuffer = buffer; },
      getFramebufferAttachmentParameter() { return state.framebuffer ? target : null; },
    };
  };
  const rendererWith = (gl, target) => {
    // As Cytoscape makes it: the resize leaves the texture bound.
    const buffer = { setFramebufferAttachmentSizes: () => gl.bindTexture(gl.TEXTURE_2D, target) };
    return { WEBGL: 3, data: { contexts: [null, null, null, gl] }, pickingFrameBuffer: buffer };
  };

  it('unbinds the hit-test texture at once and after each resize, leaving the rest as it was', () => {
    const target = { name: 'picking' };
    const atlas = { name: 'atlas' };
    const gl = fakeGl(target);
    gl.state.units = [target, atlas, target, null];
    gl.state.active = 1;
    const renderer = rendererWith(gl, target);
    keepPickingTextureUnbound(renderer);
    expect(gl.state.units).toEqual([null, atlas, null, null]);
    expect(gl.state.active).toBe(1);
    expect(gl.state.framebuffer).toBe(null);

    gl.state.active = 3;
    renderer.pickingFrameBuffer.setFramebufferAttachmentSizes(800, 600);
    expect(gl.state.units).toEqual([null, atlas, null, null]);
    expect(gl.state.active).toBe(3);
  });

  it('leaves a renderer it does not know alone', () => {
    expect(() => keepPickingTextureUnbound(null)).not.toThrow();
    expect(() => keepPickingTextureUnbound({ data: {} })).not.toThrow();
    const renderer = { WEBGL: 3, data: { contexts: [] }, pickingFrameBuffer: { setFramebufferAttachmentSizes: 'x' } };
    keepPickingTextureUnbound(renderer);
    expect(renderer.pickingFrameBuffer.setFramebufferAttachmentSizes).toBe('x');
  });
});
