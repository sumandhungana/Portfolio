/* Universe: the guided tour, tonight's sky from a chosen place, and coming events. Calculations are in sky-guide.js. */
(function () {
    'use strict';

    var U = window.Universe, S = window.SkyGuide, C = window.NepaliCalendar, UI = window.PatroUI, el = UI.el, svg = UI.svg, KEY = 'universe-place', HOUR = 3600000;
    var $ = function (id) { return document.getElementById(id); };
    var COLOR = { Sun: '#ffd27a', Moon: '#f3efe2', Mercury: '#cfc6ba', Venus: '#fff0c4', Mars: '#ff8f66', Jupiter: '#ffe3b8', Saturn: '#f0d58c' }, NE = { Moon: 'चन्द्रमा', Mercury: 'बुध', Venus: 'शुक्र', Mars: 'मङ्गल', Jupiter: 'बृहस्पति', Saturn: 'शनि' };
    var PLACES = [['Kathmandu', 27.717, 85.324, 1300, 'Asia/Kathmandu'], ['Pokhara', 28.21, 83.986, 820, 'Asia/Kathmandu'], ['Biratnagar', 26.455, 87.27, 80, 'Asia/Kathmandu'], ['Janakpur', 26.729, 85.926, 75, 'Asia/Kathmandu'], ['Nepalgunj', 28.05, 81.617, 150, 'Asia/Kathmandu'], ['Dhangadhi', 28.694, 80.594, 180, 'Asia/Kathmandu'], ['Jumla', 29.275, 82.184, 2500, 'Asia/Kathmandu'],
        ['Delhi', 28.614, 77.209, 215, 'Asia/Kolkata'], ['Doha', 25.285, 51.531, 10, 'Asia/Qatar'], ['Dubai', 25.205, 55.271, 5, 'Asia/Dubai'], ['Kuala Lumpur', 3.139, 101.687, 60, 'Asia/Kuala_Lumpur'], ['Seoul', 37.567, 126.978, 40, 'Asia/Seoul'], ['Tokyo', 35.677, 139.65, 40, 'Asia/Tokyo'], ['Sydney', -33.869, 151.209, 50, 'Australia/Sydney'], ['London', 51.507, -.128, 20, 'Europe/London'], ['New York', 40.713, -74.006, 10, 'America/New_York']
    ].map(function (p) { return { name: p[0], lat: p[1], lon: p[2], height: p[3], zone: p[4] }; });
    var place = PLACES[0], ready = false;
    try { place = PLACES.find(function (p) { return p.name === localStorage.getItem(KEY); }) || place; } catch (error) { /* Kathmandu */ }

    // ---- Words ----

    function local(ts) { return new Date(ts + S.offset(place.zone, ts) * 60000); }
    function clock(ts) { var d = local(ts), h = d.getUTCHours(); return (h % 12 || 12) + ':' + String(d.getUTCMinutes()).padStart(2, '0') + (h < 12 ? ' am' : ' pm'); }
    function day(ts) { var d = local(ts), ad = { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }, bs = C.toBS(ad); return UI.formatAD(ad) + (bs ? ', ' + UI.formatBS(bs) + ' BS' : ''); }
    function height(alt) { return alt > 65 ? 'almost overhead' : alt > 35 ? 'high' : alt > 18 ? 'halfway up' : 'low'; }
    function toward(az) { var c = S.compass(az); return c[0] + ' ' + c[1]; }

    // ---- Tonight ----

    var tonight = null;
    /** When the Moon is up during this night. */
    function moonTimes() {
        var up = S.spot('Moon', tonight.set, S.observer(place)).alt > 0, n = tonight, rises = n.moonrise > n.set && n.moonrise < n.rise, sets = n.moonset > n.set && n.moonset < n.rise;
        return rises && sets ? (n.moonrise < n.moonset ? ' Up from ' + clock(n.moonrise) + ' until ' + clock(n.moonset) + '.' : ' Up until ' + clock(n.moonset) + ', and again from ' + clock(n.moonrise) + '.') : rises ? ' Rises at ' + clock(n.moonrise) + '.' : sets ? ' Up from nightfall until ' + clock(n.moonset) + '.' : up ? ' Up all night.' : ' Not up during the night.';
    }
    function showNight() {
        tonight = S.night(U.time(), place);
        var box = $('sky-planets');
        box.replaceChildren();
        if (!tonight) { $('sky-night').textContent = 'The Sun does not set or rise there on this date.'; $('sky-chart').replaceChildren(); return; }
        $('sky-night').textContent = 'The night of ' + day(tonight.set) + ' in ' + place.name + '. Sunset ' + clock(tonight.set) + ', fully dark from about ' + clock(tonight.dark) + ', sunrise ' + clock(tonight.rise) + '.';
        var line = function (name, text, dot) { var row = el('div'), dt = el('dt'), mark = el('span', 'sky-dot'); mark.style.background = dot; dt.append(mark, name + ' ', el('span', '', NE[name], 'ne')); row.append(dt, el('dd', '', text)); box.append(row); };
        var moon = tonight.phase;
        line('Moon', moon.name + ', ' + Math.round(moon.lit * 100) + '% lit.' + moonTimes(), COLOR.Moon);
        tonight.planets.forEach(function (p) {
            var text = 'Not visible. It is too close to the Sun.';
            if (p.seen) {
                var at = height(p.best.alt) + ' in the ' + toward(p.best.az);
                if (p.best.alt > 65) at = 'almost overhead';
                text = { 'all night': 'Up all night', evening: 'From nightfall until ' + clock(p.to), 'before dawn': 'From ' + clock(p.from) + ' until dawn', late: 'From ' + clock(p.from) + ' until ' + clock(p.to) }[p.when] + '. Best at ' + clock(p.best.ts) + ', ' + at + '. ' + (p.mag < -3 ? 'Brighter than any star.' : p.mag < 0 ? 'Very bright.' : p.mag < 1.5 ? 'As bright as the brightest stars.' : 'Fainter, so find a dark place.');
            }
            line(p.body, text, COLOR[p.body]);
        });
        drawSky();
    }

    /** The whole sky as a circle: the horizon is the rim and the point overhead is the centre. */
    function drawSky() {
        if (!tonight) return;
        var when = $('sky-when').value, ts = when === 'now' ? U.time() : when === 'midnight' ? (tonight.set + tonight.rise) / 2 : when === 'dawn' ? tonight.rise - 75 * 60000 : tonight.dark, obs = S.observer(place), chart = $('sky-chart'), R = 170, parts = [];
        var at = function (s) { var r = (90 - Math.max(0, s.alt)) / 90 * R, a = s.az * Math.PI / 180; return [200 - r * Math.sin(a), 200 - r * Math.cos(a)]; }; // east is on the left, as when looking up
        var sun = S.spot('Sun', ts, obs).alt, light = sun > -1;
        parts.push(svg('circle', { cx: 200, cy: 200, r: R, fill: light ? '#4f83b8' : sun > -12 ? '#1c3157' : '#0a1122', stroke: '#5f8479', 'stroke-width': 2 }));
        [30, 60].forEach(function (alt) { parts.push(svg('circle', { cx: 200, cy: 200, r: (90 - alt) / 90 * R, fill: 'none', stroke: 'rgba(255,255,255,.16)' })); });
        [['N उ', 200, 20], ['E पू', 16, 205], ['S द', 200, 392], ['W प', 384, 205]].forEach(function (d) { parts.push(svg('text', { x: d[1], y: d[2], 'class': 'sky-side' }, d[0])); });
        var used = [], tag = function (text, p, color, strong) {
            var left = p[0] > 300, w = text.length * 7 + 8, box = [left ? p[0] - w : p[0], p[1] - 8, left ? p[0] : p[0] + w, p[1] + 8];
            if (!strong && used.some(function (b) { return box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1]; })) return;
            used.push(box); parts.push(svg('text', { x: p[0] + (left ? -8 : 8), y: p[1] + 4, 'text-anchor': left ? 'end' : 'start', fill: color, 'class': strong ? 'sky-name strong' : 'sky-name' }, text));
        };
        var seen = [];
        S.EYE.concat('Moon').concat(light ? ['Sun'] : []).forEach(function (b) {
            var s = S.spot(b, ts, obs);
            if (s.alt < 0) return;
            var p = at(s);
            seen.push(b + ' in the ' + S.compass(s.az)[0]);
            parts.push(svg('circle', { cx: p[0], cy: p[1], r: b === 'Moon' || b === 'Sun' ? 8 : b === 'Venus' || b === 'Jupiter' ? 5 : 4, fill: COLOR[b] }));
            tag(b, p, '#ffffff', true);
        });
        if (!light) U.stars.forEach(function (star) {
            var s = S.starSpot(star.ra, star.dec, ts, obs);
            if (s.alt < 2) return;
            var p = at(s);
            parts.push(svg('circle', { cx: p[0], cy: p[1], r: star.name ? 2 : 1.6, fill: star.color }));
            if (star.name && ["Barnard's Star", 'Epsilon Eridani', 'Tau Ceti'].indexOf(star.name) < 0) tag(star.name, p, '#b9c6de', false);
        });
        chart.replaceChildren.apply(chart, parts);
        chart.setAttribute('aria-label', 'The sky over ' + place.name + ' at ' + clock(ts) + '. ' + (seen.length ? 'Up now: ' + seen.join(', ') + '.' : 'No bright planet and no Moon is up.'));
        $('sky-moment').textContent = clock(ts) + ', ' + day(ts) + '.' + (light ? ' The Sun is up, so stars are hidden.' : '');
    }

    // ---- Coming events ----

    var list = [], all = false, listedFrom = 0;
    function findEvents() { listedFrom = U.time(); list = S.events(listedFrom, place); showEvents(); }
    function showEvents() {
        var kind = $('event-kind').value, chosen = list.filter(function (e) { return kind === 'all' || (kind === 'eclipse' ? e.kind === 'solar' || e.kind === 'lunar' : kind === 'planet' ? e.kind === 'planet' || e.kind === 'meeting' : e.kind === kind); }), box = $('event-list');
        box.replaceChildren.apply(box, chosen.slice(0, all ? chosen.length : 8).map(function (e) {
            var item = el('li', e.seen ? 'seen' : ''), go = el('button', 'plain', 'Show on the map');
            go.type = 'button'; go.setAttribute('aria-label', 'Show on the map: ' + e.title);
            go.addEventListener('click', function () {
                endTour(); U.setTime(e.ts);
                if (e.kind === 'solar' || e.kind === 'lunar' || e.kind === 'moon') U.fly('Earth', .0075); else if (e.kind === 'season') U.fly('Sun', 3.2); else if (e.kind === 'meteors') U.fly('Earth'); else U.fly('Sun', ['Jupiter', 'Saturn'].some(function (b) { return e.bodies.indexOf(b) >= 0; }) ? 26 : 4.6);
                $('uni-stage').scrollIntoView({ block: 'center' });
            });
            var date = el('p', 'meta', day(e.ts) + (e.kind === 'meteors' ? '' : ', ' + clock(e.ts)));
            item.append(el('strong', '', e.title), date, el('p', '', e.text));
            if (e.kind === 'solar' && e.seen) item.append(el('p', 'form-error', 'Never look at the Sun without certified eclipse glasses. Sunglasses, X-ray film and water bowls are not safe.'));
            item.append(go);
            return item;
        }));
        if (!chosen.length) box.append(el('li', '', 'Nothing of this kind is coming up.'));
        $('event-more').hidden = chosen.length <= 8; $('event-more').textContent = all ? 'Show fewer' : 'Show all ' + chosen.length;
    }

    // ---- The tour. Each stop: title, object, size of the view, text. ----

    var LY = U.LY, STOPS = [
        ['Home', 'Earth', .0006, 'This is the Earth, 12,742 km across. An aeroplane needs about two days to fly around it. Light could circle it seven times in one second.'],
        ['The Moon', 'Earth', .0075, 'The Moon is about 384,400 km away, and 30 Earths would fit in between. It is the farthest place people have walked. Our tithi come from its angle to the Sun.'],
        ['The Sun and its near planets', 'Sun', 4.6, 'The Sun is so far away that its light takes a little over eight minutes to reach us. Mercury, Venus, Earth and Mars are small worlds of rock.'],
        ['Jupiter', 'Jupiter', .004, 'Jupiter, or Brihaspati, is the giant. More than 1,300 Earths would fit inside. Galileo saw these four moons in 1610, and they showed that not everything goes around the Earth.'],
        ['Saturn', 'Saturn', .0028, 'Saturn, or Shani, takes more than 29 years to go around the Sun once. That slow walk is why Sade Sati lasts seven and a half years. Its rings are mostly ice.'],
        ['The edge of the planets', 'Sun', 95, 'Beyond Neptune lies the Kuiper belt, with Pluto and many small icy worlds. Sunlight needs more than four hours to come this far.'],
        ['The farthest spacecraft', 'Sun', 420, 'Voyager 1 left the Earth in 1977. It is the farthest thing people have made, and its radio signal takes about a day to reach us.'],
        ['The nearest stars', 'Sun', 45 * LY, 'Now one step is measured in light years. Even Alpha Centauri, the nearest, is more than four years away at the speed of light. Here are Arcturus, which is Swati, and Vega, which is Abhijit.'],
        ['The Milky Way', 'Milky Way', 130000 * LY, 'All the stars you can see with your eyes belong to this one galaxy. It has at least 100 billion stars, and its soft band across the night sky is called Akash Ganga.'],
        ['Our neighbours', 'Sun', 8e6 * LY, 'Andromeda is 2.5 million light years away. The light you see from it tonight left before modern humans existed.'],
        ['Clusters of galaxies', 'Sun', 9e8 * LY, 'Galaxies gather in clusters, such as Virgo and Coma. Each dot and smudge here holds billions of stars.'],
        ['Everything we can see', 'Sun', U.EDGE * 2.7, 'This is the edge of the observable universe, 46.5 billion light years away in every direction. It is not the end of everything, only the end of what light has had time to show us.'],
        ['Back home', 'Earth', .0006, 'And this is still the only place we know with rivers, songs and someone to wonder about it all.']
    ], stop = -1, timer = 0;

    function visit(i) {
        clearTimeout(timer);
        stop = i;
        var s = STOPS[i];
        $('tour').hidden = false; $('uni-stage').classList.add('touring');
        $('tour-title').textContent = (i + 1) + ' of ' + STOPS.length + '. ' + s[0];
        $('tour-text').textContent = s[3];
        $('tour-back').disabled = !i;
        $('tour-next').textContent = i === STOPS.length - 1 ? 'Finish' : 'Next';
        makeRoom(); U.fly(s[1], s[2]);
        if ($('tour-auto').getAttribute('aria-pressed') === 'true') timer = setTimeout(function () { if (i < STOPS.length - 1) visit(i + 1); else auto(false); }, 11000);
    }
    function auto(on) { clearTimeout(timer); $('tour-auto').setAttribute('aria-pressed', String(on)); $('tour-auto').textContent = on ? 'Stop playing' : 'Play'; if (on && stop >= 0) visit(stop === STOPS.length - 1 ? 0 : stop); }
    /** Keeps the picture above the words. */
    function makeRoom() { U.lift(stop < 0 ? 0 : $('uni-stage').getBoundingClientRect().bottom - $('tour').getBoundingClientRect().top); }
    new ResizeObserver(makeRoom).observe($('tour'));
    function endTour() { clearTimeout(timer); if (stop < 0) return; stop = -1; auto(false); $('tour').hidden = true; $('uni-stage').classList.remove('touring'); makeRoom(); }

    $('tour-start').addEventListener('click', function () { visit(0); $('uni-stage').scrollIntoView({ block: 'center' }); $('tour-next').focus({ preventScroll: true }); });
    $('tour-next').addEventListener('click', function () { if (stop === STOPS.length - 1) { endTour(); $('tour-start').focus({ preventScroll: true }); } else visit(stop + 1); });
    $('tour-back').addEventListener('click', function () { if (stop > 0) visit(stop - 1); });
    $('tour-auto').addEventListener('click', function () { auto($('tour-auto').getAttribute('aria-pressed') !== 'true'); });
    $('tour-end').addEventListener('click', function () { endTour(); $('tour-start').focus({ preventScroll: true }); });
    $('uni-goto').addEventListener('change', endTour);
    $('uni-stops').addEventListener('click', function (event) { if (event.target.closest('button')) endTour(); });

    // ---- Start. The work is done when the section is first opened. ----

    PLACES.forEach(function (p) { $('sky-place').append(new Option(p.name, p.name)); });
    $('sky-place').value = place.name;
    $('sky-place').addEventListener('change', function () {
        place = PLACES.find(function (p) { return p.name === $('sky-place').value; });
        try { localStorage.setItem(KEY, place.name); } catch (error) { /* the place is not remembered */ }
        showNight(); findEvents();
    });
    $('sky-when').addEventListener('change', drawSky);
    $('event-kind').addEventListener('change', function () { all = false; showEvents(); });
    $('event-more').addEventListener('click', function () { all = !all; showEvents(); });
    var late = 0;
    U.onTime(function (ts) { if (!ready) return; clearTimeout(late); late = setTimeout(function () { showNight(); if (Math.abs(ts - listedFrom) > 400 * 24 * HOUR || ts < listedFrom - 24 * HOUR) findEvents(); }, 200); });
    function open() {
        if ($('universe').hidden) { endTour(); return; }
        if (ready) return;
        ready = true;
        showNight(); setTimeout(findEvents, 30);
    }
    window.addEventListener('hashchange', open);
    open();
    window.UniverseTour = { stops: STOPS };
})();
