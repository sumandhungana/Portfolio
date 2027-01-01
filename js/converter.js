/* The Converter page: choosing files, settings and downloads. The work is in pdf-to-word.js, pdf-editor.js and image-tools.js. */
(function () {
    'use strict';

    var $ = function (id) { return document.getElementById(id); };

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }
    function size(bytes) { return bytes < 1000 ? bytes + ' B' : bytes < 1e6 ? Math.round(bytes / 1000) + ' KB' : (bytes / 1e6).toFixed(bytes < 1e7 ? 2 : 1) + ' MB'; }
    function base(name) { return name.replace(/\.[^.]+$/, '') || 'file'; }
    function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
    var urls = new WeakMap();
    /** Points a link at a file, and frees the one it had before. */
    function offer(link, blob, name) {
        if (urls.has(link)) URL.revokeObjectURL(urls.get(link));
        var url = URL.createObjectURL(blob);
        urls.set(link, url); link.href = url; link.download = name;
    }

    // ---- Tabs ----

    var panels = Array.from(document.querySelectorAll('.panel'));
    function showTool() {
        var current = panels.find(function (p) { return '#' + p.id === location.hash; }) || panels[0];
        panels.forEach(function (p) { p.hidden = p !== current; });
        document.querySelectorAll('.tools a').forEach(function (link) {
            if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
        });
    }
    function toTools() { document.querySelector('.tools').scrollIntoView({ behavior: 'instant' }); }
    window.addEventListener('hashchange', function () { showTool(); toTools(); });
    showTool();
    if (panels.some(function (p) { return '#' + p.id === location.hash; })) window.addEventListener('load', function () { setTimeout(toTools, 60); }); // after the browser's own jump, opened by a link to one tool

    // ---- Choosing files ----

    var takers = {};
    function drop(id, onFiles) {
        takers[id] = onFiles;
        var zone = $(id), input = zone.querySelector('input');
        input.addEventListener('change', function () { var files = Array.from(input.files); input.value = ''; if (files.length) onFiles(files); });
        zone.addEventListener('dragover', function (e) { e.preventDefault(); zone.classList.add('over'); });
        zone.addEventListener('dragleave', function () { zone.classList.remove('over'); });
        zone.addEventListener('drop', function (e) { e.preventDefault(); zone.classList.remove('over'); var files = Array.from(e.dataTransfer.files); if (files.length) onFiles(input.multiple ? files : files.slice(0, 1)); });
    }
    // A file dropped beside the box should not replace the page.
    ['dragover', 'drop'].forEach(function (name) { window.addEventListener(name, function (e) { e.preventDefault(); }); });

    function pictures(files, error) {
        var good = files.filter(function (f) { return /^image\/(jpeg|png|webp|gif|bmp|avif)$/.test(f.type); });
        var bad = files.filter(function (f) { return good.indexOf(f) < 0; });
        error.textContent = bad.length ? bad.map(function (f) { return f.name; }).join(', ') + (bad.length === 1 ? ' is' : ' are') + ' not a picture this page can read. Use JPEG, PNG or WebP.' : '';
        return good;
    }

    function isPdf(file) { return file.type === 'application/pdf' || /\.pdf$/i.test(file.name); }

    window.FileTools = { el: el, size: size, base: base, plural: plural, offer: offer, drop: drop, takers: takers, isPdf: isPdf }; // for pdf-pages.js

    // ---- PDF editor and picture editor ----

    /** Connects an editor to its panel. `kind` has `accept(file)`, `wrong`, `failed(error)`, `name(base, blob)` and `about(result)`. */
    function editor(prefix, engine, kind) {
        var part = function (id) { return $(prefix + '-' + id); }, name = '', busy = false;
        drop(prefix + '-drop', async function (files) {
            if (busy) return;
            var file = files[0], ok = kind.accept(file);
            part('error').textContent = ok ? '' : file.name + kind.wrong;
            if (!ok) return;
            busy = true; part('status').textContent = 'Opening ' + file.name + '…';
            try {
                part('drop').hidden = true; part('work').hidden = false;
                await engine.open(prefix === 'edit' ? new Uint8Array(await file.arrayBuffer()) : file);
                name = base(file.name);
                part('file').textContent = file.name + ', ' + size(file.size);
            } catch (error) {
                console.error(error);
                part('drop').hidden = false; part('work').hidden = true;
                part('error').textContent = kind.failed(error);
            } finally { busy = false; part('status').textContent = ''; }
        });
        part('other').addEventListener('click', function () {
            if (busy || (engine.changed() && !confirm('Your changes have not been downloaded. Open another file anyway?'))) return;
            engine.close();
            part('work').hidden = true; part('drop').hidden = false; part('status').textContent = part('error').textContent = '';
            part('drop').querySelector('input').focus();
        });
        part('picture').addEventListener('change', async function (e) {
            var good = pictures(Array.from(e.target.files), part('error'));
            e.target.value = '';
            if (!good.length) return;
            try { await engine.addPicture(good[0]); } catch (error) { console.error(error); part('error').textContent = good[0].name + ' could not be opened.'; }
        });
        part('save').addEventListener('click', async function () {
            if (busy) return;
            busy = true; part('save').disabled = true; part('error').textContent = ''; part('status').textContent = 'Saving…';
            try {
                var out = await engine.save(), full = kind.name(name, out.blob);
                offer(part('download'), out.blob, full);
                part('download').click();
                part('status').textContent = 'Downloaded ' + full + ', ' + size(out.blob.size) + ', ' + kind.about(out) + '.';
            } catch (error) { console.error(error); part('status').textContent = ''; part('error').textContent = 'The file could not be made. Your changes are still here, so you can try again.'; }
            finally { busy = false; part('save').disabled = false; }
        });
    }
    editor('edit', window.PdfEditor, {
        accept: isPdf, wrong: ' is not a PDF.',
        failed: function (error) { return error.locked ? 'This PDF is protected with a password or a lock, so it cannot be edited here.' : 'This PDF could not be opened. It may be damaged.'; },
        name: function (n) { return n + '-edited.pdf'; }, about: function (out) { return plural(out.pages, 'page'); }
    });
    editor('photo', window.PhotoEditor, {
        accept: function (file) { return /^image\/(jpeg|png|webp)$/.test(file.type); }, wrong: ' is not a picture this page can read. Use JPEG, PNG or WebP.',
        failed: function () { return 'This picture could not be opened. It may be damaged.'; },
        name: function (n, blob) { return n + '-edited.' + (blob.type === 'image/png' ? 'png' : 'jpg'); }, about: function (out) { return out.width + ' × ' + out.height; }
    });
    // The tools stay in view just below the site header.
    new ResizeObserver(function (entries) { $('edit-bar').style.top = $('photo-bar').style.top = entries[0].target.offsetHeight + 'px'; }).observe(document.querySelector('.site-header'));

    // ---- PDF to Word ----

    var word = { file: null, busy: false };

    drop('word-drop', function (files) {
        if (word.busy) return;
        var file = files[0], ok = isPdf(file);
        $('word-error').textContent = ok ? '' : file.name + ' is not a PDF.';
        if (!ok) return;
        word.file = file;
        $('word-file').textContent = file.name + ', ' + size(file.size);
        $('word-lock').hidden = true; $('word-password').value = '';
        $('word-form').hidden = false; $('word-result').hidden = true;
    });

    $('word-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (word.busy) return;
        var file = word.file, status = $('word-status'), pictured = $('word-form').elements.look.value === 'pictures';
        word.busy = true; $('word-go').disabled = true; $('word-error').textContent = ''; $('word-result').hidden = true; status.textContent = 'Opening the PDF…';
        try {
            var done = await window.PdfToWord.convert(new Uint8Array(await file.arrayBuffer()), {
                password: $('word-password').value, pictures: pictured,
                onPage: function (n, total) { status.textContent = 'Converting page ' + n + ' of ' + total + '…'; }
            });
            var name = base(file.name) + '.docx', notes = [];
            if (!pictured && done.scanned) notes.push((done.scanned === done.pages ? 'This PDF has no text in it, only pictures of pages, so you cannot edit the words in Word.' : plural(done.scanned, 'page') + ' had no text, only a picture, so the words there cannot be edited.'));
            if (done.broken) notes.push('Some letters in this PDF are stored in a way that cannot be read as text. If words look wrong, convert again with “Exact look”.');
            offer($('word-download'), done.blob, name);
            $('word-name').textContent = name + ', ' + size(done.blob.size) + ', ' + plural(done.pages, 'page');
            $('word-notes').textContent = notes.join(' ');
            $('word-result').hidden = false; $('word-download').focus();
        } catch (error) {
            if (error.name === 'PasswordException') {
                $('word-error').textContent = error.code === 2 ? 'That password did not work. Try again.' : 'This PDF is locked. Type its password and convert again.';
                $('word-lock').hidden = false; $('word-password').focus();
            } else {
                console.error(error);
                $('word-error').textContent = error.name === 'InvalidPDFException' ? 'This file is damaged or is not really a PDF, so it cannot be opened.' : 'The PDF could not be converted. Check your connection, reload the page and try again.';
            }
        } finally { word.busy = false; $('word-go').disabled = false; status.textContent = ''; }
    });

    // ---- Image compressor ----

    var shots = [], turn = 0, wait;
    var EXT = { 'image/jpeg': '.jpg', 'image/webp': '.webp' };

    drop('shrink-drop', function (files) {
        pictures(files, $('shrink-error')).forEach(function (file) {
            var row = el('li', 'file'), img = el('img'), text = el('div', 'file-text'), link = el('a', 'plain', 'Download'), remove = el('button', 'plain', 'Remove');
            img.alt = ''; img.src = URL.createObjectURL(file); urls.set(img, img.src);
            text.append(el('strong', '', file.name), el('span'));
            remove.type = 'button'; remove.setAttribute('aria-label', 'Remove ' + file.name); link.setAttribute('aria-label', 'Download ' + file.name); link.hidden = true;
            var shot = { file: file, row: row, img: img, info: text.lastChild, link: link, result: null };
            remove.addEventListener('click', function () { URL.revokeObjectURL(urls.get(img)); if (urls.has(link)) URL.revokeObjectURL(urls.get(link)); shots.splice(shots.indexOf(shot), 1); row.remove(); totals(); });
            var compare = el('button', 'plain', 'Compare'), bar = el('div', 'cv-bar'), fill = el('i');
            compare.type = 'button'; compare.hidden = true; compare.setAttribute('aria-label', 'Compare before and after, ' + file.name);
            compare.addEventListener('click', function () { sideBySide(shot); });
            bar.hidden = true; bar.append(fill); text.append(bar); shot.info = text.children[1]; shot.compare = compare; shot.bar = bar; shot.fill = fill;
            row.append(img, text, compare, link, remove);
            $('shrink-list').append(row);
            shots.push(shot);
        });
        shrink();
    });

    function settings() {
        var form = $('shrink-form').elements, bySize = form.goal.value === 'size';
        $('shrink-quality-field').hidden = bySize; $('shrink-target-field').hidden = !bySize;
        $('shrink-quality-value').textContent = form.quality.value + '%';
        return { type: form.type.value, quality: form.quality.value / 100, side: Number(form.side.value), target: bySize ? Math.max(5, Number(form.target.value) || 100) * 1000 : 0 };
    }

    async function shrink() {
        var mine = ++turn, options = settings();
        $('shrink-work').hidden = !shots.length;
        shots.forEach(function (s) { s.result = null; s.link.hidden = s.compare.hidden = s.bar.hidden = true; s.info.textContent = size(s.file.size) + ', waiting…'; });
        totals();
        for (var i = 0; i < shots.length; i++) {
            var shot = shots[i], out = null, problem = '';
            if (shot.result) continue;
            shot.info.textContent = size(shot.file.size) + ', compressing…';
            try { out = await window.ImageTools.compress(shot.file, options); } catch (e) { problem = e.message === 'format' ? 'This browser cannot save WebP. Choose JPEG.' : 'This picture could not be opened. It may be damaged.'; }
            if (mine !== turn) return; // the settings changed, so a newer run has taken over
            if (!out) { shot.info.textContent = problem; continue; }
            shot.result = out;
            var saved = Math.round((1 - out.blob.size / shot.file.size) * 100);
            shot.info.textContent = size(shot.file.size) + ' to ' + size(out.blob.size) + (out.kept ? ', already small enough, so it is unchanged' : saved > 0 ? ', ' + saved + '% smaller' : ', larger than before') + '. ' + out.width + ' × ' + out.height + ' px' + (out.missed ? '. This is as small as it goes.' : '');
            shot.name = base(shot.file.name) + (out.kept ? shot.file.name.slice(base(shot.file.name).length) : '-small' + EXT[options.type]);
            offer(shot.link, out.blob, shot.name); shot.link.hidden = false;
            shot.compare.hidden = !!out.kept; shot.bar.hidden = false; shot.fill.style.width = Math.min(100, Math.max(2, out.blob.size / shot.file.size * 100)) + '%';
            if (shots.indexOf(shot) !== i) i--; // one above it was removed
            totals();
        }
    }

    /** Shows the picture before and after, with a line to slide between them. */
    function sideBySide(shot) {
        var box = $('compare'), urlsNow = [URL.createObjectURL(shot.file), URL.createObjectURL(shot.result.blob)];
        $('compare-before').src = urlsNow[0]; $('compare-after').src = urlsNow[1];
        $('compare-name').textContent = shot.file.name; $('compare-sizes').textContent = 'Left: before, ' + size(shot.file.size) + '. Right: after, ' + size(shot.result.blob.size) + '.';
        $('compare-slide').value = 50; box.style.setProperty('--cut', '50%');
        box.addEventListener('close', function () { urlsNow.forEach(URL.revokeObjectURL); $('compare-before').removeAttribute('src'); $('compare-after').removeAttribute('src'); }, { once: true });
        box.showModal();
    }
    $('compare-slide').addEventListener('input', function () { $('compare').style.setProperty('--cut', this.value + '%'); });
    $('compare-close').addEventListener('click', function () { $('compare').close(); });

    function totals() {
        var done = shots.filter(function (s) { return s.result; }), sum = function (f) { return done.reduce(function (t, s) { return t + f(s); }, 0); };
        $('shrink-work').hidden = !shots.length;
        $('shrink-all').hidden = done.length < 2 || done.length < shots.length;
        $('shrink-total').textContent = done.length > 1 ? plural(done.length, 'picture') + ': ' + size(sum(function (s) { return s.file.size; })) + ' to ' + size(sum(function (s) { return s.result.blob.size; })) : '';
    }

    $('shrink-form').addEventListener('input', function () { settings(); clearTimeout(wait); wait = setTimeout(shrink, 350); });
    $('shrink-form').addEventListener('submit', function (e) { e.preventDefault(); });
    $('shrink-all').addEventListener('click', async function () {
        var button = $('shrink-all'), names = {};
        button.disabled = true;
        try {
            var JSZip = await window.ImageTools.zip(), zip = new JSZip();
            shots.forEach(function (s) { var n = s.name, k = 1; while (names[n]) n = base(s.name) + '-' + (++k) + s.name.slice(base(s.name).length); names[n] = true; zip.file(n, s.result.blob); });
            var link = el('a');
            offer(link, await zip.generateAsync({ type: 'blob' }), 'pictures.zip'); link.click();
        } catch (e) { $('shrink-error').textContent = 'The ZIP could not be made. Download the pictures one by one.'; } finally { button.disabled = false; }
    });
    settings();

    // ---- JPEG to PDF ----

    var sheets = [], pdfBusy = false;

    drop('pdf-drop', function (files) {
        if (pdfBusy) return;
        pictures(files, $('pdf-error')).forEach(function (file) { sheets.push({ file: file, url: URL.createObjectURL(file) }); });
        list();
    });

    function move(from, to, which) {
        sheets.splice(to, 0, sheets.splice(from, 1)[0]);
        list();
        var row = $('pdf-list').children[to], button = row.querySelector('[data-move="' + which + '"]');
        (button.disabled ? row.querySelector('[data-move]:not(:disabled)') : button).focus();
    }

    function list() {
        $('pdf-form').hidden = !sheets.length; $('pdf-result').hidden = true;
        $('pdf-list').replaceChildren.apply($('pdf-list'), sheets.map(function (sheet, i) {
            var row = el('li', 'file'), img = el('img'), text = el('div', 'file-text');
            img.src = sheet.url; img.alt = '';
            text.append(el('strong', '', sheet.file.name), el('span', '', 'Page ' + (i + 1) + ', ' + size(sheet.file.size)));
            row.append(img, text);
            [['up', '↑', 'Move up ', i - 1], ['down', '↓', 'Move down ', i + 1]].forEach(function (b) {
                var button = el('button', 'plain', b[1]);
                button.type = 'button'; button.dataset.move = b[0]; button.setAttribute('aria-label', b[2] + sheet.file.name); button.disabled = b[3] < 0 || b[3] >= sheets.length;
                button.addEventListener('click', function () { move(i, b[3], b[0]); });
                row.append(button);
            });
            var remove = el('button', 'plain', 'Remove');
            remove.type = 'button'; remove.setAttribute('aria-label', 'Remove ' + sheet.file.name);
            remove.addEventListener('click', function () { URL.revokeObjectURL(sheet.url); sheets.splice(i, 1); list(); });
            row.append(remove);
            return row;
        }));
    }

    $('pdf-form').addEventListener('input', function () { $('pdf-result').hidden = true; });
    $('pdf-form').addEventListener('submit', async function (e) {
        e.preventDefault();
        if (pdfBusy || !sheets.length) return;
        var form = $('pdf-form').elements, fields = $('pdf-fields');
        var options = { paper: form.paper.value, margin: Number(form.margin.value) }, files = sheets.map(function (s) { return s.file; });
        pdfBusy = true; fields.disabled = true; $('pdf-error').textContent = '';
        try {
            var blob = await window.ImageTools.toPdf(files, options, function (n, total) { $('pdf-status').textContent = 'Adding picture ' + n + ' of ' + total + '…'; });
            var name = (files.length === 1 ? base(files[0].name) : 'pictures') + '.pdf';
            offer($('pdf-download'), blob, name);
            $('pdf-name').textContent = name + ', ' + size(blob.size) + ', ' + plural(files.length, 'page');
            $('pdf-result').hidden = false;
        } catch (error) { console.error(error); $('pdf-error').textContent = error.file ? error.file.name + ' could not be opened. Remove it and try again.' : 'The PDF could not be made. Try fewer pictures at a time.'; }
        finally { pdfBusy = false; fields.disabled = false; $('pdf-status').textContent = ''; }
        if (!$('pdf-result').hidden) $('pdf-download').focus();
    });
})();
