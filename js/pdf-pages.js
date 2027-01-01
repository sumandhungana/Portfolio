/* PDF Pages (join, split, reorder, turn, remove), PDF to JPEG, and the box that suggests a tool for any file. pdf.js draws the pages, pdf-lib writes them. Nothing leaves the browser. */
(function () {
    'use strict';

    var T = window.FileTools, el = T.el, plural = T.plural, size = T.size, LIMIT = 16700000; // the largest canvas, in pixels, that iPhones can draw
    function $(id) { return document.getElementById(id); }

    /** Page numbers such as "1-3, 5" as a list counting from 0, or null if it cannot be read. */
    function range(text, total) {
        var out = [], plain = text.replace(/[०-९]/g, function (d) { return d.charCodeAt(0) - 0x966; }).replace(/[–—]|\bto\b/g, '-').trim();
        if (!plain) return out;
        var ok = plain.replace(/,\s*$/, '').split(/,/).every(function (part) {
            var m = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(part);
            if (!m) return false;
            var a = Number(m[1]), b = m[2] ? Number(m[2]) : a, step = a <= b ? 1 : -1;
            if (Math.min(a, b) < 1 || Math.max(a, b) > total) return false;
            for (var n = a; n !== b + step; n += step) if (out.indexOf(n - 1) < 0) out.push(n - 1);
            return true;
        });
        return ok ? out : null;
    }

    function wrong(error) {
        return error.locked || error.name === 'PasswordException' || /encrypted/i.test(error.message) ? ' is protected with a password or a lock, so its pages cannot be changed here.' : ' could not be opened. It may be damaged.';
    }

    /** Draws a page. `wide` is its width on screen, or 0 to use `scale`. */
    async function paint(page, turn, wide, scale) {
        var rotation = (page.rotate + turn) % 360, one = page.getViewport({ scale: 1, rotation: rotation });
        var k = Math.min(wide ? wide / Math.max(one.width, one.height) : scale, Math.sqrt(LIMIT / (one.width * one.height))), view = page.getViewport({ scale: k, rotation: rotation }), canvas = el('canvas');
        canvas.width = Math.max(1, Math.floor(view.width)); canvas.height = Math.max(1, Math.floor(view.height));
        await page.render({ canvas: canvas, viewport: view, background: '#fff' }).promise;
        return canvas;
    }

    async function zipped(files, name) {
        var JSZip = await window.ImageTools.zip(), zip = new JSZip(), link = el('a');
        files.forEach(function (f) { zip.file(f[0], f[1]); });
        var blob = await zip.generateAsync({ type: 'blob' });
        T.offer(link, blob, name); link.click();
        return blob;
    }

    // ---- PDF Pages ----

    var pages = [], past = [], books = [], busy = false, dragged = null;

    /** Draws small pages one at a time, and only the ones near the screen. */
    var queue = [], drawing = false;
    var near = new IntersectionObserver(function (seen) {
        seen.forEach(function (s) { if (s.isIntersecting) { near.unobserve(s.target); queue.push(s.target.item); } });
        work();
    }, { rootMargin: '400px' });
    async function work() {
        if (drawing) return;
        drawing = true;
        while (queue.length) {
            var item = queue.shift(), turn = item.turn;
            if (pages.indexOf(item) < 0) continue;
            try {
                var canvas = await paint(await item.book.view.getPage(item.index + 1), turn, 190 * Math.min(2, window.devicePixelRatio || 1));
                if (turn === item.turn) { item.sheet.replaceChildren(canvas); item.drawn = turn; } else queue.push(item);
            } catch (error) { console.error(error); item.sheet.textContent = 'No preview'; }
        }
        drawing = false;
    }

    function keep() { past.push(pages.map(function (p) { return [p, p.turn, p.chosen]; })); if (past.length > 60) past.shift(); }
    function change(fn) { if (busy) return; keep(); fn(); show(); }
    function picked() { return pages.filter(function (p) { return p.chosen; }); }

    function makeCard(item) {
        var card = el('li', 'pg-card'), top = el('label', 'pg-top'), tick = el('input'), name = el('strong'), tools = el('div', 'pg-tools');
        item.sheet = el('div', 'pg-sheet'); item.card = card; item.name = name; item.tick = tick;
        tick.type = 'checkbox';
        tick.addEventListener('change', function () { item.chosen = tick.checked; count(); });
        top.append(tick, name);
        item.buttons = {};
        [['left', '←', function () { move(item, -1, 'left'); }], ['turn', '↻', function () { change(function () { item.turn = (item.turn + 90) % 360; }); }], ['remove', '✕', function () {
            var at = pages.indexOf(item);
            change(function () { pages.splice(at, 1); });
            var next = pages[Math.min(at, pages.length - 1)];
            (next ? next.buttons.remove : $('pages-undo')).focus();
        }], ['right', '→', function () { move(item, 1, 'right'); }]].forEach(function (b) {
            var button = el('button', 'plain', b[1]);
            button.type = 'button'; button.addEventListener('click', b[2]); item.buttons[b[0]] = button; tools.append(button);
        });
        card.append(top, item.sheet, el('small', '', item.book.name), tools);
        item.sheet.addEventListener('click', function () { tick.click(); });
        card.draggable = true; card.item = item;
        card.addEventListener('dragstart', function (e) { dragged = item; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); card.classList.add('moving'); });
        card.addEventListener('dragend', function () { dragged = null; card.classList.remove('moving'); document.querySelectorAll('.pg-here').forEach(function (c) { c.classList.remove('pg-here'); }); });
        card.addEventListener('dragover', function (e) { if (dragged && dragged !== item) { e.preventDefault(); card.classList.add('pg-here'); } });
        card.addEventListener('dragleave', function () { card.classList.remove('pg-here'); });
        card.addEventListener('drop', function (e) {
            card.classList.remove('pg-here');
            if (!dragged || dragged === item) return;
            e.preventDefault(); e.stopPropagation();
            var mine = dragged, to = pages.indexOf(item);
            change(function () { pages.splice(pages.indexOf(mine), 1); pages.splice(to, 0, mine); });
        });
    }
    function move(item, by, which) {
        var at = pages.indexOf(item);
        change(function () { pages.splice(at, 1); pages.splice(at + by, 0, item); });
        (item.buttons[which].disabled ? item.buttons.turn : item.buttons[which]).focus();
    }

    function show() {
        pages.forEach(function (item, i) {
            if (!item.card) { makeCard(item); item.sheet.item = item; }
            if (item.drawn !== item.turn) { near.unobserve(item.sheet); near.observe(item.sheet); }
            item.name.textContent = 'Page ' + (i + 1); item.tick.checked = item.chosen;
            item.buttons.left.disabled = i === 0; item.buttons.right.disabled = i === pages.length - 1;
            [['left', 'Move page ' + (i + 1) + ' earlier'], ['right', 'Move page ' + (i + 1) + ' later'], ['turn', 'Turn page ' + (i + 1)], ['remove', 'Remove page ' + (i + 1)]].forEach(function (b) { item.buttons[b[0]].setAttribute('aria-label', b[1]); item.buttons[b[0]].title = b[1]; });
        });
        // Only move what changed, so the keyboard focus stays where it is.
        var list = $('pages-list');
        pages.forEach(function (item, i) { if (list.children[i] !== item.card) list.insertBefore(item.card, list.children[i] || null); });
        while (list.children.length > pages.length) list.lastChild.remove();
        count();
    }
    function count() {
        var n = picked().length, all = pages.length;
        $('pages-count').textContent = n ? n + ' of ' + plural(all, 'page') + ' chosen' : plural(all, 'page') + (books.length > 1 ? ' from ' + books.length + ' PDFs' : '');
        $('pages-turn').textContent = n ? 'Turn chosen' : 'Turn all'; $('pages-turn').disabled = !all;
        $('pages-remove').disabled = $('pages-only').disabled = !n; $('pages-undo').disabled = !past.length; $('pages-none').hidden = !n;
        $('pages-save').disabled = $('pages-each').disabled = !all;
        pages.forEach(function (p) { p.card.classList.toggle('chosen-page', !!p.chosen); });
        $('pages-status').textContent = '';
    }

    async function add(files) {
        if (busy) return;
        busy = true;
        var error = $('pages-error'), problems = [], added = [];
        error.textContent = '';
        for (var i = 0; i < files.length; i++) {
            var file = files[i], opening = null;
            if (!T.isPdf(file)) { problems.push(file.name + ' is not a PDF.'); continue; }
            $('pages-status').textContent = 'Opening ' + file.name + '…';
            try {
                var bytes = new Uint8Array(await file.arrayBuffer()), all = await Promise.all([window.PdfToWord.load(), window.PdfEditor.lib()]);
                var source = await all[1].PDFDocument.load(bytes, { updateMetadata: false });
                opening = window.PdfToWord.source(all[0], bytes);
                var view = await opening.promise, book = { name: file.name, doc: source, view: view, task: opening };
                if (source.getPageCount() !== view.numPages) throw new Error('The pages do not match');
                books.push(book);
                for (var n = 0; n < view.numPages; n++) added.push({ book: book, index: n, turn: 0, chosen: false });
            } catch (e) { console.error(e); if (opening) opening.destroy(); problems.push(file.name + wrong(e)); }
        }
        busy = false;
        $('pages-status').textContent = ''; error.textContent = problems.join(' ');
        if (!added.length) return;
        if (pages.length) keep();
        pages = pages.concat(added);
        $('pages-drop').hidden = true; $('pages-work').hidden = false;
        show();
    }
    T.drop('pages-drop', add);
    T.drop('pages-more', add);

    /** A new PDF with these pages. Pages left out are not copied into it. */
    async function write(items) {
        var P = await window.PdfEditor.lib(), out = await P.PDFDocument.create(), copies = new Map();
        for (var b = 0; b < books.length; b++) {
            var mine = items.filter(function (p) { return p.book === books[b]; });
            if (!mine.length) continue;
            var got = await out.copyPages(books[b].doc, mine.map(function (p) { return p.index; }));
            mine.forEach(function (p, i) { copies.set(p, got[i]); });
        }
        items.forEach(function (p) { var page = copies.get(p); page.setRotation(P.degrees((page.getRotation().angle + p.turn) % 360)); out.addPage(page); });
        return new Blob([await out.save()], { type: 'application/pdf' });
    }
    function title() { return books.length === 1 ? T.base(books[0].name) : 'joined'; }
    async function saving(make) {
        if (busy) return;
        busy = true; $('pages-error').textContent = ''; $('pages-bar').disabled = true; $('pages-status').textContent = 'Saving…';
        try { $('pages-status').textContent = 'Downloaded ' + await make(); } catch (error) { console.error(error); $('pages-status').textContent = ''; $('pages-error').textContent = 'The file could not be made. Your pages are still here, so you can try again.'; }
        finally { busy = false; $('pages-bar').disabled = false; }
    }
    async function one(items, name) { var blob = await write(items), link = $('pages-download'); T.offer(link, blob, name); link.click(); return name + ', ' + plural(items.length, 'page') + ', ' + size(blob.size) + '.'; }
    $('pages-save').addEventListener('click', function () { saving(function () { return one(pages, title() + (books.length === 1 ? '-pages' : '') + '.pdf'); }); });
    $('pages-only').addEventListener('click', function () { saving(function () { return one(picked(), title() + '-chosen.pdf'); }); });
    $('pages-each').addEventListener('click', function () {
        saving(async function () {
            var items = picked().length ? picked() : pages, files = [], width = String(pages.length).length;
            for (var i = 0; i < items.length; i++) { $('pages-status').textContent = 'Saving page ' + (i + 1) + ' of ' + items.length + '…'; files.push([title() + '-page-' + String(pages.indexOf(items[i]) + 1).padStart(width, '0') + '.pdf', await write([items[i]])]); }
            return plural(files.length, 'PDF') + ' in ' + title() + '-pages.zip, ' + size((await zipped(files, title() + '-pages.zip')).size) + '.';
        });
    });
    $('pages-turn').addEventListener('click', function () { change(function () { (picked().length ? picked() : pages).forEach(function (p) { p.turn = (p.turn + 90) % 360; }); }); });
    $('pages-remove').addEventListener('click', function () { change(function () { pages = pages.filter(function (p) { return !p.chosen; }); }); $('pages-undo').focus(); });
    $('pages-undo').addEventListener('click', function () {
        if (busy || !past.length) return;
        pages = past.pop().map(function (x) { x[0].turn = x[1]; x[0].chosen = x[2]; return x[0]; });
        show();
    });
    $('pages-none').addEventListener('click', function () { pages.forEach(function (p) { p.chosen = false; }); $('pages-range').value = ''; show(); $('pages-range').focus(); });
    $('pages-range').addEventListener('input', function () {
        var want = range(this.value, pages.length);
        $('pages-range-note').textContent = want ? '' : 'Use page numbers from 1 to ' + pages.length + ', such as 1-3, 5.';
        if (want) { pages.forEach(function (p, i) { p.chosen = want.indexOf(i) >= 0; }); show(); }
    });
    $('pages-other').addEventListener('click', function () {
        if (busy || (past.length && !confirm('Start again with other files? Your changes here will be lost.'))) return;
        books.forEach(function (b) { b.task.destroy(); });
        pages = []; past = []; books = []; queue = [];
        $('pages-list').replaceChildren(); $('pages-range').value = $('pages-range-note').textContent = $('pages-error').textContent = '';
        $('pages-work').hidden = true; $('pages-drop').hidden = false; $('pages-drop').querySelector('input').focus();
    });

    // ---- PDF to JPEG ----

    var shot = { file: null, run: 0, made: [], urls: [] };
    function clearShots() { shot.urls.forEach(URL.revokeObjectURL); shot.urls = []; shot.made = []; $('jpg-list').replaceChildren(); $('jpg-all').hidden = true; }

    T.drop('jpg-drop', function (files) {
        var ok = T.isPdf(files[0]);
        $('jpg-error').textContent = ok ? '' : files[0].name + ' is not a PDF.';
        if (!ok) return;
        shot.run++; shot.file = files[0]; clearShots();
        $('jpg-file').textContent = files[0].name + ', ' + size(files[0].size);
        $('jpg-status').textContent = $('jpg-password').value = $('jpg-range').value = ''; $('jpg-lock').hidden = true; $('jpg-form').hidden = false; $('jpg-go').disabled = false;
    });
    $('jpg-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        var run = ++shot.run, file = shot.file, form = $('jpg-form').elements, type = form.type.value, scale = Number(form.sharp.value) / 72, opening = null, status = $('jpg-status');
        clearShots(); $('jpg-error').textContent = ''; $('jpg-go').disabled = true; status.textContent = 'Opening the PDF…';
        try {
            var lib = await window.PdfToWord.load();
            opening = window.PdfToWord.source(lib, new Uint8Array(await file.arrayBuffer()), $('jpg-password').value);
            var pdf = await opening.promise, want = range(form.range.value, pdf.numPages);
            if (!want) { $('jpg-error').textContent = 'This PDF has ' + plural(pdf.numPages, 'page') + '. Write pages such as 1-3, 5, or leave it empty for all.'; return; }
            if (!want.length) want = Array.from({ length: pdf.numPages }, function (_, i) { return i; });
            for (var i = 0; i < want.length; i++) {
                if (run !== shot.run) return;
                status.textContent = 'Making picture ' + (i + 1) + ' of ' + want.length + '…';
                var canvas = await paint(await pdf.getPage(want[i] + 1), 0, 0, scale), blob = await window.ImageTools.toBlob(canvas, type, .9);
                if (run !== shot.run) return;
                var name = T.base(file.name) + '-page-' + String(want[i] + 1).padStart(String(pdf.numPages).length, '0') + (type === 'image/png' ? '.png' : '.jpg'), url = URL.createObjectURL(blob);
                shot.urls.push(url); shot.made.push([name, blob]);
                var card = el('li', 'pg-card'), frame = el('div', 'pg-sheet'), img = el('img'), link = el('a', 'plain', 'Download');
                img.src = url; img.alt = ''; link.href = url; link.download = name; link.setAttribute('aria-label', 'Download page ' + (want[i] + 1));
                frame.append(img);
                card.append(el('strong', '', 'Page ' + (want[i] + 1)), frame, el('small', '', canvas.width + ' × ' + canvas.height + ', ' + size(blob.size)), link);
                $('jpg-list').append(card);
                canvas.width = canvas.height = 0;
            }
            status.textContent = plural(want.length, 'picture') + ' ready.';
            $('jpg-all').hidden = want.length < 2;
        } catch (error) {
            if (run !== shot.run) return;
            if (error.name === 'PasswordException') {
                $('jpg-error').textContent = error.code === 2 ? 'That password did not work. Try again.' : 'This PDF is locked. Type its password and try again.';
                $('jpg-lock').hidden = false; $('jpg-password').focus();
            } else { console.error(error); $('jpg-error').textContent = 'The pictures could not be made. The PDF may be damaged.'; }
        } finally { if (opening) opening.destroy(); if (run === shot.run) { $('jpg-go').disabled = false; if (!shot.made.length) status.textContent = ''; } }
    });
    $('jpg-all').addEventListener('click', async function () {
        this.disabled = true;
        try { await zipped(shot.made, T.base(shot.file.name) + '-pictures.zip'); } catch (e) { $('jpg-error').textContent = 'The ZIP could not be made. Download the pictures one by one.'; } finally { this.disabled = false; }
    });

    // ---- Any file: suggest the tools that can open it ----

    var JOBS = {
        pdf: [['pdf-editor', 'edit-drop', 'Change the text'], ['pdf-pages', 'pages-drop', 'Move, turn or remove pages'], ['pdf-to-word', 'word-drop', 'Turn it into Word'], ['pdf-to-jpeg', 'jpg-drop', 'Turn pages into pictures']],
        pdfs: [['pdf-pages', 'pages-drop', 'Join them into one PDF']],
        picture: [['image-editor', 'photo-drop', 'Change the words'], ['image-compressor', 'shrink-drop', 'Make it smaller'], ['jpeg-to-pdf', 'pdf-drop', 'Put it in a PDF']],
        pictures: [['image-compressor', 'shrink-drop', 'Make them smaller'], ['jpeg-to-pdf', 'pdf-drop', 'Put them in one PDF']]
    };
    T.drop('any-drop', function (files) {
        var pdfs = files.filter(T.isPdf).length, photos = files.filter(function (f) { return /^image\/(jpeg|png|webp)$/.test(f.type); }).length;
        var jobs = pdfs === files.length ? JOBS[pdfs > 1 ? 'pdfs' : 'pdf'] : photos === files.length ? JOBS[photos > 1 ? 'pictures' : 'picture'] : null, box = $('any-jobs');
        box.replaceChildren();
        if (!jobs) { box.append(el('p', 'form-error', files.length > 1 && pdfs + photos === files.length ? 'Choose only PDFs or only pictures at one time.' : 'These tools open PDF, JPEG, PNG and WebP files.')); return; }
        box.append(el('p', '', 'What would you like to do with ' + (files.length > 1 ? 'these ' + files.length + ' files' : files[0].name) + '?'));
        var row = el('div', 'any-row');
        jobs.forEach(function (job) {
            var b = el('button'); b.type = 'button';
            b.innerHTML = window.ConverterArt.tool(job[0], 'cv-tab'); b.append(el('span', '', job[2]));
            b.addEventListener('click', function () {
                var zone = $(job[1]);
                if (zone.hidden) { var other = $(job[1].replace('drop', 'other')); location.hash = job[0]; other.click(); if (zone.hidden) return; } // another file is open, and the visitor wants to keep it
                location.hash = job[0]; box.replaceChildren(); T.takers[job[1]](files);
            });
            row.append(b);
        });
        box.append(row); row.firstChild.focus();
    });

    window.PdfPages = { range: range };
})();
