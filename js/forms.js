/* One look for the forms of Nepali Patro: small pictures on fields, choices and buttons. The drawings are in patro-art.js. */
(function () {
    'use strict';

    var Art = window.PatroArt;
    function picture(name, className) { var p = Art.small(name); if (p) p.setAttribute('class', className); return p; }

    // ---- Tools that share a tab ----
    var VIEWS = { 'view-date': 'tab-calendar', 'view-zone': 'globe', 'view-unix': 'computer', 'view-span': 'cake', 'view-kundali': 'tab-rashi', 'view-milan': 'bibah', 'view-rashi-milan': 'love', 'view-mantras': 'tab-mantra', 'view-puja': 'laxmi', 'view-tarot': 'tab-tarot', 'view-numbers': 'star' };
    document.querySelectorAll('.views [data-view]').forEach(function (b) { var p = picture(VIEWS[b.dataset.view], 'button-art'); if (p) b.prepend(p); });

    // ---- Fields, by the end of their id ----
    var FIELDS = [[/^(birth|bride|groom)-name$|^num-name$|^person-name$/, 'name'], [/^(birth|bride|groom)-time$|^zone-time$|^unix-time$|^sky-set-time$/, 'clock'], [/^(birth|bride|groom)-place$|^person-place$|^sky-place$|^now-place$/, 'pin'], [/^zone-(from|to)$|^unix-zone$/, 'globe'], [/^unix-stamp$/, 'computer'], [/^date-typed$|^uni-date$|^sky-set-date$/, 'tab-calendar'], [/^tarot-question$/, 'question'], [/^(mantra|read|ban)-search$/, 'search'], [/^mantra-need$/, 'flower'],
        [/^ban-thar$/, 'flag'], [/^ban-gotra$/, 'gotra'], [/^ban-kul$/, 'temple'], [/^ban-thalo$/, 'home'], [/^person-spouse$/, 'bibah'], [/^day-note$|^person-note$/, 'note'], [/^uni-goto$/, 'tab-universe']];
    document.querySelectorAll('label input[id], label select[id], label textarea[id]').forEach(function (input) {
        var hit = FIELDS.find(function (f) { return f[0].test(input.id); }), label = input.closest('label');
        if (!hit || !label || label.querySelector('.field-art')) return;
        label.prepend(picture(hit[1], 'field-art'));
    });

    // ---- Choices ----
    var CHOICES = { bs: 'tab-calendar', ad: 'tree', general: 'path', love: 'love', work: 'money' };
    document.querySelectorAll('.calendar-choice').forEach(function (set) {
        set.classList.add('segments');
        set.querySelectorAll('label').forEach(function (label) {
            var input = label.querySelector('input'), art = input.name === 'many-first' ? null : input.value === 'bs' ? picture('flag', 'choice-art') : input.value === 'ad' ? picture('globe', 'choice-art') : picture(CHOICES[input.value], 'choice-art');
            if (art) input.after(art);
        });
    });
    document.querySelectorAll('[data-spread]').forEach(function (label) { var p = Art.spread(label.dataset.spread); p.setAttribute('class', 'spread-art'); label.querySelector('input').after(p); });

    // ---- Bride and groom ----
    [['.bride-side', 'bride'], ['.groom-side', 'groom']].forEach(function (x) { document.querySelectorAll(x[0]).forEach(function (side) { side.querySelector('legend, h3').prepend(picture(x[1], 'side-art')); }); });

    // ---- The main button of each form ----
    [['#birth-form .generate', 'tab-rashi'], ['#milan-form .generate', 'bibah'], ['#tarot-form .generate', 'tab-tarot'], ['#num-form .generate', 'star'], ['#ban-first', 'tab-bansawali'], ['#tour-start', 'tab-universe'], ['#many-save', 'note']].forEach(function (x) { var b = document.querySelector(x[0]), p = b && picture(x[1], 'button-art'); if (p) b.prepend(p); });
})();
