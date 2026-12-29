async (page) => {
  const failures = [];
  const check = (condition, message) => { if (!condition) failures.push(message); };
  const origin = 'http://127.0.0.1:4355';
  let aiCalls = [];
  await page.route('**/*', async route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    aiCalls.push(route.request().postData() || '');
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'synthetic-reply', choices: [{ message: { role: 'assistant', content: 'Synthetic answer.' } }] }) });
  });

  let stored = ['/now/'];
  const saves = [];
  let fail = false;
  await page.route('**/api/me/bookmarks', async route => {
    if (route.request().method() !== 'PUT') return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ pins: stored }) });
    if (fail) return route.fulfill({ status: 500, body: '{}' });
    saves.push({ route, pins: route.request().postDataJSON().pins });
  });
  await page.goto(origin);
  const box = page.locator('[data-me-bookmarks]');
  await box.waitFor();
  const firstSave = page.waitForRequest(request => request.method() === 'PUT');
  await box.getByLabel('Music', { exact: true }).check();
  await firstSave;
  const disabled = await box.getByLabel('Projects', { exact: true }).isDisabled();
  check(disabled, 'F02: checkbox remains editable while a save is pending');
  const secondSave = disabled ? null : page.waitForRequest(request => request.method() === 'PUT');
  await box.locator('label').filter({ hasText: 'Projects' }).click({ force: true });
  if (secondSave) await secondSave;
  // Complete the newer write first, reproducing the older-write-wins schedule if it was accepted.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  check(saves.length === 1, `F02: accepted ${saves.length} simultaneous saves`);
  for (const save of [...saves].reverse()) {
    stored = save.pins;
    await save.route.fulfill({ contentType: 'application/json', body: '{"ok":true}' });
  }
  await page.waitForFunction(() => document.querySelector('[aria-live]')?.textContent.includes('Saved'));
  const displayed = await box.locator('input').evaluateAll(inputs => inputs.map(input => input.checked));
  await page.reload();
  await box.waitFor();
  check(JSON.stringify(await box.locator('input').evaluateAll(inputs => inputs.map(input => input.checked))) === JSON.stringify(displayed), 'F02: reloaded bookmarks disagree with the displayed selection');
  fail = true;
  // Failure may roll back before check() performs its post-click assertion.
  await box.getByLabel('Open source', { exact: true }).click();
  await box.getByText('Saving failed. Try again.', { exact: true }).waitFor();
  check(!(await box.getByLabel('Open source', { exact: true }).isChecked()), 'F02: failed save did not restore confirmed pins');

  let contextRoute;
  await page.route('**/ai/context.json', route => { contextRoute = route; });
  aiCalls = [];
  await page.goto(origin + '/?mode=twin');
  const notice = 'AI answers come from third-party AI services. Your prompts are sent to those services, and some of them may store or read them. Do not enter private or sensitive data.';
  await page.getByText(notice, { exact: true }).waitFor({ state: 'visible' });
  check(aiCalls.length === 0, 'Twin sent data to an AI provider before submission');
  const input = page.getByPlaceholder('Ask me anything…');
  await input.fill('Which library books?');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  check(aiCalls.length === 0, 'F03: AI invoked before context finished loading');
  await contextRoute.fulfill({ contentType: 'application/json', body: JSON.stringify([{ t: 'Library books', u: '/library/books/', x: 'Synthetic library books include Atlas-Marker-055.' }]) });
  await page.getByText('Synthetic answer.', { exact: true }).waitFor();
  check(aiCalls.some(body => body.includes('Atlas-Marker-055')), 'F03: first AI request omitted the available context');

  await page.unroute('**/ai/context.json');
  await page.route('**/ai/context.json', route => route.fulfill({ status: 503, body: '{}' }));
  aiCalls = [];
  await page.goto(origin + '/?mode=floating');
  await page.getByRole('button', { name: 'Ask Chirag AI', exact: true }).click();
  await page.getByText(notice, { exact: true }).waitFor({ state: 'visible' });
  check(aiCalls.length === 0, 'Floating chat sent data to an AI provider before submission');
  await page.getByPlaceholder('Ask me anything…').fill('Which library books?');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await page.getByText('Synthetic answer.', { exact: true }).waitFor();
  check(aiCalls.length > 0, 'F03: context failure prevents existing context-free fallback');

  aiCalls = [];
  await page.goto(origin + '/?mode=ask');
  await page.getByText(notice, { exact: true }).waitFor({ state: 'visible' });
  check(aiCalls.length === 0, 'Ask portfolio sent data to an AI provider before submission');
  await page.getByRole('button', { name: 'What is his tech stack?', exact: true }).click();
  await page.locator('.ask-pf-out').filter({ hasText: 'Synthetic answer.' }).waitFor();
  await page.unroute('**/api/me/bookmarks');
  await page.route('**/api/me/bookmarks', route => route.fulfill({ status: 401, contentType: 'application/json', body: '{}' }));
  await page.goto(origin);
  await page.waitForLoadState('networkidle');
  check(await page.locator('[data-me-bookmarks]').count() === 0, 'Visitor bookmarks should remain hidden');
  if (failures.length) throw new Error(failures.join('\n'));
  return { failures, checks: ['save serialization', 'reload agreement', 'failed-save rollback', 'first-question context', 'context-failure fallback', 'floating twin caller', 'AskPortfolio caller', 'visitor isolation'] };
}
