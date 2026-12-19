// Run with Node, Playwright and Microsoft Edge. Use an offline, disposable class.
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
        page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
        await page.addInitScript(scope => {
            localStorage.setItem(`timetable-hub:access:${scope}:v1`, 'unlocked');
            const key = `timetable-hub:sky-rally:${location.pathname}:v1`;
            const pilots = ['Ada', 'Ben', 'Cleo', 'Dani'].map((name, i) => ({
                id: name, name, pilot: i, style: i, paint: 0, scarf: 0, points: [5, 6, 7, 9][i]
            }));
            if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, pilots }));

            // Observe real Web Audio sources. A muted button may still request a cue,
            // but should not start a buffer. The continuous ambience bed loops.
            window.started = { effects: 0, loops: 0 };
            const start = AudioBufferSourceNode.prototype.start;
            AudioBufferSourceNode.prototype.start = function (...args) {
                start.apply(this, args);
                if (this.buffer?.getChannelData(0).some(sample => Math.abs(sample) > 0.0001)) {
                    window.started[this.loop ? 'loops' : 'effects']++;
                }
            };
        }, new URL('.', url).pathname);
        const started = () => page.evaluate(() => window.started);
        const flight = page.locator('.flight').filter({ hasText: 'Ada' });
        const adjust = delta => page.tap(`#profile [data-delta="${delta}"]`);
        const cues = () => page.evaluate(() => window.cues.splice(0));
        await page.goto(url.href);
        await flight.waitFor();
        assert.deepEqual(await started(), { effects: 0, loops: 0 }, 'No audio on load');
        await page.evaluate(() => {
            window.cues = [];
            const effect = SkyAmbience.effect;
            SkyAmbience.effect = function (name, ...args) {
                if (['plus', 'minus', 'bonus', 'rise', 'fall', 'first'].includes(name)) window.cues.push(name);
                return effect.call(this, name, ...args);
            };
        });

        await flight.tap();
        const before = (await started()).effects;
        await adjust(1);
        await adjust(1);
        assert.deepEqual(await cues(), ['plus', 'plus'], 'Immediate taps, deferred move');
        await flight.locator('.place[data-rank="2"]').waitFor();
        assert.deepEqual(await cues(), ['rise'], 'Two places gained in one move');
        assert.ok((await started()).effects > before, 'Effects sound while ambience is paused');
        assert.equal((await started()).loops, 0);
        await adjust(-1);
        await adjust(-1);
        await flight.locator('.place[data-rank="4"]').waitFor();
        assert.deepEqual(await cues(), ['minus', 'minus', 'fall'], 'No extra cue for each displaced pilot');

        await page.tap('#dismiss');
        await page.tap('#roster');
        await page.tap('#list [aria-label="Give Ada 5 points"]');
        await flight.locator('.place[data-rank="1"]').waitFor();
        assert.deepEqual(await cues(), ['bonus', 'first'], 'One first-place flourish from the class list');
        console.log('PASS: score taps, settled moves and first place from the roster');

        await page.tap('#audioOptions');
        assert.ok(await page.isChecked('#effectsOn'));
        const musicLevel = await page.inputValue('#volume');
        await page.locator('#effectsVolume').press('End');
        await page.uncheck('#effectsOn');
        await page.tap('#toggleAudio');
        await page.locator('#sound[aria-pressed=true]').waitFor();
        assert.ok((await started()).loops > 0, 'Muting effects leaves ambience available');
        await page.reload();
        await flight.waitFor();
        assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false');
        await flight.tap();
        await adjust(5);
        await page.tap('#dismiss');
        assert.equal(await flight.locator('.tag b').textContent(), '15');
        assert.deepEqual(await started(), { effects: 0, loops: 0 }, 'Saved mute applies before the first tap');
        await page.tap('#audioOptions');
        assert.equal(await page.isChecked('#effectsOn'), false);
        assert.equal(await page.inputValue('#effectsVolume'), '100');
        assert.equal(await page.inputValue('#volume'), musicLevel);
        await page.check('#effectsOn');
        await page.tap('#ambience .close');
        await flight.tap();
        await adjust(1);
        await page.waitForFunction(() => window.started.effects > 0);
        console.log('PASS: saved effect volume and mute, independent ambience and silent reload');

        await page.tap('#dismiss');
        await page.evaluate(() => {
            window.cues = [];
            const effect = SkyAmbience.effect;
            SkyAmbience.effect = name => { window.cues.push(name); return effect(name); };
        });
        await page.tap('#create');
        await page.fill('#pilotName', 'Jai');
        await page.tap('#buildTab');
        await page.tap('[data-part="logo"]');
        await page.locator('[data-field="logo"][aria-pressed="false"]').last().tap();
        await page.tap('#shuffle');
        await page.tap('#undoLook');
        await page.tap('#launch');
        assert.deepEqual(await cues(), ['open','key','tap','tap','logo','shuffle','undo','launch']);
        await page.tap('#audioOptions');
        await page.tap('#switchSky');
        await page.tap('#switchSky');
        assert.deepEqual(await cues(), ['open','night','day']);
        assert.deepEqual(errors, []);
        console.log('PASS: one sound per builder, launch and day/night action');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
