world-50m.json: country outlines at 1:50 million, for the Graph window's
geo location halo (src/features/graph/lib/graphGeo.js). Served with the app;
nothing is asked of any outside map service.

Source: the "world-atlas" package 2.0.2 (countries-50m.json), TopoJSON built
from Natural Earth (naturalearthdata.com), which is in the public domain.

world-atlas licence (ISC):
Copyright 2013-2019 Michael Bostock
Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.
THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.

detail/: the detailed map of Ethiopia (roads and paths with their names,
railways, rivers, lakes, places), drawn inside the halo when it is narrow
enough (src/features/graph/lib/graphGeoDetail.js). Served with the app like
the outline map; nothing is asked of any outside map service. It is not kept
in git (56 MB in about 8,800 small files): it is built on the host by
  node --max-old-space-size=6144 scripts/build-geo-detail.mjs <folder of layers>
from OpenStreetMap data, as the Humanitarian OpenStreetMap Team publishes it
per country (roads lines, waterways lines and polygons, populated places
points, railways lines, each as GeoJSON), plus the named places of the country
from the Overpass API saved as places.json. A build without the folder still
works: the halo shows the outline map alone. Built 2026-12-07 from the
export of 2026-05-06 (places: 2026-12-07).

Licence of detail/: © OpenStreetMap contributors, Open Database License
(ODbL) 1.0, opendatacommons.org/licenses/odbl/1.0/. The licence asks for
the credit "© OpenStreetMap contributors" where the map is used. It is shown
in Libraries, Graph defaults, Geo location (not under each halo: owner,
2026-12-07); if it
is ever taken from there, it must be put somewhere else users can see.
