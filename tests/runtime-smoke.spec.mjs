import { test, expect } from '@playwright/test';

test('Paraphrasing boots and renders every practice set without browser errors', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  for (let i = 1; i <= 5; i += 1) {
    await expect(page.locator(`#set${i}Container`)).toContainText('Exercise 1');
    await expect(page.locator(`#set${i}Container`)).toContainText('Exercise 4');
  }
  expect(pageErrors).toEqual([]);
});


test('Hub tactile feedback activates without motion on real navigation and delegated controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/*', route => route.request().url().startsWith('http://127.0.0.1:4173/') ? route.continue() : route.abort());
  await page.goto('http://127.0.0.1:4173/');
  const tab = page.getByRole('button', {name:'Overview', exact:true});
  await expect(tab).toBeVisible();
  async function verifyPress(control) {
    await control.hover();
    await page.mouse.down();
    await expect(control).toHaveCSS('filter', 'brightness(0.93)');
    await expect(control).toHaveCSS('transform', 'none');
    await page.mouse.up();
    await expect(control).not.toHaveCSS('filter', 'brightness(0.93)');
  }
  await verifyPress(tab);
  await page.evaluate(() => { const control=document.createElement('div'); control.setAttribute('data-action','tactile-test'); control.textContent='Synthetic delegated control'; Object.assign(control.style,{position:'fixed',bottom:'10px',right:'10px',padding:'12px',background:'white',zIndex:'999999'}); document.body.append(control); });
  await verifyPress(page.getByText('Synthetic delegated control',{exact:true}));
});
