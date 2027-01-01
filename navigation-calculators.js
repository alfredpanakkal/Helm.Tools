(() => {
  'use strict';

  const EARTH_RADIUS_M = 1852 * 180 * 60 / Math.PI;
  const NM_M = 1852;
  const rad = d => d * Math.PI / 180;
  const deg = r => r * 180 / Math.PI;
  const norm360 = d => ((d % 360) + 360) % 360;
  const normLon = d => ((d + 540) % 360) - 180;
  const fmt = (n, digits = 2) => Number(n).toFixed(digits);
  const finite = (value, label) => {
    if (value === undefined || value === null || (typeof value === 'string' && !value.trim()) || (typeof value !== 'number' && typeof value !== 'string')) {
      throw new Error(label + ' is required and must be numeric.');
    }
    const number = Number(value);
    if (!Number.isFinite(number)) throw new Error(label + ' must be a finite number.');
    return number;
  };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const references = {
    route: 'NGA, The American Practical Navigator (Bowditch), Pub. 9, Vol. II (2024), §§902–903 and 913, pp. 284–300; C.F.F. Karney, “Algorithms for geodesics,” Journal of Geodesy 87 (2013), Tables 3–6, DOI 10.1007/s00190-012-0578-z.',
    rhumb: 'NGA, The American Practical Navigator (Bowditch), Pub. 9, Vol. II (2024), §910, pp. 291–295; G. Kaplan, US Naval Observatory, “Practical Sailing Formulas for Rhumb-Line Tracks on an Oblate Earth,” ellipsoidal equations (3)–(9) and (13)–(17).',
    current: 'NGA, The American Practical Navigator (Bowditch), Pub. 9, Vol. I (2017), §908, pp. 157–158; U.S. Coast Guard Auxiliary, Advanced Coastal Navigation, 4th ed. (2002), Ch. 7, “Determination of a Course to Steer,” pp. 7-12–7-16. Current set is the direction towards which water flows.',
    wheel: 'D.J. House, Ship Handling: Theory and Practice (2007), “Wheel over points,” p. 56 and turning-circle definitions, pp. 38–39; IMO Resolution A.601(15), appendices 2–3; Kamis & Ahmad Fuad, TransNav 15(4) (2021), advance-transfer technique, Table 1, DOI 10.12716/1001.15.04.11.',
    distance: 'NGA, The American Practical Navigator (Bowditch), Pub. 9, Vol. II (2024), §503–504, pp. 244–246; U.S. Coast Guard Auxiliary, Advanced Coastal Navigation, 4th ed. (2002), Ch. 6, “Angle on the Bow,” §6-26, pp. 6-26–6-27.'
  };

  function makeTrace(given, find, formula, symbols, substitution, steps, result, assumptions, refs) {
    return { given, find, formula, symbols, substitution, steps, result, assumptions, references: refs };
  }

  function parseCoordinate(raw, kind, hemisphere) {
    const label = kind === 'latitude' ? 'Latitude' : 'Longitude';
    const limit = kind === 'latitude' ? 90 : 180;
    let text = String(raw ?? '').trim();
    if (!text) throw new Error(label + ' is required.');
    let selected = String(hemisphere || '').toUpperCase();
    if (selected && !((kind === 'latitude' && ['N', 'S'].includes(selected)) || (kind === 'longitude' && ['E', 'W'].includes(selected)))) {
      throw new Error(label + ' hemisphere is invalid.');
    }
    let embedded = '';
    const leading = text.match(/^([NSEW])\s*(.+)$/i);
    const trailing = text.match(/^(.+?)\s*([NSEW])$/i);
    if (leading) {
      embedded = leading[1].toUpperCase();
      text = leading[2].trim();
    } else if (trailing) {
      embedded = trailing[2].toUpperCase();
      text = trailing[1].trim();
    }
    const validHemispheres = kind === 'latitude' ? ['N', 'S'] : ['E', 'W'];
    if (embedded && !validHemispheres.includes(embedded)) throw new Error(label + ' hemisphere is invalid.');
    if (embedded && selected && embedded !== selected) throw new Error(label + ' hemisphere conflicts with the selected hemisphere.');
    const sign = embedded || selected;
    const normalized = text.replace(/[°º]/g, ' ').replace(/['’]/g, ' ').replace(/["”]/g, ' ').replace(/,/g, ' ').trim();
    const tokens = normalized.split(/\s+/).filter(Boolean);
    const decimalToken = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
    if (tokens.length < 1 || tokens.length > 3 || tokens.some(part => !decimalToken.test(part))) {
      throw new Error(label + ' must use decimal degrees or degrees, minutes and optional seconds in decimal notation.');
    }
    const parts = tokens.map(part => Number(part));
    if (parts.some(part => !Number.isFinite(part))) throw new Error(label + ' must contain finite numeric values.');
    const negative = tokens[0].startsWith('-');
    if (negative && sign && sign !== (kind === 'latitude' ? 'S' : 'W')) throw new Error(label + ' sign conflicts with the selected hemisphere.');
    const absolute = parts.map(Math.abs);
    if (parts.slice(1).some(part => part < 0)) throw new Error(label + ' minutes and seconds cannot be negative.');
    if (absolute.length > 1 && !Number.isInteger(absolute[0])) throw new Error(label + ' degrees must be whole numbers when minutes or seconds are supplied.');
    if (absolute.length === 3 && !Number.isInteger(absolute[1])) throw new Error(label + ' minutes must be whole numbers when seconds are supplied.');
    if (absolute[1] !== undefined && (absolute[1] >= 60 || (absolute[2] !== undefined && absolute[2] >= 60))) {
      throw new Error(label + ' minutes and seconds must be less than 60.');
    }
    let value = absolute[0] + (absolute[1] || 0) / 60 + (absolute[2] || 0) / 3600;
    const negativeValue = negative || sign === 'S' || sign === 'W';
    if (negativeValue) value = -value;
    if (Math.abs(value) > limit || (Math.abs(value) === limit && (absolute[1] || absolute[2]))) {
      throw new Error(label + ' must be within ±' + limit + '°.');
    }
    return value;
  }

  function vincentyInverse(lat1, lon1, lat2, lon2) {
    const a = 6378137;
    const f = 1 / 298.257223563;
    const b = (1 - f) * a;
    const U1 = Math.atan((1 - f) * Math.tan(rad(lat1)));
    const U2 = Math.atan((1 - f) * Math.tan(rad(lat2)));
    const L = rad(normLon(lon2 - lon1));
    let lambda = L;
    let previous;
    let sinSigma;
    let cosSigma;
    let sigma;
    let sinAlpha;
    let cosSqAlpha;
    let cos2SigmaM;
    let iteration = 0;
    do {
      const sinLambda = Math.sin(lambda);
      const cosLambda = Math.cos(lambda);
      sinSigma = Math.sqrt(Math.pow(Math.cos(U2) * sinLambda, 2) + Math.pow(Math.cos(U1) * Math.sin(U2) - Math.sin(U1) * Math.cos(U2) * cosLambda, 2));
      if (sinSigma === 0) return { distance: 0, initial: 0, final: 0 };
      cosSigma = Math.sin(U1) * Math.sin(U2) + Math.cos(U1) * Math.cos(U2) * cosLambda;
      sigma = Math.atan2(sinSigma, cosSigma);
      sinAlpha = Math.cos(U1) * Math.cos(U2) * sinLambda / sinSigma;
      cosSqAlpha = 1 - sinAlpha * sinAlpha;
      cos2SigmaM = cosSqAlpha === 0 ? 0 : cosSigma - 2 * Math.sin(U1) * Math.sin(U2) / cosSqAlpha;
      const C = f / 16 * cosSqAlpha * (4 + f * (4 - 3 * cosSqAlpha));
      previous = lambda;
      lambda = L + (1 - C) * f * sinAlpha * (sigma + C * sinSigma * (cos2SigmaM + C * cosSigma * (-1 + 2 * cos2SigmaM * cos2SigmaM)));
    } while (Math.abs(lambda - previous) > 1e-12 && ++iteration < 200);
    if (iteration >= 200) throw new Error('WGS-84 inverse did not converge for this near-antipodal geometry. Use Great Circle or split the route.');
    const uSq = cosSqAlpha * (a * a - b * b) / (b * b);
    const A = 1 + uSq / 16384 * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
    const B = uSq / 1024 * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
    const deltaSigma = B * sinSigma * (cos2SigmaM + B / 4 * (cosSigma * (-1 + 2 * Math.pow(cos2SigmaM, 2)) - B / 6 * cos2SigmaM * (-3 + 4 * Math.pow(sinSigma, 2)) * (-3 + 4 * Math.pow(cos2SigmaM, 2))));
    const distance = b * A * (sigma - deltaSigma);
    const initial = Math.atan2(Math.cos(U2) * Math.sin(lambda), Math.cos(U1) * Math.sin(U2) - Math.sin(U1) * Math.cos(U2) * Math.cos(lambda));
    const final = Math.atan2(Math.cos(U1) * Math.sin(lambda), -Math.sin(U1) * Math.cos(U2) + Math.cos(U1) * Math.sin(U2) * Math.cos(lambda));
    return { distance, initial: norm360(deg(initial)), final: norm360(deg(final)) };
  }

  function directSphere(lat, lon, bearing, distanceNM) {
    const delta = distanceNM * NM_M / EARTH_RADIUS_M;
    const phi1 = rad(lat);
    const lambda1 = rad(lon);
    const theta = rad(bearing);
    const phi2 = Math.asin(Math.sin(phi1) * Math.cos(delta) + Math.cos(phi1) * Math.sin(delta) * Math.cos(theta));
    const lambda2 = lambda1 + Math.atan2(Math.sin(theta) * Math.sin(delta) * Math.cos(phi1), Math.cos(delta) - Math.sin(phi1) * Math.sin(phi2));
    return { lat: deg(phi2), lon: normLon(deg(lambda2)) };
  }

  const WGS84_A = 6378137;
  const WGS84_F = 1 / 298.257223563;
  const WGS84_E2 = WGS84_F * (2 - WGS84_F);
  const WGS84_E = Math.sqrt(WGS84_E2);

  function isometricLatitude(phi) {
    return Math.log(Math.tan(Math.PI / 4 + phi / 2)) - WGS84_E * Math.atanh(WGS84_E * Math.sin(phi));
  }

  function meridionalRadius(phi) {
    return WGS84_A * (1 - WGS84_E2) / Math.pow(1 - WGS84_E2 * Math.sin(phi) ** 2, 1.5);
  }

  function integrateMeridian(phi1, phi2) {
    const intervals = 10000;
    const step = (phi2 - phi1) / intervals;
    let sum = 0;
    for (let index = 0; index <= intervals; index++) {
      const weight = index === 0 || index === intervals ? 1 : index % 2 ? 4 : 2;
      sum += weight * meridionalRadius(phi1 + index * step);
    }
    return sum * step / 3;
  }

  function route(input) {
    const mode = input.mode || 'wgs84';
    const lat1 = finite(input.lat1, 'Departure latitude');
    const lon1 = finite(input.lon1, 'Departure longitude');
    const lat2 = finite(input.lat2, 'Destination latitude');
    const lon2 = finite(input.lon2, 'Destination longitude');
    if (Math.abs(lat1) > 90 || Math.abs(lat2) > 90 || Math.abs(lon1) > 180 || Math.abs(lon2) > 180) {
      throw new Error('Latitude must be within ±90° and longitude within ±180°.');
    }
    const given = lat1 + '°, ' + lon1 + '° to ' + lat2 + '°, ' + lon2 + '°';
    if (mode === 'wgs84') {
      const result = vincentyInverse(lat1, lon1, lat2, lon2);
      const values = { distanceNM: result.distance / NM_M, initialBearing: result.initial, finalBearing: result.final, method: 'WGS-84 Vincenty inverse' };
      const trace = makeTrace(
        given,
        'WGS-84 ellipsoidal distance and initial/final true bearings',
        'Vincenty inverse on the WGS-84 ellipsoid',
        'φ = latitude; λ = longitude; s = ellipsoidal geodesic distance',
        'Departure ' + given.split(' to ')[0] + '; destination ' + given.split(' to ')[1],
        ['Solve reduced latitudes on WGS-84.', 'Iterate the longitude difference to convergence.', 'Distance = ' + fmt(result.distance) + ' m = ' + fmt(values.distanceNM) + ' NM.', 'Initial bearing = ' + fmt(result.initial) + '°; final bearing = ' + fmt(result.final) + '°.'],
        fmt(values.distanceNM) + ' NM; initial ' + fmt(result.initial) + '°, final ' + fmt(result.final) + '°',
        'WGS-84 ellipsoidal inverse. Vincenty may not converge for nearly antipodal points; no result is fabricated in that case.',
        references.route
      );
      return { values, trace };
    }
    if (mode === 'rhumb') {
      if (Math.abs(lat1) === 90 || Math.abs(lat2) === 90) throw new Error('Rhumb-line calculation is undefined at a pole.');
      const p1 = rad(lat1);
      const p2 = rad(lat2);
      const dp = p2 - p1;
      const longitudeDifference = normLon(lon2 - lon1);
      if (Math.abs(Math.abs(longitudeDifference) - 180) < 1e-10) {
        throw new Error('A 180° longitude difference has two equally short rhumb directions; choose an intermediate waypoint to specify the intended direction.');
      }
      const dl = rad(longitudeDifference);
      const dPsi = isometricLatitude(p2) - isometricLatitude(p1);
      if (Math.abs(dp) < 1e-15 && Math.abs(dl) < 1e-15) {
        const values = { distanceNM: 0, initialBearing: 0, finalBearing: 0, method: 'WGS-84 rhumb line' };
        return { values, trace: makeTrace(given, 'Zero-distance rhumb line', 'Coincident points', 'Δφ = 0; Δλ = 0', 'Departure and destination are identical.', ['Distance = 0 NM.'], '0 NM', 'WGS-84 rhumb-line model; coincident points have no unique bearing.', references.rhumb) };
      }
      let distance;
      let bearing;
      let steps;
      if (Math.abs(dp) < 1e-15) {
        bearing = dl >= 0 ? 90 : 270;
        const parallelRadius = WGS84_A * Math.cos(p1) / Math.sqrt(1 - WGS84_E2 * Math.sin(p1) ** 2);
        distance = Math.abs(parallelRadius * dl) / NM_M;
        steps = ['Latitude is constant; use the WGS-84 parallel radius.', 'Parallel radius = ' + fmt(parallelRadius) + ' m.', 'Distance = ' + fmt(distance) + ' NM; constant course = ' + fmt(bearing) + '°.'];
      } else {
        const courseRad = Math.atan2(dl, dPsi);
        bearing = norm360(deg(courseRad));
        const meridianIntegral = integrateMeridian(p1, p2);
        distance = Math.abs(meridianIntegral / Math.cos(courseRad)) / NM_M;
        steps = ['Isometric-latitude difference Δψ = ' + fmt(dPsi, 12) + ' rad.', 'Constant course = atan2(Δλ, Δψ) = ' + fmt(bearing) + '°T.', 'Meridian integral = ' + fmt(meridianIntegral) + ' m; distance = ' + fmt(distance) + ' NM.'];
      }
      const values = { distanceNM: distance, initialBearing: bearing, finalBearing: bearing, method: 'WGS-84 rhumb line' };
      const trace = makeTrace(
        given,
        'WGS-84 rhumb-line distance and constant true course',
        'Δλ = tan(C)Δψ; S = ∫ M(φ)dφ / cos(C)',
        'ψ = WGS-84 isometric latitude; M = meridional radius of curvature; C = constant course',
        'Δφ = ' + fmt(deg(dp), 8) + '°; Δλ = ' + fmt(deg(dl), 8) + '°; Δψ = ' + fmt(dPsi, 12),
        steps,
        fmt(distance) + ' NM at ' + fmt(bearing) + '°T',
        'WGS-84 ellipsoidal rhumb line. Distance uses numerical integration of the meridional radius; exact east-west geometry uses the parallel radius. Rhumb lines are not used at the poles.',
        references.rhumb
      );
      return { values, trace };
    }
    if (mode === 'gc') {
      const p1 = rad(lat1);
      const p2 = rad(lat2);
      const dl = rad(normLon(lon2 - lon1));
      const y = Math.sin(dl) * Math.cos(p2);
      const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
      const dot = Math.sin(p1) * Math.sin(p2) + Math.cos(p1) * Math.cos(p2) * Math.cos(dl);
      const cross = Math.sqrt(x * x + y * y);
      const central = Math.atan2(cross, dot);
      if (cross < 1e-15 && dot > 0) {
        const values = { distanceNM: 0, initialBearing: 0, finalBearing: 0, method: 'Spherical great circle' };
        return { values, trace: makeTrace(given, 'Zero-distance great circle', 'Coincident points', 'σ = 0', 'Departure and destination are identical.', ['Distance = 0 NM.'], '0 NM', 'Coincident points have no unique great-circle bearing.', references.route) };
      }
      if (Math.abs(central - Math.PI) < 1e-8) throw new Error('Antipodal or non-unique great-circle geometry; choose another route method.');
      const distance = EARTH_RADIUS_M * central / NM_M;
      const initial = norm360(deg(Math.atan2(y, x)));
      const yf = -Math.sin(dl) * Math.cos(p1);
      const xf = Math.cos(p2) * Math.sin(p1) - Math.sin(p2) * Math.cos(p1) * Math.cos(dl);
      const final = norm360(deg(Math.atan2(yf, xf)) + 180);
      const values = { distanceNM: distance, initialBearing: initial, finalBearing: final, method: 'Spherical great circle' };
      const trace = makeTrace(
        given,
        'Great-circle distance and initial/final true bearings',
        'cos σ = sinφ₁sinφ₂ + cosφ₁cosφ₂cosΔλ; distance = Rσ',
        'σ = central angle; Δλ = normalized longitude difference',
        'Δλ = ' + fmt(deg(dl), 8) + '°; σ = ' + fmt(deg(central), 8) + '°',
        ['Central angle σ = ' + fmt(deg(central), 8) + '°.', 'Distance = ' + fmt(distance) + ' NM.', 'Initial bearing = ' + fmt(initial) + '°; final bearing = ' + fmt(final) + '°.'],
        fmt(distance) + ' NM; initial ' + fmt(initial) + '°, final ' + fmt(final) + '°',
        'Spherical Earth approximation. Antipodal points do not have a unique great-circle route and are rejected.',
        references.route
      );
      return { values, trace };
    }
    throw new Error('Unknown route method.');
  }

  function current(input) {
    const mode = input.mode || 'cts';
    const track = norm360(finite(input.track, 'Track/course'));
    const speed = finite(input.speed, 'Speed through water');
    const set = norm360(finite(input.set, 'Current set'));
    const drift = finite(input.drift, 'Current drift');
    if (speed < 0 || drift < 0) throw new Error('Speed through water and current drift cannot be negative.');
    const relative = rad(set - track);
    const cross = drift * Math.sin(relative);
    const along = drift * Math.cos(relative);
    if (mode === 'cts') {
      if (speed <= 0) throw new Error('Speed through water must be greater than zero for a course-to-steer solution.');
      const feasibilityTolerance = 8 * Number.EPSILON * Math.max(1, speed, drift);
      if (Math.abs(cross) > speed + feasibilityTolerance) throw new Error('No feasible course to steer: cross-track current exceeds vessel speed.');
      const crossRatio = clamp(cross / speed, -1, 1);
      const correction = deg(Math.asin(-crossRatio));
      const course = norm360(track + correction);
      const throughTrackSpeed = speed * Math.sqrt(Math.max(0, 1 - crossRatio * crossRatio));
      const sog = throughTrackSpeed + along;
      if (sog <= 0) throw new Error('The resulting speed of advance is zero or astern.');
      const values = { course, speed: sog, crossCurrent: cross, alongCurrent: along, correction, mode };
      const trace = makeTrace(
        'Desired track ' + track + '°T; STW ' + speed + ' kn; current set ' + set + '° towards; drift ' + drift + ' kn',
        'Course to steer and speed of advance',
        'θ = asin(−Vcross/STW); SOA = √(STW² − Vcross²) + Valong',
        'Vcross = drift·sin(set−track); Valong = drift·cos(set−track)',
        'Vcross = ' + fmt(cross) + ' kn; Valong = ' + fmt(along) + ' kn',
        ['Current correction = ' + fmt(correction) + '°.', 'Course to steer = ' + fmt(course) + '°T.', 'Speed of advance = ' + fmt(sog) + ' kn.'],
        fmt(course) + '°T at ' + fmt(sog) + ' kn SOA',
        'True directions; current set is towards. No magnetic conversion, leeway or environmental corrections. Infeasible cross-current and non-positive SOA are rejected.',
        references.current
      );
      return { values, trace };
    }
    if (mode === 'cmg') {
      if (speed === 0 && drift === 0) throw new Error('Zero speed and zero current produce no measurable motion.');
      const vx = speed * Math.sin(rad(track)) + drift * Math.sin(rad(set));
      const vy = speed * Math.cos(rad(track)) + drift * Math.cos(rad(set));
      const sog = Math.hypot(vx, vy);
      if (sog === 0) throw new Error('The resulting ground velocity is zero.');
      const course = norm360(deg(Math.atan2(vx, vy)));
      const values = { course, speed: sog, crossCurrent: cross, alongCurrent: along, mode };
      const trace = makeTrace(
        'Vessel course ' + track + '°T; STW ' + speed + ' kn; current set ' + set + '° towards; drift ' + drift + ' kn',
        'Resulting course made good and speed over ground',
        'Vground = Vship + Vcurrent',
        'East = speed·sin(course) + drift·sin(set); North = speed·cos(course) + drift·cos(set)',
        'East = ' + fmt(vx) + ' kn; North = ' + fmt(vy) + ' kn',
        ['Resultant course made good = ' + fmt(course) + '°T.', 'Speed over ground = ' + fmt(sog) + ' kn.'],
        fmt(course) + '°T at ' + fmt(sog) + ' kn SOG',
        speed === 0 ? 'Vessel has zero speed through water; the result is current drift only.' : 'True directions; current set is towards. No magnetic conversion, leeway or environmental corrections.',
        references.current
      );
      return { values, trace };
    }
    throw new Error('Unknown current calculation mode.');
  }

  function wheelOver(input) {
    const mode = input.mode || 'radius';
    const course = norm360(finite(input.course, 'Present course'));
    const next = norm360(finite(input.nextCourse, 'Next course'));
    const signedDelta = ((next - course + 540) % 360) - 180;
    const alteration = Math.abs(signedDelta);
    if (alteration < 1e-8) throw new Error('Enter a different next course.');
    const direction = signedDelta > 0 ? 'starboard' : 'port';
    let distanceBeforeWaypoint;
    let formula;
    let steps;
    let assumptions;
    let refs;
    if (mode === 'radius') {
      const radius = finite(input.radius, 'Turning radius');
      if (radius <= 0) throw new Error('Turning radius must be greater than zero.');
      if (alteration === 180) throw new Error('Radius wheel-over geometry is singular at 180°; use approved manoeuvring data and chart plotting.');
      distanceBeforeWaypoint = radius * Math.tan(rad(alteration / 2));
      formula = 'd = R × tan(|Δ| / 2)';
      steps = ['Course alteration |Δ| = ' + fmt(alteration) + '°; direction = ' + direction + '.', 'Tangent distance = ' + fmt(radius) + ' × tan(' + fmt(alteration / 2) + '°).', 'Wheel-over distance before waypoint = ' + fmt(distanceBeforeWaypoint) + ' NM.'];
      assumptions = 'Approximate estimate — not vessel-specific. Assumes a constant-radius idealised planar turn; excludes ship response, speed, wind, current, bank effect and rudder dynamics. Check against approved vessel manoeuvring information, the passage plan and bridge procedures.';
      refs = references.wheel;
    } else if (mode === 'ship') {
      const advance = finite(input.advance, 'Ship-specific advance');
      const transfer = finite(input.transfer, 'Ship-specific transfer');
      if (advance <= 0) throw new Error('Enter positive ship-specific advance from approved manoeuvring data.');
      if (transfer < 0) throw new Error('Transfer cannot be negative.');
      const tangent = Math.tan(rad(alteration));
      if (Math.abs(tangent) < 1e-6) throw new Error('Advance/transfer wheel-over geometry is singular at 180°; use approved manoeuvring data and chart plotting.');
      distanceBeforeWaypoint = advance - transfer / tangent;
      formula = 'd = Advance − Transfer / tan(|Δ|)';
      steps = ['Course alteration |Δ| = ' + fmt(alteration) + '°; direction = ' + direction + '.', 'Supplied advance = ' + fmt(advance) + ' NM; supplied transfer = ' + fmt(transfer) + ' NM.', 'Transfer / tan(|Δ|) = ' + fmt(transfer / tangent) + ' NM.', 'Signed wheel-over distance before waypoint = ' + fmt(distanceBeforeWaypoint) + ' NM.'];
      assumptions = 'Uses user-supplied ship-specific manoeuvring particulars; advance and transfer are not interchangeable. Confirm speed, loading, rudder angle, water depth and environmental conditions match the approved source. Advance/transfer technique has small-angle and final-heading limitations; the source worked examples cover 20° and 50°. Alterations below 20° or above 90°, and any final-heading mismatch, require owner/bridge review; 180° is rejected.';
      refs = references.wheel;
    } else {
      throw new Error('Unknown wheel-over method.');
    }
    if (input.waypointLat !== undefined && input.waypointLat !== null && input.waypointLat !== '' && input.waypointLon !== undefined && input.waypointLon !== null && input.waypointLon !== '') {
      assumptions += ' Optional geographic position uses spherical direct geometry along the present-course line; it is not a predicted turning path.';
    }
    const values = { alteration, direction, distanceBeforeWaypoint, mode };
    let position;
    const hasLat = input.waypointLat !== undefined && input.waypointLat !== null && input.waypointLat !== '';
    const hasLon = input.waypointLon !== undefined && input.waypointLon !== null && input.waypointLon !== '';
    if (hasLat || hasLon) {
      if (!hasLat || !hasLon) throw new Error('Enter both waypoint latitude and longitude, or leave both blank.');
      const waypointLat = finite(input.waypointLat, 'Waypoint latitude');
      const waypointLon = finite(input.waypointLon, 'Waypoint longitude');
      if (Math.abs(waypointLat) > 90 || Math.abs(waypointLon) > 180) throw new Error('Waypoint latitude must be within ±90° and longitude within ±180°.');
      position = directSphere(waypointLat, waypointLon, norm360(course + 180), distanceBeforeWaypoint);
      values.position = position;
    }
    const trace = makeTrace(
      'Present course ' + course + '°T; next course ' + next + '°T; alteration ' + fmt(alteration) + '°' + (position ? '; waypoint ' + fmt(input.waypointLat, 6) + '°, ' + fmt(input.waypointLon, 6) + '°' : ''),
      mode === 'radius' ? 'Approximate wheel-over distance before waypoint' : 'Ship-specific signed wheel-over distance before waypoint',
      formula,
      mode === 'radius' ? 'R = idealised turning radius; Δ = signed course alteration' : 'Advance and transfer are ship-specific manoeuvring data; Δ = course alteration',
      mode === 'radius' ? 'R = ' + fmt(input.radius) + ' NM; |Δ| = ' + fmt(alteration) + '°' : 'Advance = ' + fmt(input.advance) + ' NM; transfer = ' + fmt(input.transfer) + ' NM; |Δ| = ' + fmt(alteration) + '°',
      steps.concat(position ? ['Geographic wheel-over position = ' + fmt(position.lat, 6) + '°, ' + fmt(position.lon, 6) + '°.'] : []),
      (distanceBeforeWaypoint >= 0 ? fmt(distanceBeforeWaypoint) + ' NM before waypoint' : fmt(Math.abs(distanceBeforeWaypoint)) + ' NM after waypoint') + ' · ' + direction + ' alteration' + (position ? '; position ' + fmt(position.lat, 6) + '°, ' + fmt(position.lon, 6) + '°' : ''),
      assumptions,
      refs
    );
    return { values, trace };
  }

  function distanceGeometry(run, firstAngle, secondAngle, side) {
    if (run <= 0) throw new Error('Distance run must be greater than zero.');
    if (side !== 'port' && side !== 'starboard') throw new Error('Object side must be port or starboard.');
    if (firstAngle <= 0 || firstAngle >= 180 || secondAngle <= 0 || secondAngle >= 180) throw new Error('Angles on the bow must be between 0° and 180°.');
    if (secondAngle <= firstAngle) throw new Error('Second angle on the bow must be greater than the first.');
    const difference = secondAngle - firstAngle;
    const denominator = Math.sin(rad(difference));
    if (Math.abs(denominator) < 1e-8) throw new Error('Bearing geometry is near-parallel and cannot produce a stable result.');
    const sinFirst = Math.sin(rad(firstAngle));
    const sinSecond = Math.sin(rad(secondAngle));
    const rangeSecond = run * sinFirst / denominator;
    const distanceAbeam = run * sinFirst * sinSecond / denominator;
    const rangeFirst = run * sinSecond / denominator;
    const alongFromSecond = distanceAbeam / Math.tan(rad(secondAngle));
    if (![rangeSecond, distanceAbeam, rangeFirst, alongFromSecond].every(Number.isFinite) || rangeSecond <= 0 || distanceAbeam <= 0) {
      throw new Error('The observations do not produce a valid positive distance off.');
    }
    return { run, firstAngle, secondAngle, side, rangeSecond, distanceAbeam, rangeFirst, alongFromSecond, crossFromSecond: distanceAbeam };
  }

  function distanceOff(input) {
    const mode = input.mode || 'twoBearings';
    if (!['twoBearings', 'doubling', 'bowBeam', 'abeam', 'runningFix'].includes(mode)) {
      throw new Error('Unknown Distance Off method.');
    }
    const run = finite(input.run, 'Distance run');
    const side = input.side || 'starboard';
    if (mode === 'bowBeam') {
      const values = { ...distanceGeometry(run, 45, 90, side), mode };
      const trace = makeTrace(
        'Distance run ' + run + ' NM; bow-and-beam angles 45° and 90°; object ' + side,
        'Distance off for bow-and-beam bearings',
        'B₁ = 45°; B₂ = 90°; range at second bearing = run; distance abeam = run',
        'B₁ = first angle on the bow; B₂ = second angle on the bow',
        'run = ' + fmt(run) + ' NM',
        ['The 45°/90° isosceles geometry makes the run equal to both requested distances.', 'Range at second bearing = ' + fmt(values.rangeSecond) + ' NM.', 'Distance abeam = ' + fmt(values.distanceAbeam) + ' NM.'],
        fmt(values.rangeSecond) + ' NM; distance abeam ' + fmt(values.distanceAbeam) + ' NM',
        'Assumes a fixed object, straight constant course between observations and angles measured on the same side of the vessel track. Not a chart-quality position fix.',
        references.distance
      );
      return { values, trace };
    }
    const firstAngle = finite(input.firstAngle, 'First angle on the bow');
    const secondAngle = finite(input.secondAngle, 'Second angle on the bow');
    if (mode === 'doubling') {
      const expectedSecond = 2 * firstAngle;
      const tolerance = 1e-9 * Math.max(1, Math.abs(expectedSecond), Math.abs(secondAngle));
      if (Math.abs(secondAngle - expectedSecond) > tolerance) {
        throw new Error('Double the angle on the bow: the second angle must be twice the first.');
      }
    }
    const geometry = distanceGeometry(run, firstAngle, secondAngle, side);
    const values = { ...geometry, mode };
    const formula = mode === 'doubling' ? 'B₂ = 2B₁; range at second bearing = run; distance abeam = run·sin(2B₁)' : 'range₂ = run·sin(B₁)/sin(B₂−B₁); h = run·sin(B₁)sin(B₂)/sin(B₂−B₁)';
    const trace = makeTrace(
      'Run ' + run + ' NM; first angle on the bow ' + firstAngle + '°; second angle ' + secondAngle + '°; object ' + side,
      mode === 'abeam' ? 'Distance abeam from two bearings' : mode === 'runningFix' ? 'Relative running-fix geometry' : 'Distance off from two bearings and run',
      formula,
      'B₁/B₂ = angles on the bow; h = perpendicular distance abeam; range₂ = range at second observation',
      'run = ' + fmt(run) + ' NM; B₁ = ' + fmt(firstAngle) + '°; B₂ = ' + fmt(secondAngle) + '°',
      ['sin(B₂−B₁) = ' + fmt(Math.sin(rad(secondAngle - firstAngle)), 10) + '.', 'Range at second bearing = ' + fmt(values.rangeSecond) + ' NM.', 'Distance abeam = ' + fmt(values.distanceAbeam) + ' NM.', 'Relative to the second observation: ' + fmt(values.alongFromSecond) + ' NM along-track and ' + fmt(values.crossFromSecond) + ' NM to ' + side + '.'],
      fmt(values.rangeSecond) + ' NM at second bearing; distance abeam ' + fmt(values.distanceAbeam) + ' NM',
      'Assumes a fixed object, straight constant course between observations, known run and angles measured consistently on one side. Relative along-track offset is positive ahead and negative abaft the second observation; cross-track offset is positive to the stated side. Insufficient or near-parallel observations are rejected; this is not a chart-quality fix.',
      references.distance
    );
    return { values, trace };
  }

  function assertFiniteResult(value, label, path = 'result') {
    if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new Error(label + ' produced a non-finite ' + path + '. Check the input magnitudes.');
    }
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) assertFiniteResult(child, label, path + '.' + key);
    }
    return value;
  }

  const checked = (fn, label) => (...args) => assertFiniteResult(fn(...args), label);
  const api = {
    route: checked(route, 'Route calculation'),
    current: checked(current, 'Current calculation'),
    wheelOver: checked(wheelOver, 'Wheel-over calculation'),
    distanceOff: checked(distanceOff, 'Distance Off calculation'),
    parseCoordinate,
    vincentyInverse: checked(vincentyInverse, 'WGS-84 inverse'),
    directSphere: checked(directSphere, 'Spherical direct')
  };
  if (typeof globalThis !== 'undefined') globalThis.HelmNavCalculators = api;
  if (typeof document === 'undefined') return;
  if (document.getElementById('helmNavCalculators')) return;

  const $ = id => document.getElementById(id);
  const input = (id, label, value, step = 'any') => '<div class="input-group"><label for="' + id + '">' + label + '</label><input id="' + id + '" type="number" step="' + step + '" value="' + value + '" inputmode="decimal"></div>';
  const textInput = (id, label, value) => '<div class="input-group"><label for="' + id + '">' + label + '</label><input id="' + id + '" type="text" value="' + value + '" inputmode="decimal"></div>';
  const select = (id, label, options) => '<div class="input-group"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + options.map(option => '<option value="' + option[0] + '">' + option[1] + '</option>').join('') + '</select></div>';
  const panel = (title, body) => '<section class="card"><h3 class="section-title">' + title + '</h3>' + body + '</section>';
  const coordinate = (id, label, value, kind) => '<div class="input-group nav-coordinate"><div class="nav-coordinate-row">' + textInput(id, label, value) + select(id + 'Hemisphere', 'Hemisphere', kind === 'latitude' ? [['N', 'N'], ['S', 'S']] : [['E', 'E'], ['W', 'W']]) + '</div></div>';
  const svg = paths => '<svg class="tabler-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  const icons = {
    route: svg('<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h6a4 4 0 0 0 4-4V7"/>'),
    current: svg('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'),
    wheel: svg('<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/>'),
    distance: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>')
  };
  const definitions = [
    {
      id: 'route', name: 'Route Calculator', desc: 'Direct, rhumb line & great circle', icon: icons.route,
      screen: () => select('navRouteMode', 'Route method', [['wgs84', 'Direct / WGS-84'], ['rhumb', 'Rhumb Line (WGS-84)'], ['gc', 'Great Circle (spherical)']]) +
        '<div class="input-row">' + coordinate('navLat1', 'Departure latitude', '25.2866', 'latitude') + coordinate('navLon1', 'Departure longitude', '51.5333', 'longitude') + '</div>' +
        '<div class="input-row">' + coordinate('navLat2', 'Destination latitude', '26.2285', 'latitude') + coordinate('navLon2', 'Destination longitude', '50.5860', 'longitude') + '</div>',
      calculate: () => api.route({
        mode: $('navRouteMode').value,
        lat1: api.parseCoordinate($('navLat1').value, 'latitude', $('navLat1Hemisphere').value),
        lon1: api.parseCoordinate($('navLon1').value, 'longitude', $('navLon1Hemisphere').value),
        lat2: api.parseCoordinate($('navLat2').value, 'latitude', $('navLat2Hemisphere').value),
        lon2: api.parseCoordinate($('navLon2').value, 'longitude', $('navLon2Hemisphere').value)
      })
    },
    {
      id: 'current', name: 'Course to Steer', desc: 'Current vector solutions', icon: icons.current,
      screen: () => select('navCurrentMode', 'Calculation mode', [['cts', 'Course to steer from desired track'], ['cmg', 'Course made good from course steered']]) +
        '<div class="input-row">' + input('navTrack', 'Desired track / ship course (°)', '090') + input('navStw', 'Speed through water (kn)', '12') + '</div>' +
        '<div class="input-row">' + input('navSet', 'Current set — towards (°)', '170') + input('navDrift', 'Current drift (kn)', '2.5') + '</div>',
      calculate: () => api.current({ mode: $('navCurrentMode').value, track: $('navTrack').value, speed: $('navStw').value, set: $('navSet').value, drift: $('navDrift').value })
    },
    {
      id: 'wheel', name: 'Wheel-Over Point', desc: 'Turn planning estimate', icon: icons.wheel,
      screen: () => select('navWheelMode', 'Method', [['radius', 'Approximate radius estimate'], ['ship', 'Ship-specific advance / transfer']]) +
        '<div class="input-row">' + input('navWheelCourse', 'Present course (°)', '090') + input('navWheelNext', 'Next course (°)', '000') + '</div>' +
        '<div id="navRadiusFields">' + input('navWheelRadius', 'Idealised turning radius (NM)', '0.5') + '</div>' +
        '<div id="navShipFields" hidden>' + input('navWheelAdvance', 'Approved advance (NM)', '0.8') + input('navWheelTransfer', 'Approved transfer (NM)', '0.4') + '</div>' +
        '<p class="nav-field-note">Optional waypoint coordinates return a geographic wheel-over position.</p>' +
        '<div class="input-row">' + input('navWheelWaypointLat', 'Waypoint latitude (°; optional)', '') + input('navWheelWaypointLon', 'Waypoint longitude (°; optional)', '') + '</div>',
      calculate: () => api.wheelOver({
        mode: $('navWheelMode').value,
        course: $('navWheelCourse').value,
        nextCourse: $('navWheelNext').value,
        radius: $('navWheelRadius').value,
        advance: $('navWheelAdvance').value,
        transfer: $('navWheelTransfer').value,
        waypointLat: $('navWheelWaypointLat').value,
        waypointLon: $('navWheelWaypointLon').value
      })
    },
    {
      id: 'distance', name: 'Distance Off', desc: 'Bearings, abeam & running fix', icon: icons.distance,
      screen: () => select('navDistanceMode', 'Method', [['twoBearings', 'Two bearings and run'], ['doubling', 'Doubling the angle on the bow'], ['bowBeam', 'Bow-and-beam'], ['abeam', 'Distance abeam'], ['runningFix', 'Running fix (relative geometry)']]) +
        input('navRun', 'Distance run between observations (NM)', '2') +
        '<div id="navDistanceAngles"><div class="input-row">' + input('navBearing1', 'First angle on the bow (°)', '30') + input('navBearing2', 'Second angle on the bow (°)', '60') + '</div></div>' +
        select('navDistanceSide', 'Object side', [['starboard', 'Starboard'], ['port', 'Port']]),
      calculate: () => api.distanceOff({
        mode: $('navDistanceMode').value,
        run: $('navRun').value,
        firstAngle: $('navBearing1').value,
        secondAngle: $('navBearing2').value,
        side: $('navDistanceSide').value
      })
    }
  ];

  const style = document.createElement('style');
  style.textContent = '.nav-detail summary{min-height:44px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;color:var(--text-bright);font-weight:650;list-style:none}.nav-detail summary::-webkit-details-marker{display:none}.nav-detail summary:after{content:"+";color:var(--accent-light);font-size:20px}.nav-detail[open] summary:after{content:"−"}.nav-trace{padding-top:12px;color:var(--text-muted);font-size:14px;line-height:1.6;overflow-wrap:anywhere}.nav-trace p{margin:0 0 10px}.nav-trace code{white-space:normal;color:var(--accent-light)}.nav-trace ol{padding-left:22px;margin:4px 0 12px}.nav-result{font-size:20px;color:var(--text-bright);font-variant-numeric:tabular-nums}.nav-subresult{margin-top:5px;color:var(--text-muted);font-size:13px;font-weight:500}.nav-notice{min-height:20px;color:var(--warning-color);font-size:13px;margin-top:8px}.nav-back{width:100%;min-height:44px;margin-bottom:12px;border:1px solid var(--border-color);border-radius:7px;background:transparent;color:var(--text-main);font:inherit}.nav-screen .card{margin-bottom:12px}.nav-coordinate-row{display:grid;grid-template-columns:minmax(0,1fr) 88px;gap:8px}.nav-coordinate .input-group{margin:0}.nav-field-note{color:var(--text-muted);font-size:13px;margin:8px 0}.calc-icon svg{display:block;width:22px;height:22px}';
  document.head.appendChild(style);

  const home = document.querySelector('.home-screen');
  const main = document.querySelector('main');
  if (!home || !main) return;
  const catalogue = home.querySelector('.tool-catalogue');
  if (catalogue) {
    const section = document.createElement('section');
    section.className = 'tool-section';
    section.setAttribute('aria-labelledby', 'navigationToolsHeading');
    section.innerHTML = '<div class="tool-section-header"><h2 id="navigationToolsHeading">Navigation</h2><span class="tool-count">4 tools</span></div><div class="calculator-grid" id="helmNavGrid"></div>';
    catalogue.appendChild(section);
    definitions.forEach(definition => {
      const entry = document.createElement('div');
      entry.className = 'tool-entry';
      entry.innerHTML = '<div class="tool-entry-main"><button type="button" class="calc-card" aria-label="Open ' + definition.name + '"><span class="calc-icon">' + definition.icon + '</span><span class="calc-name">' + definition.name + '</span><span class="calc-desc">' + definition.desc + '</span></button></div>';
      entry.querySelector('button').addEventListener('click', () => open(definition));
      $('helmNavGrid').appendChild(entry);
    });
  }
  const screen = document.createElement('section');
  screen.id = 'helmNavCalculators';
  screen.className = 'calc-screen nav-screen';
  main.appendChild(screen);

  function renderTrace(trace) {
    return '<details class="card nav-detail"><summary>Detailed Calculation</summary><div class="nav-trace">' +
      '<p><b>Given:</b> ' + trace.given + '</p><p><b>Find:</b> ' + trace.find + '</p><p><b>Formula:</b> <code>' + trace.formula + '</code></p>' +
      '<p><b>Symbols:</b> ' + trace.symbols + '</p><p><b>Substitution:</b> ' + trace.substitution + '</p><p><b>Intermediate steps:</b></p><ol>' + trace.steps.map(step => '<li>' + step + '</li>').join('') + '</ol>' +
      '<p><b>Result:</b> ' + trace.result + '</p><p><b>Assumptions / limitations:</b> ' + trace.assumptions + '</p><p><b>References:</b> ' + trace.references + '</p></div></details>';
  }

  function renderResult(definition, result) {
    const values = result.values;
    if (definition.id === 'route') {
      $('navResult').innerHTML = '<b>' + fmt(values.distanceNM) + ' NM</b><div class="nav-subresult">' + values.method + ' · Initial ' + fmt(values.initialBearing) + '° · Final ' + fmt(values.finalBearing) + '°</div>';
    } else if (definition.id === 'current') {
      $('navResult').innerHTML = '<b>' + fmt(values.course) + '°</b><div class="nav-subresult">' + (values.mode === 'cts' ? 'Course to steer · speed of advance ' : 'Course made good · speed over ground ') + fmt(values.speed) + ' kn</div>';
    } else if (definition.id === 'wheel') {
      const position = values.position ? '<div class="nav-subresult">Position ' + fmt(values.position.lat, 6) + '°, ' + fmt(values.position.lon, 6) + '°</div>' : '';
      $('navResult').innerHTML = '<b>' + fmt(Math.abs(values.distanceBeforeWaypoint)) + ' NM</b><div class="nav-subresult">' + (values.distanceBeforeWaypoint >= 0 ? 'Before' : 'After') + ' waypoint · ' + values.direction + ' alteration ' + fmt(values.alteration) + '°</div>' + position;
    } else {
      const primary = values.mode === 'abeam' ? values.distanceAbeam : values.rangeSecond;
      $('navResult').innerHTML = '<b>' + fmt(primary) + ' NM</b><div class="nav-subresult">Range at second bearing ' + fmt(values.rangeSecond) + ' NM · Distance abeam ' + fmt(values.distanceAbeam) + ' NM</div>';
    }
    $('navTrace').innerHTML = renderTrace(result.trace);
  }

  let returnFocusElement = null;

  function open(definition) {
    returnFocusElement = document.activeElement;
    home.hidden = true;
    home.style.display = 'none';
    document.querySelectorAll('.calc-screen').forEach(item => item.classList.remove('active'));
    screen.classList.add('active');
    const title = $('headerTitle');
    if (title) title.textContent = definition.name;
    screen.innerHTML = '<button class="nav-back" type="button">← Back to calculators</button><h2 class="screen-heading" role="heading" aria-level="1" tabindex="-1">' + definition.name + '</h2>' +
      panel('Inputs', definition.screen()) + panel('Result', '<div id="navResult" class="nav-result" aria-live="polite" aria-atomic="true">—</div><p id="navNotice" class="nav-notice" role="status"></p><button type="button" class="btn-primary" id="navCalculate">Calculate</button>') + '<div id="navTrace"></div>';
    screen.querySelector('.nav-back').addEventListener('click', back);
    $('navCalculate').addEventListener('click', () => {
      try {
        const result = definition.calculate();
        renderResult(definition, result);
        $('navNotice').textContent = '';
      } catch (error) {
        $('navResult').textContent = '—';
        $('navTrace').innerHTML = '';
        $('navNotice').textContent = error.message;
      }
    });
    if (definition.id === 'wheel') {
      $('navWheelMode').addEventListener('change', () => {
        $('navRadiusFields').hidden = $('navWheelMode').value !== 'radius';
        $('navShipFields').hidden = $('navWheelMode').value !== 'ship';
      });
    }
    if (definition.id === 'distance') {
      $('navDistanceMode').addEventListener('change', () => {
        $('navDistanceAngles').hidden = $('navDistanceMode').value === 'bowBeam';
      });
    }
    screen.querySelectorAll('input,select').forEach(element => element.addEventListener('keydown', event => {
      if (event.key === 'Enter') $('navCalculate').click();
    }));
    window.scrollTo(0, 0);
    screen.querySelector('.screen-heading').focus();
  }

  function back() {
    screen.classList.remove('active');
    home.hidden = false;
    home.style.display = 'block';
    const title = $('headerTitle');
    if (title) title.textContent = 'Helm Tools';
    window.scrollTo(0, 0);
    if (returnFocusElement && returnFocusElement.isConnected) returnFocusElement.focus();
    returnFocusElement = null;
  }
})();
