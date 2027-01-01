/* Puts a drawing beside the title of every module when it is first opened, and a small one in each tab. The drawings are in patro-art.js. */
(function () {
    'use strict';

    var Art = window.PatroArt, PLACES = { '#view-date': 'converter', '#view-zone': 'zone', '#view-unix': 'unix', '#view-span': 'span', '#view-kundali': 'rashi', '#milan-form': 'milan', '#view-rashi-milan > .milan': 'rashi-milan', '#palm > .palm': 'palm', '#bansawali > .bansawali': 'bansawali', '#view-mantras': 'mantra', '#view-puja': 'puja', '.library': 'reading', '#view-tarot': 'tarot', '#view-numbers': 'numbers', '.sky-now': 'sky-now', '.universe': 'universe' };

    document.querySelectorAll('.tools a').forEach(function (link) { var picture = Art.small('tab-' + link.hash.slice(1)); if (picture) link.prepend(picture); });

    /** Puts the picture beside the title and the lines that belong to it, so it takes no height of its own. */
    function head(node, picture) {
        var title = node.querySelector('h2'), row = document.createElement('div'), words = document.createElement('div'), next = title.nextElementSibling, form = next && next.tagName === 'FORM' ? next : null;
        row.className = 'module-head';
        words.append(title);
        while (next && (next.tagName === 'P' || next.matches('.mantra-find, .read-find, .typed'))) { var after = next.nextElementSibling; words.append(next); next = after; }
        if (form && form.firstElementChild.tagName === 'P' && !form.firstElementChild.id) words.append(form.firstElementChild);
        row.append(words, picture);
        (node.querySelector('.rashi-finder') || node).prepend(row);
    }

    function fill() {
        Object.keys(PLACES).forEach(function (place) {
            var node = document.querySelector(place);
            if (!node || node.dataset.drawn || !node.offsetParent) return;
            node.dataset.drawn = 'yes';
            head(node, Art.scene(PLACES[place]));
        });
    }
    window.addEventListener('hashchange', fill);
    document.addEventListener('click', function (event) { if (event.target.closest('.views')) fill(); });
    fill();
})();
