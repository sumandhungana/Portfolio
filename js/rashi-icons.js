/* Line icons for the twelve rashis, in calendar order from Mesh to Meen. Drawn in a 24 square, coloured by the text around them. */
(function () {
    'use strict';

    var NS = 'http://www.w3.org/2000/svg';
    var PATHS = [
        'M12 21V9.5C12 5.5 9.5 3 7 3S3 5 3 7s1.5 3.5 3.5 3.5M12 9.5C12 5.5 14.5 3 17 3s4 2 4 4-1.5 3.5-3.5 3.5',
        'M4.5 2.5c0 4 3 6.5 7.5 6.5s7.5-2.5 7.5-6.5M12 9a6.2 6.2 0 1 0 0 12.4A6.2 6.2 0 1 0 12 9',
        'M4 3c5 2.6 11 2.6 16 0M4 21c5-2.6 11-2.6 16 0M8.5 5v14M15.5 5v14',
        'M7 6.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M4 9.5C4 4.5 14 2.5 21 6.5M17 11.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M20 14.5c0 5-10 7-17 3',
        'M6.5 11.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6M8.8 12.6C7.5 10 6.5 9 6.5 7A5 4.5 0 0 1 16.5 7c0 3.5-3.5 7-3.5 11 0 2 1.2 3 2.8 3s2.7-1 2.7-2.3',
        'M2.5 5C4.5 5 5 6 5 8v9M5 8c0-2 1-3 2.5-3S10 6 10 8v9M10 8c0-2 1-3 2.5-3S15 6 15 8v8c0 3 2 5 5.5 5M15 10.5c1.2-2 5.5-2 5.5 1.5 0 4-4 7-8.5 9',
        'M3 20.5h18M3 16h6c-2-1.2-3-3-3-5a6 6 0 0 1 12 0c0 2-1 3.8-3 5h6',
        'M2.5 5C4.5 5 5 6 5 8v9M5 8c0-2 1-3 2.5-3S10 6 10 8v9M10 8c0-2 1-3 2.5-3S15 6 15 8v8.5c0 2 1 3 2.8 3H21M19 17l2.5 2.5L19 22',
        'M4 20L20 4M12 4h8v8M6.5 11.5l6 6',
        'M3 5c2 0 3 1 3 3v8M6 9c0-2.5 1.4-4 3.5-4S13 6.5 13 9v8c0 2.5-1 4-3.5 4M16.5 12a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7',
        'M3 10l3-3 3 3 3-3 3 3 3-3 3 3M3 17l3-3 3 3 3-3 3 3 3-3 3 3',
        'M5.5 3c4 5 4 13 0 18M18.5 3c-4 5-4 13 0 18M4 12h16'
    ];

    /** The icon as an svg element. The name is always written next to it, so it is hidden from screen readers. */
    window.RashiIcon = function (rashi, className) {
        var icon = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
        icon.setAttribute('viewBox', '0 0 24 24');
        icon.setAttribute('class', 'rashi-icon' + (className ? ' ' + className : ''));
        icon.setAttribute('aria-hidden', 'true');
        path.setAttribute('d', PATHS[rashi]);
        icon.append(path);
        return icon;
    };
})();
