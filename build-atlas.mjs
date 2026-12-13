import {build} from 'esbuild';
import countries from 'world-countries';
const points=countries.map(c=>[c.cca2,c.ccn3,...c.latlng.slice().reverse()]);
await build({stdin:{contents:`
import {geoEqualEarth,geoPath,geoGraticule10} from 'd3-geo';
import {select} from 'd3-selection';
import {zoom,zoomIdentity} from 'd3-zoom';
import {feature} from 'topojson-client';
import w from 'world-atlas/countries-50m.json';
window.AtlasGeo={geoEqualEarth,geoPath,geoGraticule10,select,zoom,zoomIdentity,points:${JSON.stringify(points)},land:feature(w,w.objects.countries).features};`,resolveDir:process.cwd()},bundle:true,minify:true,outfile:'js/geo.js'});
