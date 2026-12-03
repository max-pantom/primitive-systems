import { test, expect } from '@playwright/test';

/**
 * SYSTEM.md rules that only show up in a real browser, checked on every component preview with default props:
 * type, keyboard focus, 32px targets (and that no hit area takes clicks from a neighbour).
 */
const HIT = ['menu__item', 'disclosure__summary', 'check__box', 'switch', 'radio', 'segmented__item', 'togglegroup__item', 'toast__action', 'toast__close', 'alert__close', 'banner__action', 'banner__close', 'tag__close', 'rating__star', 'swatch', 'dtable__sort', 'colorpicker__hue', 'chart__key', 'breadcrumbs__link', 'navbar__brand', 'resize__handle'].map((c) => `p8-${c}`);
/** Under 32px on purpose (see EXCEPTIONS and SYSTEM.md), text fields inside a padded box, or not drawn. */
const SMALL_OK = ['p8-slider', 'p8-tree__item', 'p8-code__pre', 'p8-multi__input', 'p8-taginput__entry', 'p8-composer__input', 'p8-composer__file', 'p8-hovercard__trigger', 'p8-link', 'p8-colorpicker__thumb', 'p8-mt__ruler', 'p8-mt__handle'];

test('type, focus and touch targets hold in every component preview', async ({ page, request }) => {
  test.setTimeout(240_000);
  const { components } = await (await request.get('http://localhost:4322/api/components')).json();
  const bad = new Set<string>();
  for (const { id } of components as { id: string }[]) {
    await page.goto(`/#${id}`);
    await page.reload();
    await page.getByTestId('preview').waitFor();
    await page.waitForTimeout(150);
    const found = await page.evaluate(({ hitClasses, smallOk }) => {
      const out: string[] = [];
      const root = document.querySelector<HTMLElement>('[data-testid="preview"]')!;
      const name = (e: Element) => e.getAttribute('class')?.split(' ')[0] ?? e.tagName.toLowerCase();
      const drawn = (e: Element) => { const b = e.getBoundingClientRect(); const c = getComputedStyle(e); return b.width > 1 && b.height > 1 && c.visibility !== 'hidden' && c.opacity !== '0' && !e.closest('[class$="__sr"]'); };
      for (const el of root.querySelectorAll<HTMLElement>('*')) {
        if (el.closest('svg') || !drawn(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
        const c = getComputedStyle(el);
        const family = c.fontFamily.split(',')[0].replace(/"/g, '');
        if (!['14px', '16px'].includes(c.fontSize) || !['400', '500'].includes(c.fontWeight) || !['Inter', 'Geist Mono'].includes(family)) out.push(`type ${name(el)} ${c.fontSize} ${c.fontWeight} ${family}`);
      }
      for (const el of root.querySelectorAll<HTMLElement>('button, a[href], summary, input, select, textarea, [tabindex="0"], [data-handle]')) {
        if (!drawn(el) || smallOk.some((k) => el.classList.contains(k))) continue;
        const b = el.getBoundingClientRect();
        const after = getComputedStyle(el, '::after');
        const grow = after.content !== 'none' && after.position === 'absolute';
        const w = Math.max(b.width, grow ? parseFloat(after.width) || 0 : 0);
        const h = Math.max(b.height, grow ? parseFloat(after.height) || 0 : 0);
        if (w < 31.5 || h < 31.5) out.push(`small ${name(el)} ${Math.round(w)}x${Math.round(h)}`);
      }
      const targets = hitClasses.map((k) => `.${k}`).join(',');
      for (const el of root.querySelectorAll<HTMLElement>('button, a[href], summary, input, select, textarea, label')) {
        el.scrollIntoView({ block: 'center' });
        const b = el.getBoundingClientRect();
        if (!drawn(el)) continue;
        for (const [x, y] of [[b.left + b.width / 2, b.top + 1.5], [b.left + b.width / 2, b.bottom - 1.5], [b.left + 1.5, b.top + b.height / 2], [b.right - 1.5, b.top + b.height / 2], [b.left + b.width / 2, b.top + b.height / 2]]) {
          const hit = document.elementFromPoint(x, y);
          if (!hit || el.contains(hit) || hit.contains(el)) continue;
          const thief = hit.closest<HTMLElement>(targets);
          // An open menu covering its own trigger area is expected.
          if (thief && thief !== el && !thief.closest('[class$="__panel"]')) out.push(`covered ${name(el)} by ${name(thief)}`);
        }
      }
      return out;
    }, { hitClasses: HIT, smallOk: SMALL_OK });
    found.forEach((f) => bad.add(`${id}: ${f}`));

    await page.evaluate(() => { const root = document.querySelector<HTMLElement>('[data-testid="preview"]')!; root.setAttribute('tabindex', '-1'); root.focus(); });
    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement;
        if (!e || !document.querySelector('[data-testid="preview"]')!.contains(e)) return null;
        const c = getComputedStyle(e);
        return { name: e.getAttribute('class')?.split(' ')[0] ?? e.tagName, browser: c.outlineStyle === 'auto' && c.opacity !== '0' };
      });
      if (!stop) break;
      if (stop.browser) bad.add(`${id}: browser focus outline on ${stop.name}`);
    }
  }
  expect([...bad]).toEqual([]);
});

test('reduced motion stops pulsing placeholders', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#skeleton');
  const shape = page.getByTestId('preview').locator('svg *:has(> animate)').first();
  for (let i = 0; i < 3; i++) { await expect(shape).toHaveCSS('opacity', '1'); await page.waitForTimeout(300); }
});

test('clicking a padded input box focuses its text field', async ({ page }) => {
  for (const [id, box, field] of [['multi-select', '.p8-multi__field, .p8-multi__control', '.p8-multi__input'], ['tag-input', '.p8-taginput__field', '.p8-taginput__entry'], ['chat-composer', '.p8-composer__box', '.p8-composer__input']]) {
    await page.goto(`/#${id}`);
    await page.reload();
    const input = page.getByTestId('preview').locator(field);
    await input.waitFor();
    const wrap = input.locator('xpath=..');
    const target = (await page.getByTestId('preview').locator(box).count()) ? page.getByTestId('preview').locator(box).first() : wrap;
    await target.click({ position: { x: 3, y: 3 } });
    await expect.soft(input, id).toBeFocused();
  }
});
