/* Picture work for the converter: compressing pictures and putting them in a PDF. Nothing leaves the browser. */
(function () {
    'use strict';

    var LIMIT = 16700000; // the largest canvas, in pixels, that iPhones can draw
    var zipLoading;

    /** Loads JSZip the first time it is needed. */
    function zip() {
        if (window.JSZip) return Promise.resolve(window.JSZip);
        zipLoading = zipLoading || new Promise(function (resolve, reject) {
            var script = document.createElement('script');
            script.src = 'lib/jszip/jszip.min.js';
            script.onload = function () { resolve(window.JSZip); };
            script.onerror = function () { zipLoading = null; reject(new Error('JSZip did not load')); };
            document.head.append(script);
        });
        return zipLoading;
    }

    function toBlob(canvas, type, quality) {
        return new Promise(function (resolve, reject) { canvas.toBlob(function (blob) { blob ? resolve(blob) : reject(new Error('The picture could not be saved')); }, type, quality); });
    }

    /** Opens a picture the right way up, as the camera meant it. */
    function open(file) {
        return new Promise(function (resolve, reject) {
            var url = URL.createObjectURL(file), img = new Image();
            img.onload = function () { resolve({ img: img, width: img.naturalWidth, height: img.naturalHeight, close: function () { URL.revokeObjectURL(url); } }); };
            img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('unreadable')); };
            img.src = url;
        });
    }

    function draw(pic, width, height, white) {
        var canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        var g = canvas.getContext('2d');
        if (white) { g.fillStyle = '#fff'; g.fillRect(0, 0, width, height); }
        g.imageSmoothingQuality = 'high';
        g.drawImage(pic.img, 0, 0, width, height);
        return canvas;
    }

    /** Options: `type`, `quality` (0 to 1), `side` (longest side in pixels, 0 to keep) and `target` (bytes, 0 for none). */
    async function compress(file, options) {
        var pic = await open(file), canvas;
        try {
            var scale = Math.min(1, options.side ? options.side / Math.max(pic.width, pic.height) : 1, Math.sqrt(LIMIT / (pic.width * pic.height)));
            var same = file.type === options.type, resized = scale < 1;
            var make = async function (s, q) {
                var w = Math.max(1, Math.round(pic.width * s)), h = Math.max(1, Math.round(pic.height * s));
                if (!canvas || canvas.width !== w || canvas.height !== h) canvas = draw(pic, w, h, options.type === 'image/jpeg');
                var blob = await toBlob(canvas, options.type, q);
                if (blob.type !== options.type) throw new Error('format');
                return { blob: blob, width: w, height: h };
            };
            var result;
            if (!options.target) {
                result = await make(scale, options.quality);
                if (same && !resized && result.blob.size >= file.size) result = { blob: file, width: pic.width, height: pic.height, kept: true };
                return result;
            }
            if (same && !resized && file.size <= options.target) return { blob: file, width: pic.width, height: pic.height, kept: true };
            // Lower the quality first. If that is not enough, make the picture smaller and try again.
            for (var s = scale, round = 0; round < 14; round++) {
                var low = 0.35, high = 0.92, best = null;
                var floor = await make(s, low);
                if (floor.blob.size <= options.target) {
                    best = floor;
                    for (var i = 0; i < 6; i++) { var q = (low + high) / 2, trial = await make(s, q); if (trial.blob.size <= options.target) { best = trial; low = q; } else high = q; }
                    return best;
                }
                result = floor;
                s *= Math.max(0.5, Math.min(0.9, Math.sqrt(options.target / floor.blob.size)));
            }
            result.missed = true;
            return result;
        } finally { pic.close(); if (canvas) canvas.width = canvas.height = 0; }
    }

    // ---- Pictures to PDF ----

    /** Size, colours and rotation from a JPEG's own headers, or null if it is not a plain JPEG. */
    function jpegInfo(b) {
        if (b[0] !== 0xff || b[1] !== 0xd8) return null;
        var view = new DataView(b.buffer, b.byteOffset, b.byteLength), i = 2, turn = 1;
        while (i + 9 < b.length) {
            if (b[i] !== 0xff) return null;
            var mark = b[i + 1], size = view.getUint16(i + 2);
            if (mark === 0xff) { i++; continue; }
            if (mark === 0xe1 && view.getUint32(i + 4) === 0x45786966) {
                try {
                    var t = i + 10, little = view.getUint16(t) === 0x4949, at = t + view.getUint32(t + 4, little), n = view.getUint16(at, little);
                    for (var k = 0; k < n; k++) if (view.getUint16(at + 2 + k * 12, little) === 0x0112) turn = view.getUint16(at + 10 + k * 12, little);
                } catch (e) { /* damaged photo details, so treat the picture as upright */ }
            }
            if (mark >= 0xc0 && mark <= 0xc2) return { height: view.getUint16(i + 5), width: view.getUint16(i + 7), colours: b[i + 9], bits: b[i + 4], turn: turn };
            i += 2 + size;
        }
        return null;
    }

    async function jpegFor(file) {
        var bytes = new Uint8Array(await file.arrayBuffer()), info = jpegInfo(bytes);
        if (info && info.turn === 1 && info.bits === 8 && (info.colours === 1 || info.colours === 3)) {
            (await open(file)).close(); // a damaged picture should fail here, not in the PDF
            return { bytes: bytes, width: info.width, height: info.height, grey: info.colours === 1 };
        }
        var pic = await open(file);
        try {
            var s = Math.min(1, Math.sqrt(LIMIT / (pic.width * pic.height))), canvas = draw(pic, Math.round(pic.width * s), Math.round(pic.height * s), true), blob = await toBlob(canvas, 'image/jpeg', 0.92);
            var out = { bytes: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height, grey: false };
            canvas.width = canvas.height = 0;
            return out;
        } finally { pic.close(); }
    }

    var PAPER = { a4: [595.28, 841.89], letter: [612, 792] };

    /** One picture a page. Options: `paper` (a4, letter or fit) and `margin` in points. */
    async function toPdf(files, options, onPage) {
        var parts = [], length = 0, starts = [], kids = [], text = new TextEncoder();
        function put(data) { var bytes = typeof data === 'string' ? text.encode(data) : data; parts.push(bytes); length += bytes.length; }
        function object(id, body, stream) { starts[id] = length; put(id + ' 0 obj\n' + body); if (stream) { put('\nstream\n'); put(stream); put('\nendstream'); } put('\nendobj\n'); }
        put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
        for (var i = 0; i < files.length; i++) {
            onPage(i + 1, files.length);
            var pic;
            try { pic = await jpegFor(files[i]); } catch (e) { e.file = files[i]; throw e; }
            var id = 3 + i * 3, m = options.margin, w, h, k;
            if (options.paper === 'fit') { k = Math.min(0.75, (14400 - 2 * m) / Math.max(pic.width, pic.height)); w = pic.width * k + 2 * m; h = pic.height * k + 2 * m; }
            else {
                var size = PAPER[options.paper], wide = pic.width > pic.height;
                w = size[wide ? 1 : 0]; h = size[wide ? 0 : 1]; k = Math.min((w - 2 * m) / pic.width, (h - 2 * m) / pic.height);
            }
            var pw = pic.width * k, ph = pic.height * k, n = function (v) { return v.toFixed(2); };
            var content = text.encode('q ' + n(pw) + ' 0 0 ' + n(ph) + ' ' + n((w - pw) / 2) + ' ' + n((h - ph) / 2) + ' cm /Im Do Q');
            kids.push(id + ' 0 R');
            object(id, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + n(w) + ' ' + n(h) + '] /Resources << /XObject << /Im ' + (id + 1) + ' 0 R >> >> /Contents ' + (id + 2) + ' 0 R >>');
            object(id + 1, '<< /Type /XObject /Subtype /Image /Width ' + pic.width + ' /Height ' + pic.height + ' /ColorSpace /Device' + (pic.grey ? 'Gray' : 'RGB') + ' /BitsPerComponent 8 /Filter /DCTDecode /Length ' + pic.bytes.length + ' >>', pic.bytes);
            object(id + 2, '<< /Length ' + content.length + ' >>', content);
        }
        object(1, '<< /Type /Catalog /Pages 2 0 R >>');
        object(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>');
        var table = length, total = starts.length;
        put('xref\n0 ' + total + '\n0000000000 65535 f \n');
        for (var o = 1; o < total; o++) put(String(starts[o]).padStart(10, '0') + ' 00000 n \n');
        put('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + table + '\n%%EOF\n');
        return new Blob(parts, { type: 'application/pdf' });
    }

    window.ImageTools = { zip: zip, toBlob: toBlob, open: open, compress: compress, toPdf: toPdf };
})();
