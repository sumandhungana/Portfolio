/*
 * Bansawali: a family tree from the oldest known ancestor down, kept in this browser only.
 * Each person has one parent in the tree, except the first. Spouses are written on the person's own row.
 */
(function () {
    'use strict';

    var C = window.NepaliCalendar, UI = window.PatroUI, el = UI.el;
    var $ = function (id) { return document.getElementById(id); };

    var KEY = 'bansawali', MAX_PEOPLE = 5000;
    var FAMILY = [['thar', 'Thar थर'], ['gotra', 'Gotra गोत्र'], ['kul', 'Kul devta कुल देवता'], ['thalo', 'Mul thalo मूल थलो']];
    var LENGTH = { name: 100, spouse: 200, note: 300 };

    var tree = { family: {}, people: [] };
    var editing = null; // { person } to edit, { parent } to add a child, {} to add the first or an earlier ancestor

    // ---- Data ----

    function text(value, length) { return typeof value === 'string' ? value.trim().slice(0, length) : ''; }
    function year(value) { return Number.isInteger(value) && value > 0 && value <= thisYear() ? value : null; }
    function thisYear() { return C.toBS(C.todayAD()).year; }

    function root() { return tree.people.find(function (p) { return p.parent === null; }); }
    function childrenOf(id) { return tree.people.filter(function (p) { return p.parent === id; }); }

    function withDescendants(person) {
        var found = [person];
        for (var i = 0; i < found.length; i++) found = found.concat(childrenOf(found[i].id));
        return found;
    }

    /** A clean copy of saved data, or null if it is not one whole family tree. */
    function parse(json) {
        var data, family = {}, ids = new Set();
        try { data = JSON.parse(json); } catch (error) { return null; }
        if (!data || !Array.isArray(data.people) || data.people.length > MAX_PEOPLE) return null;
        FAMILY.forEach(function (field) { family[field[0]] = text((data.family || {})[field[0]], 100); });
        var people = [];
        for (var i = 0; i < data.people.length; i++) {
            var p = data.people[i];
            if (!p || !Number.isSafeInteger(p.id) || ids.has(p.id) || !text(p.name, LENGTH.name)) return null;
            ids.add(p.id);
            people.push({
                id: p.id, parent: p.parent === undefined ? null : p.parent, name: text(p.name, LENGTH.name), spouse: text(p.spouse, LENGTH.spouse),
                born: year(p.born), died: year(p.died), note: text(p.note, LENGTH.note)
            });
        }
        // Everyone must be reachable from a single first ancestor. This also rules out loops.
        var byParent = new Map();
        people.forEach(function (p) { byParent.set(p.parent, (byParent.get(p.parent) || []).concat(p)); });
        var reached = (byParent.get(null) || []).slice();
        if (people.length && reached.length !== 1) return null;
        for (var k = 0; k < reached.length; k++) (byParent.get(reached[k].id) || []).forEach(function (p) { reached.push(p); });
        return reached.length === people.length ? { family: family, people: people } : null;
    }

    function load() {
        var saved = null;
        try { saved = localStorage.getItem(KEY); } catch (error) { /* storage is blocked, save() reports it */ }
        tree = saved && parse(saved) || { family: {}, people: [] };
    }

    function save(message) {
        try {
            localStorage.setItem(KEY, JSON.stringify(tree));
            say(message || '');
        } catch (error) {
            say('This browser could not save the change. Download a backup before you close the page.');
        }
    }

    function say(message) { $('ban-status').textContent = message; }

    // ---- Tree ----

    function years(p) {
        if (p.born && p.died) return p.born + ' to ' + p.died + ' BS';
        return p.born ? 'born ' + p.born + ' BS' : p.died ? 'died ' + p.died + ' BS' : '';
    }

    function button(label, about, action) {
        var node = el('button', 'plain', label);
        node.type = 'button';
        node.setAttribute('aria-label', label + ', ' + about);
        node.addEventListener('click', action);
        return node;
    }

    function branch(person, generation, byParent) {
        var item = el('li'), row = el('div', 'person'), who = el('div', 'who'), actions = el('div', 'person-actions');
        var name = el('strong', '', person.name), badge = el('span', 'badge', C.digits(generation), 'ne');
        badge.title = 'Generation ' + generation;
        who.append(name);
        if (person.spouse) who.append(el('span', 'spouse', 'married to ' + person.spouse));
        [years(person), person.note].filter(Boolean).forEach(function (line) { who.append(el('small', '', line)); });
        actions.append(
            button('Add child', person.name, function () { openForm({ parent: person }); }),
            button('Edit', person.name, function () { openForm({ person: person }); }));
        row.dataset.id = person.id;
        row.append(badge, who, actions);
        item.append(row);
        var children = byParent.get(person.id) || [];
        if (children.length) {
            var list = el('ul');
            children.forEach(function (child) { list.append(branch(child, generation + 1, byParent)); });
            item.append(list);
        }
        return item;
    }

    function depth(byParent) {
        var level = [root()], count = 0;
        while (level.length) {
            count++;
            level = level.reduce(function (next, p) { return next.concat(byParent.get(p.id) || []); }, []);
        }
        return count;
    }

    function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

    function renderHeading() {
        $('ban-title').textContent = (tree.family.thar ? tree.family.thar + ' ' : '') + 'Bansawali';
        $('ban-facts').replaceChildren.apply($('ban-facts'), FAMILY.filter(function (f) { return tree.family[f[0]]; }).map(function (f) {
            var row = el('div');
            row.append(el('dt', '', f[1]), el('dd', '', tree.family[f[0]]));
            return row;
        }));
    }

    function render() {
        var first = root(), byParent = new Map();
        tree.people.forEach(function (p) {
            if (!byParent.has(p.parent)) byParent.set(p.parent, []);
            byParent.get(p.parent).push(p);
        });
        renderHeading();
        $('ban-empty').hidden = !!first;
        $('ban-full').hidden = !first;
        $('ban-tree').replaceChildren();
        if (!first) return;
        $('ban-count').textContent = plural(depth(byParent), 'generation', 'generations') + ', ' + plural(tree.people.length, 'person', 'people') + ' and their spouses';
        $('ban-tree').append(branch(first, 1, byParent));
    }

    function focusPerson(id) {
        var row = $('ban-tree').querySelector('[data-id="' + id + '"]');
        if (row) row.querySelector('button:last-child').focus();
        else $('ban-first').focus();
    }

    // ---- Person form ----

    function openForm(target) {
        editing = target;
        var p = target.person || {}, siblings = target.person ? childrenOf(p.parent) : [];
        $('person-title').textContent = target.person ? 'Edit ' + p.name : target.parent ? 'Add a child of ' + target.parent.name : root() ? 'Add the parent of ' + root().name : 'Oldest known ancestor';
        ['name', 'spouse', 'born', 'died', 'note'].forEach(function (field) { $('person-' + field).value = p[field] || ''; });
        $('person-error').textContent = '';
        $('person-delete').hidden = !target.person;
        $('person-up').hidden = !target.person || siblings.indexOf(p) < 1;
        $('person-dialog').showModal();
        $('person-name').focus();
    }

    function readYear(id) {
        var input = $(id);
        if (input.validity.badInput) return NaN;
        return input.value === '' ? null : year(Number(input.value)) || NaN;
    }

    function submitForm(event) {
        event.preventDefault();
        var values = { name: text($('person-name').value, LENGTH.name), spouse: text($('person-spouse').value, LENGTH.spouse), born: readYear('person-born'), died: readYear('person-died'), note: text($('person-note').value, LENGTH.note) };
        var error = !values.name ? 'Enter a name.' :
            Number.isNaN(values.born) || Number.isNaN(values.died) ? 'Enter years in BS, up to ' + thisYear() + '.' :
                values.born && values.died && values.died < values.born ? 'The year of death is before the year of birth.' :
                    !editing.person && tree.people.length >= MAX_PEOPLE ? 'This tree is full.' : '';
        $('person-error').textContent = error;
        if (error) return;

        var person = editing.person;
        if (person) Object.assign(person, values);
        else {
            var first = root();
            person = Object.assign({ id: tree.people.reduce(function (max, p) { return Math.max(max, p.id); }, 0) + 1, parent: editing.parent ? editing.parent.id : null }, values);
            if (!editing.parent && first) first.parent = person.id;
            tree.people.push(person);
        }
        finish(person.name + ' saved.', person.id);
    }

    function finish(message, id) {
        $('person-dialog').close();
        render();
        save(message);
        focusPerson(id);
    }

    function deletePerson() {
        var person = editing.person, children = childrenOf(person.id), others = withDescendants(person).length - 1;
        if (person.parent === null && children.length === 1) { // undo an earlier ancestor without losing the tree
            if (!window.confirm('Delete ' + person.name + '? ' + children[0].name + ' becomes the first ancestor.')) return;
            children[0].parent = null;
            tree.people.splice(tree.people.indexOf(person), 1);
            return finish(person.name + ' deleted.', children[0].id);
        }
        if (!window.confirm('Delete ' + person.name + (others ? ' and ' + plural(others, 'descendant', 'descendants') : '') + '? This cannot be undone.')) return;
        var gone = new Set(withDescendants(person));
        tree.people = tree.people.filter(function (p) { return !gone.has(p); });
        finish(person.name + ' deleted.', person.parent);
    }

    function moveUp() {
        var person = editing.person, siblings = childrenOf(person.parent), before = siblings[siblings.indexOf(person) - 1];
        tree.people.splice(tree.people.indexOf(person), 1);
        tree.people.splice(tree.people.indexOf(before), 0, person);
        finish(person.name + ' moved above ' + before.name + '.', person.id);
    }

    // ---- Backup ----

    function download() {
        var today = C.toBS(C.todayAD()), link = el('a');
        link.href = URL.createObjectURL(new Blob([JSON.stringify(tree, null, 2)], { type: 'application/json' }));
        link.download = 'bansawali-' + [today.year, today.month, today.day].map(function (n) { return String(n).padStart(2, '0'); }).join('-') + '.json';
        link.click();
        setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
        say('Backup downloaded.');
    }

    function restore() {
        var input = $('ban-file'), file = input.files[0];
        if (!file) return;
        file.text().then(function (json) {
            input.value = '';
            var data = parse(json);
            if (!data) return say('That file is not a bansawali backup. Nothing was changed.');
            if (tree.people.length && !window.confirm('Replace the tree here (' + plural(tree.people.length, 'person', 'people') + ') with the one in the file (' + plural(data.people.length, 'person', 'people') + ')?')) return;
            tree = data;
            fillFamily();
            render();
            save('Backup opened.');
        }, function () { say('The file could not be read.'); });
    }

    // ---- Start ----

    function fillFamily() { FAMILY.forEach(function (f) { $('ban-' + f[0]).value = tree.family[f[0]] || ''; }); }

    load();
    fillFamily();
    render();

    $('ban-family').addEventListener('input', function () {
        FAMILY.forEach(function (f) { tree.family[f[0]] = text($('ban-' + f[0]).value, 100); });
        renderHeading();
        save();
    });
    $('ban-family').addEventListener('submit', function (event) { event.preventDefault(); });
    $('ban-first').addEventListener('click', function () { openForm({}); });
    $('ban-earlier').addEventListener('click', function () { openForm({}); });
    $('ban-print').addEventListener('click', function () { window.print(); });
    $('ban-download').addEventListener('click', download);
    document.querySelectorAll('.ban-open').forEach(function (node) { node.addEventListener('click', function () { $('ban-file').click(); }); });
    $('ban-file').addEventListener('change', restore);
    $('person-form').addEventListener('submit', submitForm);
    $('person-cancel').addEventListener('click', function () { $('person-dialog').close(); });
    $('person-delete').addEventListener('click', deletePerson);
    $('person-up').addEventListener('click', moveUp);
    // Another tab changed the tree: show that version instead of overwriting it later.
    window.addEventListener('storage', function (event) {
        if (event.key !== KEY && event.key !== null) return;
        if ($('person-dialog').open) $('person-dialog').close();
        load();
        fillFamily();
        render();
    });
})();
