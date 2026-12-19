// Run with Node, Playwright and Edge. Only the offline test context sees this class.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
    const url = pathToFileURL(path.resolve(__dirname, '..', 'world.html'));
    const browser = await chromium.launch({ channel: 'msedge', headless: true });
    try {
        const page = await browser.newPage({ hasTouch: true, reducedMotion: 'no-preference', offline: true });
        page.setDefaultTimeout(8000);
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
        // Run every frame, even on slow machines, so a missing integer fails the test.
        await page.clock.install({ time: new Date('2026-01-01T08:00:00Z') });
        await page.clock.pauseAt(new Date('2026-01-01T08:01:00Z'));
        await page.addInitScript(scope => {
            localStorage.setItem(`timetable-hub:access:${scope}:v1`, 'unlocked');
            const key = `timetable-hub:sky-rally:${location.pathname}:v1`;
            const pilots = ['Ada', 'Ben', 'Cleo'].map((name, i) => ({
                id: name, name, pilot: i, style: i, paint: 0, scarf: 0, points: [6, 8, 11][i]
            }));
            if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, pilots }));
            window.savedScores = () => JSON.parse(localStorage.getItem(key)).pilots.map(p => p.points);
        }, new URL('.', url).pathname);
        const saved = () => page.evaluate(() => window.savedScores());
        const balloon = name => page.locator('#sky .flight').filter({ hasText: name });
        const observeScore = student => student.evaluate(node => {
            const read = () => Number(node.querySelector('.tag b').textContent);
            node.scoreTrail = [read()];
            new MutationObserver(() => {
                const points = read();
                if (points !== node.scoreTrail.at(-1)) node.scoreTrail.push(points);
            }).observe(node, { childList: true, characterData: true, subtree: true });
        });
        const trail = student => student.evaluate(node => node.scoreTrail);
        const flight = balloon('Ada');
        const score = flight.locator('.tag b');
        const amount = page.locator('#profile #customPoints');
        await page.goto(url.href);
        await flight.tap();
        for (const value of ['', '0', '-1', '1.5', '99999']) {
            await amount.fill(value);
            await amount.press('Enter');
            assert.deepEqual(await saved(), [6, 8, 11], 'Invalid amount ' + value);
            assert.ok(await amount.isVisible(), 'Keep the field open for corrections');
            assert.ok(await page.isVisible('#pointError'));
        }
        await page.tap('#numToggle');
        const keypad = page.locator('#numberPad');
        const key = name => keypad.getByRole('button', { name, exact: true }).tap();
        await key('Clear amount');
        await key('6');
        await key('1');
        await key('Backspace');
        assert.equal(await amount.inputValue(), '6');
        assert.ok(await page.isHidden('#pointError'));
        await observeScore(flight);
        await page.tap('#addPoints');
        assert.ok(await amount.isHidden());
        assert.deepEqual(await saved(), [12, 8, 11], 'Persist the entire award before counting');
        await page.clock.runFor(350);
        const middle = Number(await score.textContent());
        assert.ok(middle > 6 && middle < 12, 'Show an intermediate score on the balloon');
        await page.clock.runFor(1200);
        assert.deepEqual(await trail(flight), [6, 7, 8, 9, 10, 11, 12]);
        assert.equal(await flight.locator('.place').textContent(), '1st');
        assert.equal(await flight.locator('.crown').count(), 1);
        assert.deepEqual(await saved(), [12, 8, 11], 'Visual steps must not award more points');
        console.log('PASS: number pad, validation, one-point steps and first place');

        await flight.tap();
        assert.ok(await keypad.isHidden());
        assert.equal(await amount.inputValue(), '', 'Clear the previous award');
        await amount.fill('300');
        await amount.press('Enter');
        assert.deepEqual(await saved(), [312, 8, 11]);
        await page.clock.runFor(300);
        assert.ok(Number(await score.textContent()) < 312);
        assert.ok(await flight.evaluate(node => {
            const style = getComputedStyle(node);
            return style.outlineStyle === 'none' || parseFloat(style.outlineWidth) === 0;
        }), 'Submitting with Enter must not leave a ring around the balloon');
        await page.reload();
        assert.equal(await score.textContent(), '312', 'Reload during a count restores the final score');

        await page.tap('#audioOptions');
        await page.check('#still');
        await page.tap('#ambience .close');
        await flight.tap();
        await amount.fill('8');
        await amount.press('Enter');
        await page.clock.runFor(32);
        assert.equal(await score.textContent(), '320', 'Reduce motion skips counting');
        assert.deepEqual(await saved(), [320, 8, 11]);
        console.log('PASS: Enter, reload during an award and reduced motion');

        await page.tap('#audioOptions');
        await page.uncheck('#still');
        await page.tap('#ambience .close');
        const ben = balloon('Ben'), cleo = balloon('Cleo');
        const plusFive = page.locator('#profile [data-delta="5"]');
        await observeScore(ben);
        await ben.tap();
        await plusFive.tap();
        assert.deepEqual(await saved(), [320, 13, 11], 'The full +5 saves on the first tap');
        await page.clock.runFor(350);
        assert.equal(await ben.locator('.tag b').textContent(), '10');
        assert.equal(await page.locator('#score').textContent(), '10', 'Popup matches the moving score');
        await page.clock.runFor(500);
        assert.deepEqual(await trail(ben), [8, 9, 10, 11, 12, 13]);
        assert.equal(await ben.locator('.place').textContent(), '2nd');
        assert.ok(await plusFive.isVisible(), 'The popup stays open after +5');

        await page.tap('#dismiss');
        await observeScore(cleo);
        await page.tap('#roster');
        await page.tap('#list [aria-label="Give Cleo 5 points"]');
        assert.ok(await page.isHidden('#classroom'));
        assert.deepEqual(await saved(), [320, 13, 16]);
        await page.clock.runFor(850);
        assert.deepEqual(await trail(cleo), [11, 12, 13, 14, 15, 16]);
        assert.equal(await cleo.locator('.place').textContent(), '2nd');

        await ben.tap();
        await plusFive.tap();
        await page.clock.runFor(350);
        await plusFive.tap();
        assert.deepEqual(await saved(), [320, 23, 16]);
        await page.clock.runFor(850);
        assert.deepEqual((await trail(ben)).slice(5), [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
            'Another +5 continues from the visible score without jumping');
        assert.equal(await page.locator('#score').textContent(), '23');
        assert.equal(await ben.locator('.place').textContent(), '2nd');
        assert.deepEqual(errors, []);
        console.log('PASS: balloon, class list and repeated +5 awards count one point at a time');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
