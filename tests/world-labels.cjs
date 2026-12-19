// Offline regression check for the rank, name, star and score sharing one line.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
    const url = pathToFileURL(path.resolve(__dirname, '..', 'world.html'));
    const browser = await chromium.launch({channel:'msedge',headless:true});
    try {
        const page = await browser.newPage({offline:true,hasTouch:true,reducedMotion:'reduce'});
        page.setDefaultTimeout(8000);
        await page.addInitScript(scope => localStorage.setItem('timetable-hub:access:'+scope+':v1','unlocked'),
            new URL('.',url).pathname);
        await page.goto(url.href);
        await page.tap('#roster');
        await page.tap('#previewSize');
        const tags = page.locator('.flight .tag');
        const leader = page.locator('.flight.leader');
        const names = await tags.locator('span').allTextContents();
        assert.equal(new Set(names).size,30);
        assert.ok(names.every(name => name.length>=7));
        assert.equal(await leader.locator('.tag span').textContent(),'Maxamiliius');

        async function checkLabels() {
            const failures = await tags.evaluateAll(labels => labels.flatMap(tag => {
                const bounds = tag.getBoundingClientRect();
                const name = tag.querySelector('span');
                const text = new Range();
                text.selectNodeContents(name);
                const box = selector => tag.querySelector(selector).getBoundingClientRect();
                const parts = [box('.place'),text.getBoundingClientRect(),box('.star'),box('b')];
                const middle = (bounds.top+bounds.bottom)/2;
                const ok = text.getClientRects().length===1 && bounds.left>=-0.5 && bounds.right<=innerWidth+.5 &&
                    parts.every((r,i) => r.width>0 && r.top<middle && r.bottom>middle &&
                        r.left>=(i ? parts[i-1].right : bounds.left) && r.right<=bounds.right);
                return ok ? [] : [tag.textContent];
            }));
            assert.deepEqual(failures,[]);
        }
        for (const [width,height] of [[390,844],[1280,720],[1920,1080],[3840,2160],[1440,810]]) {
            await page.setViewportSize({width,height});
            await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
            await checkLabels();
        }
        await leader.locator('.tag span').tap();
        assert.equal(await page.textContent('#profileTitle'),'Maxamiliius');
        assert.ok(await page.locator('#profileTitle').evaluate(el => el.scrollWidth<=el.clientWidth+1));
        await page.fill('#customPoints','39');
        await page.press('#customPoints','Enter');
        await checkLabels();
        await leader.tap();
        await page.tap('#profile [data-delta="1"]');
        assert.equal(await leader.locator('.tag b').textContent(),'100');
        await checkLabels();
        await page.tap('#edit');
        await page.fill('#pilotName','William McCarthy');
        await page.tap('#launch');
        await leader.tap();
        await page.fill('#customPoints','99899');
        await page.press('#customPoints','Enter');
        assert.equal(await leader.locator('.tag b').textContent(),'99999');
        assert.equal(await leader.locator('.tag span').textContent(),'William McCarthy');
        await checkLabels();
        console.log('PASS 30 long names, five screen sizes, popup, digit changes and a 16-character name');
    } finally {
        await browser.close();
    }
})().catch(error => {console.error(error);process.exitCode = 1;});
