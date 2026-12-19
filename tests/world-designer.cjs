// Run with Node, Playwright and Microsoft Edge. Only the disposable browser sees this class.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
    const url = pathToFileURL(path.resolve(__dirname, '..', 'world.html'));
    const browser = await chromium.launch({ channel: 'msedge', headless: true });
    try {
        const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce', offline: true });
        page.setDefaultTimeout(8000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
        await page.addInitScript(scope => {
            localStorage.setItem(`timetable-hub:access:${scope}:v1`, 'unlocked');
        }, new URL('.', url).pathname);
        await page.goto(url.href);

        const saved = () => page.evaluate(() =>
            JSON.parse(localStorage.getItem(`timetable-hub:sky-rally:${location.pathname}:v1`)).pilots[0]);
        const flight = page.locator('#sky .flight');
        const chapter = part => page.tap(`#builder [data-part="${part}"]`);
        async function choose(field, index) {
            const option = page.locator(`#builder [data-field="${field}"][data-index="${index}"]`);
            await option.tap();
            assert.equal(await option.getAttribute('aria-pressed'), 'true', field);
        }
        // Compare the canopy alone, allowing for small antialiasing differences between renders.
        const canopy = parent => page.locator(parent + ' canvas.style').evaluate(canvas => {
            const sample = document.createElement('canvas');
            sample.width = sample.height = 32;
            const ctx = sample.getContext('2d');
            ctx.drawImage(canvas, 0, 0, 32, 32);
            return Array.from(ctx.getImageData(0, 0, 32, 32).data);
        });
        const difference = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;

        await page.tap('#create');
        await page.fill('#pilotName', 'Luna');
        await page.tap('#choices [aria-label="Rabbit"]');
        await page.tap('#buildTab');
        await chapter('shape');
        await choose('shape', 2);
        await chapter('pattern');
        await choose('pattern', 3);
        await chapter('colours');
        await choose('primary', 4);
        await choose('secondary', 7);
        const beforeSwap = await canopy('#model');
        await page.tap('#swapColours');
        assert.ok(difference(await canopy('#model'), beforeSwap) > 1, 'Swapping colours should update the preview');
        await chapter('trim');
        await choose('trim', 2);
        await chapter('logo');
        await choose('logo', 0);
        const plain = await canopy('#model');
        await choose('logo', 1);
        assert.ok(difference(await canopy('#model'), plain) > 1, 'Adding a logo should update the preview');
        await choose('logo', 1); // A repeated tap must not consume an Undo step.
        await page.tap('#undoLook');
        assert.ok(difference(await canopy('#model'), plain) < 1, 'Undo should restore just the preceding design');
        await choose('logo', 1);
        await page.tap('#pilotTab');
        await page.tap('#launch');
        const design = { shape: 2, pattern: 3, primary: 7, secondary: 4, trim: 2, logo: 1 };
        assert.deepEqual((await saved()).design, design);
        const original = await canopy('.flight');
        await flight.tap();
        await page.tap('#profile [data-delta="5"]');
        await page.reload();
        assert.ok(difference(await canopy('.flight'), original) < 1);
        assert.equal(await flight.locator('.tag b').textContent(), '5');
        assert.equal(await flight.locator('canvas.rabbit').count(), 1);
        console.log('PASS: a custom balloon, pilot and score survive reload offline');

        await flight.tap();
        await page.tap('#edit');
        await page.tap('#buildTab');
        assert.equal(await page.locator('#builder [data-part][aria-pressed=true]').getAttribute('data-part'), 'shape');
        await page.tap('#shuffle');
        await page.tap('#studio [data-close]');
        await flight.tap();
        await page.tap('#edit');
        await page.tap('#buildTab');
        await chapter('logo');
        await choose('logo', 2);
        await page.tap('#launch');
        const edited = await saved();
        assert.deepEqual(edited.design, { ...design, logo: 2 }, 'Cancelled changes must not leak into later edits');
        assert.equal(edited.points, 5);
        const updated = await canopy('.flight');
        assert.ok(difference(updated, original) > 1, 'Editing the logo alone must redraw the balloon');

        await page.tap('#roster');
        const backup = page.waitForEvent('download');
        await page.tap('#backup');
        const file = await (await backup).path();
        await page.tap('#classroom [data-close]');
        await flight.tap();
        await page.tap('#edit');
        await page.tap('#styleTab');
        await page.tap('#choices [aria-label="Moon"]');
        await page.tap('#launch');
        await page.reload();
        assert.ok(difference(await canopy('.flight'), updated) > 1);
        assert.equal((await saved()).design, undefined);
        assert.equal((await saved()).points, 5);
        await page.tap('#roster');
        await page.setInputFiles('#classFile', file);
        await page.tap('#proceed');
        assert.deepEqual(await saved(), edited);
        assert.ok(difference(await canopy('.flight'), updated) < 1);
        await page.tap('#roster');
        const invalid = { ...edited, design: { ...edited.design, shape: -1 } };
        await page.setInputFiles('#classFile', {
            name: 'invalid.json', mimeType: 'application/json',
            buffer: Buffer.from(JSON.stringify({ version: 1, pilots: [invalid] }))
        });
        await page.locator('#classroom #error').waitFor();
        assert.deepEqual(await saved(), edited, 'Invalid designs must leave the current class intact');
        assert.deepEqual(errors, []);
        console.log('PASS: cancel, edit, preset selection and restoring the custom class backup');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
