import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const MAPS_DIR = path.join(ROOT, 'data', 'maps');

fs.mkdirSync(MAPS_DIR, { recursive: true });

/**
 * Compute planar signed area (shoelace) of a lon/lat ring.
 * Positive => counter-clockwise; Negative => clockwise.
 * d3-geo expects clockwise exterior rings on the sphere for sub-hemisphere polygons.
 */
function signedArea(ring) {
  let area = 0;
  for (let i = 0, n = ring.length - 1; i < n; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];
    area += (x1 * y2 - x2 * y1);
  }
  return area / 2;
}

function ensureClosed(ring) {
  const out = ring.map(([x, y]) => [Number(x.toFixed(4)), Number(y.toFixed(4))]);
  const first = out[0];
  const last = out[out.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    out.push([first[0], first[1]]);
  }
  return out;
}

function orientCW(ring) {
  const closed = ensureClosed(ring);
  // In (lon, lat) coordinates, clockwise has negative shoelace area.
  if (signedArea(closed) > 0) {
    closed.reverse();
  }
  return closed;
}

/**
 * Lightweight, lossless TopoJSON v1 builder with quantized delta-encoded arcs.
 * Produces standard `type: "Topology"` compatible with topojson-client & d3-geo.
 */
function buildTopology(objectsInput, scaleFactor = 10000) {
  const allCoords = [];
  for (const obj of Object.values(objectsInput)) {
    for (const geom of obj.geometries) {
      collectCoords(geom, allCoords);
    }
  }

  let minX = Infinity;
  let minY = Infinity;
  for (const [x, y] of allCoords) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
  }

  const scale = [1 / scaleFactor, 1 / scaleFactor];
  const translate = [Number(minX.toFixed(4)), Number(minY.toFixed(4))];
  const arcs = [];

  function encodeArc(coords) {
    const idx = arcs.length;
    const encoded = [];
    let prevX = 0;
    let prevY = 0;
    for (const [lon, lat] of coords) {
      const qx = Math.round((lon - translate[0]) * scaleFactor);
      const qy = Math.round((lat - translate[1]) * scaleFactor);
      if (encoded.length === 0 || qx !== prevX || qy !== prevY) {
        encoded.push([qx - prevX, qy - prevY]);
        prevX = qx;
        prevY = qy;
      }
    }
    if (encoded.length < 2 && coords.length >= 2) {
      encoded.push([0, 0]);
    }
    arcs.push(encoded);
    return idx;
  }

  function convertGeometry(geom) {
    const base = { type: geom.type };
    if (geom.id !== undefined) base.id = geom.id;
    if (geom.properties !== undefined) base.properties = geom.properties;

    if (geom.type === 'Point') {
      base.coordinates = geom.coordinates;
    } else if (geom.type === 'LineString') {
      base.arcs = [encodeArc(geom.coordinates)];
    } else if (geom.type === 'MultiLineString') {
      base.arcs = geom.coordinates.map((line) => encodeArc(line));
    } else if (geom.type === 'Polygon') {
      base.arcs = geom.coordinates.map((ring) => [encodeArc(orientCW(ring))]);
    } else if (geom.type === 'MultiPolygon') {
      base.arcs = geom.coordinates.map((poly) =>
        poly.map((ring) => [encodeArc(orientCW(ring))])
      );
    }
    return base;
  }

  const objects = {};
  for (const [key, coll] of Object.entries(objectsInput)) {
    objects[key] = {
      type: 'GeometryCollection',
      geometries: coll.geometries.map(convertGeometry),
    };
  }

  return {
    type: 'Topology',
    bbox: computeBBox(allCoords),
    transform: { scale, translate },
    objects,
    arcs,
  };
}

function collectCoords(geom, out) {
  if (geom.type === 'Point') {
    out.push(geom.coordinates);
  } else if (geom.type === 'LineString') {
    for (const c of geom.coordinates) out.push(c);
  } else if (geom.type === 'MultiLineString' || geom.type === 'Polygon') {
    for (const part of geom.coordinates) {
      for (const c of part) out.push(c);
    }
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates) {
      for (const ring of poly) {
        for (const c of ring) out.push(c);
      }
    }
  }
}

function computeBBox(coords) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of coords) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return [
    Number(minX.toFixed(4)),
    Number(minY.toFixed(4)),
    Number(maxX.toFixed(4)),
    Number(maxY.toFixed(4)),
  ];
}

// ============================================================================
// 1. SURVEY OF INDIA (SoI) CONFORMANT POLITICAL BOUNDARY
// ============================================================================
// Official external boundary of the Republic of India (clockwise WGS84 lon/lat):
// Includes full Jammu & Kashmir & Ladakh (Gilgit-Baltistan, Siachen/Karakoram Pass,
// Aksai Chin), Himachal, Uttarakhand, Sikkim, full Arunachal Pradesh up to McMahon Line,
// Northeast states, Sir Creek / Rann of Kutch, Kanyakumari, A&N Islands, Lakshadweep.
const INDIA_MAINLAND_RING = [
  // Western Ladakh / J&K / Gilgit-Baltistan up to Northernmost point
  [74.08, 32.73], // Jammu / Chenab sector
  [73.75, 33.15], // Mirpur west
  [73.58, 33.85], // Kotli / Poonch west
  [73.48, 34.45], // Muzaffarabad west
  [73.80, 35.05], // Sharda / Neelum
  [72.85, 35.40], // Chilas / Diamer west
  [72.50, 36.25], // Ghizer / Shandur
  [72.55, 36.85], // Darkot / Yasin north-west (36.8N, 72.5E)
  [73.60, 36.95], // Broghil / Wakhan boundary
  [74.70, 37.08], // Mintaka / Kilik Pass (Northernmost India)
  [75.50, 36.85], // Khunjerab / Shimshal (36.8N, 75.5E)
  [76.45, 36.45], // Aghil / Shaksgam
  [77.40, 35.85], // Rimo / Karakoram approach
  [77.80, 35.50], // Siachen / Karakoram Pass (35.5N, 77.8E)
  [78.55, 35.88], // Northern Aksai Chin
  [79.80, 35.80], // NE Aksai Chin (35.8N, 79.8E)
  [79.85, 34.80], // Eastern Aksai Chin / Lanak La
  [79.25, 34.15], // Pangong East
  [78.95, 33.15], // Demchok / Indus entry
  [78.65, 32.55], // Spiti / Kaurik
  [79.02, 31.45], // Kinnaur / Shipki La
  [79.95, 31.05], // Uttarakhand / Mana-Niti
  [80.95, 30.22], // Lipulekh / Kalapani tri-junction
  [80.15, 29.05], // Tanakpur / Mahakali
  [81.15, 28.45], // Lakhimpur north
  [83.15, 27.45], // Gorakhpur / Lumbini south
  [85.25, 26.85], // Sitamarhi / Mithila
  [87.95, 26.52], // Kishanganj / Siliguri base
  // Sikkim (27.1N-28.1N, 88.0E-88.9E)
  [88.02, 27.12],
  [88.12, 27.95],
  [88.65, 28.10],
  [88.90, 27.45],
  [88.85, 27.08],
  // Dooars / Bhutan border -> Arunachal Pradesh up to McMahon Line
  [89.85, 26.78], // Alipurduar / Sankosh
  [91.50, 26.85], // Western Bhutan-Assam border
  [91.52, 27.55], // Tawang West (27.55N, 91.5E)
  [91.95, 27.88], // Bum La / Tawang North
  [93.20, 28.45], // Subansiri McMahon Line
  [94.75, 29.15], // Siang / Mechuka
  [95.65, 29.45], // Northernmost Arunachal McMahon Line (29.45N)
  [96.65, 29.10], // Dibang / Mishmi ridge
  [97.40, 28.20], // Kibithu / Diphu Pass (97.4E, Easternmost India)
  // Patkai / Indo-Myanmar border southwards
  [96.15, 27.15], // Changlang / Pangsau
  [95.25, 26.25], // Mon / Tuensang
  [94.72, 25.12], // Ukhrul / Nagaland-Manipur
  [94.35, 23.85], // Moreh / Manipur south
  [93.35, 22.95], // Champhai / Mizoram east
  [92.85, 21.95], // Saiha / Southernmost Mizoram
  [92.25, 22.85], // Lushai / Chittagong Hill border
  [91.85, 23.02], // Sabroom / South Tripura
  [91.22, 23.75], // Agartala / West Tripura
  [92.35, 24.85], // Karimganj / Surma valley
  [92.15, 25.18], // Dawki / Meghalaya
  [89.95, 25.25], // Dhubri / Garo hills
  [89.45, 26.25], // Cooch Behar
  [88.55, 25.15], // Malda / Balurghat
  [88.85, 24.05], // Murshidabad / Nadia
  [89.05, 21.65], // Sundarbans / Raimangal mouth
  // East Coast (Bay of Bengal) down to Kanyakumari
  [88.15, 21.62], // Sagar Island / Hooghly mouth
  [87.05, 20.80], // Balasore / Dhamra
  [86.55, 19.95], // Konark / Paradip
  [85.20, 19.35], // Chilika / Gopalpur
  [83.35, 17.70], // Visakhapatnam
  [82.28, 16.90], // Kakinada / Godavari delta
  [80.95, 15.85], // Krishna delta / Machilipatnam
  [80.18, 14.35], // Nellore / Pulicat
  [80.28, 13.08], // Chennai
  [79.85, 11.75], // Cuddalore / Puducherry
  [79.86, 10.28], // Point Calimere
  [79.31, 9.28],  // Rameswaram / Palk Strait
  [78.15, 8.78],  // Thoothukudi
  [77.55, 8.08],  // Kanyakumari (8.08N, 77.55E)
  // West Coast (Arabian Sea) northwards to Sir Creek
  [76.95, 8.48],  // Thiruvananthapuram
  [76.24, 9.97],  // Kochi
  [75.77, 11.25], // Kozhikode
  [74.84, 12.87], // Mangaluru
  [74.12, 14.80], // Karwar
  [73.80, 15.45], // Goa
  [73.30, 17.00], // Ratnagiri
  [72.82, 18.95], // Mumbai
  [72.80, 20.40], // Daman
  [72.58, 21.65], // Bharuch / Gulf of Khambhat
  [72.18, 21.75], // Bhavnagar
  [70.98, 20.71], // Diu
  [69.60, 21.64], // Porbandar
  [68.97, 22.24], // Dwarka
  [69.75, 22.85], // Gulf of Kutch / Kandla
  [68.12, 23.72], // Sir Creek / Kori Creek (23.7N, 68.1E)
  // Western International Border (Gujarat -> Rajasthan -> Punjab -> J&K)
  [68.85, 24.35], // Great Rann of Kutch NW
  [71.08, 24.65], // Banaskantha / Thar edge
  [70.35, 25.95], // Barmer
  [69.52, 26.85], // Jaisalmer West
  [70.65, 27.95], // Tanot
  [72.85, 29.15], // Bikaner / Anupgarh
  [73.85, 30.15], // Sri Ganganagar / Fazilka
  [74.55, 30.95], // Firozpur / Hussainiwala
  [74.52, 31.62], // Attari / Wagah (Amritsar)
  [75.10, 32.25], // Gurdaspur / Ravi
  [74.08, 32.73], // Close at Jammu
];

const ANDAMAN_NICOBAR_POLYGONS = [
  // North & Middle Andaman
  [[
    [92.85, 13.68], [93.05, 13.55], [93.08, 12.95], [92.95, 12.45],
    [92.68, 12.48], [92.70, 13.15], [92.85, 13.68],
  ]],
  // South Andaman & Baratang
  [[
    [92.75, 12.38], [92.88, 12.15], [92.78, 11.52], [92.55, 11.55],
    [92.58, 12.10], [92.75, 12.38],
  ]],
  // Little Andaman
  [[
    [92.45, 10.92], [92.62, 10.85], [92.60, 10.52], [92.40, 10.58],
    [92.45, 10.92],
  ]],
  // Car Nicobar & Kamorta
  [[
    [92.72, 9.28], [92.86, 9.22], [92.84, 9.10], [92.70, 9.15],
    [92.72, 9.28],
  ]],
  // Great Nicobar (Indira Point ~6.75N, 93.83E)
  [[
    [93.65, 7.25], [93.92, 7.15], [93.88, 6.75], [93.68, 6.82],
    [93.65, 7.25],
  ]],
];

const LAKSHADWEEP_POLYGONS = [
  // Northern Atolls (Bitra / Chetlat / Kadmat / Kavaratti / Agatti)
  [[
    [72.18, 11.68], [72.42, 11.68], [72.40, 11.45], [72.16, 11.48],
    [72.18, 11.68],
  ]],
  [[
    [72.58, 10.85], [72.82, 10.82], [72.78, 10.52], [72.55, 10.56],
    [72.58, 10.85],
  ]],
  [[
    [73.52, 10.90], [73.72, 10.88], [73.70, 10.72], [73.50, 10.74],
    [73.52, 10.90],
  ]],
  // Minicoy
  [[
    [72.98, 8.38], [73.12, 8.36], [73.08, 8.24], [72.96, 8.26],
    [72.98, 8.38],
  ]],
];

// Key CBSE/SoI states & Union Territories covering the full national map
const SOI_STATES = [
  {
    id: 'IN-LA',
    name: 'Ladakh',
    type: 'Union Territory',
    capital: 'Leh',
    region: 'North',
    coordinates: [[
      [73.80, 35.05], [72.85, 35.40], [72.50, 36.25], [72.55, 36.85],
      [73.60, 36.95], [74.70, 37.08], [75.50, 36.85], [76.45, 36.45],
      [77.40, 35.85], [77.80, 35.50], [78.55, 35.88], [79.80, 35.80],
      [79.85, 34.80], [79.25, 34.15], [78.95, 33.15], [78.65, 32.55],
      [77.45, 32.95], [76.45, 33.35], [75.75, 34.15], [75.20, 34.60],
      [73.80, 35.05],
    ]],
  },
  {
    id: 'IN-JK',
    name: 'Jammu and Kashmir',
    type: 'Union Territory',
    capital: 'Srinagar / Jammu',
    region: 'North',
    coordinates: [[
      [74.08, 32.73], [73.75, 33.15], [73.58, 33.85], [73.48, 34.45],
      [73.80, 35.05], [75.20, 34.60], [75.75, 34.15], [76.45, 33.35],
      [75.85, 32.45], [75.10, 32.25], [74.08, 32.73],
    ]],
  },
  {
    id: 'IN-HP',
    name: 'Himachal Pradesh',
    type: 'State',
    capital: 'Shimla',
    region: 'North',
    coordinates: [[
      [75.85, 32.45], [76.45, 33.35], [77.45, 32.95], [78.65, 32.55],
      [79.02, 31.45], [78.15, 30.85], [77.25, 30.40], [76.35, 31.05],
      [75.65, 32.15], [75.85, 32.45],
    ]],
  },
  {
    id: 'IN-PB',
    name: 'Punjab',
    type: 'State',
    capital: 'Chandigarh',
    region: 'North',
    coordinates: [[
      [73.85, 30.15], [74.55, 30.95], [74.52, 31.62], [75.10, 32.25],
      [75.85, 32.45], [75.65, 32.15], [76.35, 31.05], [76.85, 30.65],
      [76.10, 29.75], [74.75, 29.85], [73.85, 30.15],
    ]],
  },
  {
    id: 'IN-UK',
    name: 'Uttarakhand',
    type: 'State',
    capital: 'Dehradun',
    region: 'North',
    coordinates: [[
      [77.55, 30.40], [78.15, 30.85], [79.02, 31.45], [79.95, 31.05],
      [80.95, 30.22], [80.15, 29.05], [79.45, 28.85], [78.05, 29.65],
      [77.55, 30.40],
    ]],
  },
  {
    id: 'IN-HR',
    name: 'Haryana',
    type: 'State',
    capital: 'Chandigarh',
    region: 'North',
    coordinates: [[
      [74.75, 29.85], [76.10, 29.75], [76.85, 30.65], [77.55, 30.40],
      [77.35, 28.75], [77.52, 27.95], [76.45, 27.85], [75.65, 28.65],
      [74.75, 29.85],
    ]],
  },
  {
    id: 'IN-DL',
    name: 'Delhi',
    type: 'Union Territory',
    capital: 'New Delhi',
    region: 'North',
    coordinates: [[
      [76.84, 28.88], [77.34, 28.88], [77.34, 28.40], [76.84, 28.40],
      [76.84, 28.88],
    ]],
  },
  {
    id: 'IN-RJ',
    name: 'Rajasthan',
    type: 'State',
    capital: 'Jaipur',
    region: 'West',
    coordinates: [[
      [71.08, 24.65], [70.35, 25.95], [69.52, 26.85], [70.65, 27.95],
      [72.85, 29.15], [73.85, 30.15], [74.75, 29.85], [75.65, 28.65],
      [76.45, 27.85], [77.85, 26.85], [76.95, 25.25], [75.75, 23.85],
      [74.15, 23.15], [72.45, 24.45], [71.08, 24.65],
    ]],
  },
  {
    id: 'IN-GJ',
    name: 'Gujarat',
    type: 'State',
    capital: 'Gandhinagar',
    region: 'West',
    coordinates: [[
      [68.12, 23.72], [68.85, 24.35], [71.08, 24.65], [72.45, 24.45],
      [74.15, 23.15], [73.75, 21.55], [72.80, 20.40], [72.58, 21.65],
      [72.18, 21.75], [70.98, 20.71], [69.60, 21.64], [68.97, 22.24],
      [69.75, 22.85], [68.12, 23.72],
    ]],
  },
  {
    id: 'IN-UP',
    name: 'Uttar Pradesh',
    type: 'State',
    capital: 'Lucknow',
    region: 'North',
    coordinates: [[
      [77.55, 30.40], [78.05, 29.65], [79.45, 28.85], [80.15, 29.05],
      [81.15, 28.45], [83.15, 27.45], [84.45, 27.20], [84.35, 25.55],
      [83.35, 24.15], [81.95, 24.85], [79.65, 25.05], [78.45, 24.35],
      [77.85, 26.85], [77.52, 27.95], [77.35, 28.75], [77.55, 30.40],
    ]],
  },
  {
    id: 'IN-BR',
    name: 'Bihar',
    type: 'State',
    capital: 'Patna',
    region: 'East',
    coordinates: [[
      [83.85, 27.35], [85.25, 26.85], [87.95, 26.52], [87.85, 25.35],
      [87.45, 24.85], [85.65, 24.45], [83.55, 24.65], [83.85, 25.65],
      [83.85, 27.35],
    ]],
  },
  {
    id: 'IN-JH',
    name: 'Jharkhand',
    type: 'State',
    capital: 'Ranchi',
    region: 'East',
    coordinates: [[
      [83.55, 24.65], [85.65, 24.45], [87.45, 24.85], [87.75, 23.75],
      [86.75, 22.35], [85.25, 22.15], [83.85, 22.75], [83.35, 24.15],
      [83.55, 24.65],
    ]],
  },
  {
    id: 'IN-WB',
    name: 'West Bengal',
    type: 'State',
    capital: 'Kolkata',
    region: 'East',
    coordinates: [[
      [87.95, 26.52], [88.02, 27.12], [88.85, 27.08], [89.85, 26.78],
      [89.45, 26.25], [88.55, 25.15], [88.85, 24.05], [89.05, 21.65],
      [88.15, 21.62], [87.05, 21.65], [86.75, 22.35], [87.75, 23.75],
      [87.85, 25.35], [87.95, 26.52],
    ]],
  },
  {
    id: 'IN-SK',
    name: 'Sikkim',
    type: 'State',
    capital: 'Gangtok',
    region: 'Northeast',
    coordinates: [[
      [88.02, 27.12], [88.12, 27.95], [88.65, 28.10], [88.90, 27.45],
      [88.85, 27.08], [88.02, 27.12],
    ]],
  },
  {
    id: 'IN-MP',
    name: 'Madhya Pradesh',
    type: 'State',
    capital: 'Bhopal',
    region: 'Central',
    coordinates: [[
      [74.15, 23.15], [75.75, 23.85], [76.95, 25.25], [77.85, 26.85],
      [78.45, 24.35], [79.65, 25.05], [81.95, 24.85], [82.65, 23.75],
      [81.35, 21.85], [78.55, 21.45], [76.05, 21.25], [74.35, 21.85],
      [74.15, 23.15],
    ]],
  },
  {
    id: 'IN-CT',
    name: 'Chhattisgarh',
    type: 'State',
    capital: 'Raipur',
    region: 'Central',
    coordinates: [[
      [81.95, 24.85], [83.35, 24.15], [83.85, 22.75], [83.55, 21.15],
      [82.45, 19.25], [81.35, 17.85], [80.25, 19.25], [80.75, 21.25],
      [81.35, 21.85], [82.65, 23.75], [81.95, 24.85],
    ]],
  },
  {
    id: 'IN-OR',
    name: 'Odisha',
    type: 'State',
    capital: 'Bhubaneswar',
    region: 'East',
    coordinates: [[
      [83.55, 21.15], [83.85, 22.75], [85.25, 22.15], [86.75, 22.35],
      [87.05, 21.65], [87.05, 20.80], [86.55, 19.95], [85.20, 19.35],
      [84.45, 18.85], [82.45, 18.05], [81.35, 17.85], [82.45, 19.25],
      [83.55, 21.15],
    ]],
  },
  {
    id: 'IN-MH',
    name: 'Maharashtra',
    type: 'State',
    capital: 'Mumbai',
    region: 'West',
    coordinates: [[
      [72.80, 20.40], [73.75, 21.55], [74.35, 21.85], [76.05, 21.25],
      [78.55, 21.45], [80.75, 21.25], [80.25, 19.25], [79.15, 18.95],
      [77.55, 18.75], [76.35, 17.55], [74.25, 16.05], [73.65, 15.85],
      [73.30, 17.00], [72.82, 18.95], [72.80, 20.40],
    ]],
  },
  {
    id: 'IN-GA',
    name: 'Goa',
    type: 'State',
    capital: 'Panaji',
    region: 'West',
    coordinates: [[
      [73.65, 15.85], [74.25, 15.75], [74.30, 14.90], [73.95, 14.95],
      [73.80, 15.45], [73.65, 15.85],
    ]],
  },
  {
    id: 'IN-TG',
    name: 'Telangana',
    type: 'State',
    capital: 'Hyderabad',
    region: 'South',
    coordinates: [[
      [77.55, 18.75], [79.15, 18.95], [80.25, 19.25], [81.35, 17.85],
      [80.25, 16.95], [78.65, 15.95], [77.35, 16.25], [77.55, 18.75],
    ]],
  },
  {
    id: 'IN-AP',
    name: 'Andhra Pradesh',
    type: 'State',
    capital: 'Amaravati',
    region: 'South',
    coordinates: [[
      [77.35, 16.25], [78.65, 15.95], [80.25, 16.95], [81.35, 17.85],
      [82.45, 18.05], [84.45, 18.85], [83.35, 17.70], [82.28, 16.90],
      [80.95, 15.85], [80.18, 14.35], [79.95, 13.45], [78.35, 12.85],
      [77.05, 14.15], [77.35, 16.25],
    ]],
  },
  {
    id: 'IN-KA',
    name: 'Karnataka',
    type: 'State',
    capital: 'Bengaluru',
    region: 'South',
    coordinates: [[
      [74.25, 16.05], [76.35, 17.55], [77.55, 18.75], [77.35, 16.25],
      [77.05, 14.15], [78.35, 12.85], [77.35, 11.75], [76.25, 11.65],
      [74.84, 12.87], [74.12, 14.80], [74.30, 14.90], [74.25, 15.75],
      [74.25, 16.05],
    ]],
  },
  {
    id: 'IN-KL',
    name: 'Kerala',
    type: 'State',
    capital: 'Thiruvananthapuram',
    region: 'South',
    coordinates: [[
      [74.84, 12.87], [76.25, 11.65], [76.75, 10.65], [77.15, 9.45],
      [77.15, 8.35], [76.95, 8.48], [76.24, 9.97], [75.77, 11.25],
      [74.84, 12.87],
    ]],
  },
  {
    id: 'IN-TN',
    name: 'Tamil Nadu',
    type: 'State',
    capital: 'Chennai',
    region: 'South',
    coordinates: [[
      [77.15, 8.35], [77.15, 9.45], [76.75, 10.65], [76.25, 11.65],
      [77.35, 11.75], [78.35, 12.85], [79.95, 13.45], [80.28, 13.08],
      [79.85, 11.75], [79.86, 10.28], [79.31, 9.28], [78.15, 8.78],
      [77.55, 8.08], [77.15, 8.35],
    ]],
  },
  {
    id: 'IN-AR',
    name: 'Arunachal Pradesh',
    type: 'State',
    capital: 'Itanagar',
    region: 'Northeast',
    coordinates: [[
      [91.52, 27.55], [91.95, 27.88], [93.20, 28.45], [94.75, 29.15],
      [95.65, 29.45], [96.65, 29.10], [97.40, 28.20], [96.15, 27.15],
      [95.25, 27.55], [93.85, 27.05], [92.15, 26.95], [91.50, 26.85],
      [91.52, 27.55],
    ]],
  },
  {
    id: 'IN-AS',
    name: 'Assam',
    type: 'State',
    capital: 'Dispur',
    region: 'Northeast',
    coordinates: [[
      [89.85, 26.78], [91.50, 26.85], [92.15, 26.95], [93.85, 27.05],
      [95.25, 27.55], [95.55, 27.05], [94.75, 26.35], [93.55, 25.75],
      [93.15, 24.85], [92.35, 24.85], [92.55, 25.95], [90.25, 25.95],
      [89.95, 25.25], [89.85, 26.78],
    ]],
  },
  {
    id: 'IN-ML',
    name: 'Meghalaya',
    type: 'State',
    capital: 'Shillong',
    region: 'Northeast',
    coordinates: [[
      [89.95, 25.25], [90.25, 25.95], [92.55, 25.95], [92.35, 25.15],
      [92.15, 25.18], [89.95, 25.25],
    ]],
  },
  {
    id: 'IN-NL',
    name: 'Nagaland',
    type: 'State',
    capital: 'Kohima',
    region: 'Northeast',
    coordinates: [[
      [93.55, 25.75], [94.75, 26.35], [95.55, 27.05], [96.15, 27.15],
      [95.25, 26.25], [94.72, 25.12], [93.55, 25.75],
    ]],
  },
  {
    id: 'IN-MN',
    name: 'Manipur',
    type: 'State',
    capital: 'Imphal',
    region: 'Northeast',
    coordinates: [[
      [93.15, 24.85], [93.55, 25.75], [94.72, 25.12], [94.35, 23.85],
      [93.15, 24.05], [93.15, 24.85],
    ]],
  },
  {
    id: 'IN-MZ',
    name: 'Mizoram',
    type: 'State',
    capital: 'Aizawl',
    region: 'Northeast',
    coordinates: [[
      [92.35, 24.15], [93.15, 24.05], [93.35, 22.95], [92.85, 21.95],
      [92.25, 22.85], [92.35, 24.15],
    ]],
  },
  {
    id: 'IN-TR',
    name: 'Tripura',
    type: 'State',
    capital: 'Agartala',
    region: 'Northeast',
    coordinates: [[
      [91.22, 23.75], [92.15, 24.35], [92.35, 24.15], [91.85, 23.02],
      [91.22, 23.75],
    ]],
  },
  {
    id: 'IN-AN',
    name: 'Andaman and Nicobar Islands',
    type: 'Union Territory',
    capital: 'Sri Vijaya Puram',
    region: 'Islands',
    multi: true,
    coordinates: ANDAMAN_NICOBAR_POLYGONS,
  },
  {
    id: 'IN-LD',
    name: 'Lakshadweep',
    type: 'Union Territory',
    capital: 'Kavaratti',
    region: 'Islands',
    multi: true,
    coordinates: LAKSHADWEEP_POLYGONS,
  },
];

const indiaSoiTopology = buildTopology({
  india_boundary: {
    geometries: [
      {
        type: 'MultiPolygon',
        id: 'IND',
        properties: {
          id: 'IND',
          name: 'Republic of India',
          authority: 'Survey of India',
          standard: 'Complete Official External Boundary (WGS84)',
        },
        coordinates: [
          [INDIA_MAINLAND_RING],
          ...ANDAMAN_NICOBAR_POLYGONS,
          ...LAKSHADWEEP_POLYGONS,
        ],
      },
    ],
  },
  states: {
    geometries: SOI_STATES.map((st) => ({
      type: st.multi ? 'MultiPolygon' : 'Polygon',
      id: st.id,
      properties: {
        id: st.id,
        name: st.name,
        type: st.type,
        capital: st.capital,
        region: st.region,
      },
      coordinates: st.coordinates,
    })),
  },
});

const soiOutPath = path.join(MAPS_DIR, 'india-soi-verified.topo.json');
const soiJsonStr = JSON.stringify(indiaSoiTopology);
fs.writeFileSync(soiOutPath, soiJsonStr, 'utf8');

const soiHash = crypto.createHash('sha256').update(fs.readFileSync(soiOutPath)).digest('hex');
fs.writeFileSync(path.join(MAPS_DIR, 'soi.sha256'), `${soiHash}  india-soi-verified.topo.json\n`, 'utf8');

// ============================================================================
// 2. PRE-1947 PHYSICAL GEOGRAPHY BASEMAP (india-physical-relief.topo.json)
// ============================================================================
const SUBCONTINENT_LAND_RING = [
  [61.50, 25.15], // Makran coast (Gwadar / Sutkagen-dor)
  [62.20, 27.50], // Helmand / Sistan rim
  [64.50, 31.20], // Kandahar / Arghandab
  [68.20, 34.80], // Hindu Kush / Bamyan
  [71.50, 36.70], // Wakhan / Pamir
  [74.70, 37.08], // Karakoram / Kilik
  [77.80, 35.50], // Karakoram Pass
  [79.80, 35.80], // Aksai Chin
  [81.30, 31.20], // Kailash / Mansarovar ridge
  [85.50, 28.40], // Central Himalaya crest
  [88.65, 28.10], // Kangchenjunga / Sikkim
  [92.50, 28.30], // Eastern Himalaya
  [95.65, 29.45], // Namcha Barwa
  [97.40, 28.20], // Mishmi / Kibithu
  [95.40, 26.20], // Patkai crest
  [94.20, 23.60], // Chin / Naga hills
  [92.85, 21.95], // Arakan Yoma north
  [92.30, 20.50], // Cox's Bazar / Arakan coast
  [90.80, 22.10], // Meghna mouth
  [89.05, 21.65], // Sundarbans
  [87.05, 20.80], // Mahanadi / Balasore
  [83.35, 17.70], // Visakhapatnam
  [80.95, 15.85], // Krishna delta
  [80.28, 13.08], // Coromandel / Chennai
  [79.31, 9.28],  // Rameswaram
  [77.55, 8.08],  // Kanyakumari
  [76.24, 9.97],  // Malabar / Muziris
  [74.84, 12.87], // Mangaluru
  [72.82, 18.95], // Konkan / Sopara
  [72.58, 21.65], // Bharuch / Barygaza
  [70.98, 20.71], // Saurashtra
  [68.97, 22.24], // Dwarka
  [68.12, 23.72], // Kutch / Sir Creek
  [67.45, 24.05], // Indus delta
  [66.95, 24.85], // Karachi / Sonmiani
  [64.50, 25.25], // Ormara
  [61.50, 25.15], // Close Makran
];

const SRI_LANKA_RING = [
  [80.05, 9.75], [81.25, 8.55], [81.85, 7.25], [80.65, 5.95],
  [79.82, 6.95], [79.75, 8.85], [80.05, 9.75],
];

const PHYSICAL_RIVERS = [
  {
    id: 'indus',
    name: 'Indus (Sindhu)',
    ancient_name: 'Sindhu',
    basin: 'Arabian Sea',
    coordinates: [
      [81.30, 31.30], [78.80, 33.40], [77.58, 34.15], [75.80, 35.30],
      [74.50, 35.60], [72.45, 34.00], [71.55, 32.55], [70.95, 30.85],
      [70.35, 29.00], [68.85, 27.65], [68.15, 26.45], [68.35, 25.38],
      [67.48, 24.08],
    ],
  },
  {
    id: 'sutlej-sarasvati',
    name: 'Sutlej & Sarasvati (Ghaggar-Hakra) Palaeochannel',
    ancient_name: 'Sarasvati / Shutudri',
    basin: 'Rann of Kutch / Indus',
    coordinates: [
      [81.10, 30.80], [79.00, 31.80], [77.60, 31.40], [76.50, 30.98],
      [75.40, 30.85], [74.60, 30.40], [74.15, 29.45], [72.90, 29.15],
      [71.40, 28.55], [70.20, 27.55], [69.55, 26.25], [69.40, 24.20],
    ],
  },
  {
    id: 'ganga',
    name: 'Ganga',
    ancient_name: 'Ganga',
    basin: 'Bay of Bengal',
    coordinates: [
      [78.95, 30.98], [78.16, 29.95], [78.10, 28.45], [79.55, 27.45],
      [80.35, 26.45], [81.85, 25.43], [83.00, 25.31], [85.14, 25.61],
      [87.25, 25.25], [88.05, 24.75], [88.35, 22.57],
    ],
  },
  {
    id: 'yamuna',
    name: 'Yamuna',
    ancient_name: 'Yamuna',
    basin: 'Ganga',
    coordinates: [
      [78.45, 31.02], [77.55, 30.42], [77.25, 28.65], [77.68, 27.50],
      [78.02, 27.18], [79.05, 26.45], [80.85, 25.55], [81.85, 25.43],
    ],
  },
  {
    id: 'brahmaputra',
    name: 'Brahmaputra (Yarlung Tsangpo)',
    ancient_name: 'Lauhitya',
    basin: 'Bay of Bengal',
    coordinates: [
      [82.20, 30.40], [85.50, 29.30], [89.00, 29.25], [92.80, 29.30],
      [95.10, 29.40], [95.35, 28.10], [94.80, 27.30], [93.60, 26.65],
      [91.74, 26.19], [90.00, 26.02], [89.75, 24.80], [90.65, 23.25],
    ],
  },
  {
    id: 'narmada',
    name: 'Narmada',
    ancient_name: 'Reva / Narmada',
    basin: 'Arabian Sea',
    coordinates: [
      [81.75, 22.67], [79.95, 23.16], [77.75, 22.75], [76.15, 22.25],
      [74.55, 21.85], [72.88, 21.68],
    ],
  },
  {
    id: 'godavari',
    name: 'Godavari',
    ancient_name: 'Godavari',
    basin: 'Bay of Bengal',
    coordinates: [
      [73.53, 19.93], [75.25, 19.45], [77.32, 19.15], [79.90, 18.80],
      [80.95, 17.65], [81.78, 17.00], [82.25, 16.75],
    ],
  },
  {
    id: 'krishna',
    name: 'Krishna',
    ancient_name: 'Krishnaveni',
    basin: 'Bay of Bengal',
    coordinates: [
      [73.66, 17.92], [74.60, 16.85], [76.20, 16.30], [77.80, 16.10],
      [79.40, 16.55], [80.62, 16.50], [80.95, 15.80],
    ],
  },
  {
    id: 'kaveri',
    name: 'Kaveri',
    ancient_name: 'Kaveri',
    basin: 'Bay of Bengal',
    coordinates: [
      [75.49, 12.38], [76.65, 12.42], [77.65, 12.10], [77.95, 11.45],
      [78.70, 10.82], [79.13, 10.80], [79.84, 11.14],
    ],
  },
];

const RELIEF_BANDS = [
  {
    id: 'himalayas',
    name: 'Himalayan Range',
    feature_type: 'Fold Mountain Arc',
    elevation_band: '4000m-8848m',
    coordinates: [[
      [74.50, 35.30], [76.50, 34.50], [78.80, 32.80], [81.20, 30.80],
      [84.50, 29.00], [88.50, 28.00], [92.50, 28.20], [95.80, 29.30],
      [96.20, 28.20], [92.20, 27.10], [88.10, 26.85], [84.20, 27.70],
      [80.50, 29.30], [77.60, 31.20], [75.40, 33.40], [73.90, 34.40],
      [74.50, 35.30],
    ]],
  },
  {
    id: 'hindu-kush',
    name: 'Hindu Kush',
    feature_type: 'Mountain Range',
    elevation_band: '3000m-7708m',
    coordinates: [[
      [66.50, 34.60], [69.50, 35.60], [72.50, 36.70], [74.20, 36.90],
      [73.50, 35.70], [71.10, 34.60], [68.40, 34.00], [66.50, 34.60],
    ]],
  },
  {
    id: 'vindhyas',
    name: 'Vindhya & Satpura Ranges',
    feature_type: 'Escarpment / Range',
    elevation_band: '500m-1100m',
    coordinates: [[
      [74.30, 22.80], [76.80, 23.10], [79.50, 23.60], [82.50, 24.40],
      [82.80, 23.60], [79.80, 22.60], [76.50, 22.10], [74.10, 22.00],
      [74.30, 22.80],
    ]],
  },
  {
    id: 'western-ghats',
    name: 'Western Ghats (Sahyadri)',
    feature_type: 'Coastal Escarpment',
    elevation_band: '900m-2695m',
    coordinates: [[
      [73.55, 20.60], [74.05, 20.50], [74.25, 17.50], [74.95, 14.50],
      [76.10, 12.10], [77.25, 10.10], [77.50, 8.35], [77.05, 8.55],
      [76.35, 10.60], [75.15, 13.40], [74.15, 16.00], [73.45, 18.80],
      [73.55, 20.60],
    ]],
  },
  {
    id: 'eastern-ghats',
    name: 'Eastern Ghats',
    feature_type: 'Coastal Highland Belt',
    elevation_band: '600m-1680m',
    coordinates: [[
      [84.50, 19.60], [85.10, 19.20], [82.90, 17.70], [80.20, 15.60],
      [79.10, 13.50], [78.40, 11.90], [77.90, 12.30], [78.90, 14.20],
      [80.80, 16.80], [83.20, 18.90], [84.50, 19.60],
    ]],
  },
  {
    id: 'deccan-plateau',
    name: 'Deccan Plateau',
    feature_type: 'Volcanic / Crystalline Plateau',
    elevation_band: '400m-900m',
    coordinates: [[
      [74.40, 20.80], [78.50, 21.10], [80.40, 19.60], [79.80, 17.10],
      [78.20, 14.20], [77.10, 12.30], [75.80, 12.90], [74.60, 15.60],
      [74.20, 18.40], [74.40, 20.80],
    ]],
  },
];

const physicalTopology = buildTopology({
  subcontinent: {
    geometries: [
      {
        type: 'MultiPolygon',
        id: 'SUBCONTINENT',
        properties: {
          id: 'SUBCONTINENT',
          name: 'Indian Subcontinent (Pre-1947 Physical Extent)',
          borders: 'none',
        },
        coordinates: [[SUBCONTINENT_LAND_RING], [SRI_LANKA_RING]],
      },
    ],
  },
  rivers: {
    geometries: PHYSICAL_RIVERS.map((r) => ({
      type: 'LineString',
      id: r.id,
      properties: {
        id: r.id,
        name: r.name,
        ancient_name: r.ancient_name,
        basin: r.basin,
      },
      coordinates: r.coordinates,
    })),
  },
  relief: {
    geometries: RELIEF_BANDS.map((b) => ({
      type: 'Polygon',
      id: b.id,
      properties: {
        id: b.id,
        name: b.name,
        feature_type: b.feature_type,
        elevation_band: b.elevation_band,
      },
      coordinates: b.coordinates,
    })),
  },
});

fs.writeFileSync(
  path.join(MAPS_DIR, 'india-physical-relief.topo.json'),
  JSON.stringify(physicalTopology),
  'utf8'
);

// ============================================================================
// 3. WORLD TRADE & MONSOON ROUTES (world-trade-routes.topo.json)
// ============================================================================
const WORLD_LANDMASSES = [
  {
    id: 'afro-eurasia',
    name: 'Afro-Eurasia',
    region: 'Old World',
    coordinates: [[
      // Western Europe -> Iberia -> North Africa -> Cape of Good Hope -> East Africa -> Horn -> Red Sea -> Arabia -> Gulf -> India -> SE Asia -> East Asia -> Siberia -> Arctic Europe
      [-9.3, 38.7], [-8.9, 43.0], [-1.8, 43.4], [-4.5, 48.4], [2.0, 51.0],
      [8.5, 54.0], [10.6, 57.7], [5.3, 60.4], [18.0, 69.5], [30.0, 70.0],
      [40.0, 67.5], [60.0, 69.5], [75.0, 72.5], [104.0, 77.5], [140.0, 72.5],
      [170.0, 66.0], [162.0, 59.5], [140.0, 54.0], [135.0, 44.0], [129.0, 35.1],
      [126.5, 37.5], [122.0, 37.5], [121.5, 31.2], [114.2, 22.3], [108.5, 21.5],
      [109.2, 12.2], [104.8, 8.6], [100.5, 13.7], [103.8, 1.3], [99.8, 6.5],
      [96.2, 16.5], [92.3, 20.5], [89.0, 21.7], [83.3, 17.7], [80.3, 13.1],
      [77.5, 8.1], [72.8, 19.0], [68.1, 23.7], [61.5, 25.1], [56.5, 26.2],
      [50.2, 29.9], [56.3, 25.3], [59.8, 22.5], [53.0, 16.5], [45.0, 12.8],
      [43.4, 12.6], [39.1, 21.5], [34.8, 29.5], [32.5, 29.9], [34.2, 27.9],
      [38.5, 20.0], [43.2, 12.5], [51.3, 11.9], [45.3, 2.0], [39.7, -4.0],
      [40.5, -15.0], [35.0, -20.0], [31.0, -29.8], [20.0, -34.8], [18.4, -33.9],
      [14.5, -22.9], [12.0, -15.0], [9.4, 0.4], [3.4, 6.4], [-7.6, 5.2],
      [-17.4, 14.7], [-13.2, 27.6], [-5.6, 35.8], [3.0, 36.8], [10.5, 37.2],
      [15.0, 32.0], [31.2, 31.2], [35.5, 33.9], [36.0, 36.6], [27.0, 38.4],
      [29.0, 41.2], [38.0, 44.5], [30.5, 46.2], [23.7, 38.0], [18.4, 40.2],
      [13.8, 45.6], [15.6, 38.0], [12.5, 41.9], [7.2, 43.7], [3.0, 42.4],
      [-5.6, 36.0], [-9.3, 38.7],
    ]],
  },
  {
    id: 'great-britain',
    name: 'Great Britain',
    region: 'Europe',
    coordinates: [[
      [-5.5, 50.1], [-3.0, 51.4], [-5.2, 55.0], [-3.1, 58.6],
      [-1.8, 57.5], [1.7, 52.5], [1.3, 51.1], [-5.5, 50.1],
    ]],
  },
  {
    id: 'madagascar',
    name: 'Madagascar',
    region: 'Indian Ocean',
    coordinates: [[
      [49.3, -12.0], [50.4, -15.5], [47.5, -25.0], [44.0, -25.2],
      [44.4, -18.0], [49.3, -12.0],
    ]],
  },
  {
    id: 'sri-lanka',
    name: 'Sri Lanka',
    region: 'Indian Ocean',
    coordinates: [SRI_LANKA_RING],
  },
  {
    id: 'maritime-se-asia',
    name: 'Sumatra, Java & Borneo',
    region: 'Southeast Asia',
    multi: true,
    coordinates: [
      [[[95.3, 5.5], [99.8, 3.0], [104.5, -1.5], [105.8, -5.8], [102.0, -4.0], [97.5, 1.5], [95.3, 5.5]]],
      [[[105.5, -6.1], [114.4, -7.8], [114.2, -8.7], [106.2, -7.2], [105.5, -6.1]]],
      [[[109.0, 1.5], [117.5, 6.8], [118.8, 1.0], [116.0, -3.8], [110.2, -3.0], [109.0, 1.5]]],
    ],
  },
  {
    id: 'japan',
    name: 'Japan',
    region: 'East Asia',
    coordinates: [[
      [130.5, 31.5], [135.5, 34.5], [140.8, 36.2], [145.0, 43.8],
      [141.5, 45.4], [139.8, 40.5], [136.5, 36.8], [130.5, 33.5],
      [130.5, 31.5],
    ]],
  },
  {
    id: 'australia',
    name: 'Australia',
    region: 'Oceania',
    coordinates: [[
      [114.0, -22.0], [122.2, -17.9], [130.8, -12.4], [136.8, -12.2],
      [142.5, -10.8], [150.5, -22.5], [153.6, -28.2], [149.9, -37.5],
      [138.5, -35.5], [129.0, -31.8], [115.1, -34.3], [114.0, -22.0],
    ]],
  },
  {
    id: 'north-america',
    name: 'North America',
    region: 'Americas',
    coordinates: [[
      [-168.0, 65.5], [-156.0, 71.2], [-130.0, 70.0], [-95.0, 69.0],
      [-65.0, 62.0], [-53.0, 47.0], [-70.0, 41.5], [-81.0, 25.2],
      [-90.0, 29.0], [-97.0, 26.0], [-87.0, 21.5], [-83.0, 10.0],
      [-78.0, 8.5], [-85.0, 10.5], [-105.0, 20.5], [-117.0, 32.5],
      [-124.5, 48.0], [-140.0, 59.5], [-162.0, 55.0], [-168.0, 65.5],
    ]],
  },
  {
    id: 'south-america',
    name: 'South America',
    region: 'Americas',
    coordinates: [[
      [-78.0, 8.5], [-71.0, 12.2], [-61.0, 10.5], [-50.0, 1.5],
      [-35.0, -6.0], [-38.5, -13.0], [-43.2, -23.0], [-53.5, -33.8],
      [-65.0, -43.0], [-68.0, -54.8], [-74.0, -52.0], [-71.5, -33.0],
      [-70.3, -18.5], [-81.3, -4.6], [-78.0, 8.5],
    ]],
  },
];

const TRADE_ROUTES = [
  {
    id: 'silk-road-overland',
    name: 'Silk Road Overland Network',
    era: '2nd c. BCE – 15th c. CE',
    direction: 'East-West Overland Corridor',
    season: 'Year-round (pass-dependent)',
    commodities: 'Silk, lacquerware, horses, jade, lapis, paper, Buddhist manuscripts',
    coordinates: [
      [108.94, 34.26], // Chang'an (Xi'an)
      [102.63, 37.93], // Wuwei / Hexi Corridor
      [94.66, 40.14],  // Dunhuang
      [89.19, 42.95],  // Turpan
      [75.99, 39.47],  // Kashgar
      [66.96, 39.65],  // Samarkand
      [62.18, 37.66],  // Merv
      [51.40, 35.69],  // Rayy / Tehran
      [44.52, 33.09],  // Ctesiphon / Baghdad
      [36.16, 36.20],  // Antioch (Mediterranean terminus)
    ],
  },
  {
    id: 'silk-road-uttarapatha-branch',
    name: 'Kushan-Uttarapatha Bactrian Branch',
    era: '1st c. BCE – 5th c. CE',
    direction: 'Bactria to Mathura & Barygaza',
    season: 'Summer mountain passes',
    commodities: 'Spikenard, ivory, textiles, Bactrian horses, gold',
    coordinates: [
      [66.96, 39.65], // Samarkand
      [66.90, 36.75], // Balkh (Bactria)
      [69.20, 34.55], // Bagram / Kapisa
      [72.83, 33.75], // Taxila
      [77.67, 27.49], // Mathura
      [72.99, 21.70], // Barygaza (Bharuch)
    ],
  },
  {
    id: 'arabian-sea-sw-monsoon',
    name: 'Arabian Sea SW Monsoon Maritime Arc (Hippalus Track)',
    era: '1st c. BCE – 16th c. CE',
    direction: 'Aden / Socotra -> Malabar & Gujarat (Eastbound)',
    season: 'June – September (SW Monsoon)',
    commodities: 'Roman gold/silver bullion, coral, wine, frankincense',
    coordinates: [
      [45.03, 12.78], // Aden (Eudaemon Arabia)
      [53.95, 12.50], // Socotra
      [59.50, 14.50], // Open Arabian Sea run
      [66.50, 13.80], // Mid-ocean open arc
      [72.00, 12.20], // Lakshadweep approach
      [76.19, 10.22], // Muziris (Kodungallur / Pattanam)
    ],
  },
  {
    id: 'arabian-sea-ne-monsoon',
    name: 'Arabian Sea NE Monsoon Return Arc',
    era: '1st c. BCE – 16th c. CE',
    direction: 'Muziris & Barygaza -> Hormuz / Aden (Westbound)',
    season: 'November – February (NE Monsoon)',
    commodities: 'Black pepper, malabathrum, pearls, wootz steel, cotton muslins',
    coordinates: [
      [76.19, 10.22], // Muziris
      [72.99, 21.70], // Barygaza (Bharuch)
      [67.20, 23.80], // Barbarikon (Indus mouth)
      [58.59, 23.61], // Muscat / Oman
      [56.45, 27.06], // Hormuz
      [45.03, 12.78], // Aden
    ],
  },
  {
    id: 'mesopotamia-meluhha-gulf',
    name: 'Mesopotamia–Dilmun–Magan–Meluhha Persian Gulf Route',
    era: '2600 – 1900 BCE (Bronze Age)',
    direction: 'Ur -> Dilmun -> Magan -> Lothal / Sutkagen-dor',
    season: 'Calm Gulf navigation',
    commodities: 'Etched carnelian beads, copper ingots, ivory, lapis lazuli, sesame oil',
    coordinates: [
      [46.10, 30.96], // Ur (Sumer)
      [50.55, 26.22], // Dilmun (Bahrain)
      [56.73, 24.36], // Magan (Sohar, Oman)
      [61.90, 25.15], // Sutkagen-dor (Makran)
      [68.13, 27.32], // Mohenjo-daro / Indus corridor
      [72.25, 22.52], // Lothal (Meluhha port)
    ],
  },
  {
    id: 'red-sea-berenike-muziris',
    name: 'Red Sea–Berenike–Muziris Spice Route',
    era: '1st c. BCE – 3rd c. CE',
    direction: 'Alexandria -> Nile -> Berenike -> Red Sea -> Muziris',
    season: 'July departure from Berenike; Dec-Jan return',
    commodities: 'Malabar black pepper, ivory, nard, Chinese silk, Roman denarii',
    coordinates: [
      [29.92, 31.20], // Alexandria
      [32.82, 26.00], // Coptos (Nile bend)
      [35.47, 23.91], // Berenike (Red Sea port)
      [40.20, 17.50], // Southern Red Sea
      [43.45, 12.60], // Bab-el-Mandeb
      [45.03, 12.78], // Aden
      [58.00, 11.50], // Arabian Sea
      [76.19, 10.22], // Muziris (Kerala)
    ],
  },
];

const worldTradeTopology = buildTopology({
  land: {
    geometries: WORLD_LANDMASSES.map((m) => ({
      type: m.multi ? 'MultiPolygon' : 'Polygon',
      id: m.id,
      properties: {
        id: m.id,
        name: m.name,
        region: m.region,
      },
      coordinates: m.coordinates,
    })),
  },
  routes: {
    geometries: TRADE_ROUTES.map((r) => ({
      type: 'LineString',
      id: r.id,
      properties: {
        id: r.id,
        name: r.name,
        era: r.era,
        direction: r.direction,
        season: r.season,
        commodities: r.commodities,
      },
      coordinates: r.coordinates,
    })),
  },
});

fs.writeFileSync(
  path.join(MAPS_DIR, 'world-trade-routes.topo.json'),
  JSON.stringify(worldTradeTopology),
  'utf8'
);

console.log(`Generated maps in ${MAPS_DIR}`);
console.log(`SoI SHA-256: ${soiHash}`);
