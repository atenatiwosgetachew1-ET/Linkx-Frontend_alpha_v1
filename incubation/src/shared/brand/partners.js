// The institutions behind Linkx (owner, 2026-12-01): their logos only, as the
// logos carry their names, on the sign-in page and, small, in the workspace
// footer, with CTMS and Linkx. Linkx is a micro-service of the Central Transaction Monitoring
// System (CTMS) of the National Bank of Ethiopia, developed by INSA; the
// copyright is INSA's.
import nbeLockup from '../../features/graph/report/nbe_logo.svg?url';

const base = import.meta.env.BASE_URL || '/';

// In the owner's order (2026-12-01): NBE, INSA, CTMS, Linkx. `wide`: the full lockup, for the sign-in page; `mark`: the
// emblem alone, for small places; `letters`: a wordmark drawn as text (CTMS
// has no logo file). `description`: its role, for a tooltip. `coverHeight`: on the manual's cover,
// in points (scripts/manual-build.mjs names the same).
export const PARTNERS = Object.freeze([
  { id: 'nbe', coverHeight: 30, name: 'National Bank of Ethiopia', description: 'National Bank of Ethiopia: the owner of the system', wide: nbeLockup, mark: `${base}site_images/nbe_logo.svg` },
  // The INSA file is drawn at half opacity (for dark grounds); the footer's
  // light ground uses a copy at full opacity (insa_logo_opaque.png, 2026-12-01).
  { id: 'insa', coverHeight: 36, name: 'Information Network Security Administration (INSA)', description: 'Information Network Security Administration (INSA): the developer of Linkx', wide: `${base}site_images/Logo_of_Ethiopian_INSA.png`, mark: `${base}site_images/insa_logo_opaque.png` },
  { id: 'ctms', name: 'Central Transaction Monitoring System (CTMS)', description: 'Central Transaction Monitoring System (CTMS): the system Linkx is part of', letters: 'CTMS' },
  { id: 'linkx', coverHeight: 26, name: 'Linkx WebAnalyzer', description: 'Linkx WebAnalyzer: the link-analysis service of CTMS', wide: `${base}site_images/Linkx square Icon (256x256).png`, mark: `${base}site_images/Linkx square Icon (256x256).png` },
]);

// One logo, as an image or as letters. `size`: 'wide' or 'mark'.
export const partnerLogo = (partner, size) => (partner.letters
  ? { letters: partner.letters }
  : { src: size === 'wide' ? partner.wide : partner.mark });

export const COPYRIGHT = '© 2026 INSA. All rights reserved. Authorized use only.';
