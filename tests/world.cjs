// Run with Node, Playwright and Microsoft Edge. Uses a disposable browser context.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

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
        const score = page.locator('#score');
        const name = page.locator('#pilotName');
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
        async function checkDemo(size) {
            assert.equal(await pilots.count(), size);
            await checkLeader('Sol', 'Nova');
            await page.locator('#sky .flight').filter({ hasText: /Pip/ }).click();
            await score.fill('100');
            await page.locator('#apply').click();
            await page.locator('#profile').waitFor({ state: 'hidden' });
            await checkLeader('Pip', 'Pip');
            assert.equal(await page.locator('.flight.leader .tag b').textContent(), '100');
            console.log(`PASS: first place and recent activity follow the scores with ${size} balloons`);
        }
        await page.goto(base + 'world.html');
        await pilots.first().waitFor();
        await checkDemo(5);
        await page.locator('#roster').tap();
        await page.locator('#classroom #previewSize').tap();
        await page.locator('#classroom').waitFor({ state: 'hidden' });
        await pilots.nth(29).waitFor();
        await checkDemo(30);
        console.log('PASS: touch opens the 30-balloon class preview');

        await page.locator('#create').click();
        await name.fill('Nova');
        await page.locator('#choices button').nth(1).click();
        await page.locator('#styleTab').click();
        await page.locator('#choices button').nth(2).click();
        await page.locator('#colours button').nth(1).click();
        await page.locator('#launch').click();
        await page.locator('#studio').waitFor({ state: 'hidden' });
        assert.equal(await pilots.count(), 1, 'The first pilot should replace all demos');
        await pilots.click();
        assert.match(await page.locator('#profileTitle').textContent(), /Nova/);
        assert.equal(await score.inputValue(), '0');
        await page.locator('[data-delta="5"]').click();
        assert.equal(await score.inputValue(), '5');
        await page.locator('#apply').click();
        await page.locator('#profile').waitFor({ state: 'hidden' });
        console.log('PASS: launching a customised pilot replaces the demo and accepts a point award');

        await page.reload();
        await pilots.tap();
        assert.match(await page.locator('#profileTitle').textContent(), /Nova/);
        assert.equal(await score.inputValue(), '5');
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
        assert.equal(await score.inputValue(), '5', 'Editing a pilot should preserve points');
        console.log('PASS: the roster, touch keyboard rename and score persist after reload');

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
        const terrain = page.locator('#terrain canvas');
        const waterFrame = () => terrain.first().evaluate(canvas => canvas.toDataURL());
        await still.uncheck();
        await page.clock.runFor(200);
        assert.ok(await terrain.count() >= 3, 'The landscape needs at least three animated layers');
        assert.ok(await terrain.first().isVisible(), 'The waterfall canvas should be visible');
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
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
