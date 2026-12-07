import cytoscape from 'cytoscape';

import { drawDashes, patchShaders } from './gpuEdgeDashes.js';

// Creating and releasing Cytoscape instances (GraphCanvas, offscreenSnapshot).
//
// Cytoscape 3.34 has two habits this works around, both at creation:
// - Its GPU mode asks for a WebGL context with no options, so on a computer
//   with two graphics cards the browser usually picks the slower one. The
//   faster one is asked for here (the GPU check asks for the same).
// - Once any graph has used GPU mode, every later standard graph also opens a
//   (never used) WebGL context, until the page is reloaded. Browsers drop the
//   oldest contexts past a limit, which would take a GPU graph down. A
//   standard graph gets a plain 2d layer there instead.

// - Its GPU mode finds what is under the pointer by drawing into a hidden
//   buffer. The texture behind that buffer is left bound for sampling (when
//   the buffer is made, and each time the canvas is resized), so a draw into
//   the buffer can read and write the same texture: the browser refuses it
//   ("Feedback loop formed between Framebuffer and active Texture") and that
//   hit test reads a stale picture. The texture is unbound again here
//   (still so in Cytoscape 3.35.0).

// GPU graphs also get their dashed links (gpuEdgeDashes.js).

export const GPU_CONTEXT_OPTIONS = Object.freeze({ powerPreference: 'high-performance' });

const isWebgl = (type) => type === 'webgl2' || type === 'webgl';

const loseContext = (gl) => {
  try {
    gl?.getExtension?.('WEBGL_lose_context')?.loseContext();
  } catch { /* already gone */ }
};

// Runs `create` (synchronous) with the two workarounds in place.
export const withGpuContexts = (gpu, create) => {
  const prototype = globalThis.HTMLCanvasElement?.prototype;
  const original = prototype?.getContext;
  if (!original) return create([]);
  const contexts = [];
  const undo = [];
  prototype.getContext = function getContext(type, ...rest) {
    if (!isWebgl(type)) return original.call(this, type, ...rest);
    if (!gpu) return original.call(this, '2d');
    const context = original.call(this, type, ...(rest.length ? rest : [GPU_CONTEXT_OPTIONS]));
    if (context) {
      contexts.push(context);
      undo.push(patchShaders(context));
    }
    return context;
  };
  try {
    return create(contexts);
  } finally {
    prototype.getContext = original;
    undo.forEach((stop) => stop());
  }
};

// Unbinds `texture` from every texture unit it is bound to.
const unbindTexture = (gl, texture) => {
  const active = gl.getParameter(gl.ACTIVE_TEXTURE);
  const units = gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS) || 0;
  for (let unit = 0; unit < units; unit += 1) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    if (gl.getParameter(gl.TEXTURE_BINDING_2D) === texture) gl.bindTexture(gl.TEXTURE_2D, null);
  }
  gl.activeTexture(active);
};

// The third workaround above. Does nothing when Cytoscape's GPU renderer is
// not shaped as expected (a later version): the graph then draws as it would
// without this.
export const keepPickingTextureUnbound = (renderer) => {
  try {
    const buffer = renderer?.pickingFrameBuffer;
    const gl = renderer?.data?.contexts?.[renderer.WEBGL];
    if (!buffer || !gl || typeof buffer.setFramebufferAttachmentSizes !== 'function') return;
    const bound = gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
    const texture = gl.getFramebufferAttachmentParameter(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME);
    gl.bindFramebuffer(gl.FRAMEBUFFER, bound);
    if (!texture) return;
    unbindTexture(gl, texture);
    const resize = buffer.setFramebufferAttachmentSizes;
    buffer.setFramebufferAttachmentSizes = (width, height) => {
      resize(width, height);
      unbindTexture(gl, texture);
    };
  } catch { /* the graph draws as it did */ }
};

// `gpu`: draw with WebGL. Throws when the GPU context cannot be created,
// leaving nothing behind in the container.
export const createGraph = (options, { gpu = false } = {}) => withGpuContexts(gpu, (contexts) => {
  const { container } = options;
  const before = new Set(container ? container.children : []);
  try {
    const cy = cytoscape({ ...options, ...(gpu ? { renderer: { name: 'canvas', webgl: true } } : {}) });
    if (gpu) {
      drawDashes(cy.renderer().drawing);
      keepPickingTextureUnbound(cy.renderer());
    }
    return cy;
  } catch (error) {
    try {
      container?._cyreg?.cy?.destroy(); // the half-made instance
    } catch { /* it had nothing to take down */ }
    contexts.forEach(loseContext);
    [...(container?.children || [])].forEach((child) => { if (!before.has(child)) child.remove(); });
    throw error;
  }
});

// Destroys the instance and gives its GPU context back (Cytoscape's destroy()
// does not).
export const releaseGraph = (cy) => {
  if (!cy) return;
  const canvases = cy.container() ? [...cy.container().querySelectorAll('canvas')] : [];
  cy.destroy();
  // Returns the canvas's existing context of that type, or null for the 2d
  // layers, so nothing new is created.
  canvases.forEach((canvas) => loseContext(canvas.getContext('webgl2') || canvas.getContext('webgl')));
};
