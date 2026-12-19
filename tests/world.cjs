// Run with Node, Playwright and Microsoft Edge. Uses a disposable browser context.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

// A file URL can block canvas pixel reads even when the sprite is right beside the page.
async function checkDirectFile(browser, root) {
    const page = await browser.newPage({ hasTouch: true, reducedMotion: 'reduce' });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    const url = pathToFileURL(path.join(root, 'world.html'));
    await page.addInitScript(scope => {
        localStorage.setItem(`timetable-hub:access:${scope}:v1`, 'unlocked');
    }, new URL('.', url).pathname);
    const flights = page.locator('#sky .flight');
    async function checkFlights(size) {
        await page.locator('#roster:enabled, #error:not([hidden])').first().waitFor();
        assert.deepEqual(errors, []);
        assert.ok(await page.locator('#error').isHidden());
        assert.equal(await flights.count(), size);
        assert.equal(await flights.locator('canvas.rabbit').count(), 1);
        assert.ok(await flights.evaluateAll(nodes => nodes.every(node =>
            node.style.left && node.style.top && node.querySelector('.rig canvas.style') && node.querySelector('canvas.pilot'))));
    }
    await page.goto(url.href);
    await checkFlights(5);
    await page.tap('#roster');
    await page.tap('#previewSize');
    await checkFlights(30);
    await page.tap('#create');
    await page.fill('#pilotName', 'Luna');
    await page.tap('#choices [aria-label="Rabbit"]');
    await page.tap('#colours [aria-label="Blue"]');
    await page.tap('#styleTab');
    await page.tap('#colours [aria-label="Red"]');
    await page.tap('#launch');
    await page.reload();
    await checkFlights(1);
    await flights.tap();
    await page.tap('#edit');
    const selected = page.locator('#colours [aria-pressed="true"]');
    assert.equal(await selected.getAttribute('aria-label'), 'Blue');
    await page.tap('#styleTab');
    assert.equal(await selected.getAttribute('aria-label'), 'Red');
    assert.deepEqual(errors, []);
    await page.close();
    console.log('PASS: direct file loads 5 and 30 balloons and restores a custom rabbit and colours');
}

(async () => {
    const root = path.resolve(__dirname, '..');
    const prefix = '/timetable-hub/';
    const types = {
        '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
        '.webp': 'image/webp', '.woff2': 'font/woff2'
    };
    const server = http.createServer((req, res) => {
        const pathname = new URL(req.url, 'http://localhost').pathname;
        const file = path.resolve(root, pathname.slice(prefix.length));
        if (!pathname.startsWith(prefix) || !file.startsWith(root + path.sep) ||
            !fs.existsSync(file) || !fs.statSync(file).isFile()) {
            res.writeHead(404).end();
            return;
        }
        res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = `http://127.0.0.1:${server.address().port}${prefix}`;
    const remote = [];
    const errors = [];
    let browser;
    try {
        browser = await chromium.launch({ channel: 'msedge', headless: true });
        const context = await browser.newContext({
            viewport: { width: 1280, height: 800 }, hasTouch: true,
            reducedMotion: 'reduce', serviceWorkers: 'block'
        });
        await context.route('**/*', route => {
            const url = route.request().url();
            if (url.startsWith(base)) return route.continue();
            remote.push(url);
            return route.abort();
        });
        // Exercise local-only storage on the hosted page. The dedicated
        // world-sync test supplies a simulated Firestore for hosted sync.
        await context.route('**/world/cloud.js*', route =>
            route.fulfill({contentType:'text/javascript',body:''}));
        await context.routeWebSocket('**/*', socket => {
            remote.push(socket.url());
            return socket.close();
        });
        await context.addInitScript(scope => {
            localStorage.setItem(`timetable-hub:access:${scope}:v1`, 'unlocked');
        }, prefix);
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        page.on('pageerror', error => errors.push(error.message));
        page.on('response', response => {
            if (!response.ok()) errors.push(`${response.status()} ${response.url()}`);
        });
        const pilots = page.locator('#sky > button');
        const profile = page.locator('#profile');
        const adjust = delta => profile.locator(`[data-delta="${delta}"]`);
        const name = page.locator('#pilotName');
        async function preview(size) {
            await page.locator('#roster').tap();
            const button = page.locator('#classroom #previewSize');
            assert.equal(await button.textContent(), 'Preview ' + size);
            await button.tap();
            await page.locator('#classroom').waitFor({ state: 'hidden' });
            assert.equal(await pilots.count(), size);
        }
        async function checkLeader(first, recent) {
            const leader = page.locator('#sky .flight.leader');
            const starred = page.locator('#sky .flight.starred');
            assert.equal(await leader.count(), 1, 'A unique high score should have one leader');
            assert.equal(await leader.locator('.tag span').textContent(), first);
            assert.equal(await starred.count(), 1, 'Only the most recent pilot should sparkle');
            assert.equal(await starred.locator('.tag span').textContent(), recent);
            assert.equal(await starred.locator('.sparkles').count(), 1);

            const sky = await page.locator('#sky').boundingBox();
            const box = await leader.boundingBox();
            const others = await page.locator('#sky .flight:not(.leader)').evaluateAll(nodes =>
                nodes.map(node => {
                    const { y, width } = node.getBoundingClientRect();
                    return { y, width };
                }));
            assert.ok(Math.abs(box.x + box.width / 2 - sky.x - sky.width / 2) < 1,
                `${first} should be centred in the sky`);
            assert.ok(others.every(other => box.y < other.y), `${first} should be highest`);
            assert.ok(others.every(other => box.width > other.width), `${first} should be larger`);
        }
        async function openScore(pilot) {
            await pilot.tap();
            await profile.waitFor();
            const box = await profile.boundingBox();
            const anchor = await pilot.boundingBox();
            const { width, height } = page.viewportSize();
            assert.ok(box.width * box.height < width * height / 6, 'Scoring should use a small popover');
            assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height,
                'All scoring controls should fit on screen');
            const dx = Math.max(0, anchor.x - box.x - box.width, box.x - anchor.x - anchor.width);
            const dy = Math.max(0, anchor.y - box.y - box.height, box.y - anchor.y - anchor.height);
            assert.ok(Math.hypot(dx, dy) < 48, 'Scoring controls should be close to the selected balloon');
            assert.equal(await profile.evaluate(el => el.matches(':modal')), false);
        }
        async function checkDemo(size) {
            assert.equal(await pilots.count(), size);
            await checkLeader('Maxamiliius', 'Anastasia');
            const rabbit = pilots.locator('canvas.rabbit');
            assert.equal(await rabbit.count(), 1, 'Only one sample pilot should be a rabbit');
            assert.equal(await pilots.filter({ hasText: 'Maxamiliius' }).locator('canvas.rabbit').count(), 1);
            const stillFrame = await rabbit.evaluate(canvas => canvas.toDataURL());
            if (size === 30) {
                await openScore(pilots.filter({ hasText: 'Beatrice' })); // Lowest pilot, near the bottom edge.
                await page.keyboard.press('Escape');
                await profile.waitFor({ state: 'hidden' });
            }
            const next = size === 5 ? 'Arianna' : 'Clementine';
            const runnerUp = pilots.filter({ hasText: next });
            await openScore(runnerUp);
            const score = runnerUp.locator('.tag b');
            let points = Number(await score.textContent());
            while (points < 63) {
                await adjust(5).tap();
                points += 5;
                assert.equal(await score.textContent(), String(points), 'Every tap should update the balloon immediately');
            }
            // Allow the positioning delay to expire without an explicit Save action.
            await page.locator('.flight.leader').filter({ hasText: next }).waitFor();
            await checkLeader(next, next);
            assert.ok(await rabbit.evaluate((canvas, frame) => canvas.toDataURL() === frame, stillFrame),
                'The rabbit should stay still with reduced motion enabled');
            await page.keyboard.press('Escape');
            await profile.waitFor({ state: 'hidden' });
            console.log(`PASS: first place and recent activity follow the scores with ${size} balloons`);
        }
        await page.goto(base + 'world.html');
        await pilots.first().waitFor();
        await checkDemo(5);
        await preview(30);
        await checkLeader('Arianna', 'Arianna');
        await page.reload();
        await pilots.nth(29).waitFor();
        await checkDemo(30);
        await preview(5);
        await preview(30);
        assert.equal(await pilots.filter({ hasText: 'Clementine' }).locator('.tag b').textContent(), '63');
        console.log('PASS: demo scores survive both preview sizes and the chosen size survives reload');

        await page.locator('#create').click();
        await name.fill('Anastasia');
        await page.locator('#choices button').nth(1).click();
        await page.locator('#styleTab').click();
        await page.locator('#choices button').nth(2).click();
        await page.locator('#colours button').nth(1).click();
        await page.locator('#launch').click();
        await page.locator('#studio').waitFor({ state: 'hidden' });
        assert.equal(await pilots.count(), 1, 'The first pilot should replace all demos');
        const score = pilots.locator('.tag b');
        await openScore(pilots);
        assert.equal(await page.locator('#profileTitle').textContent(), 'Anastasia');
        assert.equal(await score.textContent(), '0');
        if (await adjust(-1).isEnabled()) await adjust(-1).tap();
        assert.equal(await score.textContent(), '0', 'Scores cannot go negative');
        for (const [delta, expected] of [[1, 1], [1, 2], [-1, 1], [-1, 0], [5, 5]]) {
            await adjust(delta).tap();
            assert.equal(await score.textContent(), String(expected));
        }
        console.log('PASS: a custom pilot replaces the demo and accepts repeated point adjustments immediately');

        await page.reload();
        await pilots.tap();
        assert.equal(await page.locator('#profileTitle').textContent(), 'Anastasia');
        assert.equal(await score.textContent(), '5', 'Points should persist even if reloaded before repositioning');
        await page.locator('#edit').tap();
        await page.locator('#keyboard').tap();
        await page.locator('#clearTyped').tap();
        for (const letter of [/^a$/i, /^d$/i, /^a$/i]) {
            await page.locator('#keypad button').filter({ hasText: letter }).tap();
        }
        await page.locator('#done').tap();
        assert.match(await name.inputValue(), /^ada$/i);
        await page.locator('#launch').tap();
        await page.locator('#studio').waitFor({ state: 'hidden' });
        await page.reload();
        await page.locator('#roster').tap();
        assert.equal(await page.locator('#list > li').count(), 1);
        assert.match(await page.locator('#list').textContent(), /Ada/i);
        await page.locator('#classroom [data-close]').tap();
        await pilots.tap();
        assert.equal(await score.textContent(), '5', 'Editing a pilot should preserve points');
        console.log('PASS: the roster, touch keyboard rename and score persist after reload');

        await page.keyboard.press('Escape');
        await preview(30);
        assert.ok(await page.locator('#create').isHidden(), 'Preview creation must not replace the saved class');
        await openScore(pilots.filter({ hasText: 'Maxamiliius' }));
        await adjust(5).tap();
        await page.keyboard.press('Escape');
        await page.locator('#roster').tap();
        assert.equal(await page.locator('#start').textContent(), 'Return to my class');
        await page.locator('#start').tap();
        assert.equal(await pilots.count(), 1);
        assert.match(await pilots.locator('.tag span').textContent(), /^ada$/i);
        assert.equal(await score.textContent(), '5');
        await preview(30);
        await page.reload();
        await pilots.first().waitFor();
        assert.equal(await pilots.count(), 1);
        assert.match(await pilots.locator('.tag span').textContent(), /^ada$/i);
        assert.equal(await score.textContent(), '5', 'Preview edits must never overwrite the saved class');
        console.log('PASS: saved classes return intact from Preview 30 by button or reload');

        // Freeze time before the scene starts so each boundary is exact.
        await page.clock.install({ time: new Date('2026-01-01T08:00:00Z') });
        await page.clock.pauseAt(new Date('2026-01-01T08:01:00Z'));
        await page.reload();
        await page.locator('#audioOptions').click();
        const sun = page.locator('#sun');
        const status = page.locator('#skyStatus');
        const skip = page.locator('#switchSky');
        async function checkSky(night) {
            assert.equal(await status.textContent(), night ? 'Night' : 'Daytime');
            assert.equal(await skip.textContent(), night ? 'Skip to day' : 'Skip to night');
            const opacity = await page.locator('#sun, #moon, #stars').evaluateAll(nodes =>
                Object.fromEntries(nodes.map(node => [node.id, Number(getComputedStyle(node).opacity)])));
            assert.deepEqual(opacity, night ? { sun: 0, moon: 1, stars: 1 } : { sun: 1, moon: 0, stars: 0 });
        }
        const minute = 60_000;
        await checkSky(false);
        const morning = await sun.boundingBox();
        await page.clock.fastForward(10 * minute);
        const noon = await sun.boundingBox();
        await page.clock.fastForward(8 * minute);
        const evening = await sun.boundingBox();
        assert.ok(morning.x < noon.x && noon.x < evening.x, 'The sun travels from left to right');
        assert.ok(morning.y > noon.y && evening.y > noon.y, 'The sun arcs above the hills');
        await page.clock.fastForward(2 * minute - 1000);
        assert.equal(await status.textContent(), 'Daytime');
        await page.clock.fastForward(1000);
        await checkSky(true);
        await page.clock.fastForward(20 * minute - 1000);
        assert.equal(await status.textContent(), 'Night');
        await page.clock.fastForward(1000);
        await checkSky(false);
        await skip.tap();
        await checkSky(true);
        await skip.tap();
        await checkSky(false);
        console.log('PASS: the sun travels, 20-minute days and nights alternate and both sky skips work');

        // Compare the waterfall pixels independently of birds, clouds and balloon movement.
        const still = page.locator('#still');
        const water = page.locator('.landmark.isles canvas').first();
        const waterFrame = () => water.evaluate(canvas => canvas.toDataURL());
        await still.uncheck();
        await page.clock.runFor(200);
        assert.ok(await water.evaluate(canvas => {
            const r = canvas.getBoundingClientRect();
            return r.left < innerWidth && r.right > 0 && r.top < innerHeight && r.bottom > 0;
        }), 'Sample a waterfall in the viewport, not an offscreen copy of the route');
        const flowing = await waterFrame();
        await page.clock.runFor(320);
        assert.ok(await waterFrame() !== flowing, 'Waterfall pixels should change over time');
        await still.check();
        await page.clock.runFor(100);
        const paused = await waterFrame();
        await page.clock.runFor(480);
        assert.ok(await waterFrame() === paused, 'Reduce motion should pause waterfall frames');
        await still.uncheck();
        await page.clock.runFor(200);
        const resumed = await waterFrame();
        await page.clock.runFor(320);
        assert.ok(await waterFrame() !== resumed, 'The waterfall should flow again after resuming');
        console.log('PASS: reduced motion pauses and resumes the waterfall');

        assert.deepEqual(remote, [], 'The world must run without remote services');
        assert.deepEqual(errors, [], 'The world must load without missing assets or script errors');
        console.log('PASS: all requests stayed local with no page errors');
        await checkDirectFile(browser, root);
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
