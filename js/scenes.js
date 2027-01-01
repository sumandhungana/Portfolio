/* Puts a drawing at the top of every module when it is first opened, and a small one in each tab. The drawings are in patro-art.js. */
(function () {
    'use strict';

    var Art = window.PatroArt, PLACES = { '#view-date': 'converter', '#view-zone': 'zone', '#view-unix': 'unix', '#view-span': 'span', '#view-kundali': 'rashi', '#milan-form': 'milan', '#view-rashi-milan > .milan': 'rashi-milan', '#palm > .palm': 'palm', '#bansawali > .bansawali': 'bansawali', '#view-mantras': 'mantra', '#view-puja': 'puja', '.library': 'reading', '#view-tarot': 'tarot', '#view-numbers': 'numbers', '.sky-now': 'sky-now', '.universe': 'universe' };

    document.querySelectorAll('.tools a').forEach(function (link) { var picture = Art.small('tab-' + link.hash.slice(1)); if (picture) link.prepend(picture); });

    function fill() {
        Object.keys(PLACES).forEach(function (place) {
            var node = document.querySelector(place);
            if (!node || node.dataset.drawn || !node.offsetParent) return;
            node.dataset.drawn = 'yes';
            node.prepend(Art.scene(PLACES[place]));
        });
    }
    window.addEventListener('hashchange', fill);
    document.addEventListener('click', function (event) { if (event.target.closest('.views')) fill(); });
    fill();
})();
