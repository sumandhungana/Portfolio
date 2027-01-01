/*
 * How two people in a bansawali are related, in English and Nepali. No DOM.
 * A person is { id, parent, name, sex: 'm' | 'f' | '', born }. Brothers and sisters are listed from the eldest.
 */
(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else root.Kinship = factory();
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    function index(people) { var map = new Map(); people.forEach(function (p, i) { map.set(p.id, { p: p, at: i }); }); return map; }

    /** From a person up to the first ancestor, the person first. */
    function line(map, id) {
        var out = [];
        for (var x = map.get(id); x && out.length <= map.size; x = map.get(x.p.parent)) out.push(x.p);
        return out;
    }

    function pick(sex, male, female, either) { return sex === 'm' ? male : sex === 'f' ? female : either; }
    function greats(n, word) { return (n > 3 ? n + ' times great-' : 'great-'.repeat(Math.max(0, n))) + word; }
    function ordinal(n) { return n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'); }

    /** What b is to a: { en, ne, up, down }. ne is empty when Nepali has no single common word or a detail is missing. */
    function relation(people, a, b, known) {
        var map = known || index(people), A = line(map, a), B = line(map, b), ids = A.map(function (p) { return p.id; }), down = B.findIndex(function (p) { return ids.indexOf(p.id) >= 0; });
        if (down < 0) return null;
        var up = ids.indexOf(B[down].id), me = A[0], you = B[0], sex = you.sex, out = function (en, ne) { return { en: en, ne: ne || '', up: up, down: down }; };
        /** True when x is older than y. Both have the same parent. */
        function older(x, y) { return x.born && y.born && x.born !== y.born ? x.born < y.born : map.get(x.id).at < map.get(y.id).at; }

        if (!up && !down) return out('the same person');
        if (!down) {
            if (up === 1) return out(pick(sex, 'father', 'mother', 'parent'), pick(sex, 'बुबा', 'आमा'));
            return out(greats(up - 2, pick(sex, 'grandfather', 'grandmother', 'grandparent')), up === 2 ? pick(sex, 'हजुरबुबा', 'हजुरआमा') : up === 3 ? pick(sex, 'जिजुबुबा', 'जिजुआमा') : 'पुर्खा');
        }
        if (!up) {
            if (down === 1) return out(pick(sex, 'son', 'daughter', 'child'), pick(sex, 'छोरा', 'छोरी'));
            return out(greats(down - 2, pick(sex, 'grandson', 'granddaughter', 'grandchild')), [pick(sex, 'नाति', 'नातिनी'), pick(sex, 'पनाति', 'पनातिनी'), pick(sex, 'खनाति', 'खनातिनी')][down - 2] || 'सन्तान');
        }
        var mine = A[up - 1], theirs = B[down - 1], first = older(theirs, mine); // the two children of the shared ancestor
        if (up === 1 && down === 1) return out((first ? 'elder ' : 'younger ') + pick(sex, 'brother', 'sister', 'sibling'), pick(sex, first ? 'दाजु' : 'भाइ', first ? 'दिदी' : 'बहिनी'));

        /** The Nepali word for a brother or sister of a parent. */
        function auntOrUncle(x) {
            return mine.sex === 'm' ? pick(x.sex, first ? 'ठूलो बुबा' : 'काका', 'फुपू', '') : mine.sex === 'f' ? pick(x.sex, 'मामा', first ? 'ठूली आमा' : 'सानी आमा', '') : '';
        }
        if (down === 1) return out(up === 2 ? pick(sex, 'uncle', 'aunt', 'uncle or aunt') : greats(up - 2, pick(sex, 'uncle', 'aunt', 'uncle or aunt')), up === 2 ? auntOrUncle(you) : '');
        if (up === 1) {
            var word = '';
            if (down === 2 && me.sex === 'm') word = pick(theirs.sex, pick(sex, 'भतिजा', 'भतिजी', ''), pick(sex, 'भान्जा', 'भान्जी', ''), '');
            if (down === 2 && me.sex === 'f' && theirs.sex === 'm') word = pick(sex, 'भदा', 'भदै', '');
            return out(down === 2 ? pick(sex, 'nephew', 'niece', 'nephew or niece') : greats(down - 2, pick(sex, 'nephew', 'niece', 'nephew or niece')), word);
        }
        var degree = Math.min(up, down) - 1, gap = Math.abs(up - down), via = up === 2 && down === 2 && sex ? auntOrUncle(theirs) : '';
        return out(ordinal(degree) + ' cousin' + (gap ? ', ' + (gap === 1 ? 'one generation' : gap + ' generations') + (down > up ? ' below' : ' above') : ''), via && via + 'को ' + pick(sex, 'छोरा', 'छोरी'));
    }

    return { index: index, line: line, relation: relation };
});
