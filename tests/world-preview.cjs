// Run with Node, Playwright and Microsoft Edge. No live server or saved class required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const root = path.resolve(__dirname, '..');
    const prefix = '/timetable-hub/';
    const base = 'http://127.0.0.1' + prefix;
    const errors = [];
    const browser = await chromium.launch({ channel: 'msedge', headless: true });
    try {
        const page = await browser.newPage({
            hasTouch: true, reducedMotion: 'no-preference', serviceWorkers: 'block'
        });
        page.setDefaultTimeout(8000);
        page.on('pageerror', error => errors.push(error.message));
        await page.route('**/*', route => {
            const url = route.request().url();
            const file = path.resolve(root, new URL(url).pathname.slice(prefix.length));
            if (url.startsWith(base) && file.startsWith(root + path.sep)
                && fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
                return route.fulfill({ path: file });
            }
            errors.push(url);
            return route.abort();
        });
        await page.addInitScript(scope => {
            localStorage.setItem(`timetable-hub:access:${scope}:v1`, 'unlocked');
        }, prefix);
        await page.goto(base + 'world-preview.html');
        await page.locator('#roster').tap();
        await page.locator('#previewSize').tap();
        const pilots = page.locator('#sky > button');
        await pilots.nth(29).waitFor();
        assert.equal(await pilots.count(), 30);

        const routes = { islands: 240, foreground: 90, wisps: 30 };
        for (const [width, height] of [[1440, 810], [390, 844]]) {
            await page.setViewportSize({ width, height });
            const speed = {};
            for (const [name, seconds] of Object.entries(routes)) {
                const track = page.locator('#journey .route.' + name);
                await track.waitFor();
                // Seek the real CSS animation instead of waiting for a four-minute lap.
                const { duration, loops, running, frames, start, end } = await track.evaluate(el => {
                    const animation = el.getAnimations()[0];
                    const { duration, delay, iterations } = animation.effect.getTiming();
                    const running = animation.playState === 'running';
                    const original = animation.currentTime;
                    const visible = phase => {
                        animation.currentTime = delay + duration * phase;
                        return [...el.querySelectorAll('.landmark')].flatMap(node => {
                            const rect = node.getBoundingClientRect();
                            if (rect.right < 1 || rect.left > innerWidth-1) return [];
                            return [{ type:node.className, x:rect.left, y:rect.top, width:rect.width }];
                        }).sort((a,b) => a.x-b.x);
                    };
                    const start = visible(0);
                    const end = visible(.9999999);
                    const frames = [0, .25, .5, .75, .99999, 1].map(phase => {
                        animation.currentTime = delay + (1 + phase) * duration;
                        const { left, right } = el.getBoundingClientRect();
                        return { left, right };
                    });
                    animation.currentTime = original;
                    return { duration, loops: iterations === Infinity, running, frames, start, end };
                });
                assert.ok(running && loops, name + ' should keep moving');
                assert.equal(duration, seconds * 1000, name);
                const step = frames[0].left - frames[1].left;
                assert.ok(step > 0, name + ' should move left');
                speed[name] = 4 * step / seconds;
                const lapWidth = (frames[0].right - frames[0].left) / 2;
                assert.ok(Math.abs(4 * step - lapWidth) < 1, name + ' should advance exactly one of its two laps');
                for (const [i, frame] of frames.slice(0, 5).entries()) {
                    assert.ok(Math.abs(frames[0].left - frame.left - i * step) < 1, name + ' should travel evenly');
                    assert.ok(frame.left <= 1 && frame.right >= width - 1, name + ' should cover the viewport');
                }
                assert.ok(Math.abs(frames[5].left - frames[0].left) < 1, name + ' should repeat after one lap');
                assert.ok(start.length > 0);
                assert.equal(end.length,start.length);
                start.forEach((item,i) => {
                    assert.equal(end[i].type,item.type);
                    assert.ok(['x','y','width'].every(key => Math.abs(end[i][key]-item[key]) < .1),
                        item.type + ' should stay in place across the seam');
                });
            }
            assert.ok(speed.wisps > speed.foreground && speed.foreground > speed.islands,
                'Nearby scenery should move faster than distant scenery');
            console.log(`PASS: leftward travel and loop coverage at ${width}×${height} with 30 balloons`);
        }

        await page.locator('#audioOptions').tap();
        for (const label of ['Night', 'Daytime']) {
            await page.locator('#switchSky').tap();
            assert.equal(await page.locator('#skyStatus').textContent(), label);
        }
        const tracks = page.locator('#journey .route');
        const motion = () => tracks.evaluateAll(nodes => nodes.map(el =>
            el.getAnimations().some(animation => animation.playState === 'running')));
        await page.locator('#still').check();
        assert.ok((await motion()).every(active => !active), 'Reduce motion should stop all routes');
        await page.locator('#still').uncheck();
        assert.ok((await motion()).every(Boolean), 'Turning motion back on should restart all routes');
        assert.deepEqual(errors, []);
        console.log('PASS: sky skips, reduced motion and local assets');
    } finally {
        await browser.close();
    }
})().catch(error => { console.error(error); process.exitCode = 1; });
