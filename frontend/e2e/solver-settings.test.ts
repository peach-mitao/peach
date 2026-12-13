import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { Browser } from 'playwright-core';
import { launch, layout, visit, VIEWPORTS } from './harness.ts';

describe('可选过盾服务设置', () => {
  let browser: Browser;
  before(async () => { browser = await launch(); });
  after(async () => { await browser?.close(); });

  for (const viewport of VIEWPORTS) {
    it(`${viewport.name}：保存完整端点、刷新读回并清空关闭`, async () => {
      const opened = await visit(browser, '/settings/network#solver', viewport);
      const { page } = opened;
      try {
        const field = page.getByRole('textbox', { name: '服务完整 API 地址', exact: true });
        await field.fill('http://solver:8191/custom/v1');
        const form = page.locator('form').filter({ has: field });
        await form.getByRole('button', { name: '保存配置', exact: true }).click();
        await page.getByText('已保存配置', { exact: true }).waitFor();
        await page.reload();
        await field.waitFor();
        assert.equal(await field.inputValue(), 'http://solver:8191/custom/v1');
        assert.ok((await layout(page)).scrollWidth <= viewport.width + 1);
        await field.fill('');
        await form.getByRole('button', { name: '保存配置', exact: true }).click();
        await page.getByText('已保存配置', { exact: true }).waitFor();
        await page.reload();
        await field.waitFor();
        assert.equal(await field.inputValue(), '');
        assert.deepEqual(opened.problems, []);
      } finally { await opened.close(); }
    });
  }
});
