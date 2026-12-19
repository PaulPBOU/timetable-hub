// Run with Node, Playwright and Edge. Only the disposable context sees the test class.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

// Sample the canvases directly so balloon drift can't pass for pilot animation.
function poses(canvases) {
    return canvases.map(canvas => {
        const ctx = canvas.getContext('2d');
        const pixels = (x, y, w, h) => ctx.getImageData(x + 48, y + 100, w, h).data;
        const hash = rgba => new Uint32Array(rgba.buffer).reduce((h, p) => (h * 31 + p) >>> 0, 0);
        // The loose scarf ends are on the left, away from the paws and head.
        const fabric = pixels(10, 127, 46, 93);
        let weight = 0, height = 0;
        for (let i = 3; i < fabric.length; i += 4) {
            weight += fabric[i];
            height += fabric[i] * Math.floor(i / (4 * 46));
        }
        // During a cheer, the airborne decorations enter the margin above the pilot.
        const sky = ctx.getImageData(0, 0, canvas.width, 90).data;
        let aboveHead = 0;
        for (let i = 3; i < sky.length; i += 4) if (sky[i] > 128) aboveHead++;
        return {
            face: hash(pixels(115, 50, 115, 90)),
            scarf: height / weight,
            aboveHead,
            basket: hash(pixels(154, 240, 40, 34))
        };
    });
}

(async () => {
    const url = pathToFileURL(path.resolve(__dirname, '..', 'world.html'));
    const browser = await chromium.launch({ channel: 'msedge', headless: true });
    try {
        const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce', offline: true });
        const errors = [];
        page.setDefaultTimeout(8000);
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
        await page.clock.install({ time: new Date('2026-01-01T08:00:00Z') });
        await page.clock.pauseAt(new Date('2026-01-01T08:01:00Z'));
        await page.addInitScript(scope => {
            localStorage.setItem(`timetable-hub:access:${scope}:v1`, 'unlocked');
            const pilots = Array.from({ length: 16 }, (_, i) => ({
                id: 'p' + i, name: 'Pilot ' + i, pilot: i, style: i, scarf: i % 9, paint: 0,
                points: i < 2 ? 40 : 40 - i
            }));
            localStorage.setItem(`timetable-hub:sky-rally:${location.pathname}:v1`, JSON.stringify({ version: 1, pilots }));
        }, new URL('.', url).pathname);
        await page.goto(url.href);
        await page.locator('#roster:enabled, #error:not([hidden])').first().waitFor();
        assert.deepEqual(errors, []);
        const flights = page.locator('#sky .flight');
        const pilots = flights.locator('canvas.pilot');
        const sample = () => pilots.evaluateAll(poses);
        const cheerAll = () => pilots.evaluateAll(nodes => nodes.forEach(c => Pilots.celebrate(c)));
        const names = await page.evaluate(() => Balloons.pilots);
        assert.equal(await pilots.count(), 16);
        await page.clock.fastForward(100);
        const resting = await sample();
        await cheerAll();
        await page.clock.fastForward(1200);
        assert.deepEqual(await sample(), resting, 'Reduce motion should keep all faces and scarves still');

        await page.tap('#audioOptions');
        await page.uncheck('#still');
        await page.tap('#ambience .close');
        const frames = [];
        for (const step of [100, 500, 730, 1020]) {
            await page.clock.fastForward(step);
            frames.push(await sample());
        }
        names.forEach((name, i) => {
            const motion = frames.map(frame => frame[i]);
            assert.ok(motion.some(p => p.face !== motion[0].face), name + ' should look around');
            const scarf = motion.map(p => p.scarf);
            const range = Math.max(...scarf) - Math.min(...scarf);
            assert.ok(range > 0.1 && range < 30, name + ' should have gentle scarf movement, got ' + range);
            assert.ok(motion.every(p => p.basket === motion[0].basket), name + ' basket should stay on its ropes');
        });
        await cheerAll();
        await page.clock.fastForward(1500);
        const cheering = await sample();
        await page.clock.fastForward(2500);
        const settled = await sample();
        names.forEach((name, i) => {
            const idle = Math.max(resting[i].aboveHead, settled[i].aboveHead);
            assert.ok(cheering[i].aboveHead > idle + 100, name + ' should briefly celebrate above the basket');
        });
        console.log('PASS: all 16 pilots move their heads and scarves, celebrate, and respect reduced motion');

        // Record the real celebration dispatches, including any accidental ones on preview switches.
        await page.evaluate(() => {
            window.cheers = [];
            const celebrate = Pilots.celebrate;
            Pilots.celebrate = canvas => {
                window.cheers.push(canvas.closest('.flight').querySelector('.tag span').textContent);
                celebrate(canvas);
            };
        });
        const ranks = async () => {
            const labels = await flights.locator('.tag .place:visible').evaluateAll(tags =>
                tags.map(t => ({ rank: Number(t.dataset.rank), text: t.textContent })));
            const suffixes = { 1: 'st', 2: 'nd', 3: 'rd', 21: 'st', 22: 'nd', 23: 'rd' };
            return labels.map(({ rank, text }) => {
                assert.equal(text, rank + (suffixes[rank] || 'th'), 'Balloon labels should show ordinal places');
                return rank;
            });
        };
        const cheers = () => page.evaluate(() => window.cheers.splice(0));
        const order = await ranks();
        assert.equal(order.length, 16);
        assert.deepEqual(order.slice(0, 4), [1, 1, 3, 4]);
        await flights.nth(2).tap();
        await page.tap('#profile [data-delta="5"]');
        const saved = await page.evaluate(() =>
            JSON.parse(localStorage.getItem(`timetable-hub:sky-rally:${location.pathname}:v1`)).pilots[2]);
        assert.equal(saved.points, 43, 'The full bonus is saved before it is animated');
        await page.clock.runFor(160);
        assert.equal(await flights.nth(2).locator('.tag b').textContent(), '39');
        for (let i = 0; i < 5; i++) await page.tap('#profile [data-delta="-1"]');
        await page.clock.fastForward(1000);
        assert.equal(await flights.nth(2).locator('.tag b').textContent(), '38', 'Corrections supersede the count');
        assert.deepEqual(await cheers(), [], 'Only the settled score should decide a place gain');
        for (const [places, expected] of [
            [[1, 1, 3, 4], []],            // Still third.
            [[1, 1, 1, 4], ['Pilot 2']],   // Reached joint first without changing display slots.
            [[2, 2, 1, 4], []]             // Took sole first, but already held rank 1.
        ]) {
            await page.tap('#profile [data-delta="1"]');
            await page.clock.fastForward(1000);
            assert.deepEqual((await ranks()).slice(0, 4), places);
            assert.equal(await page.locator('#profile .place').textContent(), String(places[2]));
            assert.deepEqual(await cheers(), expected);
        }
        await page.keyboard.press('Escape');
        await page.tap('#roster');
        assert.deepEqual((await page.locator('#list .place').allTextContents()).slice(0, 4), ['1', '2', '2', '4']);
        await page.tap('[aria-label="Give Pilot 3 5 points"]');
        await page.clock.runFor(750);
        assert.deepEqual((await ranks()).slice(0, 4), [3, 3, 2, 1]);
        assert.deepEqual(await cheers(), ['Pilot 3'], 'The rabbit should cheer once after gaining three places');
        await page.tap('#roster');
        await page.tap('#previewSize');
        assert.deepEqual((await ranks()).sort((a, b) => a - b), Array.from({ length: 30 }, (_, i) => i + 1));
        assert.equal(await flights.locator('.tag .score svg.star:visible').count(), 30);
        assert.ok(await flights.locator('.tag').evaluateAll(tags => tags.every(tag => {
            const size = selector => parseFloat(getComputedStyle(tag.querySelector(selector)).fontSize);
            return size('.place') < size('.score b');
        })), 'Points should be larger than the place on every balloon');
        await page.tap('#roster');
        await page.tap('#start');
        assert.deepEqual((await ranks()).slice(0, 4), [3, 3, 2, 1]);
        assert.deepEqual(await cheers(), [], 'Switching classes should not count as a place gain');
        assert.deepEqual(errors, []);
        console.log('PASS: competition ranks, cheers on place gains, ordinal labels and star scores for all 30 pilots');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
