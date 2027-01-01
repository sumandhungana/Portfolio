/* PDF and picture editor: shows the pages or the picture, lets you change and add things on top, and saves the result. PDFs are written with pdf-lib. Nothing leaves the browser. */
(function () {
    'use strict';

    var FONTS = {
        sans: { css: '"Editor Sans", Arial, "Mukta", sans-serif', pdf: 'Helvetica', slant: 'Oblique', plain: '' },
        serif: { css: '"Times New Roman", "Liberation Serif", "Mukta", serif', pdf: 'Times', slant: 'Italic', plain: 'Roman' },
        mono: { css: '"Courier New", "Liberation Mono", "Mukta", monospace', pdf: 'Courier', slant: 'Oblique', plain: '' }
    };
    var LINE = 1.2;              // line height of text, as a multiple of its size
    var MAX_PIXELS = 16700000;   // the largest canvas that iPhones can draw
    var OLD_FONTS = /preeti|kantipur|sagarmatha|himal|ganess|fontasy|aakriti|navjeevan|shangrila|pcs ?nepali/i; // these store Nepali as English letters
    var NAMES = { image: 'Picture', ink: 'Drawing', mark: 'Highlight', cover: 'Cover' };

    var libLoading;
    function pdfLib() {
        if (window.PDFLib) return Promise.resolve(window.PDFLib);
        libLoading = libLoading || new Promise(function (resolve, reject) {
            var script = document.createElement('script');
            script.src = 'lib/pdf-lib/pdf-lib.min.js';
            script.onload = function () { resolve(window.PDFLib); };
            script.onerror = function () { libLoading = null; reject(new Error('pdf-lib did not load')); };
            document.head.append(script);
        });
        return libLoading;
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function $id(id) { return document.getElementById(id); }
    function button(className, text, label) { var b = el('button', className, text); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; }
    function clamp(v, low, high) { return Math.max(low, Math.min(high, v)); }
    function hex(c) { return '#' + c.map(function (v) { return Math.round(v).toString(16).padStart(2, '0'); }).join(''); }

    /** One editor in one panel. `photo` makes it edit a picture instead of a PDF. Its controls have ids that start with `prefix`. */
    function create(prefix, panel, photo) {
    var $ = function (id) { return document.getElementById(id.replace(/^edit-/, prefix + '-')); };

    // ---- What is open ----

    var file = null;             // the PDF's bytes
    var task = null, sheets = [], pics = {}, nextId = 1;
    var state = { items: [], removed: [] }, last = '', undone = [], done = [], saved = '';
    var mode = 'edit', picked = null, before = '', zoom = 1, watcher = null;
    var style = { text: { font: 'sans', size: photo ? 24 : 12, bold: false, italic: false, color: '#000000' }, draw: { color: '#1a3fa0', width: 2 }, mark: { color: '#ffe45c' } };

    // ---- Undo ----

    function commit() {
        var now = JSON.stringify(state);
        if (now !== last) { done.push(last); undone = []; last = now; }
        buttons();
    }
    function travel(from, to) {
        drop();
        if (!from.length) return;
        to.push(last); last = from.pop();
        state = JSON.parse(last);
        rebuild(); buttons();
    }
    function buttons() {
        $('edit-undo').disabled = !done.length && !picked;
        $('edit-redo').disabled = !undone.length;
    }

    // ---- Things on the page ----

    function find(id) { return state.items.find(function (o) { return o.id === id; }); }
    function nodeOf(o) { return sheets[o.page].box.querySelector('[data-id="' + o.id + '"]'); }
    function css(o) { return (o.italic ? 'italic ' : '') + (o.bold ? '700 ' : '400 '); }

    /** Puts an item's size, place and look on its element. */
    function place(o, node) {
        node = node || nodeOf(o);
        ['x', 'y', 'w', 'h'].forEach(function (k) { if (o[k] !== undefined) node.style.setProperty('--' + k, o[k]); });
        if (o.type === 'text') {
            node.style.setProperty('--size', o.size);
            node.style.fontFamily = FONTS[o.font].css; node.style.fontWeight = o.bold ? 700 : 400; node.style.fontStyle = o.italic ? 'italic' : 'normal'; node.style.color = o.color;
            var box = node.querySelector('textarea');
            if (box.value !== o.text) box.value = o.text;
            node.querySelector('.ed-mirror').textContent = (o.text || box.placeholder) + '\u200b';
        } else if (o.type === 'ink') {
            var svg = node.querySelector('svg'), path = svg.firstChild;
            svg.setAttribute('viewBox', '0 0 ' + o.w + ' ' + o.h);
            path.setAttribute('d', trace(o, 0, 0)); path.setAttribute('stroke', o.color); path.setAttribute('stroke-width', o.width);
        } else if (o.type !== 'image') node.style.background = o.color;
    }

    function trace(o, x, y) {
        var p = o.points, n = function (v) { return v.toFixed(2); }, d = 'M ' + n(p[0][0] + x) + ' ' + n(p[0][1] + y);
        for (var i = 1; i < p.length; i++) d += ' L ' + n(p[i][0] + x) + ' ' + n(p[i][1] + y);
        return p.length > 1 ? d : d + ' L ' + n(p[0][0] + x + 0.01) + ' ' + n(p[0][1] + y);
    }

    function build(o) {
        var sheet = sheets[o.page], node = el('div', 'ed-item ed-' + o.type);
        node.dataset.id = o.id;
        if (o.type === 'text') {
            var box = el('textarea'), mirror = el('span', 'ed-mirror');
            box.rows = 1; box.spellcheck = false; box.setAttribute('aria-label', 'Text');
            box.placeholder = photo && o.line !== undefined ? 'New words' : o.unreadable ? 'Type this line again' : o.line === undefined ? 'Type here' : '';
            mirror.setAttribute('aria-hidden', 'true');
            box.addEventListener('focus', function () { pick(o.id); });
            box.addEventListener('input', function () {
                var item = find(o.id), at = box.selectionStart;
                item.text = box.value.replace(/\t/g, '    '); item.gone = false;
                var moved = item.text.length - box.value.length;
                place(item, node);
                if (moved) box.setSelectionRange(at + moved, at + moved);
            });
            node.append(mirror, box);
            if (o.cover) {
                var patch = el('div', 'ed-patch');
                patch.dataset.patch = o.id; patch.style.background = o.cover.pic ? 'url(' + pics[o.cover.pic].url + ') 0 0 / 100% 100%' : o.cover.color;
                ['x', 'y', 'w', 'h'].forEach(function (k) { patch.style.setProperty('--' + k, o.cover[k]); });
                sheet.patches.append(patch);
            }
        } else {
            node.tabIndex = 0; node.setAttribute('role', 'group'); node.setAttribute('aria-label', NAMES[o.type] + '. Arrow keys move it, Delete removes it.');
            if (o.type === 'image') { var img = el('img'); img.src = pics[o.pic].url; img.alt = ''; img.draggable = false; node.append(img); }
            if (o.type === 'ink') {
                var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                svg.append(document.createElementNS('http://www.w3.org/2000/svg', 'path')); node.append(svg);
            }
            node.addEventListener('focus', function () { pick(o.id); });
            node.addEventListener('pointerdown', function (e) { if (!e.target.closest('.ed-handles') && e.button === 0) {
                var again = picked === o.id;
                node.focus({ preventScroll: true });
                // A second click on a highlight reaches the words under it.
                drag(e, find(o.id), false, again && o.type === 'mark' ? function () { lineUnder(sheet, e); } : null);
            } });
        }
        sheet.items.append(node);
        place(o, node);
        return node;
    }

    function erase(o) {
        var node = nodeOf(o), patch = sheets[o.page].box.querySelector('[data-patch="' + o.id + '"]');
        if (handles.parentNode === node) handles.remove();
        if (patch) patch.remove();
        node.remove();
        state.items = state.items.filter(function (x) { return x.id !== o.id; });
    }

    function rebuild() {
        handles.remove();
        sheets.forEach(function (s, i) {
            s.items.textContent = ''; s.patches.textContent = '';
            var gone = state.removed.indexOf(i) >= 0;
            s.node.classList.toggle('ed-removed', gone); s.box.hidden = gone;
            s.toggle.textContent = gone ? 'Put page back' : 'Remove page';
            s.title.textContent = 'Page ' + (i + 1) + ' of ' + sheets.length + (gone ? ', removed' : '');
            s.toggle.disabled = !gone && state.removed.length === sheets.length - 1;
        });
        state.items.forEach(function (o) { build(o); });
    }

    // ---- Picking and moving ----

    var handles = el('div', 'ed-handles'), grip = button('ed-grip', '✥', 'Move. Drag, or use the arrow keys.'), bin = button('ed-bin', '✕', 'Delete'), corner = el('span', 'ed-corner');
    handles.append(grip, bin, corner);

    function pick(id) {
        if (picked === id) return;
        drop();
        var o = find(id), node = nodeOf(o);
        picked = id; before = JSON.stringify(o);
        node.classList.add('on'); node.append(handles);
        corner.hidden = o.type === 'text' || o.type === 'ink';
        controls(); buttons();
    }

    /** Lets go of the picked item. Text that was never typed or changed is taken away again. */
    function drop() {
        if (!picked) return;
        var o = find(picked), node = o && nodeOf(o);
        picked = null;
        if (o) {
            node.classList.remove('on'); handles.remove();
            if (node.contains(document.activeElement)) document.activeElement.blur();
            if (o.type === 'text' && (o.line === undefined ? !o.text.trim() : JSON.stringify(Object.assign({}, o, { fresh: undefined })) === o.fresh)) erase(o);
        }
        controls(); commit();
    }

    function remove() {
        var o = find(picked);
        if (!o) return;
        if (o.line !== undefined) { o.text = ''; o.gone = true; place(o); } // the cover stays, so the line is gone from the page
        else { picked = null; erase(o); controls(); commit(); return; }
        drop();
    }

    function drag(e, o, resize, onClick) {
        e.preventDefault();
        var node = nodeOf(o), sheet = sheets[o.page], s = sheet.scale(), from = { px: e.clientX, py: e.clientY, x: o.x, y: o.y, w: o.w, h: o.h }, target = e.target;
        target.setPointerCapture(e.pointerId);
        var moved = false;
        function move(ev) {
            if (!moved && Math.hypot(ev.clientX - from.px, ev.clientY - from.py) < 3) return; // a click, not a drag
            moved = true;
            var dx = (ev.clientX - from.px) / s, dy = (ev.clientY - from.py) / s;
            if (resize) {
                o.w = clamp(from.w + dx, 6, sheet.view.width); o.h = o.type === 'image' ? o.w * from.h / from.w : clamp(from.h + dy, 4, sheet.view.height);
            } else shift(o, from.x + dx, from.y + dy);
            place(o, node);
        }
        function end(ev) {
            target.removeEventListener('pointermove', move); target.removeEventListener('pointerup', end); target.removeEventListener('pointercancel', end);
            if (!moved && onClick && ev.type === 'pointerup') onClick();
        }
        target.addEventListener('pointermove', move); target.addEventListener('pointerup', end); target.addEventListener('pointercancel', end);
    }
    function shift(o, x, y) {
        var view = sheets[o.page].view, w = o.w || 12, h = o.h || o.size;
        o.x = clamp(x, Math.min(0, 12 - w), view.width - 12); o.y = clamp(y, Math.min(0, 12 - h), view.height - Math.min(12, h));
    }

    grip.addEventListener('pointerdown', function (e) { if (e.button === 0) { grip.focus({ preventScroll: true }); drag(e, find(picked), false); } });
    corner.addEventListener('pointerdown', function (e) { if (e.button === 0) { e.stopPropagation(); drag(e, find(picked), true); } });
    bin.addEventListener('click', remove);

    // ---- The settings for what is picked, or for the tool in use ----

    function subject() {
        var o = picked && find(picked);
        if (o) return o;
        return mode === 'text' ? Object.assign({ type: 'text' }, style.text) : mode === 'draw' ? Object.assign({ type: 'ink' }, style.draw) : mode === 'mark' ? Object.assign({ type: 'mark' }, style.mark) : null;
    }
    function controls() {
        var o = subject(), text = !!o && o.type === 'text';
        $('edit-style').hidden = !o || o.type === 'image';
        $('edit-style').querySelectorAll('.for-text').forEach(function (n) { n.hidden = !text; });
        $('edit-width-field').hidden = !o || o.type !== 'ink';
        if (!o || o.type === 'image') return;
        $('edit-color').value = o.color;
        if (o.type === 'ink') $('edit-width').value = o.width;
        if (!text) return;
        $('edit-font').value = o.font; $('edit-size').value = Math.round(o.size * 10) / 10;
        $('edit-bold').setAttribute('aria-pressed', o.bold); $('edit-italic').setAttribute('aria-pressed', o.italic);
    }
    function restyle(change) {
        var o = picked && find(picked), kind = o ? o.type : subject().type;
        if (o) { Object.assign(o, change); place(o); }
        // New things take the settings last used. Changing a line of the PDF is a one-off.
        if (!o || o.line === undefined) Object.assign(kind === 'text' ? style.text : kind === 'ink' ? style.draw : kind === 'mark' ? style.mark : {}, change);
        controls();
    }

    // ---- Tools ----

    function setMode(next) {
        drop();
        mode = next;
        $('edit-pages').dataset.mode = mode;
        $('edit-tools').querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mode === mode); });
        $('edit-hint').textContent = { edit: photo ? 'Drag over the words you want to change, then type the new ones. Click something you added to move or delete it.' : 'Click any line of text to change it. Click something you added to move or delete it.', text: 'Click the page where the text should go.', draw: 'Draw or sign on the page with your mouse or finger.', mark: 'Drag across the part you want to highlight.', cover: 'Drag over the part you want to cover up.' }[mode];
        controls(); buttons();
    }

    function add(o) { o.id = nextId++; state.items.push(o); build(o); return o; }

    function point(sheet, e) {
        var r = sheet.box.getBoundingClientRect(), s = sheet.scale();
        return [clamp((e.clientX - r.left) / s, 0, sheet.view.width), clamp((e.clientY - r.top) / s, 0, sheet.view.height)];
    }

    /** Drawing, highlighting and covering. */
    function stroke(sheet, e) {
        if (photo && mode === 'edit') { choose(sheet, e); return; }
        if (e.button !== 0 || !e.isPrimary || ['draw', 'mark', 'cover'].indexOf(mode) < 0) return;
        e.preventDefault();
        var start = point(sheet, e), points = [start], o, node, ink = mode === 'draw';
        if (ink) o = add({ type: 'ink', page: sheet.index, x: 0, y: 0, w: sheet.view.width, h: sheet.view.height, points: points, color: style.draw.color, width: style.draw.width });
        else o = add({ type: mode, page: sheet.index, x: start[0], y: start[1], w: 0, h: 0, color: mode === 'mark' ? style.mark.color : '#ffffff' });
        node = nodeOf(o);
        sheet.box.setPointerCapture(e.pointerId);
        function move(ev) {
            if (ev.pointerId !== e.pointerId) return;
            (ev.getCoalescedEvents && ink ? ev.getCoalescedEvents() : [ev]).concat(ev).forEach(function (c) {
                var p = point(sheet, c), prev = points[points.length - 1];
                if (!ink) { o.x = Math.min(start[0], p[0]); o.y = Math.min(start[1], p[1]); o.w = Math.abs(p[0] - start[0]); o.h = Math.abs(p[1] - start[1]); }
                else if (Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.4) points.push(p);
            });
            place(o, node);
        }
        function end(ev) {
            if (ev.pointerId !== e.pointerId) return;
            sheet.box.removeEventListener('pointermove', move); sheet.box.removeEventListener('pointerup', end); sheet.box.removeEventListener('pointercancel', end);
            if (ev.type === 'pointercancel' || (!ink && (o.w < 3 || o.h < 3))) { erase(o); return; }
            if (ink) {
                var xs = points.map(function (p) { return p[0]; }), ys = points.map(function (p) { return p[1]; }), pad = o.width / 2 + 1;
                o.x = Math.min.apply(0, xs) - pad; o.y = Math.min.apply(0, ys) - pad; o.w = Math.max.apply(0, xs) + pad - o.x; o.h = Math.max.apply(0, ys) + pad - o.y;
                o.points = points.map(function (p) { return [Math.round((p[0] - o.x) * 100) / 100, Math.round((p[1] - o.y) * 100) / 100]; });
            } else if (mode === 'cover') o.color = look(sheet, o).paper;
            place(o, node); commit();
        }
        sheet.box.addEventListener('pointermove', move); sheet.box.addEventListener('pointerup', end); sheet.box.addEventListener('pointercancel', end);
    }

    function typeAt(sheet, e) {
        var p = point(sheet, e), o = add(Object.assign({ type: 'text', page: sheet.index, text: '' }, style.text));
        o.x = Math.min(p[0], sheet.view.width - 20); o.y = Math.max(0, p[1] - o.size * LINE / 2);
        place(o); setMode('edit');
        nodeOf(o).querySelector('textarea').focus({ preventScroll: true });
    }

    /** The page nearest the middle of the window. */
    function nearest() {
        var middle = window.innerHeight / 2, best = null, gap = Infinity;
        sheets.forEach(function (s, i) {
            if (state.removed.indexOf(i) >= 0) return;
            var r = s.box.getBoundingClientRect(), d = Math.max(r.top - middle, middle - r.bottom, 0);
            if (d < gap) { gap = d; best = s; }
        });
        return best;
    }

    async function addPicture(chosen) {
        var pic = await window.ImageTools.open(chosen), canvas = el('canvas');
        try {
            var k = Math.min(1, 2400 / Math.max(pic.width, pic.height)), jpeg = chosen.type === 'image/jpeg';
            canvas.width = Math.max(1, Math.round(pic.width * k)); canvas.height = Math.max(1, Math.round(pic.height * k));
            canvas.getContext('2d').drawImage(pic.img, 0, 0, canvas.width, canvas.height);
            var blob = await window.ImageTools.toBlob(canvas, jpeg ? 'image/jpeg' : 'image/png', 0.92), key = 'p' + nextId++;
            pics[key] = { bytes: new Uint8Array(await blob.arrayBuffer()), jpeg: jpeg, url: URL.createObjectURL(blob) };
            pics[key].img = new Image(); pics[key].img.src = pics[key].url;
        } finally { pic.close(); }
        var sheet = nearest(), view = sheet.view, ratio = canvas.height / canvas.width, r = sheet.box.getBoundingClientRect();
        var w = Math.min(canvas.width * 0.75, view.width * 0.4, view.height * 0.4 / ratio), h = w * ratio;
        setMode('edit');
        var o = add({ type: 'image', page: sheet.index, pic: key, x: (view.width - w) / 2, y: clamp((window.innerHeight / 2 - r.top) / sheet.scale() - h / 2, 0, view.height - h), w: w, h: h });
        nodeOf(o).focus({ preventScroll: true });
    }

    // ---- The PDF's own text ----

    /** The paper and ink colours inside a box on the page. */
    function look(sheet, b) {
        var c = sheet.canvas, k = c.width / sheet.view.width, x = clamp(Math.floor(b.x * k), 0, c.width - 1), y = clamp(Math.floor(b.y * k), 0, c.height - 1);
        var w = clamp(Math.ceil(b.w * k), 1, c.width - x), h = clamp(Math.ceil(b.h * k), 1, c.height - y), d, counts = {}, best = null, far = -1, ink = [0, 0, 0];
        if (!sheet.drawn) return { paper: '#ffffff', ink: '#000000', clean: function () { return true; } };
        d = c.getContext('2d').getImageData(x, y, w, h).data;
        for (var i = 0; i < d.length; i += 4) {
            var key = (d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3), n = counts[key] = counts[key] || { n: 0, c: [d[i], d[i + 1], d[i + 2]] };
            if (++n.n > (best ? best.n : 0)) best = n;
        }
        function away(j) { return Math.abs(d[j] - best.c[0]) + Math.abs(d[j + 1] - best.c[1]) + Math.abs(d[j + 2] - best.c[2]); }
        for (i = 0; i < d.length; i += 4) if (away(i) > far) { far = away(i); ink = [d[i], d[i + 1], d[i + 2]]; }
        if (photo) { // JPEG noise leaves a few odd pixels, so take the commonest colour that is clearly not paper
            var most = 0;
            Object.keys(counts).forEach(function (id) { var c = counts[id], off = Math.abs(c.c[0] - best.c[0]) + Math.abs(c.c[1] - best.c[1]) + Math.abs(c.c[2] - best.c[2]); if (off > 0.6 * far && c.n > most) { most = c.n; ink = c.c; } });
        }
        return {
            paper: hex(best.c), ink: far > 60 ? hex(ink) : '#000000',
            clean: function (at) { var row = Math.round(at * k) - y; if (row < 0 || row >= h) return true; for (var j = row * w * 4, stop = j + w * 4; j < stop; j += 4) if (away(j) > 60) return false; return true; }
        };
    }

    var ruler = el('canvas').getContext('2d');
    function measure(o, text) { ruler.font = css(o) + '100px ' + FONTS[o.font].css; ruler.fontKerning = 'none'; return ruler.measureText(text).width / 100; }
    /** How far below the top of a line its letters stand, as a multiple of the size. */
    function baseline(o) {
        measure(o, 'x');
        var m = ruler.measureText('x'), up = m.fontBoundingBoxAscent / 100, down = m.fontBoundingBoxDescent / 100;
        return (LINE - up - down) / 2 + up;
    }

    /** Opens a line of the PDF for editing: covers the old words and puts a text box in their place. */
    function editLine(sheet, n) {
        drop(); // first, so a half-made text box never becomes an undo step
        var old = state.items.find(function (o) { return o.page === sheet.index && o.line === n; });
        if (!old) {
            var seg = sheet.lines[n], size = seg.size, o = { type: 'text', page: sheet.index, line: n, text: seg.unreadable ? '' : seg.text, font: seg.font, bold: seg.bold, italic: seg.italic, unreadable: seg.unreadable };
            var pad = size * 0.08, area = { x: seg.x - pad, w: seg.x1 - seg.x + 2 * pad, y: seg.y - 1.1 * size, h: 1.5 * size }, seen = look(sheet, area), step = 0.25;
            // Cover the letters themselves, but stop short of any ruled line above or below them.
            var top = seg.y - 0.72 * size, bottom = seg.y + (/^[\x20-\xff]*$/.test(seg.text) ? 0.03 : 0.3) * size;
            while (top > area.y && !seen.clean(top)) top -= step;
            while (bottom < area.y + area.h && !seen.clean(bottom)) bottom += step;
            o.cover = { x: area.x, y: top - 0.3, w: area.w, h: bottom - top + 0.6, color: seen.paper };
            o.color = seen.ink;
            // Our font may be wider than the PDF's own, so bring the size down to fit the same space.
            o.size = Math.round(10 * size * (o.text ? clamp((seg.x1 - seg.x) / (measure(o, o.text) * size), 0.8, 1) : 1)) / 10;
            o.x = seg.x; o.y = seg.y - baseline(o) * o.size;
            add(o); o.fresh = JSON.stringify(o); old = o;
        }
        nodeOf(old).querySelector('textarea').focus({ preventScroll: true });
    }

    /** In a picture, dragging over words picks them for changing. */
    function choose(sheet, e) {
        if (e.button !== 0 || !e.isPrimary || e.target.closest('.ed-item')) return;
        e.preventDefault(); drop();
        var start = point(sheet, e), area = { x: start[0], y: start[1], w: 0, h: 0 }, frame = el('div', 'ed-patch ed-frame');
        sheet.items.append(frame);
        sheet.box.setPointerCapture(e.pointerId);
        function move(ev) {
            if (ev.pointerId !== e.pointerId) return;
            var p = point(sheet, ev);
            area = { x: Math.min(start[0], p[0]), y: Math.min(start[1], p[1]), w: Math.abs(p[0] - start[0]), h: Math.abs(p[1] - start[1]) };
            ['x', 'y', 'w', 'h'].forEach(function (k) { frame.style.setProperty('--' + k, area[k]); });
        }
        function end(ev) {
            if (ev.pointerId !== e.pointerId) return;
            sheet.box.removeEventListener('pointermove', move); sheet.box.removeEventListener('pointerup', end); sheet.box.removeEventListener('pointercancel', end);
            frame.remove();
            if (ev.type === 'pointerup' && area.w > 4 && area.h > 4) replaceWords(sheet, area);
        }
        sheet.box.addEventListener('pointermove', move); sheet.box.addEventListener('pointerup', end); sheet.box.addEventListener('pointercancel', end);
    }

    /** Paints over the words in a box and puts a text box of about the same size and colour in their place. */
    function replaceWords(sheet, area) {
        var c = sheet.canvas, k = c.width / sheet.view.width, x = clamp(Math.floor(area.x * k), 0, c.width - 1), y = clamp(Math.floor(area.y * k), 0, c.height - 1);
        var w = clamp(Math.ceil(area.w * k), 1, c.width - x), h = clamp(Math.ceil(area.h * k), 1, c.height - y);
        area = { x: x / k, y: y / k, w: w / k, h: h / k };
        var seen = look(sheet, area), found = letters(c, x, y, w, h, seen.paper), key = 'p' + nextId++;
        pics[key] = { url: fill(c, x, y, w, h, found.flat ? seen.paper : null) };
        pics[key].img = new Image(); pics[key].img.src = pics[key].url;
        var size = Math.max(4, Math.round(10 * found.height / k / 0.85) / 10);
        var o = { type: 'text', page: 0, line: key, text: '', font: 'sans', bold: false, italic: false, color: seen.ink, size: size, cover: { x: area.x, y: area.y, w: area.w, h: area.h, color: seen.paper, pic: key } };
        o.x = (x + found.left) / k; o.y = (y + found.top) / k + (0.74 - baseline(o)) * size;
        add(o); o.fresh = JSON.stringify(o);
        nodeOf(o).querySelector('textarea').focus({ preventScroll: true });
    }

    /** Where the letters are in a box of pixels, and whether the paper behind them is one plain colour. */
    function letters(c, x, y, w, h, paper) {
        var d = c.getContext('2d').getImageData(x, y, w, h).data, rgb = [1, 3, 5].map(function (i) { return parseInt(paper.slice(i, i + 2), 16); });
        var far = 0, near = 0, gaps = new Uint16Array(w * h), rows = [], left = w, tallest = { top: 0, height: 0 }, first = -1, start = -1;
        for (var i = 0; i < gaps.length; i++) { var j = i * 4; gaps[i] = Math.abs(d[j] - rgb[0]) + Math.abs(d[j + 1] - rgb[1]) + Math.abs(d[j + 2] - rgb[2]); if (gaps[i] > far) far = gaps[i]; if (gaps[i] < 15) near++; }
        var limit = Math.max(60, far * 0.4);
        for (var r = 0; r < h; r++) { rows[r] = false; for (var q = 0; q < w; q++) if (gaps[r * w + q] > limit) { rows[r] = true; if (q < left) left = q; } }
        for (r = 0; r <= h; r++) {
            if (rows[r] && start < 0) start = r;
            else if (!rows[r] && start >= 0) { if (first < 0 && r - start > 3) first = start; if (r - start > tallest.height) tallest = { top: start, height: r - start }; start = -1; }
        }
        if (!tallest.height) return { flat: true, left: 0, top: h * 0.1, height: h * 0.8 };
        return { flat: near > 0.5 * w * h, left: left, top: first < 0 ? tallest.top : first, height: tallest.height };
    }

    /** A picture to lay over old words: plain paper, or colours blended in from the edges of the box. */
    function fill(c, x, y, w, h, paper) {
        var k = Math.min(1, 400 / Math.max(w, h)), out = el('canvas'), W = out.width = Math.max(1, Math.round(w * k)), H = out.height = Math.max(1, Math.round(h * k)), g = out.getContext('2d');
        if (paper) { g.fillStyle = paper; g.fillRect(0, 0, W, H); return out.toDataURL(); }
        // One average colour for every step along each side, taken from a thin strip just outside the box.
        var deep = Math.max(2, Math.round(Math.min(w, h) * 0.08)), strip = el('canvas'), sg = strip.getContext('2d', { willReadFrequently: true });
        function side(sx, sy, sw, sh, n, down) {
            sx = clamp(sx, 0, c.width - sw); sy = clamp(sy, 0, c.height - sh);
            strip.width = down ? 1 : n; strip.height = down ? n : 1; sg.imageSmoothingQuality = 'high';
            sg.drawImage(c, sx, sy, sw, sh, 0, 0, strip.width, strip.height);
            var raw = sg.getImageData(0, 0, strip.width, strip.height).data, soft = [], reach = Math.max(1, Math.round(n * 0.03));
            for (var i = 0; i < n; i++) { var t = [0, 0, 0], m = 0; for (var j = Math.max(0, i - reach); j <= Math.min(n - 1, i + reach); j++) { m++; for (var v = 0; v < 3; v++) t[v] += raw[j * 4 + v]; } soft.push(t.map(function (a) { return a / m; })); }
            return soft;
        }
        var up = side(x, y - deep, w, deep, W, false), low = side(x, y + h, w, deep, W, false), before = side(x - deep, y, deep, h, H, true), after = side(x + w, y, deep, h, H, true), img = g.createImageData(W, H);
        for (var r = 0; r < H; r++) for (var q = 0; q < W; q++) {
            var a = 1 / (r + 1), b = 1 / (H - r), l = 1 / (q + 1), z = 1 / (W - q), sum = a + b + l + z, at = (r * W + q) * 4;
            for (var v = 0; v < 3; v++) img.data[at + v] = (up[q][v] * a + low[q][v] * b + before[r][v] * l + after[r][v] * z) / sum;
            img.data[at + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        return out.toDataURL();
    }

    function lineUnder(sheet, e) {
        var p = point(sheet, e), n = (sheet.lines || []).findIndex(function (l) { return p[0] >= l.x - 2 && p[0] <= l.x1 + 2 && p[1] >= l.y - l.size && p[1] <= l.y + 0.35 * l.size; });
        if (n >= 0) editLine(sheet, n);
    }

    async function findLines(sheet, lib) {
        var got = window.PdfToWord.readText(sheet.page, sheet.view, await sheet.page.getTextContent(), lib), n = 0;
        sheet.lines = [];
        window.PdfToWord.toRows(got.items).forEach(function (row) {
            row.segs.forEach(function (seg) {
                var text = seg.runs.map(function (r) { return r.text; }).join('').trimEnd(), main = seg.runs.slice().sort(function (a, b) { return b.text.length - a.text.length; })[0];
                var unreadable = /[\ue000-\uf8ff\ufffd\u0000-\u0008]/.test(text) || got.items.some(function (it) { return Math.abs(it.y - row.y) < 0.45 * row.size && it.x >= seg.x - 1 && it.x1 <= seg.x1 + 1 && OLD_FONTS.test(it.style.name); });
                var line = { text: text, x: seg.x, x1: seg.x1, y: seg.y, size: seg.size, bold: main.bold, italic: main.italic, unreadable: unreadable, font: /Courier|Consolas/.test(main.font) ? 'mono' : /Times|Georgia|Garamond|Cambria/.test(main.font) ? 'serif' : 'sans' };
                var hit = button('ed-line', '', 'Edit: ' + text), index = n++;
                hit.style.setProperty('--x', line.x - 1.5); hit.style.setProperty('--y', line.y - 0.95 * line.size); hit.style.setProperty('--w', line.x1 - line.x + 3); hit.style.setProperty('--h', 1.25 * line.size);
                hit.addEventListener('click', function () { editLine(sheet, index); });
                sheet.lines.push(line); sheet.hits.append(hit);
            });
        });
    }

    // ---- Showing pages ----

    /** Draws a page when it comes near the window, and frees it when it is far away. */
    async function show(sheet, lib) {
        if (photo) return; // a picture is drawn once, in full
        var wide = sheet.box.clientWidth;
        if (!sheet.near || !wide || (sheet.drawn && Math.abs(sheet.drawn - wide) < 2)) return;
        if (sheet.job) { sheet.again = true; return; }
        var k = Math.min(wide / sheet.view.width * Math.max(1.5, window.devicePixelRatio || 1), Math.sqrt(MAX_PIXELS / (sheet.view.width * sheet.view.height))), view = sheet.page.getViewport({ scale: k });
        var canvas = el('canvas', 'ed-canvas');
        canvas.width = Math.floor(view.width); canvas.height = Math.floor(view.height);
        sheet.job = sheet.page.render({ canvas: canvas, canvasContext: canvas.getContext('2d', { willReadFrequently: true }), viewport: view });
        try {
            await sheet.job.promise;
            sheet.canvas.replaceWith(canvas); sheet.canvas.width = 0; sheet.canvas = canvas; sheet.drawn = wide;
            if (!sheet.lines) await findLines(sheet, lib);
        } catch (error) { if (error.name !== 'RenderingCancelledException') console.error(error); }
        sheet.job = null;
        if (!sheet.near) free(sheet);
        else if (sheet.again) { sheet.again = false; show(sheet, lib); }
    }
    function free(sheet) { if (sheet.job) return; sheet.canvas.width = 0; sheet.drawn = 0; }

    function makeSheet(page, index) {
        var view = photo ? page : page.getViewport({ scale: 1 }), sheet = { index: index, page: page, view: view, drawn: 0, lines: null };
        sheet.node = el('section', 'ed-sheet'); sheet.box = el('div', 'ed-page'); sheet.canvas = el('canvas', 'ed-canvas');
        sheet.patches = el('div', 'ed-layer'); sheet.hits = el('div', 'ed-layer ed-hits'); sheet.items = el('div', 'ed-layer');
        sheet.title = el('span'); sheet.toggle = button('plain', '');
        var head = el('div', 'ed-head'); head.append(sheet.title, sheet.toggle);
        sheet.scale = function () { return sheet.box.clientWidth / view.width; };
        sheet.box.style.setProperty('--pw', view.width); sheet.box.style.setProperty('--ph', view.height);
        sheet.box.append(sheet.canvas, sheet.patches, sheet.hits, sheet.items);
        head.hidden = !!photo;
        sheet.node.append(head, sheet.box);
        sheet.box.addEventListener('pointerdown', function (e) { stroke(sheet, e); });
        sheet.box.addEventListener('click', function (e) { if (mode === 'text') typeAt(sheet, e); });
        sheet.toggle.addEventListener('click', function () {
            drop();
            var at = state.removed.indexOf(index);
            if (at >= 0) state.removed.splice(at, 1); else state.removed.push(index);
            rebuild(); commit();
        });
        return sheet;
    }

    function close() {
        if (watcher) watcher.disconnect();
        if (sizes) sizes.disconnect();
        if (task) task.destroy();
        Object.keys(pics).forEach(function (k) { URL.revokeObjectURL(pics[k].url); });
        handles.remove();
        watcher = sizes = task = file = picked = null; sheets = []; pics = {}; undone = []; done = [];
        state = { items: [], removed: [] }; last = saved = JSON.stringify(state);
        $('edit-pages').textContent = '';
    }

    var sizes = null;
    /** Opens a PDF. Throws an error named "locked" when it has a password. */
    async function open(bytes) {
        close();
        var all = await Promise.all([window.PdfToWord.load(), pdfLib()]), lib = all[0];
        var opening = window.PdfToWord.source(lib, bytes), pdf, pages = [];
        try {
            pdf = await opening.promise;
            try { var check = await all[1].PDFDocument.load(bytes, { updateMetadata: false }); if (check.getPageCount() !== pdf.numPages) throw new Error('The pages do not match'); }
            catch (error) { if (/encrypted/i.test(error.message)) error.locked = true; throw error; }
            for (var n = 1; n <= pdf.numPages; n++) pages.push(await pdf.getPage(n));
        } catch (error) { opening.destroy(); if (error.name === 'PasswordException') error.locked = true; throw error; }
        task = opening; file = bytes;
        sheets = pages.map(makeSheet);
        $('edit-pages').append.apply($('edit-pages'), sheets.map(function (s) { return s.node; }));
        setZoom(1); setMode('edit'); rebuild(); buttons();
        // The fonts have to be there before text is measured.
        if (document.fonts) ['400', '700', 'italic 400', 'italic 700'].forEach(function (f) { document.fonts.load(f + ' 16px "Editor Sans"').catch(function () {}); });
        watcher = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var sheet = sheets.find(function (s) { return s.node === entry.target; });
                if (!sheet) return;
                sheet.near = entry.isIntersecting;
                if (sheet.near) show(sheet, lib); else free(sheet);
            });
        }, { rootMargin: '800px 0px' });
        var late;
        sizes = new ResizeObserver(function () {
            sheets.forEach(function (s) { if (s.box.clientWidth) s.box.style.setProperty('--s', s.scale()); });
            clearTimeout(late); late = setTimeout(function () { sheets.forEach(function (s) { show(s, lib); }); }, 200);
        });
        sheets.forEach(function (s) { watcher.observe(s.node); sizes.observe(s.box); s.box.style.setProperty('--s', s.scale()); });
    }

    /** Opens a picture. It is measured in units that make its longest side 800, so text sizes feel the same for any picture. */
    async function openPhoto(chosen) {
        close();
        var pic = await window.ImageTools.open(chosen), canvas = el('canvas', 'ed-canvas');
        try {
            var k = Math.min(1, Math.sqrt(MAX_PIXELS / (pic.width * pic.height))), g;
            canvas.width = Math.max(1, Math.floor(pic.width * k)); canvas.height = Math.max(1, Math.floor(pic.height * k));
            g = canvas.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height);
            g.imageSmoothingQuality = 'high'; g.drawImage(pic.img, 0, 0, canvas.width, canvas.height);
        } finally { pic.close(); }
        file = chosen;
        var unit = 800 / Math.max(canvas.width, canvas.height), sheet = makeSheet({ width: canvas.width * unit, height: canvas.height * unit }, 0);
        sheet.canvas.replaceWith(canvas); sheet.canvas = canvas; sheet.drawn = 1;
        sheets = [sheet];
        $('edit-pages').append(sheet.node);
        setZoom(1); setMode('edit'); rebuild(); buttons();
        sizes = new ResizeObserver(function () { if (sheet.box.clientWidth) sheet.box.style.setProperty('--s', sheet.scale()); });
        sizes.observe(sheet.box); sheet.box.style.setProperty('--s', sheet.scale());
        if (document.fonts) await Promise.all(['400', '700', 'italic 400', 'italic 700'].map(function (f) { return document.fonts.load(f + ' 16px "Editor Sans"').catch(function () {}); }));
    }

    /** The edited picture at its full size: PNG for a PNG, JPEG for anything else. */
    async function savePhoto() {
        drop();
        if (document.fonts) await document.fonts.ready;
        var sheet = sheets[0], canvas = el('canvas'), g = canvas.getContext('2d'), k = sheet.canvas.width / sheet.view.width, used = [];
        state.items.forEach(function (o) { if (o.pic) used.push(pics[o.pic].img.decode()); if (o.cover) used.push(pics[o.cover.pic].img.decode()); });
        await Promise.all(used);
        canvas.width = sheet.canvas.width; canvas.height = sheet.canvas.height;
        g.drawImage(sheet.canvas, 0, 0); g.scale(k, k); g.imageSmoothingQuality = 'high'; g.lineCap = g.lineJoin = 'round';
        state.items.forEach(function (o) { if (o.cover) g.drawImage(pics[o.cover.pic].img, o.cover.x, o.cover.y, o.cover.w, o.cover.h); });
        state.items.forEach(function (o) {
            g.fillStyle = g.strokeStyle = o.color || '#000';
            if (o.type === 'image') g.drawImage(pics[o.pic].img, o.x, o.y, o.w, o.h);
            else if (o.type === 'ink') { g.lineWidth = o.width; g.stroke(new Path2D(trace(o, o.x, o.y))); }
            else if (o.type === 'text') {
                var base = o.y + baseline(o) * o.size;
                g.font = css(o) + o.size + 'px ' + FONTS[o.font].css; g.fontKerning = 'none';
                linesOf(o).forEach(function (line, n) { g.fillText(line, o.x, base + n * LINE * o.size); });
            } else { g.globalCompositeOperation = o.type === 'mark' ? 'multiply' : 'source-over'; g.fillRect(o.x, o.y, o.w, o.h); g.globalCompositeOperation = 'source-over'; }
        });
        var blob = await window.ImageTools.toBlob(canvas, file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.95);
        var out = { blob: blob, width: canvas.width, height: canvas.height };
        canvas.width = 0; saved = last;
        return out;
    }

    function setZoom(next) {
        zoom = clamp(next, 0.5, 3);
        $('edit-pages').style.setProperty('--zoom', zoom);
        $('edit-zoom').textContent = Math.round(zoom * 100) + '%';
        $('edit-out').disabled = zoom <= 0.5; $('edit-in').disabled = zoom >= 3;
    }

    // ---- Writing the PDF ----

    /** The lines of a text box as they are broken on screen. */
    function linesOf(o) {
        var text = nodeOf(o).querySelector('.ed-mirror').firstChild, lines = [''], range = document.createRange(), top = null, step = o.size * LINE * sheets[o.page].scale();
        for (var i = 0; i < o.text.length; i++) {
            var ch = o.text[i];
            if (ch === '\n') { lines.push(''); top = null; continue; }
            range.setStart(text, i); range.setEnd(text, i + 1);
            var r = range.getBoundingClientRect();
            if (r.height && ch.trim()) { var mid = r.top + r.height / 2; if (top !== null && mid - top > step / 2) lines.push(''); top = mid; }
            lines[lines.length - 1] += ch;
        }
        return lines.map(function (l) { return l.trimEnd(); });
    }

    /** A line the PDF's built-in fonts cannot write, such as Nepali, as a sharp picture. */
    async function linePicture(o, text) {
        var wide = measure(o, text) * o.size + o.size, high = o.size * 2, k = Math.min(5, 8000 / wide), canvas = el('canvas'), g;
        canvas.width = Math.ceil(wide * k); canvas.height = Math.ceil(high * k);
        g = canvas.getContext('2d'); g.scale(k, k);
        g.font = css(o) + o.size + 'px ' + FONTS[o.font].css; g.fontKerning = 'none'; g.fillStyle = o.color;
        g.fillText(text, o.size / 2, o.size * 1.3);
        var blob = await window.ImageTools.toBlob(canvas, 'image/png');
        return { bytes: new Uint8Array(await blob.arrayBuffer()), w: canvas.width / k, h: canvas.height / k };
    }

    /** Deletes everything the document no longer uses, so a removed page is really gone from the file. */
    function sweep(doc, P) {
        var context = doc.context, seen = new Set(), todo = [context.trailerInfo.Root, context.trailerInfo.Info];
        while (todo.length) {
            var x = todo.pop();
            if (x instanceof P.PDFRef) { if (!seen.has(x.toString())) { seen.add(x.toString()); todo.push(context.lookup(x)); } }
            else if (x instanceof P.PDFArray) todo.push.apply(todo, x.asArray());
            else if (x instanceof P.PDFDict) x.entries().forEach(function (e) { todo.push(e[1]); });
            else if (x instanceof P.PDFStream) todo.push(x.dict);
        }
        context.enumerateIndirectObjects().forEach(function (pair) { if (!seen.has(pair[0].toString())) context.delete(pair[0]); });
    }

    function removePages(doc, P, indexes) {
        var pages = doc.getPages().slice(), context = doc.context, name = P.PDFName.of;
        indexes.slice().sort(function (a, b) { return b - a; }).forEach(function (i) {
            var annots = pages[i].node.lookup(name('Annots'));
            doc.removePage(i);
            if (annots instanceof P.PDFArray) annots.asArray().forEach(function (a) { if (a instanceof P.PDFRef) context.delete(a); });
            context.delete(pages[i].ref);
        });
        var form = doc.catalog.lookup(name('AcroForm')), fields = form instanceof P.PDFDict && form.lookup(name('Fields'));
        if (fields instanceof P.PDFArray) for (var f = fields.size() - 1; f >= 0; f--) if (!fields.lookup(f)) fields.remove(f);
        sweep(doc, P);
    }

    async function save() {
        drop();
        var P = await pdfLib(), doc = await P.PDFDocument.load(file, { updateMetadata: false }), pages = doc.getPages().slice(), fonts = {}, images = {}, drawnText = 0;
        if (document.fonts) await document.fonts.ready;
        function color(c) { return P.rgb(parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255); }
        async function font(o) {
            var f = FONTS[o.font], ending = (o.bold ? 'Bold' : '') + (o.italic ? f.slant : '') || f.plain, name = f.pdf + (ending ? '-' + ending : '');
            if (!fonts[name]) { var made = await doc.embedFont(name); fonts[name] = { font: made, has: new Set(made.getCharacterSet()) }; }
            return fonts[name];
        }
        if (state.removed.length) removePages(doc, P, state.removed);
        for (var i = 0; i < sheets.length; i++) {
            var items = state.items.filter(function (o) { return o.page === i; });
            if (!items.length || state.removed.indexOf(i) >= 0) continue;
            var page = pages[i], view = sheets[i].view, H = view.height;
            // Draw in the page as it is seen, whatever its rotation, crop or units.
            var at = function (x, y) { return view.convertToPdfPoint(x, H - y); }, zero = at(0, 0), right = at(1, 0), up = at(0, 1);
            page.pushOperators(P.pushGraphicsState(), P.concatTransformationMatrix(right[0] - zero[0], right[1] - zero[1], up[0] - zero[0], up[1] - zero[1], zero[0], zero[1]), P.setLineJoin(P.LineJoinStyle.Round));
            var box = function (b, c, extra) { page.drawRectangle(Object.assign({ x: b.x, y: H - b.y - b.h, width: b.w, height: b.h, color: color(c) }, extra)); };
            items.forEach(function (o) { if (o.cover) box(o.cover, o.cover.color); });
            for (var n = 0; n < items.length; n++) {
                var o = items[n];
                if (o.type === 'cover') box(o, o.color);
                else if (o.type === 'mark') box(o, o.color, { blendMode: P.BlendMode.Multiply });
                else if (o.type === 'ink') page.drawSvgPath(trace(o, o.x, o.y), { x: 0, y: H, borderColor: color(o.color), borderWidth: o.width, borderLineCap: P.LineCapStyle.Round });
                else if (o.type === 'image') {
                    var pic = pics[o.pic];
                    images[o.pic] = images[o.pic] || await (pic.jpeg ? doc.embedJpg(pic.bytes) : doc.embedPng(pic.bytes));
                    page.drawImage(images[o.pic], { x: o.x, y: H - o.y - o.h, width: o.w, height: o.h });
                } else if (o.text.trim()) {
                    var use = await font(o), lines = linesOf(o), base = o.y + baseline(o) * o.size;
                    for (var l = 0; l < lines.length; l++) {
                        var y = H - base - l * LINE * o.size;
                        if (!lines[l].trim()) continue;
                        if (Array.from(lines[l]).every(function (ch) { return use.has.has(ch.codePointAt(0)); })) page.drawText(lines[l], { x: o.x, y: y, size: o.size, font: use.font, color: color(o.color) });
                        else {
                            var shot = await linePicture(o, lines[l]);
                            page.drawImage(await doc.embedPng(shot.bytes), { x: o.x - o.size / 2, y: y - (shot.h - 1.3 * o.size), width: shot.w, height: shot.h });
                            drawnText++;
                        }
                    }
                }
            }
            page.pushOperators(P.popGraphicsState());
        }
        var blob = new Blob([await doc.save()], { type: 'application/pdf' });
        saved = last;
        return { blob: blob, pages: sheets.length - state.removed.length, drawnText: drawnText };
    }

    // ---- Buttons and keys ----

    $('edit-tools').querySelectorAll('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
    $('edit-undo').addEventListener('click', function () { drop(); travel(done, undone); });
    $('edit-redo').addEventListener('click', function () { drop(); travel(undone, done); });
    $('edit-in').addEventListener('click', function () { setZoom(zoom + 0.25); });
    $('edit-out').addEventListener('click', function () { setZoom(zoom - 0.25); });
    $('edit-color').addEventListener('input', function (e) { restyle({ color: e.target.value }); });
    $('edit-width').addEventListener('change', function (e) { restyle({ width: clamp(Number(e.target.value) || 2, 0.5, 30) }); });
    $('edit-size').addEventListener('change', function (e) { restyle({ size: clamp(Number(e.target.value) || 12, 4, 200) }); });
    $('edit-font').addEventListener('change', function (e) { restyle({ font: e.target.value }); });
    $('edit-bold').addEventListener('click', function () { restyle({ bold: !subject().bold }); });
    $('edit-italic').addEventListener('click', function () { restyle({ italic: !subject().italic }); });

    function outside(e) { if (picked && !(e.target.closest && e.target.closest('.ed-item.on, .ed-style'))) drop(); }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', function (e) {
        if (!file || $(panel).hidden) return;
        var typing = /^(TEXTAREA|INPUT|SELECT)$/.test(e.target.tagName), o = picked && find(picked);
        if ((e.ctrlKey || e.metaKey) && !typing && /^[zy]$/i.test(e.key)) { e.preventDefault(); $(e.key.toLowerCase() === 'y' || e.shiftKey ? 'edit-redo' : 'edit-undo').click(); return; }
        if (e.key === 'Escape') { if (picked) drop(); else if (mode !== 'edit') setMode('edit'); return; }
        if (!o || typing || !e.target.closest('.ed-item')) return;
        var by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], far = e.shiftKey ? 10 : 1;
        if (by) { e.preventDefault(); shift(o, o.x + by[0] * far, o.y + by[1] * far); place(o); }
        else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(); }
    });

    function changed() { return !!file && (last !== saved || (!!picked && JSON.stringify(find(picked)) !== before)); }
    window.addEventListener('beforeunload', function (e) { if (changed()) e.preventDefault(); });

    return { open: photo ? openPhoto : open, close: close, save: photo ? savePhoto : save, changed: changed, addPicture: addPicture };
    }

    // The picture editor has the same controls as the PDF editor, so they are copied from it.
    var work = $id('edit-work').cloneNode(true);
    [work].concat(Array.from(work.querySelectorAll('[id]'))).forEach(function (n) { n.id = n.id.replace(/^edit-/, 'photo-'); });
    work.querySelector('#photo-other').textContent = 'Open another picture';
    work.querySelector('#photo-save').textContent = 'Download picture';
    work.querySelector('#photo-pages').classList.add('ed-photo');
    $id('photo-drop').after(work);

    window.PdfEditor = create('edit', 'pdf-editor', false);
    window.PdfEditor.lib = pdfLib; // PDF Pages writes files with it too
    window.PhotoEditor = create('photo', 'image-editor', true);
})();
