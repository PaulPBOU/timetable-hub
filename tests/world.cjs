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
        await page.goto(base + 'world.html');
        await pilots.first().waitFor();
        assert.equal(await pilots.count(), 5);
        await page.locator('#roster').tap();
        await page.locator('#classroom #previewSize').tap();
        await page.locator('#classroom').waitFor({ state: 'hidden' });
        await pilots.nth(29).waitFor();
        assert.equal(await pilots.count(), 30);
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
        assert.deepEqual(remote, [], 'The world must run without remote services');
        assert.deepEqual(errors, [], 'The world must load without missing assets or script errors');
        console.log('PASS: all requests stayed local with no page errors');
    } finally {
        if (browser) await browser.close();
        await new Promise(resolve => server.close(resolve));
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
