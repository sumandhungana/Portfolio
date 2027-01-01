/* PDF to Word: reads a PDF with PDF.js, works out paragraphs, tables, columns and pictures, and writes a .docx. */
(function () {
    'use strict';

    var LIB = new URL('lib/', document.baseURI).href, loading;

    function load() {
        loading = loading || Promise.all([import(LIB + 'pdfjs/pdf.min.mjs'), window.ImageTools.zip()]).then(function (all) {
            all[0].GlobalWorkerOptions.workerSrc = LIB + 'pdfjs/pdf.worker.min.mjs';
            return all[0];
        }).catch(function (error) { loading = null; throw error; });
        return loading;
    }

    function median(list) {
        var sorted = list.slice().sort(function (a, b) { return a - b; });
        return sorted.length ? sorted[sorted.length >> 1] : 0;
    }
    function min(list, key) { return list.reduce(function (m, x) { return Math.min(m, x[key]); }, Infinity); }
    function max(list, key) { return list.reduce(function (m, x) { return Math.max(m, x[key]); }, -Infinity); }

    // ---- Reading a page ----

    var KNOWN = ['Arial', 'Calibri', 'Cambria', 'Candara', 'Century Gothic', 'Consolas', 'Courier New', 'Garamond', 'Georgia', 'Helvetica', 'Kalimati', 'Mangal', 'Nirmala UI', 'Preeti',
        'Segoe UI', 'Tahoma', 'Times New Roman', 'Trebuchet MS', 'Verdana'];

    /** What Word should use for a PDF font: a font people have, plus bold and italic. */
    function fontStyle(page, name, family) {
        var data = {}, real;
        try { data = page.commonObjs.has(name) ? page.commonObjs.get(name) : {}; } catch (e) { /* the font did not load */ }
        real = (data.name || '').replace(/^[A-Z]{6}\+/, '');
        var plain = real.toLowerCase().replace(/[^a-z]/g, '');
        var known = KNOWN.find(function (k) { return plain.indexOf(k.toLowerCase().replace(/[^a-z]/g, '')) === 0; });
        if (known === 'Helvetica') known = 'Arial';
        return {
            name: real, font: known || (/courier|mono/i.test(real + family) ? 'Courier New' : /times|roman|serif/i.test(real + family) && !/sans/i.test(real + family) ? 'Times New Roman' : 'Arial'),
            bold: /bold|black|heavy|semibd|demi/i.test(real) || !!(data.bold || data.black), italic: /italic|oblique/i.test(real) || !!data.italic
        };
    }

    /** Text pieces with a top-left origin, in points. */
    function readText(page, view, content, lib) {
        var styles = {}, items = [], turned = [];
        content.items.forEach(function (item) {
            if (!item.str) return;
            var t = lib.Util.transform(view.transform, item.transform), size = Math.hypot(t[2], t[3]);
            if (!size) return;
            var style = styles[item.fontName] = styles[item.fontName] || fontStyle(page, item.fontName, (content.styles[item.fontName] || {}).fontFamily || '');
            var piece = { text: item.str, x: t[4], x1: t[4] + item.width, y: t[5], size: size, style: style };
            if (Math.abs(t[1]) > Math.abs(t[0]) * 0.1 || t[0] < 0) { if (item.str.trim()) turned.push(piece); } else items.push(piece);
        });
        return { items: items, turned: turned };
    }

    /** Pictures and ruled lines, found by following the page's drawing commands. */
    async function readDrawings(page, view, ops, lib) {
        var OPS = lib.OPS, U = lib.Util, now = view.transform.slice(), stack = [], images = [], lines = [], dots = [];
        function box(m, b) {
            var xs = [], ys = [];
            [[b[0], b[1]], [b[2], b[1]], [b[0], b[3]], [b[2], b[3]]].forEach(function (p) { xs.push(m[0] * p[0] + m[2] * p[1] + m[4]); ys.push(m[1] * p[0] + m[3] * p[1] + m[5]); });
            return { x: Math.min.apply(0, xs), x1: Math.max.apply(0, xs), y: Math.min.apply(0, ys), y1: Math.max.apply(0, ys) };
        }
        for (var i = 0; i < ops.fnArray.length; i++) {
            var fn = ops.fnArray[i], args = ops.argsArray[i];
            if (fn === OPS.save) stack.push(now.slice());
            else if (fn === OPS.restore) now = stack.pop() || now;
            else if (fn === OPS.transform) now = U.transform(now, args);
            else if (fn === OPS.paintFormXObjectBegin) { stack.push(now.slice()); if (args[0]) now = U.transform(now, args[0]); }
            else if (fn === OPS.paintFormXObjectEnd) now = stack.pop() || now;
            else if (fn === OPS.constructPath && args[2] && args[2].length === 4) {
                var b = box(now, args[2]);
                var bw = b.x1 - b.x, bh = b.y1 - b.y;
                if (bw > 1.8 && bw < 9 && Math.abs(bw - bh) < 0.25 * bw) dots.push(b);
                else if ((b.x1 - b.x < 2.5) !== (b.y1 - b.y < 2.5)) lines.push(b);
                else if (b.x1 - b.x > 15 && b.y1 - b.y > 8) lines.push({ x: b.x, x1: b.x1, y: b.y, y1: b.y, box: true });
            } else if (fn === OPS.paintImageXObject || fn === OPS.paintInlineImageXObject) {
                var place = box(now, [0, 0, 1, 1]);
                if (place.x1 - place.x < 6 || place.y1 - place.y < 6) continue;
                var source = fn === OPS.paintInlineImageXObject ? args[0] : await object(page, args[0]);
                if (source) images.push(Object.assign(place, { source: source, flipX: now[0] < 0, flipY: now[3] > 0, turned: Math.abs(now[1]) > Math.abs(now[0]) }));
            }
        }
        return { images: images, lines: lines, dots: dots };
    }

    function object(page, id) {
        var store = String(id).indexOf('g_') === 0 ? page.commonObjs : page.objs;
        return new Promise(function (resolve) {
            var late = setTimeout(function () { resolve(null); }, 8000);
            try { store.get(id, function (value) { clearTimeout(late); resolve(value); }); } catch (e) { clearTimeout(late); resolve(null); }
        });
    }

    /** A PDF.js picture as PNG or JPEG bytes. */
    async function picture(image) {
        var s = image.source, w = s.width, h = s.height, canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        var g = canvas.getContext('2d');
        if (s.bitmap) g.drawImage(s.bitmap, 0, 0);
        else if (s.data) {
            var out = g.createImageData(w, h), d = out.data, src = s.data, n = w * h, p;
            if (s.kind === 1) { // one bit a pixel
                var row = (w + 7) >> 3;
                for (p = 0; p < n; p++) { var on = src[Math.floor(p / w) * row + ((p % w) >> 3)] >> (7 - (p % w) % 8) & 1; d[p * 4] = d[p * 4 + 1] = d[p * 4 + 2] = on ? 255 : 0; d[p * 4 + 3] = 255; }
            } else if (s.kind === 2) for (p = 0; p < n; p++) { d[p * 4] = src[p * 3]; d[p * 4 + 1] = src[p * 3 + 1]; d[p * 4 + 2] = src[p * 3 + 2]; d[p * 4 + 3] = 255; }
            else d.set(src.subarray(0, n * 4));
            g.putImageData(out, 0, 0);
        } else return null;
        if (image.flipX || image.flipY || image.turned) { // keep it simple: only mirrored pictures are put right
            var c2 = document.createElement('canvas'); c2.width = w; c2.height = h;
            var g2 = c2.getContext('2d');
            g2.translate(image.flipX ? w : 0, image.flipY ? h : 0); g2.scale(image.flipX ? -1 : 1, image.flipY ? -1 : 1); g2.drawImage(canvas, 0, 0);
            canvas = c2;
        }
        var clear = false, px = canvas.getContext('2d').getImageData(0, 0, w, h).data;
        for (var i = 3; i < px.length; i += 4) if (px[i] < 250) { clear = true; break; }
        var type = clear || w * h < 90000 ? 'image/png' : 'image/jpeg', blob = await window.ImageTools.toBlob(canvas, type, 0.9);
        canvas.width = canvas.height = 0;
        return { type: 'img', data: new Uint8Array(await blob.arrayBuffer()), ext: type === 'image/png' ? 'png' : 'jpeg' };
    }

    // ---- Working out the layout ----

    /** Rows of text, each split into segments wherever there is a wide gap. */
    function toRows(items) {
        var rows = [];
        items.filter(function (it) { return it.text.trim(); }).sort(function (a, b) { return a.y - b.y || a.x - b.x; }).forEach(function (it) {
            for (var i = rows.length - 1; i >= 0 && i > rows.length - 5; i--) {
                if (Math.abs(rows[i].y - it.y) < 0.45 * Math.min(rows[i].size, it.size)) { rows[i].items.push(it); rows[i].size = Math.max(rows[i].size, it.size); return; }
            }
            rows.push({ y: it.y, size: it.size, items: [it] });
        });
        rows.forEach(function (row) {
            var spaces = items.filter(function (it) { return !it.text.trim() && Math.abs(it.y - row.y) < 0.45 * row.size; });
            row.segs = [];
            row.items.sort(function (a, b) { return a.x - b.x; }).forEach(function (it) {
                var seg = row.segs[row.segs.length - 1], gap = seg ? it.x - seg.x1 : 0;
                if (!seg || gap > 1.5 * Math.min(row.size, it.size)) { row.segs.push({ x: it.x, x1: it.x1, bullet: it.bullet, y: row.y, size: it.size, runs: [run(it, it.text.replace(/^\s+/, ''))] }); return; }
                var last = seg.runs[seg.runs.length - 1];
                var spaced = /\s$/.test(last.text) || /^\s/.test(it.text);
                if (!spaced && (gap > 0.14 * it.size || spaces.some(function (s) { return s.x >= seg.x1 - 1 && s.x1 <= it.x + 1; }))) last.text += ' ';
                add(seg.runs, run(it, it.text));
                seg.x1 = Math.max(seg.x1, it.x1); seg.size = Math.max(seg.size, it.size);
            });
            delete row.items;
        });
        return rows;
    }

    function run(it, text) { return { text: text, size: Math.round(it.size * 2) / 2, font: it.style.font, bold: it.style.bold, italic: it.style.italic }; }
    function add(runs, r) {
        var last = runs[runs.length - 1];
        if (last && last.size === r.size && last.font === r.font && last.bold === r.bold && last.italic === r.italic) last.text += r.text; else runs.push(Object.assign({}, r));
    }
    function words(runs) { return runs.map(function (r) { return r.text; }).join(''); }

    /** Newspaper columns: finds an empty strip with real lines of text on both sides. */
    function findColumns(segs) {
        var left = min(segs, 'x'), right = max(segs, 'x1'), width = right - left, best = null;
        if (segs.length < 10 || width < 200) return null;
        var sorted = segs.slice().sort(function (a, b) { return a.y - b.y; });
        for (var x = left + width * 0.28; x < left + width * 0.72; x += 3) {
            var group = [];
            for (var i = 0; i <= sorted.length; i++) {
                var s = sorted[i];
                if (s && !(s.x < x - 3 && s.x1 > x + 3)) { group.push(s); continue; }
                var a = group.filter(function (q) { return q.x1 <= x + 3; }), b = group.filter(function (q) { return q.x1 > x + 3; });
                for (var tail = true; tail && a.length > 3 && b.length > 3;) { // sorted from top to bottom
                    tail = false;
                    [[a, b], [b, a]].forEach(function (pair) {
                        var p = pair[0], o = pair[1], z = p.length - 1;
                        if (!tail && p[z].y > o[o.length - 1].y + 1.5 * p[z].size && p[z].y - p[z - 1].y > 1.6 * p[z].size && p[z].y - o[o.length - 1].y > p[z].y - p[z - 1].y - 1) { p.pop(); tail = true; }
                        else if (!tail && p[0].y < o[0].y - 1.5 * p[0].size && p[1].y - p[0].y > 1.6 * p[0].size) { p.shift(); tail = true; }
                    });
                }
                if (a.length >= 4 && b.length >= 4) {
                    var wa = max(a, 'x1') - min(a, 'x'), wb = max(b, 'x1') - min(b, 'x');
                    var full = function (list, w) { return median(list.map(function (q) { return q.x1 - q.x; })) > 0.7 * w; };
                    if (wa > 110 && wb > 110 && full(a, wa) && full(b, wb) && (!best || group.length > best.size)) best = { size: group.length, a: a, b: b, y: Math.min(a[0].y, b[0].y), y1: Math.max(a[a.length - 1].y, b[b.length - 1].y) };
                }
                group = [];
            }
        }
        return best;
    }

    function layout(items, lines) {
        var segs = [].concat.apply([], toRows(items).map(function (r) { return r.segs; })), cut = findColumns(segs);
        if (!cut) return blocks(toRows(items), lines);
        var at = function (test) { return items.filter(test); };
        var inside = function (it) { return it.y >= cut.y - 1 && it.y <= cut.y1 + 1; }, edge = min(cut.b, 'x') - 2;
        return [].concat(
            layout(at(function (it) { return it.y < cut.y - 1; }), lines),
            layout(at(function (it) { return inside(it) && it.x < edge; }), lines).map(function (b) { b.column = 1; return b; }),
            layout(at(function (it) { return inside(it) && it.x >= edge; }), lines).map(function (b) { b.column = 2; return b; }),
            layout(at(function (it) { return it.y > cut.y1 + 1; }), lines));
    }

    function columnsOf(rows) {
        var spans = [];
        [].concat.apply([], rows.map(function (r) { return r.segs; })).sort(function (a, b) { return a.x - b.x; }).forEach(function (s) {
            var last = spans[spans.length - 1];
            if (last && s.x < last.x1 + 4) last.x1 = Math.max(last.x1, s.x1); else spans.push({ x: s.x, x1: s.x1 });
        });
        return spans;
    }

    /** Rows become tables where the text lines up in columns, and paragraphs everywhere else. */
    function blocks(rows, lines) {
        if (!rows.length) return [];
        var out = [], area = { x: Infinity, x1: -Infinity }, i = 0, loose = [];
        rows.forEach(function (r) { area.x = Math.min(area.x, r.segs[0].x); area.x1 = Math.max(area.x1, r.segs[r.segs.length - 1].x1); });
        function flush() { out.push.apply(out, paragraphs(loose, area)); loose = []; }
        while (i < rows.length) {
            var group = [rows[i]], cols = columnsOf(group), j = i + 1;
            if (rows[i].segs.length > 1) {
                for (; j < rows.length; j++) {
                    var next = rows[j], more = columnsOf(group.concat([next]));
                    if (more.length < Math.max(2, cols.length - (cols.length > 3 ? 1 : 0)) || next.y - rows[j - 1].y > 4 * next.size) break;
                    if (next.segs.length === 1 && next.segs[0].x1 - next.segs[0].x > 0.5 * (area.x1 - area.x)) break;
                    if (next.segs.length === 1 && LISTED.test(words(next.segs[0].runs))) break; // a list, not a table row
                    group.push(next); cols = more;
                }
                while (group.length > 1 && group[group.length - 1].segs.length === 1 && group[group.length - 1].y - group[group.length - 2].y > 1.9 * group[group.length - 1].size) group.pop();
            }
            if (group.length > 1 && group.filter(function (r) { return r.segs.length > 1; }).length > 1) {
                flush();
                out.push(table(group, columnsOf(group), lines));
                i += group.length;
            } else { loose.push(rows[i]); i++; }
        }
        flush();
        return out;
    }

    function table(rows, cols, lines) {
        var top = rows[0].y - rows[0].size * 1.6, bottom = rows[rows.length - 1].y + rows[0].size;
        var ruled = lines.filter(function (l) { return l.y1 >= top && l.y <= bottom && l.x1 >= cols[0].x - 12 && l.x <= cols[cols.length - 1].x1 + 12; }).length > 2;
        var body = [];
        rows.forEach(function (row, r) {
            var cells = cols.map(function () { return []; });
            row.segs.forEach(function (s) {
                var c = cols.findIndex(function (k) { return s.x >= k.x - 1 && s.x < k.x1 + 1; });
                var cell = cells[c < 0 ? 0 : c];
                if (cell.length) cell[cell.length - 1].text += ' ';
                s.runs.forEach(function (q) { add(cell, q); });
            });
            var before = body[body.length - 1];
            if (before && !cells[0].length && row.y - rows[r - 1].y < 1.5 * row.size) cells.forEach(function (cell, c) { // a wrapped line of the row above
                if (before[c].length && cell.length) before[c][before[c].length - 1].text += ' ';
                cell.forEach(function (q) { add(before[c], q); });
            }); else body.push(cells);
        });
        var align = cols.map(function (k, c) {
            var in1 = [].concat.apply([], rows.slice(1).map(function (r) { return r.segs.filter(function (s) { return s.x >= k.x - 1 && s.x < k.x1 + 1; }); }));
            var spread = function (f) { var v = in1.map(f); return Math.max.apply(0, v) - Math.min.apply(0, v); };
            if (c === 0 || in1.length < 2 || spread(function (s) { return s.x1 - s.x; }) < 2) return 'left';
            var l = spread(function (s) { return s.x; }), rr = spread(function (s) { return s.x1; }), m = spread(function (s) { return (s.x + s.x1) / 2; });
            return l < 2 ? 'left' : rr < 2 ? 'right' : m < 2 ? 'center' : 'left';
        });
        var pitch = median(rows.slice(1).map(function (r, k) { return r.y - rows[k].y; }));
        return { type: 'table', pitch: Math.min(pitch, 60), x: cols[0].x, y: top, y1: bottom, ruled: ruled, align: align, rows: body,
            widths: cols.map(function (k, c) { return c < cols.length - 1 ? cols[c + 1].x - k.x : k.x1 - k.x + 14; }) };
    }

    var LISTED = /^\s*([•●○▪■◦‣➢✓–—*-]\s|[\(\[]?[0-9०-९]{1,3}[.)\]]\s|[\(]?[a-zA-Z][.)]\s)/;

    function paragraphs(rows, area) {
        var out = [], now = null, width = area.x1 - area.x;
        rows.forEach(function (row, i) {
            var first = row.segs[0], last = row.segs[row.segs.length - 1], text = words(first.runs), before = rows[i - 1], gap = before ? row.y - before.y : 0;
            var joins = now && row.segs.length === 1 && before.segs.length === 1 && Math.abs(row.size - before.size) < 0.6 && gap < 1.95 * row.size && gap < (now.leading || gap) * 1.25 + 0.5 && !LISTED.test(text)
                && (now.align === 'center' ? Math.abs((first.x + first.x1) / 2 - now.middle) < 4 : before.segs[0].x1 > area.x1 - Math.max(0.16 * width, 30) && first.x <= now.x + 3 || (now.list && now.hang && Math.abs(first.x - now.hang) < 3 && before.segs[0].x1 > area.x1 - 0.2 * width));
            if (now && now.list && now.lines === 1 && !joins && row.segs.length === 1 && !LISTED.test(text) && first.x > now.x + 4 && first.x < now.x + 45 && gap < 1.95 * row.size && before.segs[before.segs.length - 1].x1 > area.x1 - 0.2 * width) { joins = true; now.hang = first.x; }
            if (joins) {
                var end = now.runs[now.runs.length - 1];
                if (/(^|[\s(])[A-Za-z]{2,}-$/.test(end.text) && /^[a-z]/.test(text)) end.text = end.text.slice(0, -1); else if (!/\s$/.test(end.text)) end.text += ' ';
                first.runs.forEach(function (r) { add(now.runs, r); });
                now.leading = now.leading || gap; now.lines++; now.y1 = row.y; now.x = now.list ? now.x : Math.min(now.x, first.x); if (now.lines === 2 && !now.list) now.firstLine = Math.max(0, now.start - first.x);
                now.full = now.full && (first.x1 > area.x1 - 2 || i === rows.length - 1 || rows[i + 1].y - row.y > gap * 1.25 || first.x1 > area.x1 - 2);
                return;
            }
            var l = (first.bullet === undefined ? first.x : first.bullet) - area.x, r = area.x1 - last.x1, one = row.segs.length === 1;
            now = { type: 'p', runs: [], x: first.bullet === undefined ? first.x : first.bullet, start: first.x, y: row.y - row.size, y1: row.y, size: row.size, lines: 1, list: LISTED.test(text), hang: first.bullet === undefined ? 0 : first.x, full: first.x1 > area.x1 - 2,
                middle: (first.x + last.x1) / 2, tabs: [], align: one && l > 0.06 * width && Math.abs(l - r) < Math.max(4, 0.02 * width) && !LISTED.test(text) ? 'center' : one && r < 3 && l > 0.4 * width ? 'right' : 'left' };
            row.segs.forEach(function (s, k) {
                if (k) { var atEnd = k === row.segs.length - 1 && area.x1 - s.x1 < 6; now.tabs.push({ at: atEnd ? s.x1 : s.x, right: atEnd }); now.runs[now.runs.length - 1].text += '\t'; }
                s.runs.forEach(function (q) { add(now.runs, q); });
            });
            out.push(now);
        });
        out.forEach(function (p) { if (p.lines > 2 && p.full && p.align === 'left') p.align = 'both'; });
        return out;
    }

    // ---- Writing the Word file ----

    function xml(text) {
        return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/g, '$1')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
    function tw(points) { return Math.round(points * 20); }

    function runXml(r) {
        var complex = /[\u0590-\u08ff\u0900-\u0dff]/.test(r.text), cs = complex && r.font !== 'Kalimati' && r.font !== 'Mangal' ? 'Nirmala UI' : r.font, size = Math.max(2, Math.round(r.size * 2));
        return '<w:r><w:rPr><w:rFonts w:ascii="' + r.font + '" w:hAnsi="' + r.font + '" w:cs="' + cs + '"/>' + (r.bold ? '<w:b/><w:bCs/>' : '') + (r.italic ? '<w:i/><w:iCs/>' : '')
            + '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>' + (complex ? '<w:cs/>' : '') + '</w:rPr>'
            + r.text.split('\t').map(function (t) { return t ? '<w:t xml:space="preserve">' + xml(t) + '</w:t>' : ''; }).join('<w:tab/>') + '</w:r>';
    }

    function Doc() { this.media = []; this.body = []; this.sections = []; this.id = 0; }

    Doc.prototype.drawing = function (img, w, h, whole) {
        var n = ++this.id, name = 'image' + n + '.' + img.ext, cx = Math.round(w * 12700), cy = Math.round(h * 12700);
        this.media.push({ name: name, data: img.data });
        var pic = '<wp:docPr id="' + n + '" name="Picture ' + n + '"/><wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="' + n + '" name="' + name + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="img' + n + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>';
        var size = '<wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:effectExtent l="0" t="0" r="0" b="0"/>';
        return '<w:r><w:drawing>' + (whole
            ? '<wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" relativeHeight="' + n + '" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH><wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>' + size + '<wp:wrapNone/>' + pic + '</wp:anchor>'
            : '<wp:inline distT="0" distB="0" distL="0" distR="0">' + size + pic + '</wp:inline>') + '</w:drawing></w:r>';
    };

    /** Adds one PDF page. Pages of the same size share a section, so margins stay the same. */
    Doc.prototype.page = function (page) {
        var self = this, m = page.margin, prior = this.last, broke = false;
        var fresh = !prior || prior.width !== page.width || prior.height !== page.height;
        if (prior && fresh) this.body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/>' + this.section(prior) + '</w:pPr></w:p>');
        if (!fresh) page.margin = m = prior.margin; else this.last = page;
        var breakBefore = !fresh, y = null;
        function lead() { var b = breakBefore && !broke ? '<w:pageBreakBefore/>' : ''; broke = true; return b; }
        if (page.whole) { this.body.push('<w:p><w:pPr>' + lead() + '<w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr>' + this.drawing(page.whole, page.width, page.height, true) + '</w:p>'); return; }
        if (!page.blocks.length) { this.body.push('<w:p><w:pPr>' + lead() + '</w:pPr></w:p>'); return; }
        page.blocks.forEach(function (b) {
            var space = y === null ? 0 : b.y < y - 5 ? 8 : Math.max(0, Math.min(60, b.y - y - (b.type === 'p' ? 0.25 * b.size : 0)));
            if (b.type === 'p') {
                var hang = b.list && b.hang ? b.hang - b.x : 0, left = b.align === 'center' || b.align === 'right' ? 0 : Math.max(0, b.x - (b.column === 2 ? b.edge : m.left)) + hang;
                self.body.push('<w:p><w:pPr>' + lead() + (b.tabs.length ? '<w:tabs>' + b.tabs.map(function (t) { return '<w:tab w:val="' + (t.right ? 'right' : 'left') + '" w:pos="' + tw(t.at - m.left) + '"/>'; }).join('') + '</w:tabs>' : '')
                    + '<w:spacing w:before="' + tw(space) + '" w:after="0"' + (b.leading ? ' w:line="' + tw(b.leading) + '" w:lineRule="atLeast"' : '') + '/>'
                    + '<w:ind w:left="' + tw(left) + '"' + (hang ? ' w:hanging="' + tw(hang) + '"' : b.firstLine > 3 && b.align !== 'center' ? ' w:firstLine="' + tw(b.firstLine) + '"' : '') + '/><w:jc w:val="' + b.align + '"/></w:pPr>' + b.runs.map(runXml).join('') + '</w:p>');
                y = b.y1;
            } else if (b.type === 'img') {
                var room = page.width - m.left - m.right, k = Math.min(1, room / b.w, (page.height - m.top - m.bottom - 12) / b.h), mid = Math.abs(b.x + b.w / 2 - page.width / 2) < 6;
                self.body.push('<w:p><w:pPr>' + lead() + '<w:spacing w:before="' + tw(space) + '" w:after="0"/>' + (mid ? '' : '<w:ind w:left="' + tw(Math.max(0, Math.min(b.x - m.left, room - b.w * k))) + '"/>') + '<w:jc w:val="' + (mid ? 'center' : 'left') + '"/></w:pPr>' + self.drawing(b, b.w * k, b.h * k) + '</w:p>');
                y = b.y + b.h;
            } else {
                var total = b.widths.reduce(function (s, w) { return s + w; }, 0), fit = Math.min(1, (page.width - m.left - m.right + 10) / total), line = b.ruled ? 'single' : 'nil';
                self.body.push('<w:p><w:pPr>' + lead() + '<w:spacing w:before="' + tw(space) + '" w:after="0" w:line="40" w:lineRule="exact"/></w:pPr></w:p><w:tbl><w:tblPr><w:tblW w:w="' + tw(total * fit) + '" w:type="dxa"/><w:tblInd w:w="' + tw(Math.max(0, b.x - m.left)) + '" w:type="dxa"/><w:tblBorders>'
                    + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (e) { return '<w:' + e + ' w:val="' + line + '" w:sz="4" w:space="0" w:color="808080"/>'; }).join('') + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>'
                    + b.widths.map(function (w) { return '<w:gridCol w:w="' + tw(w * fit) + '"/>'; }).join('') + '</w:tblGrid>'
                    + b.rows.map(function (cells) { return '<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="' + tw(b.pitch) + '" w:hRule="atLeast"/></w:trPr>' + cells.map(function (runs, c) { return '<w:tc><w:tcPr><w:tcW w:w="' + tw(b.widths[c] * fit) + '" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr><w:p><w:pPr><w:spacing w:before="20" w:after="20"/><w:jc w:val="' + b.align[c] + '"/></w:pPr>' + runs.map(runXml).join('') + '</w:p></w:tc>'; }).join('') + '</w:tr>'; }).join('') + '</w:tbl>');
                self.body.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="40" w:lineRule="exact"/></w:pPr></w:p>');
                y = b.y1;
            }
        });
    };

    Doc.prototype.section = function (page) {
        var m = page.margin;
        return '<w:sectPr><w:type w:val="nextPage"/><w:pgSz w:w="' + tw(page.width) + '" w:h="' + tw(page.height) + '"' + (page.width > page.height ? ' w:orient="landscape"' : '') + '/><w:pgMar w:top="' + tw(m.top) + '" w:right="' + tw(m.right) + '" w:bottom="' + tw(m.bottom) + '" w:left="' + tw(m.left) + '" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>';
    };

    Doc.prototype.save = function () {
        var zip = new window.JSZip(), head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
        zip.file('[Content_Types].xml', head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
        zip.file('_rels/.rels', head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/officeDocument" Target="word/document.xml"/></Relationships>');
        zip.file('word/_rels/document.xml.rels', head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + rel + '/styles" Target="styles.xml"/>' + this.media.map(function (f, i) { return '<Relationship Id="img' + (i + 1) + '" Type="' + rel + '/image" Target="media/' + f.name + '"/>'; }).join('') + '</Relationships>');
        zip.file('word/styles.xml', head + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Nirmala UI"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>');
        zip.file('word/document.xml', head + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="' + rel + '" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>' + this.body.join('') + this.section(this.last) + '</w:body></w:document>');
        this.media.forEach(function (f) { zip.file('word/media/' + f.name, f.data, { compression: 'STORE' }); });
        return zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
    };

    // ---- Page by page ----

    async function snapshot(page) {
        var one = page.getViewport({ scale: 1 }), view = page.getViewport({ scale: Math.min(2.2, 2400 / Math.max(one.width, one.height)) }), canvas = document.createElement('canvas');
        canvas.width = Math.round(view.width); canvas.height = Math.round(view.height);
        await page.render({ canvas: canvas, viewport: view, background: '#fff' }).promise;
        var blob = await window.ImageTools.toBlob(canvas, 'image/jpeg', 0.88);
        canvas.width = canvas.height = 0;
        return { data: new Uint8Array(await blob.arrayBuffer()), ext: 'jpeg' };
    }

    async function readPage(page, lib) {
        var view = page.getViewport({ scale: 1 }), content = await page.getTextContent(), ops = await page.getOperatorList(), text = readText(page, view, content, lib), drawn = await readDrawings(page, view, ops, lib);
        var letters = text.items.concat(text.turned).reduce(function (n, it) { return n + it.text.trim().length; }, 0);
        var out = { width: view.width, height: view.height, letters: letters, broken: /[\ue000-\uf8ff\ufffd]/.test(text.items.map(function (i) { return i.text; }).join('')) };
        if (letters < 3) { // a scan, or a page that is only a drawing
            if (ops.fnArray.length > 4 || drawn.images.length) out.whole = await snapshot(page);
            out.blocks = []; out.margin = { left: 0, right: 0, top: 0, bottom: 0 };
            return out;
        }
        drawn.dots.forEach(function (dot) { // a small shape just left of a line of text is a bullet
            var line = text.items.filter(function (it) { return it.text.trim() && it.x > dot.x1 && it.x - dot.x1 < 2.2 * it.size && dot.y1 < it.y + 1 && dot.y > it.y - it.size; }).sort(function (a, b) { return a.x - b.x; })[0];
            if (line && !text.items.some(function (it) { return it.text.trim() && it.x1 <= line.x && it.x1 > dot.x && Math.abs(it.y - line.y) < 3; })) { line.text = '•\t' + line.text.replace(/^\s+/, ''); line.bullet = dot.x; }
        });
        out.blocks = layout(text.items, drawn.lines);
        var second = out.blocks.filter(function (b) { return b.column === 2; }), edge = second.length ? min(second, 'x') : 0;
        second.forEach(function (b) { b.edge = edge; });
        text.turned.forEach(function (it) { out.blocks.push({ type: 'p', runs: [run(it, it.text)], x: it.x, y: Infinity, y1: 0, size: it.size, tabs: [], align: 'left' }); });
        for (var i = 0; i < drawn.images.length; i++) {
            var im = drawn.images[i], w = im.x1 - im.x, h = im.y1 - im.y;
            if (w * h > 0.8 * view.width * view.height) continue; // the page background behind real text
            var img = await picture(im).catch(function () { return null; });
            if (!img) continue;
            Object.assign(img, { x: im.x, y: im.y, w: w, h: h });
            var at = out.blocks.findIndex(function (b) { return b.y >= im.y - 2 && !(b.column === 2 && im.x1 < b.edge); });
            out.blocks.splice(at < 0 ? out.blocks.length : at, 0, img);
        }
        var x = Math.min(min(out.blocks.filter(function (b) { return b.type !== 'p' || b.align !== 'center'; }).concat([{ x: view.width * 0.2 }]), 'x'), view.width * 0.2), y = min(out.blocks, 'y');
        var right = text.items.reduce(function (m, it) { return it.text.trim() ? Math.max(m, it.x1) : m; }, 0), side = Math.max(14, x);
        out.margin = { left: side, right: Math.max(14, Math.min(side, view.width - right - 2)), top: Math.max(14, Math.min(72, y)), bottom: 18 };
        return out;
    }

    /** Starts opening a PDF with the letter shapes and decoders it may need. */
    function source(lib, bytes, password) {
        return lib.getDocument({ data: bytes.slice(), password: password || undefined, cMapUrl: LIB + 'pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: LIB + 'pdfjs/standard_fonts/', wasmUrl: LIB + 'pdfjs/wasm/', fontExtraProperties: true, verbosity: 0 });
    }

    /** Converts a PDF. Options: `password`, `pictures` (every page as a picture) and `onPage(n, total)`. */
    async function convert(bytes, options) {
        var lib = await load(), doc = new Doc(), scanned = 0, broken = false;
        var task = source(lib, bytes, options.password);
        try {
            var pdf = await task.promise, pages = [];
            for (var n = 1; n <= pdf.numPages; n++) {
                options.onPage(n, pdf.numPages);
                var page = await pdf.getPage(n), view = page.getViewport({ scale: 1 });
                var got = options.pictures ? { width: view.width, height: view.height, blocks: [], whole: await snapshot(page), margin: { left: 0, right: 0, top: 0, bottom: 0 } } : await readPage(page, lib);
                if (got.whole) scanned++;
                broken = broken || got.broken;
                pages.push(got);
                page.cleanup();
            }
            // One set of margins for each paper size, wide enough for all its pages.
            pages.forEach(function (p) {
                if (p.whole) return;
                pages.forEach(function (q) { if (!q.whole && q.blocks.length && p.width === q.width && p.height === q.height) { p.margin.left = Math.min(p.margin.left, q.margin.left); p.margin.right = Math.min(p.margin.right, q.margin.right); p.margin.top = Math.min(p.margin.top, q.margin.top); } });
            });
            pages.forEach(function (p) { doc.page(p); });
            return { blob: await doc.save(), pages: pdf.numPages, scanned: scanned, broken: broken };
        } finally { task.destroy(); }
    }

    window.PdfToWord = { convert: convert, load: load, source: source, readText: readText, toRows: toRows }; // the PDF editor uses the last four
})();
