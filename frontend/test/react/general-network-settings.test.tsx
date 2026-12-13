import { afterEach, expect, it, vi } from 'vitest';
import { QueryClientProvider } from '@tanstack/react-query';

import { StartupSettings } from '../../src/react/settings/general-settings';
import { PeachProxy, SolverSettings } from '../../src/react/settings/network-settings';
import { queryClient } from '../../src/react/query';
import { SCRAPING_KEY } from '../../src/react/scraping/scraping';
import { buttonNamed, choose, click, fetchMock, mount, sentBody, settle, submit, switches, type } from './render';

const startup = { available: true, enabled: false, silent: true, message: '', desktop: false, desktop_message: '' };

afterEach(() => queryClient.clear());

it('过盾服务保存完整地址，失败保留输入与错误，清空后关闭', async () => {
  queryClient.setQueryData(SCRAPING_KEY, { sources: [], solver_url: '' });
  let saved = '';
  let fail = true;
  const writes: unknown[] = [];
  vi.stubGlobal('fetch', vi.fn(async (_path: string, init?: RequestInit) => {
    if (init?.method === 'POST') {
      const body = JSON.parse(String(init.body));
      writes.push(body);
      if (fail) return { ok: false, status: 400, json: async () => ({ error: '服务地址无效' }) };
      saved = body.solver_url;
    }
    return { ok: true, status: 200, json: async () => ({ sources: [], solver_url: saved }) };
  }));
  const receipt = vi.fn();
  const host = await mount(<QueryClientProvider client={queryClient}><SolverSettings receipt={receipt} /></QueryClientProvider>);
  const input = host.querySelector<HTMLInputElement>('input')!;
  await type(input, 'http://solver:8191/custom');
  await submit(host.querySelector('form'));
  await settle();
  expect(receipt).not.toHaveBeenCalled();
  expect(input.value).toBe('http://solver:8191/custom');
  expect(host.textContent).toContain('服务地址无效');
  fail = false;
  await submit(host.querySelector('form'));
  await settle();
  expect(writes.at(-1)).toEqual({ solver_url: 'http://solver:8191/custom' });
  expect(receipt).toHaveBeenCalledWith('已保存配置');
  await type(input, '');
  await submit(host.querySelector('form'));
  await settle();
  expect(writes.at(-1)).toEqual({ solver_url: '' });
});

it('开机自启：静默启动跟着开机自启解锁，保存发出三颗开关的实际值', async () => {
  const fetcher = fetchMock(200, {});
  vi.stubGlobal('fetch', fetcher);
  const receipt = vi.fn();
  const host = await mount(<StartupSettings startup={startup} receipt={receipt} />);
  expect(switches(host).map((input) => input.getAttribute('aria-label')))
    .toEqual(['开机后启动 Peach', '只启动托盘，不打开网页', '在桌面创建快捷方式']);
  expect(switches(host).map((input) => input.disabled)).toEqual([false, true, false]);
  expect(buttonNamed('保存配置', host)).not.toBeNull();
  await click(switches(host)[0]);
  expect(switches(host)[1]!.disabled).toBe(false);
  expect(fetcher).not.toHaveBeenCalled();
  await submit(host.querySelector('form'));
  await settle();
  expect(fetcher.mock.calls[0]?.[0]).toBe('/api/configuration/startup');
  expect(sentBody(fetcher)).toEqual({ enabled: true, silent: true, desktop: false });
  expect(receipt).toHaveBeenCalledWith('已保存配置');
});

it('macOS 启动设置只提供登录启动和托盘选项', async () => {
  const host = await mount(<StartupSettings startup={{ ...startup, desktop_message_code: 'labels.desktopStartup.noDesktop' }} receipt={vi.fn()} />);
  expect(switches(host).map(input => input.getAttribute('aria-label'))).toEqual(['开机后启动 Peach', '只启动托盘，不打开网页']);
});

it('桌面快捷方式被别的安装占着时只锁那一颗，并说出原因', async () => {
  // 桌面上摆着另一份 Peach 的图标不该连开机自启都不让改，那一格自己还是好的。
  const host = await mount(<StartupSettings
    startup={{ ...startup, enabled: true, desktop_message: '桌面快捷方式属于另一份 Peach 安装' }} receipt={vi.fn()} />);
  expect(switches(host).map((input) => input.disabled)).toEqual([false, false, true]);
  expect(buttonNamed('保存配置', host)?.disabled).toBe(false);
  expect(host.textContent).toContain('桌面快捷方式属于另一份 Peach 安装');
});

it('Peach 代理：选自定义才出地址栏，保存后清空地址并记住已保存', async () => {
  const fetcher = fetchMock(200, { mode: 'proxy', website_mode: 'direct', proxy_saved: true, needs_selection: false });
  vi.stubGlobal('fetch', fetcher);
  const receipt = vi.fn();
  const host = await mount(<PeachProxy initial={{ mode: 'direct', proxy_saved: false, needs_selection: true }} receipt={receipt} />);
  expect(host.querySelector('[role="note"]')?.textContent).toContain('请选择公共连接方式');
  expect(host.querySelector('#peachProxyAddress')).toBeNull();
  await choose(host.querySelector('[aria-haspopup="listbox"]'), '自定义');
  const website = host.querySelector<HTMLElement>('[aria-label="Peach 官网搜索"][aria-haspopup="listbox"]');
  expect(website?.textContent).toContain('跟随系统');
  await choose(website, '直连');
  const address = host.querySelector<HTMLInputElement>('#peachProxyAddress');
  expect(address?.placeholder).toBe('http://127.0.0.1:7890');
  await type(address, 'http://127.0.0.1:7890');
  await submit(host.querySelector('form'));
  await settle();
  expect(sentBody(fetcher)).toEqual({ mode: 'proxy', proxy: 'http://127.0.0.1:7890', website_mode: 'direct' });
  expect(receipt).toHaveBeenCalledWith('已保存配置');
  const saved = host.querySelector<HTMLInputElement>('#peachProxyAddress');
  expect(saved?.value).toBe('');
  expect(saved?.placeholder).toBe('已保存，留空保留');
  expect(host.querySelector('[role="note"]')).toBeNull();
});
