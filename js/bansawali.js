/*
 * Bansawali: a family tree from the oldest known ancestor down, kept in this browser only.
 * Each person has one parent in the tree, except the first. Spouses are written on the person's own row.
 * Trees and backups from older versions have fewer fields and still open. Kinship words come from kinship.js.
 */
(function () {
    'use strict';

    var C = window.NepaliCalendar, UI = window.PatroUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };

    var KEY = 'bansawali', COPY = 'bansawali-backup', MAX_PEOPLE = 5000;
    var FAMILY = [['thar', 'Thar थर'], ['gotra', 'Gotra गोत्र'], ['kul', 'Kul devta कुल देवता'], ['thalo', 'Mul thalo मूल थलो']];
    var LENGTH = { name: 100, spouse: 200, place: 100, note: 300 };

    var tree = { family: {}, people: [] };
    var undo = [], last = '', closed = new Set(), view = 'list';
    var editing = null; // { person } to edit, { parent } to add a child, {} to add the first or an earlier ancestor

    // ---- Data ----

    function text(value, length) { return typeof value === 'string' ? value.trim().slice(0, length) : ''; }
    function year(value) { return Number.isInteger(value) && value > 0 && value <= thisYear() ? value : null; }
    function whole(value, top) { return Number.isInteger(value) && value > 0 && value <= top ? value : null; }
    function thisYear() { return C.toBS(C.todayAD()).year; }

    function root() { return tree.people.find(function (p) { return p.parent === null; }); }
    function childrenOf(id) { return tree.people.filter(function (p) { return p.parent === id; }); }

    function withDescendants(person) {
        var found = [person];
        for (var i = 0; i < found.length; i++) found = found.concat(childrenOf(found[i].id));
        return found;
    }

    /** A clean copy of saved data, or null if it is not one whole family tree. */
    function parse(json) {
        var data, family = {}, ids = new Set();
        try { data = JSON.parse(json); } catch (error) { return null; }
        if (!data || !Array.isArray(data.people) || data.people.length > MAX_PEOPLE) return null;
        FAMILY.forEach(function (field) { family[field[0]] = text((data.family || {})[field[0]], 100); });
        var people = [];
        for (var i = 0; i < data.people.length; i++) {
            var p = data.people[i];
            if (!p || !Number.isSafeInteger(p.id) || ids.has(p.id) || !text(p.name, LENGTH.name)) return null;
            ids.add(p.id);
            people.push({
                id: p.id, parent: p.parent === undefined ? null : p.parent, name: text(p.name, LENGTH.name), spouse: text(p.spouse, LENGTH.spouse),
                born: year(p.born), died: year(p.died), note: text(p.note, LENGTH.note),
                sex: p.sex === 'm' || p.sex === 'f' ? p.sex : '', place: text(p.place, LENGTH.place), dead: p.dead === true,
                bornMonth: whole(p.bornMonth, 12), bornDay: whole(p.bornDay, 32), diedMonth: whole(p.diedMonth, 12), diedDay: whole(p.diedDay, 32)
            });
        }
        // Everyone must be reachable from a single first ancestor. This also rules out loops.
        var byParent = new Map();
        people.forEach(function (p) { byParent.set(p.parent, (byParent.get(p.parent) || []).concat(p)); });
        var reached = (byParent.get(null) || []).slice();
        if (people.length && reached.length !== 1) return null;
        for (var k = 0; k < reached.length; k++) (byParent.get(reached[k].id) || []).forEach(function (p) { reached.push(p); });
        return reached.length === people.length ? { family: family, people: people, me: ids.has(data.me) ? data.me : null } : null;
    }

    function load() {
        var saved = null;
        try { saved = localStorage.getItem(KEY); } catch (error) { /* storage is blocked, save() reports it */ }
        tree = saved && parse(saved) || { family: {}, people: [], me: null };
        last = JSON.stringify(tree); undo = [];
    }

    /** Saves the tree. Changes to people can be undone, and are counted until the next backup. */
    function save(message, quietly) {
        var now = JSON.stringify(tree);
        if (now !== last && !quietly) { undo.push(last); if (undo.length > 30) undo.shift(); note(1); }
        last = now;
        $('ban-undo').disabled = !undo.length;
        try {
            localStorage.setItem(KEY, now);
            say(message || '');
        } catch (error) {
            say('This browser could not save the change. Download a backup before you close the page.');
        }
    }

    function copies() { try { return JSON.parse(localStorage.getItem(COPY)) || { changes: 0 }; } catch (error) { return { changes: 0 }; } }
    /** Adds to the changes since the last backup. 0 means that a backup was just made. */
    function note(change) {
        var c = copies();
        c.changes = change ? c.changes + change : 0;
        try { localStorage.setItem(COPY, JSON.stringify(c)); } catch (error) { /* save() reports blocked storage */ }
        remind(c);
    }
    function remind(c) { $('ban-remind').textContent = c.changes >= 10 && tree.people.length ? c.changes + ' changes since your last backup. Clearing the browser would lose them, so download one now.' : ''; }

    function say(message) { $('ban-status').textContent = message; }

    // ---- Tree ----

    function passed(p) { return !!(p.dead || p.died || p.diedMonth); }

    function years(p) {
        if (p.dead && !p.died) return (p.born ? 'born ' + p.born + ' BS, ' : '') + 'passed away';
        if (p.born && p.died) return p.born + ' to ' + p.died + ' BS';
        return p.born ? 'born ' + p.born + ' BS' : p.died ? 'died ' + p.died + ' BS' : '';
    }

    function button(label, about, action) {
        var node = el('button', 'plain', label);
        node.type = 'button';
        node.setAttribute('aria-label', label + ', ' + about);
        node.addEventListener('click', action);
        return node;
    }

    function kin(p) { return tree.me && p.id !== tree.me && map ? window.Kinship.relation(tree.people, tree.me, p.id, map) : null; }
    var map = null; // people by id, made again at every render

    function branch(person, generation, byParent) {
        var item = el('li'), row = el('div', 'person'), who = el('div', 'who'), actions = el('div', 'person-actions');
        var name = el('strong', '', person.name), badge = el('span', 'badge', C.digits(generation), 'ne');
        badge.title = 'Generation ' + generation;
        who.append(name);
        if (person.spouse) who.append(el('span', 'spouse', 'married to ' + person.spouse));
        var tie = kin(person);
        if (person.id === tree.me) who.append(el('span', 'tie', 'You'));
        else if (tie) { var tag = el('span', 'tie', 'your ' + tie.en + ' '); tag.append(el('span', '', tie.ne, 'ne')); who.append(tag); }
        [years(person), person.place, person.note].filter(Boolean).forEach(function (line) { who.append(el('small', '', line)); });
        actions.append(
            button('About', person.name, function () { openAbout(person); }),
            button('Add child', person.name, function () { openForm({ parent: person }); }),
            button('Edit', person.name, function () { openForm({ person: person }); }));
        row.dataset.id = person.id;
        var portrait = window.PatroArt.small(person.sex === 'f' ? 'woman' : person.sex === 'm' ? 'man' : 'anyone');
        portrait.setAttribute('class', 'portrait' + (passed(person) ? ' passed' : ''));
        row.append(badge, portrait, who, actions);
        item.append(row);
        var children = byParent.get(person.id) || [];
        if (children.length) {
            var list = el('ul'), shut = closed.has(person.id), fold = el('button', 'plain fold');
            fold.type = 'button';
            var label = function () { fold.textContent = list.hidden ? '+ ' + plural(children.length, 'child', 'children') : '−'; fold.setAttribute('aria-expanded', String(!list.hidden)); fold.setAttribute('aria-label', (list.hidden ? 'Show' : 'Hide') + ' the children of ' + person.name); };
            list.hidden = shut; label();
            fold.addEventListener('click', function () { list.hidden = !list.hidden; if (list.hidden) closed.add(person.id); else closed.delete(person.id); label(); });
            who.append(fold);
            children.forEach(function (child) { list.append(branch(child, generation + 1, byParent)); });
            item.append(list);
        }
        return item;
    }

    function depth(byParent) {
        var level = [root()], count = 0;
        while (level.length) {
            count++;
            level = level.reduce(function (next, p) { return next.concat(byParent.get(p.id) || []); }, []);
        }
        return count;
    }

    function groups() { var by = new Map(); tree.people.forEach(function (p) { by.set(p.parent, (by.get(p.parent) || []).concat(p)); }); return by; }

    function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

    function renderHeading() {
        $('ban-title').textContent = (tree.family.thar ? tree.family.thar + ' ' : '') + 'Bansawali';
        $('ban-facts').replaceChildren.apply($('ban-facts'), FAMILY.filter(function (f) { return tree.family[f[0]]; }).map(function (f) {
            var row = el('div');
            row.append(el('dt', '', f[1]), el('dd', '', tree.family[f[0]]));
            return row;
        }));
    }

    function render() {
        var first = root(), byParent = new Map();
        tree.people.forEach(function (p) {
            if (!byParent.has(p.parent)) byParent.set(p.parent, []);
            byParent.get(p.parent).push(p);
        });
        map = window.Kinship.index(tree.people);
        renderHeading(); remind(copies());
        $('ban-empty').hidden = !!first;
        $('ban-full').hidden = !first;
        $('ban-tree').replaceChildren();
        if (!first) return;
        $('ban-count').textContent = plural(depth(byParent), 'generation', 'generations') + ', ' + plural(tree.people.length, 'person', 'people') + ' and their spouses';
        $('ban-tree').append(branch(first, 1, byParent));
        renderComing(); fillPairs(); renderChart(byParent); renderFacts(byParent); find();
    }

    function focusPerson(id) {
        var row = $('ban-tree').querySelector('[data-id="' + id + '"]');
        if (row && row.offsetParent) row.querySelector('.person-actions button:last-child').focus();
        else if (!root()) $('ban-first').focus();
    }

    /** Opens the branches above a person, and brings the row into view. */
    function show(id) {
        window.Kinship.line(map, id).slice(1).forEach(function (p) { closed.delete(p.id); });
        setView('list'); render();
        var row = $('ban-tree').querySelector('[data-id="' + id + '"]');
        row.classList.add('found');
        row.scrollIntoView({ block: 'center' });
        row.querySelector('.person-actions button').focus({ preventScroll: true });
    }

    // ---- Search ----

    function plain(t) { return t.toLowerCase().normalize('NFC'); }
    function find() {
        var q = plain($('ban-search').value.trim()), box = $('ban-found');
        box.replaceChildren();
        if (!q) return;
        var hits = tree.people.filter(function (p) { return plain([p.name, p.spouse, p.place, p.note].join(' ')).indexOf(q) >= 0; });
        box.append(el('p', 'meta', hits.length ? plural(hits.length, 'person', 'people') + ' found' + (hits.length > 20 ? ', the first 20 are shown' : '') + '.' : 'Nobody found.'));
        hits.slice(0, 20).forEach(function (p) { var b = button(label(p), 'show in the tree', function () { $('ban-search').value = ''; show(p.id); }); box.append(b); });
    }
    /** A name that tells two people of the same name apart. */
    function label(p) { var up = map.get(p.parent); return p.name + (up ? ', child of ' + up.p.name : ''); }

    // ---- Dates to remember ----

    var MONTH = C.MONTHS, tithis = new Map();

    /** For someone whose full date of death is known: the tithi, the next yearly shraddha and the day in Sorha Shraddha. */
    function shraddha(p) {
        if (!p.died || !p.diedMonth || !p.diedDay) return null;
        var today = C.todayAD(), key = [p.died, p.diedMonth, p.diedDay, today.year, today.month, today.day].join('-');
        if (tithis.has(key)) return tithis.get(key);
        var ad = C.toAD({ year: p.died, month: p.diedMonth, day: p.diedDay }), out = null;
        if (ad) {
            var t = window.PujaGuide.tithiOf(ad);
            out = { tithi: t.tithi, yearly: window.PujaGuide.next(['', t.rashi, t.index, 'afternoon'], today), sorha: window.PujaGuide.next(['', 4, t.index % 15 + 15, 'afternoon'], today) };
        }
        tithis.set(key, out);
        return out;
    }

    /** The next birthday by the Nepali date: { ad, days, age }. */
    function birthday(p) {
        if (!p.bornMonth || !p.bornDay || passed(p)) return null;
        var today = C.todayAD(), now = C.toBS(today), at = function (d) { return Date.UTC(d.year, d.month - 1, d.day); };
        for (var y = now.year; y <= now.year + 1; y++) {
            var days = C.daysInMonth(y, p.bornMonth), ad = days && C.toAD({ year: y, month: p.bornMonth, day: Math.min(p.bornDay, days) });
            if (ad && at(ad) >= at(today)) return { ad: ad, days: Math.round((at(ad) - at(today)) / 86400000), age: p.born ? y - p.born : null };
        }
        return null;
    }
    function when(d) { var bs = C.toBS(d.ad); return UI.formatAD(d.ad) + (bs ? ', ' + UI.formatBS(bs) + ' BS' : '') + (d.days ? ' (in ' + plural(d.days, 'day', 'days') + ')' : ' (today)'); }

    function renderComing() {
        var list = [], box = $('ban-coming');
        tree.people.forEach(function (p) {
            var b = birthday(p), s = passed(p) ? shraddha(p) : null;
            if (b && b.days <= 60) list.push([b.days, p.name + ', birthday' + (b.age ? ' (' + b.age + ')' : '') + ': ' + when(b)]);
            if (s && s.yearly && s.yearly.days <= 60) list.push([s.yearly.days, p.name + ', yearly shraddha: ' + when(s.yearly)]);
        });
        list.sort(function (a, b) { return a[0] - b[0]; });
        box.hidden = !list.length;
        box.querySelector('ul').replaceChildren.apply(box.querySelector('ul'), list.slice(0, 8).map(function (x) { return el('li', '', x[1]); }));
    }

    function renderFacts(byParent) {
        var P = tree.people, men = P.filter(function (p) { return p.sex === 'm'; }).length, women = P.filter(function (p) { return p.sex === 'f'; }).length, lives = P.filter(function (p) { return p.born && p.died; }), out = [];
        var most = P.reduce(function (best, p) { return (byParent.get(p.id) || []).length > (byParent.get(best.id) || []).length ? p : best; }, P[0]), many = (byParent.get(most.id) || []).length, old = lives.reduce(function (best, p) { return !best || p.died - p.born > best.died - best.born ? p : best; }, null), early = P.filter(function (p) { return p.born; }).sort(function (a, b) { return a.born - b.born; })[0];
        if (men || women) out.push(plural(men, 'man', 'men') + ' and ' + plural(women, 'woman', 'women') + (men + women < P.length ? ', ' + (P.length - men - women) + ' not marked' : ''));
        if (many > 1) out.push('Largest family: ' + most.name + ', ' + many + ' children');
        if (early) out.push('Earliest year of birth: ' + early.born + ' BS, ' + early.name);
        if (old) out.push('Longest life with known years: ' + old.name + ', about ' + (old.died - old.born) + ' years');
        $('ban-numbers').replaceChildren.apply($('ban-numbers'), out.map(function (t) { return el('li', '', t); }));
    }

    // ---- About one person ----

    var about = null;
    function openAbout(p) {
        about = p;
        var up = window.Kinship.line(map, p.id), s = passed(p) ? shraddha(p) : null, b = birthday(p), kids = childrenOf(p.id), tie = kin(p), body = $('about-body'), rows = [], three = el('dl', 'reading-lines');
        var row = function (name, value) { if (value) { var line = el('div'); line.append(el('dt', '', name), el('dd', '', value)); rows.push(line); } };
        $('about-title').textContent = p.name;
        if (tie) row('To you', tie.en + (tie.ne ? ' ' + tie.ne : ''));
        row('Married to', p.spouse); row('Years', years(p)); row('Place', p.place);
        row('Children', kids.map(function (k) { return k.name; }).join(', '));
        if (b) row('Next birthday', when(b));
        if (s) {
            row('Tithi of death', s.tithi.paksha + ' ' + s.tithi.name + ' ' + s.tithi.pakshaNe + ' ' + s.tithi.nameNe);
            if (s.yearly) row('Next shraddha', when(s.yearly));
            if (s.sorha) row('In Sorha Shraddha', when(s.sorha));
        }
        rows.forEach(function (r) { three.append(r); });
        body.replaceChildren(three, el('h4', '', 'Three generations तीन पुस्ता'));
        var list = el('ol');
        threeOf(up).forEach(function (t) { list.append(el('li', '', t)); });
        if (list.children.length) body.append(list, el('p', 'meta', 'Needed for a sankalpa, shraddha and many official forms.')); else body.append(el('p', 'meta', 'Nobody is recorded above this person yet.'));
        if (up.length > 1) body.append(el('h4', '', 'Line from the first ancestor'), el('p', '', up.slice().reverse().map(function (x) { return x.name; }).join(' → ')));
        if (s) body.append(el('p', 'meta', 'The tithi is taken at noon on the day of death, as the hour is not recorded. It can be off by one, so confirm it with your priest.'));
        $('about-me').textContent = tree.me === p.id ? 'This is not me' : 'This is me';
        $('about-copy').textContent = 'Copy three generations'; $('about-copy').hidden = up.length < 2;
        $('about-dialog').showModal();
    }
    function threeOf(up) {
        var word = [['Father बुबा', 'Mother आमा', 'Parent'], ['Grandfather हजुरबुबा', 'Grandmother हजुरआमा', 'Grandparent'], ['Great-grandfather जिजुबुबा', 'Great-grandmother जिजुआमा', 'Great-grandparent']];
        return up.slice(1, 4).map(function (x, i) { return word[i][x.sex === 'm' ? 0 : x.sex === 'f' ? 1 : 2] + ': ' + x.name + (x.spouse ? ', married to ' + x.spouse : ''); });
    }

    // ---- How two people are related ----

    function fillPairs() {
        ['pair-a', 'pair-b'].forEach(function (id) {
            var s = $(id), was = s.value;
            s.replaceChildren(new Option('Choose a person', ''));
            tree.people.forEach(function (p) { s.append(new Option(label(p), p.id)); });
            s.value = map.has(Number(was)) ? was : id === 'pair-a' && tree.me ? tree.me : '';
        });
        pair();
    }
    function pair() {
        var a = map.get(Number($('pair-a').value)), b = map.get(Number($('pair-b').value)), box = $('pair-result');
        box.replaceChildren();
        if (!a || !b) return;
        if (a === b) { box.append(el('p', '', 'Choose two different people.')); return; }
        [[a.p, b.p], [b.p, a.p]].forEach(function (x) {
            var r = window.Kinship.relation(tree.people, x[0].id, x[1].id, map), line = el('p');
            line.append(el('strong', '', x[1].name), ' is the ' + r.en + ' of ' + x[0].name + '. ');
            if (r.ne) line.append(el('strong', '', r.ne, 'ne'));
            box.append(line);
        });
        var r = window.Kinship.relation(tree.people, a.p.id, b.p.id, map);
        if (r.up && r.down) box.append(el('p', 'meta', 'They share ' + window.Kinship.line(map, a.p.id)[r.up].name + ', ' + plural(r.up, 'generation', 'generations') + ' above ' + a.p.name + ' and ' + plural(r.down, 'generation', 'generations') + ' above ' + b.p.name + '.'));
        if (!a.p.sex || !b.p.sex) box.append(el('p', 'meta', 'Mark each person as a man or a woman to see more exact words.'));
    }

    // ---- Chart ----

    var BOX = { w: 168, h: 62, x: 18, y: 46 };
    function short(t, n) { var c = Array.from(t); return c.length > n ? c.slice(0, n - 1).join('') + '…' : t; }

    /** A picture of the whole tree, with each parent centred over the children. */
    function renderChart(byParent) {
        var right = 0, deep = 0, boxes = [], svg = UI.svg, step = BOX.w + BOX.x;
        (function lay(p, level) {
            var kids = (byParent.get(p.id) || []).map(function (k) { return lay(k, level + 1); }), x = kids.length ? (kids[0].x + kids[kids.length - 1].x) / 2 : right++ * step, node = { p: p, x: x, y: level * (BOX.h + BOX.y), kids: kids };
            deep = Math.max(deep, level); boxes.push(node);
            return node;
        })(root(), 0);
        var W = right * step - BOX.x + 40, H = (deep + 1) * (BOX.h + BOX.y) - BOX.y + 84, title = [tree.family.thar, 'Bansawali वंशावली'].filter(Boolean).join(' ');
        var image = svg('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 ' + Math.max(W, 340) + ' ' + H, width: Math.max(W, 340), height: H, role: 'img', 'aria-label': 'Chart of the family tree. The list shows the same people.', 'font-family': 'Mukta, "Noto Sans Devanagari", "Nirmala UI", sans-serif' });
        image.append(svg('rect', { width: '100%', height: '100%', fill: '#ffffff' }), svg('text', { x: 20, y: 34, 'font-size': 20, 'font-weight': 700, fill: '#12372f' }, title));
        boxes.forEach(function (n) {
            n.kids.forEach(function (k) { var x = n.x + 20 + BOX.w / 2, y = n.y + 64 + BOX.h, x2 = k.x + 20 + BOX.w / 2; image.append(svg('path', { d: 'M' + x + ' ' + y + 'V' + (y + BOX.y / 2) + 'H' + x2 + 'V' + (y + BOX.y), fill: 'none', stroke: '#9fb0a9', 'stroke-width': 2 })); });
        });
        boxes.forEach(function (n) {
            var x = n.x + 20, y = n.y + 64, me = n.p.id === tree.me, ink = me ? '#ffffff' : '#17211e', soft = me ? '#e3ece8' : '#55635e';
            image.append(svg('rect', { x: x, y: y, width: BOX.w, height: BOX.h, rx: 8, fill: me ? '#12372f' : '#eef3f0', stroke: n.p.sex === 'f' ? '#a3247c' : n.p.sex === 'm' ? '#1f4fa3' : '#9fb0a9', 'stroke-width': 1.5 }),
                svg('text', { x: x + 10, y: y + 21, 'font-size': 14, 'font-weight': 700, fill: ink }, short(n.p.name, 19)));
            if (n.p.spouse) image.append(svg('text', { x: x + 10, y: y + 38, 'font-size': 12, fill: soft }, '+ ' + short(n.p.spouse, 20)));
            if (n.p.born || n.p.died) image.append(svg('text', { x: x + 10, y: y + 54, 'font-size': 11, fill: soft }, (n.p.born || '?') + (passed(n.p) ? ' to ' + (n.p.died || '?') : '') + ' BS'));
        });
        $('ban-chart').replaceChildren(image);
    }

    function setView(next) {
        view = next;
        $('ban-tree').hidden = view !== 'list'; $('ban-chart-view').hidden = view !== 'chart';
        $('ban-folds').hidden = view !== 'list';
        document.querySelectorAll('#ban-views button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.show === view)); });
    }

    function picture() {
        var image = $('ban-chart').firstChild, w = Number(image.getAttribute('width')), h = Number(image.getAttribute('height')), k = Math.min(2, 16000 / Math.max(w, h), Math.sqrt(16000000 / (w * h)));
        var url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(image)], { type: 'image/svg+xml' })), img = new Image();
        img.onload = function () {
            var canvas = el('canvas');
            canvas.width = Math.floor(w * k); canvas.height = Math.floor(h * k);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            canvas.toBlob(function (blob) { if (!blob) return say('The picture could not be made. Try Print instead.'); offer(blob, 'bansawali.png'); say('Picture downloaded.'); }, 'image/png');
        };
        img.onerror = function () { URL.revokeObjectURL(url); say('The picture could not be made. Try Print instead.'); };
        img.src = url;
    }
    function offer(blob, name) { var link = el('a'); link.href = URL.createObjectURL(blob); link.download = name; link.click(); setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000); }

    // ---- Person form ----

    var FIELDS = ['name', 'spouse', 'place', 'born', 'bornMonth', 'bornDay', 'died', 'diedMonth', 'diedDay', 'note'];

    /** Lets a person be moved under another parent, but never under a descendant. */
    function fillParents(person) {
        var select = $('person-parent'), can = !!person && person.parent !== null;
        $('person-parent-field').hidden = !can;
        select.replaceChildren();
        if (!can) return;
        var own = new Set(withDescendants(person));
        tree.people.forEach(function (p) { if (!own.has(p)) select.append(new Option(label(p), p.id)); });
        select.value = person.parent;
    }

    function openForm(target) {
        editing = target;
        var p = target.person || {}, siblings = target.person ? childrenOf(p.parent) : [];
        $('person-title').textContent = target.person ? 'Edit ' + p.name : target.parent ? 'Add a child of ' + target.parent.name : root() ? 'Add the parent of ' + root().name : 'Oldest known ancestor';
        FIELDS.forEach(function (field) { $('person-' + field).value = p[field] || ''; });
        $('person-sex').value = p.sex || ''; $('person-dead').checked = !!p.dead;
        fillParents(target.person);
        $('person-error').textContent = '';
        $('person-delete').hidden = !target.person;
        $('person-up').hidden = !target.person || siblings.indexOf(p) < 1;
        $('person-down').hidden = !target.person || p.parent === null || siblings.indexOf(p) === siblings.length - 1;
        $('person-dialog').showModal();
        $('person-name').focus();
    }

    function readYear(id) {
        var input = $(id);
        if (input.validity.badInput) return NaN;
        return input.value === '' ? null : year(Number(input.value)) || NaN;
    }

    function readDay(which) { var input = $('person-' + which + 'Day'); return input.validity.badInput ? NaN : input.value === '' ? null : Number(input.value); }
    /** A day and month belong together, and the day has to exist in that month. */
    function dayError(what, y, m, d) {
        if (!m && d === null) return '';
        if (!m || d === null) return 'Enter both the month and the day of ' + what + ', or neither.';
        return d >= 1 && d <= (y && C.daysInMonth(y, m) || 32) && Number.isInteger(d) ? '' : 'Check the day of ' + what + '.';
    }
    function isFuture(y, m, d) { var ad = y && m && d && C.toAD({ year: y, month: m, day: d }), now = C.todayAD(); return !!ad && Date.UTC(ad.year, ad.month - 1, ad.day) > Date.UTC(now.year, now.month - 1, now.day); }

    function submitForm(event) {
        event.preventDefault();
        var values = { name: text($('person-name').value, LENGTH.name), spouse: text($('person-spouse').value, LENGTH.spouse), born: readYear('person-born'), died: readYear('person-died'), note: text($('person-note').value, LENGTH.note),
            sex: $('person-sex').value, place: text($('person-place').value, LENGTH.place), dead: $('person-dead').checked, bornMonth: Number($('person-bornMonth').value) || null, diedMonth: Number($('person-diedMonth').value) || null, bornDay: readDay('born'), diedDay: readDay('died') };
        var error = !values.name ? 'Enter a name.' :
            Number.isNaN(values.born) || Number.isNaN(values.died) ? 'Enter years in BS, up to ' + thisYear() + '.' :
                values.born && values.died && values.died < values.born ? 'The year of death is before the year of birth.' :
                    dayError('birth', values.born, values.bornMonth, values.bornDay) || dayError('death', values.died, values.diedMonth, values.diedDay) ||
                    (isFuture(values.born, values.bornMonth, values.bornDay) || isFuture(values.died, values.diedMonth, values.diedDay) ? 'That date is in the future.' : '') ||
                    (!editing.person && tree.people.length >= MAX_PEOPLE ? 'This tree is full.' : '');
        $('person-error').textContent = error;
        if (error) return;

        var person = editing.person;
        if (person) {
            Object.assign(person, values);
            if (person.parent !== null && $('person-parent').value) person.parent = Number($('person-parent').value);
        }
        else {
            var first = root();
            person = Object.assign({ id: tree.people.reduce(function (max, p) { return Math.max(max, p.id); }, 0) + 1, parent: editing.parent ? editing.parent.id : null }, values);
            if (!editing.parent && first) first.parent = person.id;
            tree.people.push(person);
        }
        finish(person.name + ' saved.', person.id);
    }

    function finish(message, id) {
        $('person-dialog').close();
        render();
        save(message);
        focusPerson(id);
    }

    function deletePerson() {
        var person = editing.person, children = childrenOf(person.id), others = withDescendants(person).length - 1;
        if (person.parent === null && children.length === 1) { // undo an earlier ancestor without losing the tree
            if (!window.confirm('Delete ' + person.name + '? ' + children[0].name + ' becomes the first ancestor.')) return;
            children[0].parent = null;
            if (tree.me === person.id) tree.me = null;
            tree.people.splice(tree.people.indexOf(person), 1);
            return finish(person.name + ' deleted.', children[0].id);
        }
        if (!window.confirm('Delete ' + person.name + (others ? ' and ' + plural(others, 'descendant', 'descendants') : '') + '? You can use Undo until you close the page.')) return;
        var gone = new Set(withDescendants(person));
        tree.people = tree.people.filter(function (p) { return !gone.has(p); });
        if (!tree.people.some(function (p) { return p.id === tree.me; })) tree.me = null;
        finish(person.name + ' deleted.', person.parent);
    }

    function moveUp() {
        var person = editing.person, siblings = childrenOf(person.parent), before = siblings[siblings.indexOf(person) - 1];
        tree.people.splice(tree.people.indexOf(person), 1);
        tree.people.splice(tree.people.indexOf(before), 0, person);
        finish(person.name + ' moved above ' + before.name + '.', person.id);
    }

    function moveDown() {
        var person = editing.person, siblings = childrenOf(person.parent), next = siblings[siblings.indexOf(person) + 1];
        tree.people.splice(tree.people.indexOf(person), 1);
        tree.people.splice(tree.people.indexOf(next) + 1, 0, person);
        finish(person.name + ' moved below ' + next.name + '.', person.id);
    }

    function goBack() {
        if (!undo.length) return;
        var data = undo.pop();
        tree = parse(data) || tree; last = JSON.stringify(tree);
        fillFamily(); render(); save('Undone.', true);
    }

    // ---- Backup ----

    function download() {
        var today = C.toBS(C.todayAD()), link = el('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(tree, null, 2)], { type: 'application/json' }));
        link.download = 'bansawali-' + [today.year, today.month, today.day].map(function (n) { return String(n).padStart(2, '0'); }).join('-') + '.json';
        link.click();
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
        note(0);
        say('Backup downloaded.');
    }

    function restore() {
        var input = $('ban-file'), file = input.files[0];
        if (!file) return;
        file.text().then(function (json) {
            input.value = '';
            var data = parse(json);
            if (!data) return say('That file is not a bansawali backup. Nothing was changed.');
            if (tree.people.length && !window.confirm('Replace the tree here (' + plural(tree.people.length, 'person', 'people') + ') with the one in the file (' + plural(data.people.length, 'person', 'people') + ')?')) return;
            tree = data;
            fillFamily();
            render();
            save('Backup opened.'); note(0);
        }, function () { say('The file could not be read.'); });
    }

    // ---- Start ----

    function fillFamily() { FAMILY.forEach(function (f) { $('ban-' + f[0]).value = tree.family[f[0]] || ''; }); }

    ['born', 'died'].forEach(function (which) { $('person-' + which + 'Month').append(new Option('Month', '')); MONTH.forEach(function (name, i) { $('person-' + which + 'Month').append(new Option(name + ' ' + C.MONTHS_NE[i], i + 1)); }); });
    load();
    fillFamily();
    render();

    $('ban-undo').addEventListener('click', goBack);
    $('ban-search').addEventListener('input', find);
    $('ban-picture').addEventListener('click', picture);
    $('ban-close').addEventListener('click', function () { tree.people.forEach(function (p) { if (p.parent !== null) closed.add(p.id); }); render(); });
    $('ban-open-all').addEventListener('click', function () { closed.clear(); render(); });
    document.querySelectorAll('#ban-views button').forEach(function (b) { b.addEventListener('click', function () { setView(b.dataset.show); }); });
    ['pair-a', 'pair-b'].forEach(function (id) { $(id).addEventListener('change', pair); });
    $('about-close').addEventListener('click', function () { $('about-dialog').close(); });
    $('about-me').addEventListener('click', function () {
        tree.me = tree.me === about.id ? null : about.id;
        $('about-dialog').close(); render(); save(tree.me ? 'The tree now shows what everyone is to ' + about.name + '.' : 'Saved.', true); focusPerson(about.id);
    });
    $('about-copy').addEventListener('click', function () {
        var words = about.name + '\n' + threeOf(window.Kinship.line(map, about.id)).join('\n') + (tree.family.gotra ? '\nGotra गोत्र: ' + tree.family.gotra : '');
        Promise.resolve().then(function () { return navigator.clipboard.writeText(words); }).then(function () { $('about-copy').textContent = 'Copied'; }, function () { $('about-copy').textContent = 'Could not copy'; });
    });
    $('person-down').addEventListener('click', moveDown);

    $('ban-family').addEventListener('input', function () {
        FAMILY.forEach(function (f) { tree.family[f[0]] = text($('ban-' + f[0]).value, 100); });
        renderHeading(); if (root()) renderChart(groups());
        save('', true);
    });
    $('ban-family').addEventListener('submit', function (event) { event.preventDefault(); });
    $('ban-first').addEventListener('click', function () { openForm({}); });
    $('ban-earlier').addEventListener('click', function () { openForm({}); });
    $('ban-print').addEventListener('click', function () { window.print(); });
    $('ban-download').addEventListener('click', download);
    document.querySelectorAll('.ban-open').forEach(function (node) { node.addEventListener('click', function () { $('ban-file').click(); }); });
    $('ban-file').addEventListener('change', restore);
    $('person-form').addEventListener('submit', submitForm);
    $('person-cancel').addEventListener('click', function () { $('person-dialog').close(); });
    $('person-delete').addEventListener('click', deletePerson);
    $('person-up').addEventListener('click', moveUp);
    /** Birthdays and shraddha in one Nepali month, by day: { 12: [{ text, art }] }. Used by the calendar. */
    window.Bansawali = { month: function (first, bs, length) {
        var out = {}, put = function (day, text, art) { (out[day] = out[day] || []).push({ text: text, art: art }); }, count = 0;
        tree.people.forEach(function (p) {
            if (!passed(p) && p.bornMonth === bs.month && p.bornDay && (!p.born || p.born < bs.year)) put(Math.min(p.bornDay, length), 'Birthday of ' + p.name + (p.born ? ', ' + (bs.year - p.born) : ''), 'cake');
            if (!p.died || !p.diedMonth || !p.diedDay || p.died >= bs.year || count >= 80) return;
            var ad = C.toAD({ year: p.died, month: p.diedMonth, day: p.diedDay });
            if (!ad) return;
            count++;
            var t = window.PujaGuide.tithiOf(ad), next = window.PujaGuide.next(['', t.rashi, t.index, 'afternoon'], first, length);
            if (next) put(next.days + 1, 'Shraddha of ' + p.name, 'shraddha');
        });
        return out;
    } };

    // Another tab changed the tree: show that version instead of overwriting it later.
    window.addEventListener('storage', function (event) {
        if (event.key !== KEY && event.key !== null) return;
        if ($('person-dialog').open) $('person-dialog').close();
        if ($('about-dialog').open) $('about-dialog').close();
        load();
        fillFamily();
        render();
    });
})();
