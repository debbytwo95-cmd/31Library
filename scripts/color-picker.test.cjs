const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const window = {};
vm.runInNewContext(fs.readFileSync('single-web/components/input/color-picker-studio/color-math.js', 'utf8'), { window });
const math = window.LibraryColorMath;

test('color formats retain channels and alpha through representative conversion roundtrips', () => {
    for (const hex of ['#2F6BFF', '#12345680', '#FF0000', '#00FF00', '#0000FF', '#808080', '#00000000', '#FFFFFF']) {
        const original = math.parseColor(hex);
        assert.equal(math.toHex(original), hex);
        for (const format of ['hex', 'rgb', 'hsl', 'oklch']) {
            const value = math.parseColor(math.format(original, format));
            assert.ok(value, format);
            const a = math.hsvToRgb(original), b = math.hsvToRgb(value);
            for (const channel of ['r', 'g', 'b']) assert.ok(Math.abs(a[channel] - b[channel]) < .025, hex + ' ' + format + ' ' + channel);
            assert.ok(Math.abs(a.a - b.a) < .006);
        }
    }
});

test('contrast composites alpha before linear luminance and uses ordinary/large-text thresholds', () => {
    const white = math.hsvToRgb(math.parseColor('#fff'));
    assert.equal(math.contrast(math.parseColor('#000'), white), 21);
    assert.equal(math.contrast(math.parseColor('#0000'), white), 1);
    assert.equal(math.contrast(math.parseColor('#fff8'), white), 1);
    assert.equal(math.level(7), 'AAA'); assert.equal(math.level(4.5), 'AA');
    assert.equal(math.level(3), 'AA large'); assert.equal(math.level(2.99), 'Fails');
});

test('invalid and non-finite drafts are rejected while gray retains its hue', () => {
    for (const value of ['', '#xyz', 'red', 'rgb(.. 2 3)', 'hsl(. 10% 30%)', null]) assert.equal(math.parseColor(value), null);
    assert.equal(math.parseColor('#888', 240).h, 240);
    assert.equal(math.toHex(math.parseColor('rgba(255, 0, 0, .5)')), '#FF000080');
});
