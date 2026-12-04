/* global __LINKX_VERSION__, __LINKX_COMMIT__ */
// The release this build is and the commit it was made from (set by
// vite.config.js from package.json and git). Shown in the workspace footer,
// so a reported problem can be matched to its build.
export const APP_VERSION = typeof __LINKX_VERSION__ === 'string' && __LINKX_VERSION__ ? __LINKX_VERSION__ : 'dev';
export const APP_COMMIT = typeof __LINKX_COMMIT__ === 'string' ? __LINKX_COMMIT__ : '';
export const appVersionLabel = () => `Linkx v${APP_VERSION}`;
