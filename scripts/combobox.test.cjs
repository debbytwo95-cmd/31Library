const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const directory = 'single-web/components/input/combobox-studio/';

const labels = list => Array.from(list, option => option.label);
function load() {
    const window = {};
    vm.runInNewContext(fs.readFileSync(directory + 'effect.js', 'utf8'), { window });
    return window.LibraryCombobox;
}

test('filter keeps source order and matches labels or descriptions case-insensitively', () => {
    const { filter, data } = load();
    assert.deepEqual(labels(filter(data.stack, 'ty')), ['TypeScript']);
    assert.deepEqual(labels(filter(data.stack, 'SCRIPT')), ['TypeScript', 'JavaScript']);
    assert.equal(filter(data.stack, '  ').length, data.stack.length);
    // Description matches ("Olivia Chen", Marketing) stay in source order with label matches.
    assert.deepEqual(labels(filter(data.people, 'ma').slice(0, 3)), ['Maya Patel', 'Olivia Chen', 'Mateo Silva']);
    assert.equal(filter(data.stack, 'zzz').length, 0);
});

test('completion picks the first label prefix and ignores exact or disabled matches', () => {
    const { completion, data } = load();
    assert.equal(completion(data.stack, 'ty').label, 'TypeScript');
    assert.equal(completion(data.stack, 'j').label, 'JavaScript');
    assert.equal(completion(data.stack, 'Go'), null, 'an exact label leaves nothing to complete');
    assert.equal(completion(data.stack, 'script'), null, 'infix matches are listed but not completed');
    assert.equal(completion([{ label:'Alpha', disabled:true }, { label:'Alpine' }], 'al').label, 'Alpine');
    assert.equal(completion(data.stack, ''), null);
});

test('highlight splits the first match without changing the label casing', () => {
    const { highlight } = load();
    assert.deepEqual([...highlight('Omar Haddad', 'ma')], ['O', 'ma', 'r Haddad']);
    assert.deepEqual([...highlight('TypeScript', 'TY')], ['', 'Ty', 'peScript']);
    assert.equal(highlight('Rust', 'go'), null);
    assert.equal(highlight('Rust', ''), null);
});

test('defaults match the reference preview and stay immutable', () => {
    const { defaults, data } = load();
    assert.equal(defaults.source, 'options'); assert.equal(defaults.multiple, false); assert.equal(defaults.autocomplete, true);
    assert.equal(defaults.creatable, true); assert.equal(defaults.trigger, true); assert.equal(defaults.side, 'bottom'); assert.equal(defaults.debounce, 200); assert.equal(defaults.width, 320);
    assert.ok(Object.isFrozen(defaults)); assert.ok(Object.isFrozen(data.stack[0]));
    assert.deepEqual(Array.from(new Set(data.stack.map(option => option.group))), ['Frameworks', 'Languages']);
});
