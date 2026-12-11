import { notifyManager, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { CatalogSuggestions } from '../../src/react/index/catalog-suggestions';
import { queryClient } from '../../src/react/query';
import { buttonNamed, click, mount, settle } from './render';

notifyManager.setScheduler(notify => notify());
afterEach(() => queryClient.clear());

function serve(id: number | null) {
  const writes: { path: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (input: string, init?: RequestInit) => {
    const path = new URL(String(input), 'http://peach.test').pathname;
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    const reply = (data: unknown) => ({ ok: true, status: 200, json: async () => data });
    if (init?.method === 'POST') {
      writes.push({ path, body });
      if (body.operation === 'create') return reply({ id: 7, name: '演示人物' });
      return reply({ token: 'checked-plan', total: 1, changed: 1, conflicts: 0, unchanged: 0 });
    }
    if (path.endsWith('/suggestions')) return reply({ checked: 1, truncated: false, groups: [{
      id, kind: 'performer', name: '演示人物', tentative: false,
      assets: [{ id: 12, name: '演示人物-日记.mp4', evidence: [{ source: 'filename', value: '演示人物' }] }],
    }] });
    return reply({ items: [], has_more: false });
  }));
  return writes;
}

it('识别建议只读，选择后复用归类预览并等待最终确认', async () => {
  const writes = serve(7);
  await mount(<QueryClientProvider client={queryClient}>
    <CatalogSuggestions folder="chosen-folder" recursive close={vi.fn()} />
  </QueryClientProvider>);
  await settle();
  expect(document.body.textContent).toContain('文件名: 演示人物');
  expect(writes).toEqual([]);
  await click(buttonNamed('选择这些视频', document.body));
  await settle();
  expect(document.body.textContent).toContain('已选 1 个视频文件');
  expect(writes).toEqual([]);
  await click(buttonNamed('查看归类范围', document.body));
  await settle();
  expect(writes).toEqual([{ path: '/api/catalog-membership/preview', body: {
    kind: 'performer', entity_ids: [7], asset_ids: [12],
  } }]);
  expect(buttonNamed('确认归类', document.body)).toBeTruthy();
});

it('未知人物只在明确新建后建立档案，归类仍需另行预览与确认', async () => {
  const writes = serve(null);
  await mount(<QueryClientProvider client={queryClient}>
    <CatalogSuggestions folder="chosen-folder" recursive={false} close={vi.fn()} />
  </QueryClientProvider>);
  await settle();
  expect(writes).toEqual([]);
  await click(buttonNamed('新建档案并选择视频', document.body));
  await settle();
  expect(writes).toEqual([{ path: '/api/catalog-membership', body: {
    operation: 'create', kind: 'performer', name: '演示人物',
  } }]);
  expect(buttonNamed('查看归类范围', document.body)).toBeTruthy();
});
