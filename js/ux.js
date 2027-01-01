/* Small comforts for every page: the chosen tool stays in view in the row of tools, a way back to the top, and each tool opens on the part used last. */
(function () {
    'use strict';

    // ---- The row of tools. On a narrow screen it slides sideways. ----
    var row = document.querySelector('.tools');
    if (row) {
        var edges = function () {
            row.classList.toggle('more-left', row.scrollLeft > 4);
            row.classList.toggle('more-right', row.scrollLeft + row.clientWidth < row.scrollWidth - 4);
        };
        var centre = function () {
            var on = row.querySelector('[aria-current]');
            if (on) row.scrollLeft = on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
            edges();
        };
        row.addEventListener('scroll', edges, { passive: true });
        window.addEventListener('resize', edges);
        window.addEventListener('hashchange', centre);
        window.addEventListener('load', centre);
        centre();
    }

    // ---- Back to the top ----
    var up = document.createElement('button');
    up.type = 'button'; up.id = 'to-top'; up.hidden = true; up.setAttribute('aria-label', 'Back to the top'); up.title = 'Back to the top';
    up.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 14l7-7 7 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    up.addEventListener('click', function () { window.scrollTo(0, 0); var main = document.getElementById('main'); main.tabIndex = -1; main.focus({ preventScroll: true }); });
    document.body.append(up);
    window.addEventListener('scroll', function () { up.hidden = window.scrollY < 700; }, { passive: true });

    // ---- Open each tool on the part used last, until the browser tab is closed ----
    try {
        document.querySelectorAll('.panel > .views').forEach(function (group) {
            var key = 'part-' + group.parentNode.id, saved = sessionStorage.getItem(key), button = saved && group.querySelector('[data-view="' + CSS.escape(saved) + '"]');
            if (button) button.click();
            group.addEventListener('click', function (event) { var b = event.target.closest('[data-view]'); if (b) try { sessionStorage.setItem(key, b.dataset.view); } catch (e) { /* storage is full or off */ } });
        });
    } catch (e) { /* storage is off, so tools open on their first part */ }
})();
