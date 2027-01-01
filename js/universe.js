/*
 * Universe: a zoomable 3D map from the Moon out to the edge of the observable universe.
 * Distances are in astronomical units with the Sun at the origin, on ecliptic J2000 axes.
 * Planets, the Moon and Jupiter's moons come from Astronomy Engine (lib/astronomy). Halley's Comet follows a fixed ellipse and
 * the Voyagers a straight line, so those are approximate. Tonight's sky, events and the tour are in universe-sky.js.
 */
(function () {
    'use strict';

    var A = window.Astronomy, C = window.NepaliCalendar, el = window.PatroUI.el;
    var $ = function (id) { return document.getElementById(id); };
    var canvas = $('uni-canvas'), stage = $('uni-stage'), ctx = canvas.getContext('2d');

    var KM = 1 / 149597870.7, LY = 63241.077, DAY = 86400000, RAD = Math.PI / 180;
    var FOCAL = 0.5 / Math.tan(25 * RAD); // 50 degree field of view
    var EDGE = 46.5e9 * LY; // radius of the observable universe
    var MAX_VIEW = EDGE * 3.2;
    var FIRST = Date.UTC(1700, 0, 1), LAST = Date.UTC(2300, 0, 1);
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    // ---- Vectors ----

    var TILT = 23.4392911 * RAD, COS = Math.cos(TILT), SIN = Math.sin(TILT);
    function ecliptic(v) { return [v.x, v.y * COS + v.z * SIN, v.z * COS - v.y * SIN]; } // from equatorial J2000
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function size(a) { return Math.sqrt(dot(a, a)); }
    function unit(a) { return mul(a, 1 / size(a)); }
    function norm(x) { return ((x % 360) + 360) % 360; }
    function ramp(x, from, to) { return Math.min(1, Math.max(0, (Math.log(x) - Math.log(from)) / (Math.log(to) - Math.log(from)))); }

    function skyPoint(hours, degrees, lightYears) {
        var ra = hours * 15 * RAD, dec = degrees * RAD;
        return mul(ecliptic({ x: Math.cos(dec) * Math.cos(ra), y: Math.cos(dec) * Math.sin(ra), z: Math.sin(dec) }), lightYears * LY);
    }

    // The same pictures on every visit.
    var seed = 20260;
    function random() {
        seed = (seed + 0x6D2B79F5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function gauss() { return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()); }

    // ---- Objects ----

    var SUN = {
        name: 'Sun', ne: 'सूर्य', kind: 'sun', radius: 695700 * KM, dot: 6, color: '#ffd27a', pos: [0, 0, 0],
        about: 'The star at the centre of our solar system. It holds more than 99 percent of the mass of the whole system.'
    };

    // name, Nepali, radius in km, smallest size on screen, colours from pole to pole, orbit in days, orbit size in AU, about
    var PLANETS = [
        ['Mercury', 'बुध', 2439.7, 3, ['#8d857c', '#b5aca1', '#8f877e'], 87.97, 0.39, 'The smallest planet and the closest to the Sun. One year there is 88 days.'],
        ['Venus', 'शुक्र', 6051.8, 3.5, ['#d9b77c', '#f1dcae', '#dcbc85'], 224.7, 0.72, 'The hottest planet, wrapped in thick cloud. It is the brightest planet in our sky.'],
        ['Earth', 'पृथ्वी', 6371, 3.5, ['#f2f6f8', '#4f8fd0', '#2f6fb5', '#5f9ccf', '#2f6fb5', '#4f8fd0', '#f2f6f8'], 365.26, 1, 'Our home, and the only place known to have life.'],
        ['Mars', 'मङ्गल', 3389.5, 3, ['#f3e7dd', '#c8663a', '#b4552f', '#c96d42', '#ecdccf'], 686.98, 1.52, 'The red planet. Its colour comes from iron rust in the soil.'],
        ['Jupiter', 'बृहस्पति', 69911, 5, ['#a98c70', '#e8d8bd', '#b98a62', '#f0e4cd', '#c4946a', '#ead9bd', '#a5866a'], 4332.6, 5.2, 'The largest planet. Its four big moons can be seen with binoculars.'],
        ['Saturn', 'शनि', 58232, 4.5, ['#b89b69', '#ead7a4', '#d6bd86', '#f0e0b4', '#c5a974'], 10759, 9.54, 'Known for its wide rings, made mostly of ice.'],
        ['Uranus', 'अरुण', 25362, 4, ['#a5dbe0', '#c4ebee', '#9bd3da'], 30688, 19.2, 'An ice giant that spins on its side.'],
        ['Neptune', 'वरुण', 24622, 4, ['#4a74c9', '#6c97e4', '#456dc0'], 60195, 30.1, 'The farthest planet. One trip around the Sun takes 165 years.'],
        ['Pluto', 'प्लुटो', 1188.3, 2.5, ['#c9b199', '#e3d2bd', '#a98e78'], 90560, 39.5, 'A dwarf planet since 2006. Its orbit is tilted and stretched.']
    ].map(function (p) {
        return { name: p[0], ne: p[1], kind: 'planet', radius: p[2] * KM, dot: p[3], bands: p[4], color: p[4][1], period: p[5], orbit: p[6], about: p[7], parent: SUN, pos: [p[6], 0, 0] };
    });
    var EARTH = PLANETS[2], JUPITER = PLANETS[4];
    EARTH.color = '#6fa8e8';
    PLANETS[3].color = '#e07b4c';

    var MOON = {
        name: 'Moon', ne: 'चन्द्रमा', kind: 'moon', radius: 1737.4 * KM, dot: 2.5, bands: ['#a9a7a2', '#d2d0ca', '#aaa8a3'], color: '#d2d0ca', parent: EARTH, pos: [1, 0, 0],
        about: 'Our only natural moon, about 384,400 km away on average.'
    };
    var JOVIAN = [['Io', 'io', 1821.6, '#e6d27a'], ['Europa', 'europa', 1560.8, '#d9cdb8'], ['Ganymede', 'ganymede', 2634.1, '#a99c8c'], ['Callisto', 'callisto', 2410.3, '#8a8078']].map(function (m) {
        return { name: m[0], key: m[1], kind: 'moon', radius: m[2] * KM, dot: 2, bands: [m[3], m[3]], color: m[3], parent: JUPITER, pos: [5, 0, 0], about: 'One of the four moons of Jupiter that Galileo saw in 1610.' };
    });
    var BODIES = [SUN].concat(PLANETS, MOON, JOVIAN);

    // Gravity against the Earth, temperature, length of a day, known moons
    var FACTS = {
        Sun: [28, 'about 5,500 °C at the surface', 'about 25 days at the equator'], Mercury: [.38, '430 °C by day, −180 °C at night', '176 Earth days', 0], Venus: [.91, 'about 465 °C', '117 Earth days', 0], Earth: [1, 'about 15 °C on average', '24 hours', 1], Mars: [.38, 'about −65 °C on average', '24 hours 40 minutes', 2],
        Jupiter: [2.53, 'about −110 °C in the clouds', 'about 10 hours', 'at least 95'], Saturn: [1.06, 'about −140 °C in the clouds', 'about 10.7 hours', 'more than 250'], Uranus: [.9, 'about −195 °C in the clouds', 'about 17 hours', 'at least 28'], Neptune: [1.14, 'about −200 °C in the clouds', 'about 16 hours', 'at least 16'], Pluto: [.06, 'about −225 °C', '6.4 Earth days', 5], Moon: [.17, '120 °C by day, −130 °C at night', '29.5 Earth days']
    };

    // Halley's Comet: size of the orbit in AU, shape, tilt, node, direction of perihelion, a perihelion date and days for one round
    var HALLEY = { name: 'Halley’s Comet', kind: 'comet', color: '#bfe8ff', pos: [0, 0, 0], e: .96714, tilt: 162.26 * RAD, node: 58.42 * RAD, turn: 111.33 * RAD, zero: Date.UTC(1986, 1, 9), period: 27563, a: Math.pow(27563 / 365.25636, 2 / 3), first: Date.UTC(1911, 0, 1), last: Date.UTC(2136, 0, 1),
        about: 'The most famous comet. It comes back about every 76 years, last in 1986 and next in July 2061. Edmond Halley was the first to work out that it returns.' };
    function onOrbit(E) {
        var b = HALLEY.a * Math.sqrt(1 - HALLEY.e * HALLEY.e), x = HALLEY.a * (Math.cos(E) - HALLEY.e), y = b * Math.sin(E), cw = Math.cos(HALLEY.turn), sw = Math.sin(HALLEY.turn), cn = Math.cos(HALLEY.node), sn = Math.sin(HALLEY.node), ci = Math.cos(HALLEY.tilt), si = Math.sin(HALLEY.tilt), u = x * cw - y * sw, v = x * sw + y * cw;
        return [u * cn - v * ci * sn, u * sn + v * ci * cn, v * si];
    }
    HALLEY.path = Array.from({ length: 240 }, function (_, i) { return onOrbit(i / 240 * 2 * Math.PI); });

    // name, right ascension, declination, distance in AU on 1 January 2025, AU a year, launch, about
    var CRAFT = [['Voyager 1', 17.27, 12.3, 166.4, 3.57, 1977.68, 'The farthest thing people have ever made. It left in 1977, passed Jupiter and Saturn, and now travels between the stars with a golden record of sounds and greetings from Earth.'], ['Voyager 2', 20.15, -59.3, 138.9, 3.2, 1977.63, 'The only spacecraft that has visited all four giant planets. It too has left the region ruled by the Sun’s wind.']].map(function (c) {
        return { name: c[0], kind: 'craft', color: '#9be0a8', pos: [0, 0, 0], way: unit(skyPoint(c[1], c[2], 1)), there: c[3], speed: c[4], about: c[6] };
    });

    // name, right ascension in hours, declination, distance in light years, colour, about. No name: drawn without a label.
    var STARS = [
        ['Alpha Centauri', 14.66, -60.83, 4.37, '#ffe9b8', 'The nearest star system to the Sun.'],
        ["Barnard's Star", 17.963, 4.69, 5.96, '#ff9a6b', 'A small red dwarf that moves across our sky faster than any other star.'],
        ['Sirius', 6.752, -16.72, 8.6, '#cfe0ff', 'The brightest star in the night sky.'],
        ['Epsilon Eridani', 3.549, -9.46, 10.5, '#ffd09a', 'A young star, similar to the Sun but a little smaller.'],
        ['Procyon', 7.655, 5.22, 11.5, '#fff3dc', 'One of the brightest stars in our sky.'],
        ['Tau Ceti', 1.734, -15.94, 11.9, '#ffe6ad', 'One of the closest stars that resembles the Sun.'],
        ['Altair', 19.846, 8.87, 16.7, '#e4ecff', 'Shravana in Nepali astrology.'],
        ['Vega', 18.616, 38.78, 25, '#d4e2ff', 'Abhijit in Nepali astrology.'],
        ['Fomalhaut', 22.961, -29.62, 25.1, '#e4ecff', 'A young star with a ring of dust around it.'],
        ['Pollux', 7.755, 28.03, 33.8, '#ffc98a', 'Part of Punarvasu nakshatra.'],
        ['Arcturus', 14.261, 19.18, 36.7, '#ffb872', 'Swati in Nepali astrology.'],
        ['Capella', 5.278, 46, 42.9, '#ffe7a8', 'It looks like one star but is a group of four.'],
        ['Aldebaran', 4.599, 16.51, 65.3, '#ff9f62', 'Rohini in Nepali astrology.'],
        ['Regulus', 10.139, 11.97, 79.3, '#cfdcff', 'Magha in Nepali astrology.'],
        ['', 11.062, 61.75, 123, '#ffd09a'], ['', 11.031, 56.38, 79.7, '#e4ecff'], ['', 11.897, 53.69, 83.2, '#e4ecff'], ['', 12.257, 57.03, 80.5, '#e4ecff'],
        ['Alioth', 12.9, 55.96, 82.6, '#e4ecff', 'One of the seven stars of Saptarishi, the Big Dipper.'],
        ['', 13.399, 54.93, 82.9, '#e4ecff'], ['', 13.792, 49.31, 103.9, '#cfdcff'],
        ['Spica', 13.42, -11.16, 250, '#c3d5ff', 'Chitra in Nepali astrology.'],
        ['Canopus', 6.399, -52.7, 310, '#fff3dc', 'Agastya in Nepali tradition, and the second brightest star in the night sky.'],
        ['Polaris', 2.53, 89.26, 433, '#fff0cf', 'The North Star, Dhruva Tara.'],
        ['Pleiades', 3.79, 24.1, 444, '#c3d5ff', 'A star cluster, Krittika in Nepali astrology.'],
        ['Antares', 16.49, -26.43, 550, '#ff8456', 'Jyeshtha in Nepali astrology.'],
        ['Betelgeuse', 5.919, 7.41, 550, '#ff8f5a', 'A red supergiant, linked with Ardra nakshatra.'],
        ['Rigel', 5.242, -8.2, 860, '#bdd0ff', 'A blue supergiant, the brightest star in Orion.'],
        ['', 5.533, -0.3, 1200, '#c3d5ff'], ['', 5.604, -1.2, 2000, '#c3d5ff'], ['', 5.679, -1.94, 1260, '#c3d5ff'],
        ['Deneb', 20.69, 45.28, 2600, '#e4ecff', 'One of the most distant stars you can see easily with the naked eye.']
    ].map(function (s) { return { name: s[0], kind: 'star', pos: skyPoint(s[1], s[2], s[3]), away: s[3] * LY, color: s[4], about: s[5], ra: s[1], dec: s[2] }; });

    var toEquator = A.Rotation_GAL_EQJ();
    function galactic(x, y, z) { return ecliptic(A.RotateVector(toEquator, new A.Vector(x, y, z, A.MakeTime(new Date())))); }

    var MILKY_WAY = {
        name: 'Milky Way', ne: 'आकाशगङ्गा', kind: 'galaxy', shape: 'spiral', pos: galactic(26700 * LY, 0, 0), away: 26700 * LY, radius: 50000 * LY,
        axes: [galactic(1, 0, 0), galactic(0, 1, 0), galactic(0, 0, 1)],
        look: [-Math.PI / 2, 1.15], // yaw and pitch that show the spiral
        about: 'Our galaxy, with at least 100 billion stars. The Sun is about 26,700 light years from its centre.'
    };

    // name, right ascension in hours, declination, distance in million light years, width in thousand light years, shape, about
    var GALAXIES = [MILKY_WAY].concat([
        ['Large Magellanic Cloud', 5.39, -69.76, 0.163, 32, 'cloud', 'A small galaxy near the Milky Way, visible from the southern half of the Earth.'],
        ['Small Magellanic Cloud', 0.878, -72.8, 0.2, 19, 'cloud', 'A small neighbour of the Milky Way.'],
        ['Andromeda', 0.712, 41.27, 2.5, 152, 'spiral', 'The nearest large galaxy. On a dark night you can see it without a telescope.'],
        ['Triangulum', 1.564, 30.66, 2.73, 61, 'spiral', 'The third largest galaxy in our Local Group.'],
        ["Bode's Galaxy", 9.926, 69.07, 11.8, 90, 'spiral', 'A bright spiral galaxy in the direction of Ursa Major.'],
        ['Sculptor Galaxy', 0.793, -25.29, 11.4, 90, 'spiral', 'A galaxy where new stars are forming quickly.'],
        ['Centaurus A', 13.425, -43.02, 12.5, 60, 'cloud', 'A galaxy crossed by a dark band of dust.'],
        ['Pinwheel Galaxy', 14.053, 54.35, 21, 170, 'spiral', 'A large spiral that we see face on.'],
        ['Whirlpool Galaxy', 13.498, 47.2, 28, 77, 'spiral', 'A spiral galaxy pulling on a smaller companion.'],
        ['Sombrero Galaxy', 12.666, -11.62, 31, 95, 'cloud', 'Named for its bright centre and wide dust ring.'],
        ['Virgo Cluster', 12.514, 12.39, 53.5, 130, 'cloud', 'More than a thousand galaxies. This is M87, the giant at its centre.'],
        ['Perseus Cluster', 3.33, 41.51, 240, 200, 'cloud', 'One of the most massive clusters of galaxies near us.'],
        ['Coma Cluster', 13, 27.98, 320, 250, 'cloud', 'Over a thousand galaxies packed closely together.']
    ].map(function (g) {
        var up = unit([gauss(), gauss(), gauss()]), side = unit(cross(up, [0.3, 0.5, 0.8]));
        return { name: g[0], kind: 'galaxy', pos: skyPoint(g[1], g[2], g[3] * 1e6), away: g[3] * 1e6 * LY, radius: g[4] * 500 * LY, shape: g[5], axes: [side, cross(up, side), up], about: g[6] };
    }));

    // ---- Particle shapes, one list of points for each colour ----

    function galaxyShape(spiral, count) {
        var lists = [[], [], []];
        for (var i = 0; i < count; i++) {
            var r, a, z, list;
            if (!spiral || i % 4 === 0) { // bright centre
                r = Math.abs(gauss()) * (spiral ? 0.11 : 0.34);
                a = random() * 2 * Math.PI;
                z = gauss() * (spiral ? 0.035 : 0.16);
                list = lists[0];
            } else {
                r = 0.12 + 0.88 * Math.pow(random(), 0.8);
                a = Math.log(r / 0.12) / Math.tan(14 * RAD) + (i % 2) * Math.PI + (i % 7 === 0 ? Math.PI / 2 : 0) + gauss() * 0.24;
                z = gauss() * 0.012;
                list = lists[i % 19 === 0 ? 2 : 1];
            }
            list.push(r * Math.cos(a), r * Math.sin(a), z);
        }
        return [['#ffe0a6', lists[0]], ['#b4c9f5', lists[1]], ['#f09bb4', lists[2]]];
    }

    // Galaxies gathered along threads between random knots, inside a ball of radius 1.
    function cosmicWeb() {
        var knots = [], near = [], far = [];
        while (knots.length < 230) {
            var p = [random() * 2 - 1, random() * 2 - 1, random() * 2 - 1];
            if (size(p) < 0.97) knots.push(p);
        }
        knots.forEach(function (from) {
            knots.map(function (to) { return [size(sub(to, from)), to]; })
                .sort(function (a, b) { return a[0] - b[0]; }).slice(1, 4)
                .forEach(function (link) {
                    for (var i = 0; i < 9; i++) {
                        var at = add(from, mul(sub(link[1], from), Math.pow(random(), 1.5)));
                        (i % 3 ? near : far).push(at[0] + gauss() * 0.008, at[1] + gauss() * 0.008, at[2] + gauss() * 0.008);
                    }
                });
        });
        return [['#b9a8ee', near], ['#ffdcb0', far]];
    }

    /** Small bodies in a ring around the Sun, in AU. An illustration, as the real ones are far more spread out. */
    function belt(from, to, thick, count, color) {
        var list = [];
        for (var i = 0; i < count; i++) { var r = from + (to - from) * (random() + random()) / 2, a = random() * 2 * Math.PI; list.push(r * Math.cos(a), r * Math.sin(a), gauss() * thick * r); }
        return [[color, list]];
    }

    var SHAPES = { asteroids: belt(2.1, 3.4, .06, 1500, '#a89a86'), kuiper: belt(32, 50, .07, 2200, '#7f93b8'), spiral: galaxyShape(true, 7000), cloud: galaxyShape(false, 2200), web: cosmicWeb() };
    var WHOLE = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

    // ---- Positions at a moment ----

    var now = Date.now(), playing = false;

    function place(ts) {
        var date = new Date(ts);
        PLANETS.forEach(function (p) {
            p.pos = ecliptic(A.HelioVector(p.name, date));
            p.north = ecliptic(A.RotationAxis(p.name, date).north);
        });
        MOON.pos = add(EARTH.pos, ecliptic(A.GeoMoon(date)));
        MOON.north = [0, 0, 1];
        var moons = A.JupiterMoons(date);
        JOVIAN.forEach(function (m) {
            m.pos = add(JUPITER.pos, ecliptic(moons[m.key]));
            m.north = JUPITER.north;
        });
        HALLEY.gone = ts < HALLEY.first || ts > HALLEY.last;
        var mean = norm((ts - HALLEY.zero) / DAY / HALLEY.period * 360) * RAD, low = 0, high = 2 * Math.PI;
        for (var i = 0; i < 50; i++) { var mid = (low + high) / 2; if (mid - HALLEY.e * Math.sin(mid) < mean) low = mid; else high = mid; }
        HALLEY.pos = onOrbit(low);
        CRAFT.forEach(function (c) { var far = c.there + (ts - Date.UTC(2025, 0, 1)) / DAY / 365.25 * c.speed; c.gone = ts < Date.UTC(1990, 0, 1); c.pos = mul(c.way, Math.max(1, far)); });
    }

    function tracePlanets(ts) {
        PLANETS.forEach(function (p) {
            var n = p.name === 'Pluto' ? 120 : 240;
            p.path = Array.from({ length: n }, function (_, i) { return ecliptic(A.HelioVector(p.name, new Date(ts + i / n * p.period * DAY))); });
        });
    }

    function traceMoon(ts) {
        MOON.traced = ts;
        MOON.path = Array.from({ length: 120 }, function (_, i) { return ecliptic(A.GeoMoon(new Date(ts + (i / 120 - 0.5) * 27.3217 * DAY))); });
    }

    // ---- Camera ----

    var target = SUN, view = 95, yaw = 0.5, pitch = 0.75;
    var shift = [0, 0, 0], flight = null;
    var width = 0, height = 0, scale = 1, eye;
    var lift = 0, middle = 0; // the tour covers `lift` pixels at the bottom, so the picture is centred above them

    function fit() { middle = (height - lift) / 2; scale = FOCAL * Math.min(width, height - lift); }

    function closest(object) {
        if (object.kind === 'star') return 2000;
        if (object.kind === 'craft' || object.kind === 'comet') return .01;
        return object.radius * (object.kind === 'galaxy' ? 0.05 : 2.4);
    }

    function clampView(value) { return Math.min(MAX_VIEW, Math.max(closest(target), value)); }

    function comfortable(object) {
        if (object.kind === 'star') return 3 * LY;
        if (object.kind === 'craft') return 60;
        if (object.kind === 'comet') return Math.max(4, size(object.pos) * 1.5);
        return object.radius * (object.kind === 'galaxy' ? 2.6 : 7);
    }

    function flyTo(object, distance) {
        var center = add(target.pos, shift);
        target = object;
        showInfo();
        shift = sub(center, object.pos);
        flight = { start: performance.now(), from: view, to: clampView(distance), shift: shift, yaw: yaw, pitch: pitch, turn: 0, tip: 0 };
        if (object.look) {
            flight.turn = norm((object.look[0] - yaw) / RAD + 180) * RAD - Math.PI; // the short way round
            flight.tip = object.look[1] - pitch;
        }
        if (calm.matches) {
            view = flight.to;
            yaw += flight.turn;
            pitch += flight.tip;
            shift = [0, 0, 0];
            flight = null;
        }
        wake();
    }

    function zoom(factor) {
        if (flight) { shift = [0, 0, 0]; flight = null; }
        view = clampView(view * factor);
        wake();
    }

    function aim() {
        var cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
        var back = [cp * sy, -cp * cy, sp], right = [cy, sy, 0];
        eye = { center: add(target.pos, shift), right: right, up: cross(back, right), back: back };
    }

    function toCamera(v) { return [dot(v, eye.right), dot(v, eye.up), dot(v, eye.back)]; }

    // [x, y, depth] on screen, or null when the point is behind the camera.
    function project(pos) {
        var c = toCamera(sub(pos, eye.center)), depth = view - c[2];
        if (depth <= view * 1e-4) return null;
        return [width / 2 + scale * c[0] / depth, middle - scale * c[1] / depth, depth];
    }

    // ---- Drawing ----

    function drawShape(shape, center, axes, radius, alpha, limit) {
        var c = toCamera(sub(center, eye.center));
        var a = axes.map(function (axis) { return mul(toCamera(axis), radius); });
        var u = a[0], v = a[1], w = a[2], cx = width / 2, cy = middle, least = view * 0.02;
        ctx.globalAlpha = alpha;
        SHAPES[shape].forEach(function (group) {
            var list = group[1], end = Math.floor(list.length / 3 * limit) * 3;
            ctx.fillStyle = group[0];
            for (var i = 0; i < end; i += 3) {
                var x = list[i], y = list[i + 1], z = list[i + 2];
                var depth = view - (c[2] + x * u[2] + y * v[2] + z * w[2]);
                if (depth < least) continue;
                var sx = cx + scale * (c[0] + x * u[0] + y * v[0] + z * w[0]) / depth;
                var sy = cy - scale * (c[1] + x * u[1] + y * v[1] + z * w[1]) / depth;
                if (sx > 0 && sx < width && sy > 0 && sy < height) ctx.fillRect(sx, sy, 1.3, 1.3);
            }
        });
        ctx.globalAlpha = 1;
    }

    function drawPath(points, origin, color, alpha) {
        if (alpha <= 0.01) return;
        var pen = false;
        ctx.beginPath();
        for (var i = 0; i <= points.length; i++) {
            var at = points[i % points.length], p = project(origin ? add(at, origin) : at);
            if (!p || Math.abs(p[0]) > 1e5 || Math.abs(p[1]) > 1e5) { pen = false; continue; }
            if (pen) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]);
            pen = true;
        }
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.globalAlpha = 1;
    }

    function disc(x, y, r, fill) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fillStyle = fill;
        ctx.fill();
    }

    function glow(x, y, r, color, alpha) {
        var g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'transparent');
        ctx.globalAlpha = alpha;
        disc(x, y, r, g);
        ctx.globalAlpha = 1;
    }

    // Half of Saturn's rings: the far side goes behind the planet and the near side in front.
    function drawRings(body, p, r, near) {
        var n = toCamera(body.north), flat = Math.abs(n[2]);
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.rotate(Math.atan2(n[0], n[1])); // the pole points up from here
        [[1.35, 0.2, '#8f7f62'], [1.72, 0.42, '#d8c394'], [2.14, 0.24, '#b7a27a']].forEach(function (ring) {
            var lower = near === n[2] >= 0;
            ctx.save();
            ctx.scale(1, Math.max(flat, 0.02));
            ctx.beginPath();
            ctx.arc(0, 0, r * ring[0], lower ? 0 : Math.PI, lower ? Math.PI : 2 * Math.PI);
            ctx.strokeStyle = ring[2];
            ctx.lineWidth = r * ring[1];
            ctx.stroke();
            ctx.restore();
        });
        ctx.restore();
    }

    // A lit ball: colour bands along its axis, then the night side away from the Sun.
    function drawBall(body, p, r) {
        var n = toCamera(body.north), light = toCamera(unit(mul(body.pos, -1)));
        if (body.name === 'Saturn') drawRings(body, p, r, false);
        ctx.save();
        ctx.translate(p[0], p[1]);
        ctx.save();
        ctx.rotate(Math.atan2(n[0], n[1]));
        var bands = ctx.createLinearGradient(0, -r, 0, r);
        body.bands.forEach(function (color, i) { bands.addColorStop(i / (body.bands.length - 1), color); });
        disc(0, 0, r, bands);
        ctx.restore();

        ctx.rotate(Math.atan2(-light[1], light[0])); // the Sun is to the right from here
        ctx.beginPath();
        ctx.arc(0, 0, r + 0.5, Math.PI / 2, 3 * Math.PI / 2);
        ctx.ellipse(0, 0, (r + 0.5) * Math.abs(light[2]), r + 0.5, 0, 3 * Math.PI / 2, Math.PI / 2, light[2] > 0);
        ctx.fillStyle = 'rgba(3, 6, 14, .82)';
        ctx.fill();
        ctx.restore();
        if (body.name === 'Saturn') drawRings(body, p, r, true);
    }

    var labels = [], targets = [];

    function label(object, p, gap, strong) {
        if (p[0] < 0 || p[0] > width || p[1] < 0 || p[1] > height) return;
        targets.push([object, p[0], p[1], gap]);
        if (!show.names && !strong) return;
        var text = object === SUN && view > 2e4 ? 'Sun (you are here)' : object.name;
        ctx.font = (strong ? '700 ' : '500 ') + '15px Mukta, sans-serif';
        var x = p[0] + gap + 5, w = ctx.measureText(text).width;
        if (x + w > width - 4) x = p[0] - gap - 5 - w;
        var box = [x - 3, p[1] - 10, x + w + 3, p[1] + 10];
        if (labels.some(function (b) { return box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]; })) return;
        labels.push(box);
        ctx.fillStyle = strong ? '#ffffff' : '#cdd6e6';
        ctx.fillText(text, x, p[1]);
    }

    function drawGalaxies(marks) {
        var web = ramp(view, 3e8 * LY, 6e9 * LY);
        if (web > 0) {
            drawShape('web', [0, 0, 0], WHOLE, EDGE, web * 0.85, 1);
            var p = project([0, 0, 0]);
            if (p && view > EDGE * 1.05) { // outline of the ball as seen from the camera
                ctx.beginPath();
                ctx.arc(p[0], p[1], scale * EDGE / Math.sqrt(p[2] * p[2] - EDGE * EDGE), 0, 2 * Math.PI);
                ctx.strokeStyle = 'rgba(185, 168, 238, .5)';
                ctx.lineWidth = 1.2;
                ctx.stroke();
            }
        }
        var near = ramp(view, 1e3 * LY, 5e4 * LY); // faint while they are only a backdrop
        GALAXIES.forEach(function (g) {
            var inside = g === MILKY_WAY && view < g.radius, p = project(g.pos);
            if (!p && !inside) return;
            var r = p ? scale * g.radius / p[2] : 1e4;
            if (r > 3 || inside) {
                // From inside, our galaxy is the band of light across the sky.
                drawShape(g.shape, g.pos, g.axes, g.radius, inside ? 0.35 + 0.4 * near : 0.12 + 0.63 * near, Math.min(1, r * r / 2500 + 0.04));
                if (p && !inside) glow(p[0], p[1], Math.min(r * 0.35, 400), '#ffe3b0', 0.45 * near);
            } else if (view > 2e4 * LY) {
                disc(p[0], p[1], 1.6, '#dfe6f7');
            }
            if (!p || view < (g === MILKY_WAY ? 3e4 : 1e5) * LY && g !== target) return;
            marks.push([g, p, Math.min(r * 0.3, 30) + 2, g === MILKY_WAY ? 1 : 3]);
        });
    }

    function drawStars(marks) {
        var fade = 1 - ramp(view, 3e3 * LY, 3e4 * LY);
        if (!fade) return;
        STARS.forEach(function (s) {
            var p = project(s.pos);
            if (!p) return;
            glow(p[0], p[1], 7, s.color, 0.5 * fade);
            ctx.globalAlpha = fade;
            disc(p[0], p[1], 1.8, s.color);
            ctx.globalAlpha = 1;
            if (s.name && fade > 0.4 && (view > 0.3 * LY || s === target)) marks.push([s, p, 3, 2]);
        });
    }

    // ---- Extras that can be switched off ----

    var show = { orbits: true, belts: true, rashi: false, names: true }, ZERO = C.ayanamsa(Date.UTC(2000, 0, 1, 12)); // where Mesh begins on the J2000 ecliptic

    /** The twelve rashi as a ring around the Earth. A line from the Earth through a planet points to its rashi. */
    function drawRashi() {
        if (!show.rashi || view > 400 || view < 2e-4) return;
        var r = view * .34, ring = function (k, lon) { var a = (lon + ZERO) * RAD; return add(EARTH.pos, [r * k * Math.cos(a), r * k * Math.sin(a), 0]); };
        [1, .9].forEach(function (k) { drawPath(Array.from({ length: 120 }, function (_, i) { return ring(k, i * 3); }), null, '#f0c566', .55); });
        ctx.textAlign = 'center';
        for (var i = 0; i < 12; i++) {
            var a = project(ring(.9, i * 30)), b = project(ring(1, i * 30)), t = project(ring(1.07, i * 30 + 15));
            if (a && b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = 'rgba(240, 197, 102, .7)'; ctx.stroke(); }
            if (t) { ctx.font = '600 14px Mukta, sans-serif'; ctx.fillStyle = '#f0c566'; ctx.fillText(C.RASHI_NE[i], t[0], t[1]); }
        }
        ctx.textAlign = 'start';
        if (view < .05) return;
        [SUN, MOON].concat(PLANETS).forEach(function (b) {
            if (b === EARTH || b.name === 'Uranus' || b.name === 'Neptune' || b.name === 'Pluto') return;
            var way = sub(b.pos, EARTH.pos), flat = [way[0], way[1], 0], from = project(EARTH.pos), to = project(add(EARTH.pos, mul(unit(flat), r * .9)));
            if (!from || !to) return;
            ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(to[0], to[1]); ctx.strokeStyle = b.color; ctx.globalAlpha = .28; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
            disc(to[0], to[1], 3, b.color);
        });
    }

    function drawSmall(marks) {
        if (show.belts) {
            var inner = ramp(view, .8, 4) * (1 - ramp(view, 60, 200)), outer = ramp(view, 15, 60) * (1 - ramp(view, 900, 4000));
            if (inner > .02) drawShape('asteroids', [0, 0, 0], WHOLE, 1, inner * .7, 1);
            if (outer > .02) drawShape('kuiper', [0, 0, 0], WHOLE, 1, outer * .7, 1);
        }
        if (!HALLEY.gone && view > .01 && view < 3000) {
            if (show.orbits || target === HALLEY) drawPath(HALLEY.path, null, HALLEY.color, (target === HALLEY ? .6 : .25) * ramp(view, .5, 4) * (1 - ramp(view, 600, 3000)));
            var p = project(HALLEY.pos), far = size(HALLEY.pos);
            if (p) {
                var tail = far < 4 && project(add(HALLEY.pos, mul(unit(HALLEY.pos), .5 * (4 - far) / 3.4))); // it points away from the Sun
                if (tail) { var g = ctx.createLinearGradient(p[0], p[1], tail[0], tail[1]); g.addColorStop(0, 'rgba(191, 232, 255, .8)'); g.addColorStop(1, 'transparent'); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(tail[0], tail[1]); ctx.strokeStyle = g; ctx.lineWidth = 3; ctx.stroke(); }
                disc(p[0], p[1], 2.5, HALLEY.color);
                if (view > 8 || target === HALLEY) marks.push([HALLEY, p, 3, 2.2]);
            }
        }
        if (view > 1 && view < 20000) CRAFT.forEach(function (c) {
            var p = !c.gone && project(c.pos);
            if (!p) return;
            ctx.fillStyle = c.color; ctx.fillRect(p[0] - 2, p[1] - 2, 4, 4);
            if (view > 60 || target === c) marks.push([c, p, 3, 2.4]);
        });
    }

    function drawBodies(marks) {
        PLANETS.forEach(function (b) {
            if (show.orbits) drawPath(b.path, null, b.color, 0.6 * ramp(view, b.orbit * 0.02, b.orbit * 0.15) * (1 - ramp(view, b.orbit * 60, b.orbit * 300)));
        });
        if (view < 0.3) {
            if (Math.abs(now - MOON.traced) > 3 * DAY) traceMoon(now);
            if (show.orbits) drawPath(MOON.path, EARTH.pos, MOON.color, 0.6 * ramp(view, 5e-5, 4e-4) * (1 - ramp(view, 0.08, 0.3)));
        }
        BODIES.map(function (b) { return [b, project(b.pos)]; })
            .filter(function (item) { return item[1]; })
            .sort(function (a, b) { return b[1][2] - a[1][2]; })
            .forEach(function (item) {
                var b = item[0], p = item[1], real = scale * b.radius / p[2], r = Math.max(real, b.dot);
                if (b.parent) { // hide what would sit on top of its parent
                    var home = project(b.parent.pos);
                    if (home && real < b.dot && Math.hypot(p[0] - home[0], p[1] - home[1]) < Math.max(b.parent.dot, scale * b.parent.radius / home[2]) + b.dot) {
                        if (b !== target || view > b.radius * 1e5) return;
                    }
                }
                if (b === SUN) {
                    if (view > 1e5 * LY && target !== SUN) return;
                    if (view > 100 * LY) r = 3;
                    glow(p[0], p[1], r * 4, '#ffb54a', 0.6);
                    disc(p[0], p[1], r, '#ffe6ae');
                } else if (p[0] < -3 * r || p[0] > width + 3 * r || p[1] < -3 * r || p[1] > height + 3 * r) {
                    return;
                } else if (real > 3) {
                    drawBall(b, p, r);
                } else {
                    disc(p[0], p[1], r, b.color);
                }
                if (b === SUN && view > 1e5 * LY) return;
                marks.push([b, p, r * (b.name === 'Saturn' && real > 3 ? 2.3 : 1), b.kind === 'moon' ? 2 : b.name === 'Pluto' ? 1.5 : 1]);
            });
    }

    function draw() {
        aim();
        ctx.fillStyle = '#060a14';
        ctx.fillRect(0, 0, width, height);
        ctx.textBaseline = 'middle';
        labels = [];
        targets = [];
        var marks = [];
        drawGalaxies(marks);
        drawStars(marks);
        drawSmall(marks);
        drawRashi();
        drawBodies(marks);
        marks.sort(function (a, b) { return (b[0] === target) - (a[0] === target) || a[3] - b[3]; })
            .forEach(function (m) { label(m[0], m[1], m[2], m[0] === target); });
        $('uni-scale').textContent = 'View is about ' + distance(view * width / scale) + ' across';
    }

    // ---- Words ----

    function round(x) {
        if (x >= 100) x = Number(x.toPrecision(3));
        return x.toLocaleString('en-US', { maximumFractionDigits: x < 10 ? 2 : x < 100 ? 1 : 0 });
    }

    function distance(au) {
        var km = au / KM, ly = au / LY;
        if (km < 1e6) return round(km) + ' km';
        if (km < 1e9) return round(km / 1e6) + ' million km';
        if (au < 2000) return round(km / 1e9) + ' billion km';
        if (ly < 1e6) return round(ly) + ' light years';
        return ly < 1e9 ? round(ly / 1e6) + ' million light years' : round(ly / 1e9) + ' billion light years';
    }

    function lightTime(au) {
        var minutes = au * 499.005 / 60;
        if (minutes < 1) return (minutes * 60).toFixed(1) + ' seconds';
        return minutes < 90 ? Math.round(minutes) + ' minutes' : minutes < 2880 ? (minutes / 60).toFixed(1) + ' hours' : round(minutes / 1440) + ' days';
    }

    function showInfo() {
        var o = target, facts = [];
        $('uni-name').replaceChildren(o.name);
        if (o.ne) $('uni-name').append(' ', el('span', '', o.ne, 'ne'));
        $('uni-about').textContent = o.about;
        if (o.kind === 'star' || o.kind === 'galaxy') {
            facts.push(['From the Sun', distance(o.away) + (o === MILKY_WAY ? ' to the centre' : '')]);
            if (o.radius) facts.push(['Width', distance(o.radius * 2)]);
        } else {
            if (o !== EARTH) {
                var far = size(sub(o.pos, EARTH.pos));
                facts.push(['From Earth', distance(far)], ['Light takes', lightTime(far)]);
            }
            if (o !== SUN) facts.push(['From the Sun', distance(size(o.pos))]);
            if (o.radius) facts.push(['Diameter', Math.round(o.radius * 2 / KM).toLocaleString('en-US') + ' km']);
            if (o.gone) facts = [['Not shown', 'its place is not known well enough at this date']];
            if (o.kind === 'craft' && !o.gone) facts.push(['Speed', 'about ' + Math.round(o.speed / KM / 365.25 / 86400) + ' km every second']);
            var more = FACTS[o.name];
            if (more) {
                facts.push(['A day there', more[2]]);
                if (o.period) facts.push(['A year there', o.period < 1000 ? Math.round(o.period) + ' Earth days' : round(o.period / 365.25) + ' Earth years']);
                facts.push(['Temperature', more[1]], ['60 kg feels like', round(60 * more[0]) + ' kg']);
                if (more[3] !== undefined) facts.push(['Moons', String(more[3])]);
                var birth = o.period && o !== EARTH && window.KundaliUI.readBirth('birth');
                if (birth && !birth.problem) facts.push(['Your age there', round(Math.max(0, Date.now() - Date.UTC(birth.ad.year, birth.ad.month - 1, birth.ad.day)) / DAY / o.period) + ' years']);
            }
        }
        $('uni-facts').replaceChildren.apply($('uni-facts'), facts.map(function (fact) {
            var row = el('div');
            row.append(el('dt', '', fact[0]), el('dd', '', fact[1]));
            return row;
        }));
        $('uni-goto').value = o.name;
    }
    var listeners = [];

    // Sidereal longitude seen from Earth, as in the kundali.
    function longitude(body, ts) {
        if (body === SUN) return C.sky(ts).sun;
        if (body === MOON) return C.sky(ts).moon;
        return norm(A.Ecliptic(A.GeoVector(body.name, new Date(ts), true)).elon - C.ayanamsa(ts));
    }

    var rows = [SUN, MOON].concat(PLANETS.filter(function (p) { return p !== EARTH; })).map(function (body) {
        var row = el('tr'), head = el('th'), button = el('button', 'plain', body.name);
        head.scope = 'row';
        button.type = 'button';
        button.append(' ', el('span', '', body.ne, 'ne'));
        button.addEventListener('click', function () {
            flyTo(body, comfortable(body));
            stage.scrollIntoView({ block: 'nearest' });
        });
        head.append(button);
        var cells = [el('td'), el('td', 'number'), el('td', 'number')];
        row.append(head, cells[0], cells[1], cells[2]);
        $('uni-positions').append(row);
        return { body: body, cells: cells };
    });

    function showPositions() {
        rows.forEach(function (row) {
            var body = row.body, lon = longitude(body, now), rashi = Math.floor(lon / 30);
            var back = body.kind === 'planet' && norm(longitude(body, now + DAY / 4) - longitude(body, now - DAY / 4)) > 180;
            row.cells[0].replaceChildren(window.PatroArt.rashi(rashi), C.RASHI[rashi] + ' ', el('span', '', C.RASHI_NE[rashi], 'ne'), ' ' + Math.floor(lon % 30) + '°' + (back ? ', retrograde' : ''));
            row.cells[1].textContent = distance(size(sub(body.pos, EARTH.pos)));
            row.cells[2].textContent = body === SUN ? '' : distance(size(body.pos));
        });
        var local = new Date(now + C.NEPAL_OFFSET);
        var ad = { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate() }, bs = C.toBS(ad);
        if (document.activeElement !== $('uni-date')) $('uni-date').value = local.toISOString().slice(0, 10);
        $('uni-when').textContent = (bs ? bs.day + ' ' + C.MONTHS[bs.month - 1] + ' ' + bs.year + ' BS, ' : '') + local.toISOString().slice(11, 16) + ' Nepal time';
        showInfo();
    }

    // ---- Time and the frame loop ----

    var frame = 0, last = 0, shown = 0, tracedAt = null;

    function wake() { if (!frame && width) frame = requestAnimationFrame(tick); }

    function setTime(ts) {
        now = Math.min(LAST, Math.max(FIRST, ts));
        place(now);
        showPositions();
        wake();
        if (!playing) listeners.forEach(function (f) { f(now); });
    }

    function setPlaying(on) {
        playing = on;
        $('uni-play').textContent = on ? 'Pause' : 'Play';
        last = 0;
        wake();
        if (!on) listeners.forEach(function (f) { f(now); });
    }

    function tick(time) {
        frame = 0;
        if (!width) return;
        if (tracedAt === null || Math.abs(now - tracedAt) > 100 * 365 * DAY) {
            tracedAt = now;
            tracePlanets(now);
        }
        if (playing) {
            if (last) now += Math.min(time - last, 100) * Number($('uni-speed').value);
            last = time;
            if (now >= LAST) { now = LAST; setPlaying(false); }
            place(now);
            if (time - shown > 250 || !playing) { shown = time; showPositions(); }
        }
        if (flight) {
            var t = Math.min(1, Math.max(0, (time - flight.start) / 1400)), ease = t * t * (3 - 2 * t);
            view = flight.from * Math.pow(flight.to / flight.from, ease);
            shift = mul(flight.shift, (1 - ease) * Math.min(1, view / flight.from));
            if (flight.turn || flight.tip) {
                yaw = flight.yaw + flight.turn * ease;
                pitch = flight.pitch + flight.tip * ease;
            }
            if (t === 1) flight = null;
        }
        draw();
        if (playing || flight) wake();
    }

    // Also runs when the tab is opened or left, because a hidden canvas has no size.
    new ResizeObserver(function () {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        last = 0;
        if (!width) return;
        var ratio = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        fit();
        cancelAnimationFrame(frame);
        tick(performance.now());
    }).observe(canvas);

    // ---- Controls ----

    var pointers = new Map(), moved = 0, spread = 0;

    function pinch() {
        var p = Array.from(pointers.values());
        return Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]);
    }

    function turn(dx, dy) {
        if (flight) flight.turn = flight.tip = 0;
        yaw -= dx * 0.006;
        pitch = Math.min(Math.PI / 2, Math.max(-Math.PI / 2, pitch + dy * 0.006));
        wake();
    }

    canvas.addEventListener('pointerdown', function (event) {
        canvas.setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, [event.clientX, event.clientY]);
        if (pointers.size === 1) moved = 0;
        if (pointers.size === 2) { spread = pinch(); moved = 100; }
    });
    canvas.addEventListener('pointermove', function (event) {
        var from = pointers.get(event.pointerId);
        if (!from) return;
        var dx = event.clientX - from[0], dy = event.clientY - from[1];
        pointers.set(event.pointerId, [event.clientX, event.clientY]);
        moved += Math.abs(dx) + Math.abs(dy);
        if (pointers.size === 1) turn(dx, dy);
        else if (pointers.size === 2) {
            var next = pinch();
            if (next > 0 && spread > 0) zoom(Math.pow(spread / next, 1.6));
            spread = next;
        }
    });
    canvas.addEventListener('pointerup', function (event) {
        if (pointers.delete(event.pointerId) && moved < 6) {
            var box = canvas.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top, best = null, least = Infinity;
            targets.forEach(function (t) {
                var away = Math.hypot(t[1] - x, t[2] - y) - t[3];
                if (away < 22 && away < least) { least = away; best = t[0]; }
            });
            if (best) flyTo(best, comfortable(best));
        }
    });
    canvas.addEventListener('pointercancel', function (event) { pointers.delete(event.pointerId); });
    canvas.addEventListener('wheel', function (event) {
        event.preventDefault();
        var step = event.deltaY * (event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? 400 : 1);
        zoom(Math.exp(Math.max(-240, Math.min(240, step)) * (event.ctrlKey ? 0.01 : 0.0025)));
    }, { passive: false });
    canvas.addEventListener('keydown', function (event) {
        var action = {
            ArrowLeft: function () { turn(-15, 0); }, ArrowRight: function () { turn(15, 0); },
            ArrowUp: function () { turn(0, -15); }, ArrowDown: function () { turn(0, 15); },
            '+': function () { zoom(1 / 1.5); }, '=': function () { zoom(1 / 1.5); }, '-': function () { zoom(1.5); }
        }[event.key];
        if (!action || event.ctrlKey || event.metaKey || event.altKey) return;
        event.preventDefault();
        action();
    });
    $('uni-in').addEventListener('click', function () { zoom(1 / 2); });
    $('uni-out').addEventListener('click', function () { zoom(2); });

    if (stage.requestFullscreen) {
        $('uni-full').addEventListener('click', function () {
            if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen();
        });
        document.addEventListener('fullscreenchange', function () {
            $('uni-full').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
        });
    } else $('uni-full').hidden = true;

    [
        ['Earth and Moon', EARTH, 0.0075], ['Inner planets', SUN, 4.6], ['All planets', SUN, 95], ['Nearby stars', SUN, 45 * LY],
        ['Milky Way', MILKY_WAY, 130000 * LY], ['Nearby galaxies', SUN, 8e6 * LY], ['Whole universe', SUN, EDGE * 2.7]
    ].forEach(function (stop) {
        var button = el('button', 'plain', stop[0]);
        button.type = 'button';
        button.addEventListener('click', function () { flyTo(stop[1], stop[2]); });
        $('uni-stops').append(button);
    });

    [['Solar system', BODIES], ['Comet and spacecraft', [HALLEY].concat(CRAFT)], ['Stars', STARS.filter(function (s) { return s.name; })], ['Galaxies', GALAXIES]].forEach(function (group) {
        var list = el('optgroup');
        list.label = group[0];
        group[1].forEach(function (o) { list.append(new Option(o.name, o.name)); });
        $('uni-goto').append(list);
    });
    $('uni-goto').addEventListener('change', function () {
        var name = this.value;
        var object = find(name);
        flyTo(object, comfortable(object));
    });
    function find(name) { return BODIES.concat([HALLEY], CRAFT, STARS, GALAXIES).find(function (o) { return o.name === name; }); }

    [['orbits', 'Orbits'], ['belts', 'Asteroid belts'], ['rashi', 'Rashi ring'], ['names', 'Names']].forEach(function (x) {
        var node = el('label'), box = el('input');
        box.type = 'checkbox'; box.checked = show[x[0]]; box.id = 'uni-show-' + x[0];
        box.addEventListener('change', function () {
            show[x[0]] = box.checked;
            if (x[0] === 'rashi' && box.checked && (view > 120 || view < .5)) flyTo(SUN, 6); // the ring needs the planets in view
            wake();
        });
        node.append(box, ' ' + x[1]);
        $('uni-show').append(node);
    });

    $('uni-play').addEventListener('click', function () { setPlaying(!playing); });
    $('uni-now').addEventListener('click', function () { setPlaying(false); setTime(Date.now()); });
    $('uni-date').addEventListener('change', function () {
        var day = Date.parse(this.value + 'T00:00:00Z');
        if (!(day >= FIRST && day <= LAST)) return;
        var local = now + C.NEPAL_OFFSET;
        setTime(day + (local - Math.floor(local / DAY) * DAY) - C.NEPAL_OFFSET); // keeps the time of day
    });

    traceMoon(now);
    setTime(now);

    // Used by universe-sky.js.
    window.Universe = {
        stars: STARS, LY: LY, EDGE: EDGE, time: function () { return now; }, setTime: function (ts) { setPlaying(false); setTime(ts); }, onTime: function (f) { listeners.push(f); },
        fly: function (name, distance) { var o = find(name); flyTo(o, distance || comfortable(o)); }, lift: function (px) { lift = Math.min(px, height * .7); fit(); wake(); }, rashiRing: function (on) { show.rashi = $('uni-show-rashi').checked = on; wake(); }, state: function () { return { target: target.name, view: view, show: show, halley: size(HALLEY.pos), voyager: size(CRAFT[0].pos) }; }
    };
})();
