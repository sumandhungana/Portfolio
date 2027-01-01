/* Shows the install steps for the visitor's browser. Without this script the page lists them all. */
(function () {
    'use strict';

    var agent = navigator.userAgent, buttons = Array.from(document.querySelectorAll('[data-show]'));

    function detect() {
        if (/Firefox\//.test(agent)) return 'firefox';
        if (/Edg\//.test(agent)) return 'edge';
        if (navigator.brave) return 'brave';
        return /Safari\//.test(agent) && !/Chrome\//.test(agent) ? 'safari' : 'chrome';
    }

    function show(name) {
        document.querySelectorAll('[data-browser]').forEach(function (section) { section.hidden = section.id !== name; });
        buttons.forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.show === name)); });
    }

    // An iPad calls itself a Mac, but only it has a touch screen.
    document.getElementById('phone').hidden = !(/Android|iPhone|iPad/.test(agent) || /Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
    document.getElementById('browsers').hidden = false;
    show(detect());

    buttons.forEach(function (button) { button.addEventListener('click', function () { show(button.dataset.show); }); });

    // Pages may not link to browser settings, so the address has to be copied.
    document.querySelectorAll('[data-copy]').forEach(function (button) {
        button.addEventListener('click', function () {
            navigator.clipboard.writeText(button.dataset.copy).then(function () { button.textContent = 'Copied'; }, function () {
                getSelection().selectAllChildren(button.previousElementSibling); // copying was blocked: select it instead
            });
        });
    });
})();
