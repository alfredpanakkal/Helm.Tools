import test from 'node:test';
import assert from 'node:assert/strict';

await import('../navigation-calculators.js');
const api = globalThis.HelmNavCalculators;

function close(actual, expected, tolerance, label) {
  assert.ok(Number.isFinite(actual), `${label}: expected a finite number, got ${actual}`);
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: expected ${expected} ± ${tolerance}, got ${actual}`);
}

function assertTrace(result, label) {
  assert.ok(result && result.values && result.trace, `${label}: engine returns values and trace`);
  for (const key of ['given', 'find', 'formula', 'symbols', 'substitution', 'steps', 'result', 'assumptions', 'references']) {
    assert.ok(result.trace[key] !== undefined && result.trace[key] !== '', `${label}: trace.${key} is present`);
  }
  assert.ok(Array.isArray(result.trace.steps) && result.trace.steps.length > 0, `${label}: trace.steps is ordered`);
}

test('WGS-84 inverse reproduces Karney Table 3 short inverse example', () => {
  const result = api.route({ mode: 'wgs84', lat1: -30.12345, lon1: 0, lat2: -30.12344, lon2: 0.00005 });
  close(result.values.distanceNM * 1852, 4.944208, 0.001, 'distance metres');
  close(result.values.initialBearing, 77.04353354237, 0.0001, 'initial bearing');
  close(result.values.finalBearing, 77.04350844913, 0.0001, 'final bearing');
  assertTrace(result, 'WGS-84');
});

test('WGS-84 inverse handles an antimeridian crossing', () => {
  const result = api.route({ mode: 'wgs84', lat1: 0, lon1: 179.9, lat2: 0, lon2: -179.9 });
  close(result.values.distanceNM, 12.008, 0.02, 'antimeridian distance');
  close(result.values.initialBearing, 90, 0.01, 'antimeridian initial bearing');
  close(result.values.finalBearing, 90, 0.01, 'antimeridian final bearing');
});

test('WGS-84 inverse rejects coincident and near-antipodal geometries explicitly', () => {
  const coincident = api.route({ mode: 'wgs84', lat1: 10, lon1: 20, lat2: 10, lon2: 20 });
  close(coincident.values.distanceNM, 0, 1e-12, 'coincident distance');
  assert.throws(() => api.route({ mode: 'wgs84', lat1: -30, lon1: 0, lat2: 29.9, lon2: 179.8 }), /antipodal|converge/i);
});

test('WGS-84 rhumb line matches USNO ellipsoidal equations and Bowditch worked example within model tolerance', () => {
  const result = api.route({
    mode: 'rhumb',
    lat1: 32 + 14.7 / 60,
    lon1: -(66 + 28.9 / 60),
    lat2: 36 + 58.7 / 60,
    lon2: -(75 + 42.2 / 60)
  });
  close(result.values.distanceNM, 537.324525, 0.001, 'USNO ellipsoidal distance');
  close(result.values.initialBearing, 301.847389, 0.0001, 'USNO ellipsoidal course');
  close(result.values.finalBearing, result.values.initialBearing, 1e-12, 'constant rhumb course');
  close(result.values.distanceNM, 538.7, 2, 'Bowditch Mercator example distance tolerance');
  close(result.values.initialBearing, 301.8, 0.2, 'Bowditch Mercator example course tolerance');
  assertTrace(result, 'rhumb');
});

test('rhumb line handles east-west antimeridian geometry and rejects poles', () => {
  const result = api.route({ mode: 'rhumb', lat1: 0, lon1: 179.9, lat2: 0, lon2: -179.9 });
  close(result.values.distanceNM, 12.008, 0.02, 'east-west distance');
  close(result.values.initialBearing, 90, 1e-9, 'east course');
  assert.throws(() => api.route({ mode: 'rhumb', lat1: 90, lon1: 0, lat2: 80, lon2: 10 }), /pole/i);
});

test('great circle reproduces Bowditch computation examples', () => {
  const sameSide = api.route({ mode: 'gc', lat1: -22, lon1: 116, lat2: -20, lon2: 31 });
  close(sameSide.values.distanceNM, 4693.5, 1.5, 'same-side distance');
  close(sameSide.values.initialBearing, 253, 0.2, 'same-side initial course');
  close(sameSide.values.finalBearing, 289.4, 0.2, 'same-side final course');

  const oppositeSide = api.route({ mode: 'gc', lat1: 28, lon1: -122, lat2: -24, lon2: 151 });
  close(oppositeSide.values.distanceNM, 5913.1, 2, 'opposite-side distance');
  close(oppositeSide.values.initialBearing, 247.3, 0.2, 'opposite-side initial course');
  assertTrace(sameSide, 'great circle');
});

test('great circle reproduces the independent Admiralty Manual worked example C30', () => {
  const result = api.route({
    mode: 'gc',
    lat1: 14 + 40 / 60,
    lon1: -(17 + 25 / 60),
    lat2: 6 + 48 / 60,
    lon2: -(58 + 10 / 60)
  });
  close(result.values.distanceNM, 2444.3, 0.1, 'BR 45 C30 great-circle distance');
  close(result.values.initialBearing, 263.3, 0.1, 'BR 45 C30 initial course');
});

test('great circle handles antimeridian, coincident and antipodal cases', () => {
  const result = api.route({ mode: 'gc', lat1: 0, lon1: 179.9, lat2: 0, lon2: -179.9 });
  close(result.values.distanceNM, 12.008, 0.02, 'great-circle antimeridian distance');
  close(result.values.initialBearing, 90, 1e-9, 'great-circle antimeridian course');
  const coincident = api.route({ mode: 'gc', lat1: 10, lon1: 20, lat2: 10, lon2: 20 });
  close(coincident.values.distanceNM, 0, 1e-12, 'coincident great-circle distance');
  assert.throws(() => api.route({ mode: 'gc', lat1: 0, lon1: 0, lat2: 0, lon2: 180 }), /antipodal|non-unique/i);
});

test('coordinate parser accepts decimal and degrees/minutes with explicit hemispheres', () => {
  close(api.parseCoordinate('25.2866', 'latitude', 'N'), 25.2866, 1e-12, 'decimal north');
  close(api.parseCoordinate('25.2866', 'latitude', 'S'), -25.2866, 1e-12, 'decimal south');
  close(api.parseCoordinate('25° 17.196\'', 'latitude', 'N'), 25.2866, 1e-9, 'degrees minutes');
  close(api.parseCoordinate('51° 32\' 0"', 'longitude', 'W'), -(51 + 32 / 60), 1e-9, 'degrees minutes seconds');
  assert.throws(() => api.parseCoordinate('91', 'latitude', 'N'), /latitude/i);
  assert.throws(() => api.parseCoordinate('181', 'longitude', 'E'), /longitude/i);
  assert.throws(() => api.parseCoordinate('25E', 'latitude', ''), /hemisphere/i);
  assert.throws(() => api.parseCoordinate('25N', 'longitude', ''), /hemisphere/i);
  assert.throws(() => api.parseCoordinate('25 -30', 'latitude', 'N'), /negative/i);
  assert.throws(() => api.parseCoordinate('25.5 30', 'latitude', 'N'), /whole numbers/i);
  assert.throws(() => api.parseCoordinate('25 30.5 10', 'latitude', 'N'), /whole numbers/i);
  close(api.parseCoordinate('-0 30', 'latitude', 'S'), -0.5, 1e-12, 'negative-zero degrees/minutes');
  close(api.parseCoordinate('-0 30 0', 'latitude', 'S'), -0.5, 1e-12, 'negative-zero degrees/minutes/seconds');
  assert.throws(() => api.parseCoordinate('-0 30', 'latitude', 'N'), /conflicts/i);
  assert.throws(() => api.parseCoordinate('0x10', 'latitude', 'N'), /decimal notation/i);
  assert.throws(() => api.parseCoordinate('0b10', 'latitude', 'N'), /decimal notation/i);
  assert.throws(() => api.parseCoordinate('0o10', 'latitude', 'N'), /decimal notation/i);
});

test('course to steer reproduces Bowditch and USCG worked examples', () => {
  const bowditch = api.current({ mode: 'cts', track: 95, speed: 12, set: 170, drift: 2.5 });
  close(bowditch.values.course, 83.5, 0.2, 'Bowditch CTS');
  close(bowditch.values.speed, 12.4, 0.05, 'Bowditch SOA');
  assertTrace(bowditch, 'CTS');

  const uscg = api.current({ mode: 'cts', track: 50, speed: 8, set: 130, drift: 2 });
  close(uscg.values.course, 36, 0.3, 'USCG CTS');
  close(uscg.values.speed, 8.1, 0.05, 'USCG SOA');
});

test('course made good reproduces Bowditch vector example and zero-speed drift case', () => {
  const result = api.current({ mode: 'cmg', track: 80, speed: 10, set: 140, drift: 2 });
  close(result.values.course, 89, 0.15, 'CMG');
  close(result.values.speed, 11.2, 0.1, 'SMG');
  assertTrace(result, 'CMG');

  const drifting = api.current({ mode: 'cmg', track: 80, speed: 0, set: 140, drift: 2 });
  close(drifting.values.course, 140, 1e-12, 'zero-STW drift course');
  close(drifting.values.speed, 2, 1e-12, 'zero-STW drift speed');
  assert.throws(() => api.current({ mode: 'cmg', track: 80, speed: 0, set: 140, drift: 0 }), /motion|speed/i);
});

test('course made good reproduces the independent USCG vector example', () => {
  const result = api.current({ mode: 'cmg', track: 90, speed: 7, set: 180, drift: 4 });
  close(result.values.course, 120, 0.3, 'USCG CMG');
  close(result.values.speed, 8.1, 0.05, 'USCG SMG');
  assertTrace(result, 'USCG CMG');
});

test('current calculator handles zero current and bearing wraparound', () => {
  const zero = api.current({ mode: 'cts', track: 359, speed: 10, set: 0, drift: 0 });
  close(zero.values.course, 359, 1e-12, 'zero-current course');
  close(zero.values.speed, 10, 1e-12, 'zero-current SOA');
  const across = api.current({ mode: 'cts', track: 359, speed: 10, set: 89, drift: 2 });
  assert.ok(Number.isFinite(across.values.course));
  assert.ok(across.values.course >= 0 && across.values.course < 360);
});

test('course to steer accepts the feasible cross-current equality boundary', () => {
  const set = Math.atan2(10, 5) * 180 / Math.PI;
  const drift = Math.hypot(10, 5);
  const result = api.current({ mode: 'cts', track: 0, speed: 10, set, drift });
  close(result.values.course, 270, 1e-9, 'equality-boundary CTS');
  close(result.values.speed, 5, 1e-9, 'equality-boundary SOA');
});

test('current calculator rejects infeasible and invalid vector solutions', () => {
  assert.throws(() => api.current({ mode: 'cts', track: 0, speed: 2, set: 90, drift: 3 }), /feasible|cross/i);
  assert.throws(() => api.current({ mode: 'cts', track: 0, speed: 0, set: 90, drift: 1 }), /speed/i);
  assert.throws(() => api.current({ mode: 'cmg', track: 0, speed: 5, set: 90, drift: -1 }), /drift/i);
});

test('radius wheel-over estimate is symmetric and clearly approximate', () => {
  const starboard = api.wheelOver({ mode: 'radius', course: 90, nextCourse: 180, radius: 0.5 });
  close(starboard.values.alteration, 90, 1e-12, 'starboard alteration');
  close(starboard.values.distanceBeforeWaypoint, 0.5, 1e-12, 'radius estimate');
  assert.equal(starboard.values.direction, 'starboard');
  assert.match(starboard.trace.assumptions, /Approximate estimate — not vessel-specific/);

  const port = api.wheelOver({ mode: 'radius', course: 90, nextCourse: 0, radius: 0.5 });
  close(port.values.distanceBeforeWaypoint, starboard.values.distanceBeforeWaypoint, 1e-12, 'port estimate');
  assert.equal(port.values.direction, 'port');
  assertTrace(starboard, 'radius wheel-over');
});

test('ship-specific wheel-over reproduces advance/transfer worked examples and signs', () => {
  const small = api.wheelOver({ mode: 'ship', course: 0, nextCourse: 20, advance: 0.24, transfer: 0.108 });
  close(small.values.distanceBeforeWaypoint, -0.0567275613, 1e-9, '20-degree WOP');
  close(small.values.distanceBeforeWaypoint, -0.057, 0.0005, 'TransNav rounded 20-degree WOP');
  assert.match(small.trace.assumptions, /20|small|limitation/i);

  const larger = api.wheelOver({ mode: 'ship', course: 0, nextCourse: 50, advance: 0.24, transfer: 0.108 });
  close(larger.values.distanceBeforeWaypoint, 0.1494, 0.0001, '50-degree WOP');
  assertTrace(larger, 'ship wheel-over');
});

test('wheel-over handles near-180-degree geometry explicitly', () => {
  const radius = api.wheelOver({ mode: 'radius', course: 0, nextCourse: 179, radius: 1 });
  assert.ok(Number.isFinite(radius.values.distanceBeforeWaypoint));
  assert.throws(() => api.wheelOver({ mode: 'radius', course: 0, nextCourse: 180, radius: 1 }), /singular|180/i);
  assert.throws(() => api.wheelOver({ mode: 'ship', course: 0, nextCourse: 180, advance: 0.24, transfer: 0.108 }), /singular|180/i);
  assert.throws(() => api.wheelOver({ mode: 'ship', course: 0, nextCourse: 50, advance: 0, transfer: 0.1 }), /advance/i);
});

test('wheel-over can return a geographic position from waypoint coordinates', () => {
  const result = api.wheelOver({ mode: 'radius', course: 90, nextCourse: 180, radius: 0.5, waypointLat: 0, waypointLon: 0 });
  close(result.values.position.lat, 0, 1e-9, 'WOP latitude');
  close(result.values.position.lon, -0.5 / 60, 0.0001, 'WOP longitude');
  assert.match(result.trace.assumptions, /spherical direct geometry.*not a predicted turning path/i);
});

test('two-bearing distance off reproduces Bowditch and USCG worked examples', () => {
  const bowditch = api.distanceOff({ mode: 'twoBearings', run: 2.5, firstAngle: 26, secondAngle: 51, side: 'port' });
  close(bowditch.values.rangeSecond, 2.6, 0.05, 'Bowditch range at second bearing');
  close(bowditch.values.distanceAbeam, 2.0, 0.05, 'Bowditch distance abeam');
  assert.equal(bowditch.values.side, 'port');
  assertTrace(bowditch, 'two bearings');

  const uscg = api.distanceOff({ mode: 'twoBearings', run: 3, firstAngle: 15, secondAngle: 45, side: 'starboard' });
  close(uscg.values.rangeSecond, 1.6, 0.05, 'USCG range at second bearing');
  close(uscg.values.distanceAbeam, 1.1, 0.05, 'USCG distance abeam');
});

test('doubling-angle validation rejects non-doubled small angles and preserves the identity', () => {
  const doubling = api.distanceOff({ mode: 'doubling', run: 4, firstAngle: 30, secondAngle: 60, side: 'port' });
  close(doubling.values.rangeSecond, 4, 1e-12, 'doubling range equals run');
  close(doubling.values.distanceAbeam, 4 * Math.sin(Math.PI / 3), 1e-12, 'doubling abeam');
  assert.throws(() => api.distanceOff({ mode: 'doubling', run: 4, firstAngle: 0.001, secondAngle: 0.011, side: 'starboard' }), /double/i);
  const smallExact = api.distanceOff({ mode: 'doubling', run: 4, firstAngle: 0.001, secondAngle: 0.002, side: 'starboard' });
  close(smallExact.values.rangeSecond, 4, 1e-8, 'small-angle doubling range equals run');
  assert.throws(() => api.distanceOff({ mode: 'doubling', run: 4, firstAngle: 30, secondAngle: 61, side: 'port' }), /double/i);

  const bowBeam = api.distanceOff({ mode: 'bowBeam', run: 5, side: 'starboard' });
  close(bowBeam.values.rangeSecond, 5, 1e-12, 'bow-beam range');
  close(bowBeam.values.distanceAbeam, 5, 1e-12, 'bow-beam abeam');
  assertTrace(bowBeam, 'bow-and-beam');
});

test('Distance Off rejects unknown methods instead of falling through to two-bearing geometry', () => {
  assert.throws(() => api.distanceOff({ mode: 'not-a-method', run: 2, firstAngle: 30, secondAngle: 60 }), /unknown.*method/i);
});

test('distance-abeam and running-fix modes return relative fix geometry', () => {
  const abeam = api.distanceOff({ mode: 'abeam', run: 2.5, firstAngle: 26, secondAngle: 51, side: 'port' });
  close(abeam.values.distanceAbeam, 2.015284, 0.0001, 'general abeam distance');

  const running = api.distanceOff({ mode: 'runningFix', run: 2.5, firstAngle: 26, secondAngle: 51, side: 'port' });
  close(running.values.alongFromSecond, 1.6319449873390326, 1e-9, 'independent along-track fix offset');
  close(running.values.crossFromSecond, running.values.distanceAbeam, 1e-12, 'cross-track fix offset');
  assert.equal(running.values.side, 'port');
  assertTrace(running, 'running fix');
});

test('running-fix geometry preserves along-track sign for an object abaft the beam', () => {
  const result = api.distanceOff({ mode: 'runningFix', run: 3, firstAngle: 30, secondAngle: 120, side: 'starboard' });
  assert.ok(result.values.alongFromSecond < 0);
  close(result.values.crossFromSecond, result.values.distanceAbeam, 1e-12, 'abaft-beam cross-track offset');
});

test('distance-off methods reject invalid or inadequate observations', () => {
  assert.throws(() => api.distanceOff({ mode: 'twoBearings', run: 0, firstAngle: 20, secondAngle: 40 }), /run/i);
  assert.throws(() => api.distanceOff({ mode: 'twoBearings', run: 2, firstAngle: 40, secondAngle: 20 }), /second|greater/i);
  assert.throws(() => api.distanceOff({ mode: 'twoBearings', run: 2, firstAngle: 20, secondAngle: 20 }), /parallel|greater/i);
  assert.throws(() => api.distanceOff({ mode: 'twoBearings', run: 2, firstAngle: -5, secondAngle: 40 }), /bearing|angle/i);
  assert.throws(() => api.distanceOff({ mode: 'runningFix', run: 2, firstAngle: 20, secondAngle: 40, side: 'unknown' }), /side/i);
});

test('calculation engines reject non-finite derived values from extreme finite inputs', () => {
  assert.throws(() => api.current({ mode: 'cts', track: 0, speed: 1e308, set: 0, drift: 1e308 }), /non-finite/i);
  assert.throws(() => api.current({ mode: 'cmg', track: 0, speed: 1e308, set: 0, drift: 1e308 }), /non-finite/i);
  assert.throws(() => api.wheelOver({ mode: 'radius', course: 0, nextCourse: 179, radius: 1e308 }), /non-finite/i);
});

test('rhumb line rejects the ambiguous exact-180-degree longitude direction', () => {
  assert.throws(() => api.route({ mode: 'rhumb', lat1: 0, lon1: 0, lat2: 0, lon2: 180 }), /180°.*two.*directions/i);
  assert.throws(() => api.route({ mode: 'rhumb', lat1: 0, lon1: 0, lat2: 0, lon2: -180 }), /180°.*two.*directions/i);
});

test('engines reject blank required numeric fields instead of coercing them to zero', () => {
  assert.throws(() => api.route({ mode: 'wgs84', lat1: '', lon1: 0, lat2: 1, lon2: 1 }), /latitude.*required/i);
  assert.throws(() => api.current({ mode: 'cts', track: '', speed: 10, set: 0, drift: 0 }), /track.*required/i);
  assert.throws(() => api.current({ mode: 'cmg', track: 0, speed: 10, set: 0, drift: null }), /drift.*required/i);
  assert.throws(() => api.wheelOver({ mode: 'radius', course: 0, nextCourse: 90, radius: ' ' }), /radius.*required/i);
  assert.throws(() => api.distanceOff({ mode: 'twoBearings', run: 2, firstAngle: '', secondAngle: 40 }), /angle.*required/i);
});
