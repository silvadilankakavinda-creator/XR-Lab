import { chromium } from 'playwright-core';

const browser = await chromium.launch({
  channel: process.env.XR_TEST_BROWSER_CHANNEL || 'chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const origin = process.env.XR_TEST_URL || 'http://127.0.0.1:5173';
const routeUrl = route => origin.replace(/\/$/, '').endsWith('/XR-Lab')
  ? `${origin.replace(/\/$/, '')}/#${route}`
  : `${origin.replace(/\/$/, '')}${route === '/' ? '/' : route}`;
const assert = (condition, message) => { if (!condition) throw new Error(message); };

try {
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  assert(await page.getByRole('heading', { name: /Beyond.*the Screen/i }).count() === 1, 'Homepage heading missing');

  await page.goto(routeUrl('/curriculum'), { waitUntil: 'domcontentloaded' });
  assert(await page.getByText('AR/VR Fundamentals').count() > 0, 'Curriculum missing Week 01');

  await page.goto(routeUrl('/lesson/introduction-to-immersive-technologies'), { waitUntil: 'domcontentloaded' });
  assert(await page.getByRole('heading', { name: 'Introduction to Immersive Technologies' }).count() === 1, 'Lesson missing');
  const lessonVideo = page.locator('.lesson-youtube');
  assert(await lessonVideo.count() === 6, 'All six lesson videos should be present');
  assert(await lessonVideo.getByRole('heading', { name: 'What is Spatial Computing? How it Differs From AR and VR' }).count() === 1, 'First-section video missing');
  assert(await lessonVideo.locator('iframe').count() === 0, 'YouTube loaded before playback');
  await lessonVideo.getByRole('button', { name: 'Play What is Spatial Computing? How it Differs From AR and VR' }).click();
  assert((await lessonVideo.locator('iframe').getAttribute('src')).includes('Xe1WbZINhkk'), 'YouTube player has the wrong video');
  await lessonVideo.nth(1).getByRole('button', { name: 'Play Virtual reality — video' }).click();
  assert((await lessonVideo.nth(1).locator('iframe').getAttribute('src')).includes('Gdja6lxM610'), 'VR section has the wrong video');
  await lessonVideo.nth(2).getByRole('button', { name: 'Play How we see depth with two eyes' }).click();
  assert((await lessonVideo.nth(2).locator('iframe').getAttribute('src')).includes('QGYQgoyJzbU'), 'Depth perception video has the wrong source');
  await lessonVideo.nth(3).getByRole('button', { name: 'Play Degrees of freedom in VR' }).click();
  assert((await lessonVideo.nth(3).locator('iframe').getAttribute('src')).includes('jZr5KK7Z3bM'), 'Degrees of freedom video has the wrong source');
  await lessonVideo.nth(4).getByRole('button', { name: 'Play The reality–virtuality continuum' }).click();
  assert((await lessonVideo.nth(4).locator('iframe').getAttribute('src')).includes('W5QUBDGk7J8'), 'Reality–virtuality video has the wrong source');
  const applicationsVideo = page.locator('#applications .lesson-youtube');
  await applicationsVideo.getByRole('button', { name: 'Play XR in practice — video' }).click();
  assert((await applicationsVideo.locator('iframe').getAttribute('src')).includes('LBlMs4G-LR8'), 'Applications video has the wrong source');
  assert(await page.locator('#applications .case-grid').count() === 1, 'Application examples disappeared');
  assert(await page.locator('.dof-demo').count() === 0, 'Old degrees of freedom panel is still visible');
  assert(await page.locator('.stereo-demo').count() === 0, 'Old eye separation panel is still visible');
  assert(await page.locator('.spectrum-demo').count() === 0, 'Old reality–virtuality panel is still visible');
  const firstParagraph = page.locator('.lesson-text-block p').first();
  const defaultSize = await firstParagraph.evaluate(element => parseFloat(getComputedStyle(element).fontSize));
  assert(defaultSize >= 20, `Lesson reading text is too small: ${defaultSize}px`);
  await page.getByRole('button', { name: 'Increase lesson text size' }).click();
  const largerSize = await firstParagraph.evaluate(element => parseFloat(getComputedStyle(element).fontSize));
  assert(largerSize > defaultSize, 'Reading size control did not enlarge text');
  await firstParagraph.scrollIntoViewIfNeeded();
  await firstParagraph.evaluate(element => {
    const text = element.firstChild;
    const range = document.createRange();
    range.setStart(text, 0);
    range.setEnd(text, 18);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  });
  await page.getByRole('button', { name: 'Highlight', exact: true }).click();
  assert(await page.evaluate(() => JSON.parse(localStorage.getItem('xr-lab-study-introduction-to-immersive-technologies')).highlights.length) === 1, 'Study highlight was not saved');
  await page.getByRole('button', { name: 'Erase annotations' }).click();
  const highlightPoint = await firstParagraph.evaluate(element => {
    const range = document.createRange();
    range.setStart(element.firstChild, 0);
    range.setEnd(element.firstChild, 18);
    const rect = range.getClientRects()[0];
    return { x: rect.left + 12, y: rect.top + rect.height / 2 };
  });
  await page.mouse.click(highlightPoint.x, highlightPoint.y);
  assert(await page.evaluate(() => JSON.parse(localStorage.getItem('xr-lab-study-introduction-to-immersive-technologies')).highlights.length) === 0, 'Eraser did not remove the highlight');
  await page.getByRole('button', { name: 'Erase annotations' }).click();
  await page.locator('.room-demo').getByRole('button', { name: 'Load 3D interior' }).click();
  await page.locator('.room-demo[data-model-ready="true"]').waitFor({ state: 'visible', timeout: 120000 });
  await page.locator('.room-demo').getByRole('button', { name: 'Wireframe' }).click();
  assert(await page.locator('.room-demo').getByRole('button', { name: 'Wireframe' }).getAttribute('aria-pressed') === 'true', '3D wireframe toggle failed');
  await page.locator('.room-demo').getByRole('button', { name: 'First-person view' }).click();
  assert(await page.locator('.room-demo').getByRole('button', { name: 'Orbit view' }).count() === 1, 'First-person switch failed');
  await page.waitForFunction(() => getComputedStyle(document.querySelector('.room-canvas canvas')).cursor === 'grab');
  const canvas = page.locator('.room-canvas canvas');
  await canvas.scrollIntoViewIfNeeded();
  const beforeLook = await canvas.screenshot();
  const bounds = await canvas.boundingBox();
  assert(bounds, '3D canvas missing');
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2 + 60, bounds.y + bounds.height / 2 + 20, { steps: 5 });
  await page.mouse.up();
  await page.waitForTimeout(180);
  const afterLook = await canvas.screenshot();
  assert(!beforeLook.equals(afterLook), 'Dragging did not change the first-person view');
  assert(await page.evaluate(() => document.pointerLockElement === null), 'First-person view captured the pointer');
  const placement = page.locator('.placement-demo');
  const seatRequest = page.waitForRequest(request => request.url().endsWith('/models/seat-demo.glb'));
  await placement.getByRole('button', { name: 'Load Seat model' }).click();
  await seatRequest;
  await page.locator('.placement-demo[data-model-ready="true"]').waitFor({ state: 'visible', timeout: 120000 });
  const seatCanvas = placement.locator('canvas');
  await seatCanvas.click({ position: { x: 500, y: 300 } });
  await placement.getByText('Seat placed in simulation').waitFor({ state: 'visible' });
  const beforeMove = await seatCanvas.screenshot();
  await placement.getByRole('button', { name: 'Move right' }).click();
  await page.waitForTimeout(250);
  const afterMove = await seatCanvas.screenshot();
  assert(!beforeMove.equals(afterMove), 'Moving the Seat model did not change the view');
  await placement.getByRole('button', { name: 'Place seat at center' }).click();
  await placement.getByText('Seat placed in simulation').waitFor({ state: 'visible' });
  await page.locator('.room-demo').getByRole('button', { name: 'Orbit view' }).click();
  const modeDemo = page.locator('.mode-demo');
  const arStart = await modeDemo.locator('.mode-hologram').evaluate(element => element.style.left);
  await modeDemo.locator('.mode-scene').click({ position: { x: 200, y: 180 } });
  const arPlaced = await modeDemo.locator('.mode-hologram').evaluate(element => element.style.left);
  assert(arStart !== arPlaced, 'AR placement did not move the digital model');
  await modeDemo.getByRole('button', { name: 'VR view' }).click();
  assert(await modeDemo.getByRole('button', { name: 'VR view' }).getAttribute('aria-pressed') === 'true', 'AR/VR switch failed');
  assert(await modeDemo.locator('.mode-virtual-portal').count() === 1 && await modeDemo.locator('.mode-window').count() === 0, 'VR did not replace the physical room');
  await modeDemo.getByRole('button', { name: 'Turn right' }).click();
  assert(await modeDemo.getByText('View direction: 30° right').count() === 1, 'VR view control failed');
  await page.locator('.checkpoint-block').first().getByRole('button').first().click();
  assert(await page.locator('.checkpoint-block').first().getByText('Exactly.').count() === 1, 'Inline checkpoint feedback missing');
  await page.locator('.expander-block').first().locator('summary').click();
  assert(await page.locator('.expander-block').first().getAttribute('open') !== null, 'Technical expander failed');
  await page.getByRole('button', { name: /Mark as complete/i }).click();

  await page.locator('#assessment').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: /A simulated environment that responds/i }).click();
  await page.getByRole('button', { name: /Check answer/i }).click();
  assert(await page.getByText('Correct.', { exact: true }).count() === 1, 'Assessment feedback missing');
  for (let i = 1; i < 15; i++) {
    await page.getByRole('button', { name: 'Next question' }).click();
    await page.locator('.option').first().click();
    await page.getByRole('button', { name: /Check answer/i }).click();
  }
  await page.getByRole('button', { name: 'See results' }).click();
  assert(await page.getByText('Assessment complete').count() === 1, 'Assessment result missing');
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert(await firstParagraph.evaluate(element => parseFloat(getComputedStyle(element).fontSize)) === largerSize, 'Reading size did not persist');
  await page.getByRole('button', { name: 'Decrease lesson text size' }).click();
  assert(await page.getByRole('button', { name: /Lesson completed/i }).count() === 1, 'Lesson completion did not persist after assessment');

  await page.goto(routeUrl('/dashboard'), { waitUntil: 'domcontentloaded' });
  assert(await page.getByText('1 / 14 LESSONS').count() === 1, 'Dashboard progress missing');
  assert(await page.getByText(/\/ 15/).count() > 0, 'Saved assessment score missing');

  await page.goto(routeUrl('/notebook'), { waitUntil: 'domcontentloaded' });
  await page.getByLabel('TITLE').fill('Placement accuracy question');
  await page.getByLabel('YOUR THINKING').fill('How much does poor lighting change placement error?');
  await page.getByRole('button', { name: /Save note/i }).click();
  await page.reload();
  assert(await page.getByRole('heading', { name: 'Placement accuracy question' }).count() === 1, 'Notebook note did not persist');

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of ['/', '/curriculum', '/dashboard', '/notebook', '/lesson/introduction-to-immersive-technologies']) {
    await page.goto(routeUrl(route), { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(700);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 1) console.log('Overflow detail', route, overflow, await page.evaluate(() => [...document.querySelectorAll('body *')].map(e => ({ tag: e.tagName, cls: String(e.className?.baseVal ?? e.className), right: Math.round(e.getBoundingClientRect().right) })).filter(e => e.right > innerWidth + 1).slice(0, 12)));
    assert(overflow <= 1, `Horizontal overflow on ${route}: ${overflow}px`);
  }
  await page.goto(origin, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Open menu' }).click();
  assert(await page.getByRole('navigation', { name: 'Main navigation' }).isVisible(), 'Mobile menu did not open');
  await page.getByRole('button', { name: 'Close menu' }).click();
  assert(!(await page.getByRole('navigation', { name: 'Main navigation' }).isVisible()), 'Mobile menu did not close');
  assert(await page.getByRole('heading', { name: /Beyond.*the Screen/i }).evaluate(element => getComputedStyle(element).fontFamily.includes('Poppins')), 'Poppins display font missing');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert(await page.locator('.art-orbit').evaluate(element => getComputedStyle(element).animationName === 'none'), 'Reduced motion preference ignored');

  const noWebGL = await browser.newPage();
  await noWebGL.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (type === 'webgl' || type === 'webgl2') return null;
      return original.call(this, type, ...args);
    };
  });
  await noWebGL.goto(routeUrl('/lesson/introduction-to-immersive-technologies'), { waitUntil: 'domcontentloaded' });
  await noWebGL.locator('.room-demo').waitFor({ state: 'attached' });
  await noWebGL.locator('.placement-demo').waitFor({ state: 'attached' });
  assert(await noWebGL.locator('.room-demo').getByText('3D preview unavailable').count() === 1, 'Room fallback missing without WebGL');
  assert(await noWebGL.locator('.placement-demo').getByText('3D preview unavailable').count() === 1, 'Seat fallback missing without WebGL');
  await noWebGL.close();

  const newLessons = [
    ['hardware-and-headsets', 'Hardware and VR Headsets'],
    ['tracking-and-degrees-of-freedom', 'Tracking and Degrees of Freedom'],
    ['how-virtual-reality-works', 'How Virtual Reality Works'],
    ['how-augmented-reality-works', 'How Augmented Reality Works'],
    ['human-perception-and-immersion', 'Human Perception and Immersion'],
    ['weekly-review', 'Weekly Review and Discussion'],
  ];
  for (const [slug, title] of newLessons) {
    await page.goto(routeUrl(`/lesson/${slug}`), { waitUntil: 'domcontentloaded' });
    assert(await page.getByRole('heading', { name: title, exact: true }).count() === 1, `${title} route missing`);
    assert(await page.locator('.lesson-section').count() === 4, `${title} needs four chapters`);
    assert(await page.locator('.lesson-video-placeholder').count() >= 1, `${title} video placeholder missing`);
    assert(await page.locator('.lesson-objectives li').count() === 3, `${title} objectives missing`);
    assert(await page.locator('#assessment .assessment-top').getByText('Question 1 of 4').count() === 1, `${title} assessment missing`);
  }
  await page.goto(routeUrl('/lesson/hardware-and-headsets'), { waitUntil: 'domcontentloaded' });
  for (const answers of [[0], [0], [0, 1, 2], [1]]) {
    for (const answer of answers) await page.locator('#assessment .option').nth(answer).click();
    await page.getByRole('button', { name: 'Check answer' }).click();
    await page.locator('#assessment .feedback.yes').waitFor();
    await page.getByRole('button', { name: /Next question|See results/ }).click();
  }
  assert(await page.locator('#assessment .result-panel h3').textContent() === '4 / 4', 'Hardware assessment result incorrect');
  assert(await page.evaluate(() => JSON.parse(localStorage.getItem('xr-lab-progress-v1')).scores['hardware-and-headsets']) === 4, 'Hardware assessment score did not save under its lesson');
  assert(await page.evaluate(() => JSON.parse(localStorage.getItem('xr-lab-progress-v1')).lastAssessedLesson) === 'hardware-and-headsets', 'Latest assessment was not recorded');
  assert(await page.evaluate(() => JSON.parse(localStorage.getItem('xr-lab-progress-v1')).scores['introduction-to-immersive-technologies']) !== undefined, 'Lesson 01 score was overwritten');
  await page.getByRole('button', { name: 'Mark as complete' }).click();
  await page.goto(routeUrl('/dashboard'), { waitUntil: 'domcontentloaded' });
  assert(await page.getByRole('heading', { name: 'Tracking and Degrees of Freedom' }).count() > 0, 'Dashboard did not advance to the next unfinished lesson');
  assert(await page.getByText('4 / 4').count() === 1, 'Dashboard did not show the latest lesson score');
  await page.goto(routeUrl('/curriculum'), { waitUntil: 'domcontentloaded' });
  const completedFirstLesson = page.locator('.lesson-row').filter({ hasText: 'Introduction to Immersive Technologies' });
  assert(await completedFirstLesson.getByText('Completed').count() === 1, 'Lesson 01 completion badge missing');
  await completedFirstLesson.getByRole('link', { name: 'Introduction to Immersive Technologies' }).click();
  assert(await page.getByRole('heading', { name: 'Introduction to Immersive Technologies' }).count() === 1, 'Completed Lesson 01 cannot be reopened');
  await page.goto(routeUrl('/curriculum'), { waitUntil: 'domcontentloaded' });
  assert(await page.locator('.lesson-row').filter({ hasText: 'Hardware and VR Headsets' }).getByRole('link', { name: 'Hardware and VR Headsets' }).count() === 1, 'Completed lesson cannot be reopened from curriculum');

  const navigationPage = await browser.newPage();
  await navigationPage.goto(origin, { waitUntil: 'domcontentloaded' });
  assert(await navigationPage.locator('.navigation-loader').count() === 0, 'Loader should not delay the first page load');
  await navigationPage.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Curriculum' }).click();
  await navigationPage.locator('.navigation-loader').waitFor({ state: 'visible' });
  assert(await navigationPage.locator('.navigation-loader').getByText('LAB', { exact: true }).count() === 1, 'Animated XR Lab logo missing');
  assert(await navigationPage.locator('main').getAttribute('aria-busy') === 'true', 'Page is not marked busy during navigation');
  await navigationPage.locator('.navigation-loader').waitFor({ state: 'detached', timeout: 3000 });
  assert(await navigationPage.getByRole('heading', { name: 'AR/VR Fundamentals' }).count() === 1, 'Navigation did not finish on curriculum');
  await navigationPage.emulateMedia({ reducedMotion: 'reduce' });
  await navigationPage.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'My learning' }).click();
  assert(await navigationPage.locator('.navigation-loader').count() === 0, 'Reduced-motion navigation should skip the animated loader');
  await navigationPage.close();

  assert(errors.length === 0, `Browser errors: ${errors.join(' | ')}`);
  console.log('Smoke test passed: routes, navigation loader, all Week 01 lessons, demos, assessments, persistence, mobile layout, font and reduced motion.');
} finally {
  await browser.close();
}
