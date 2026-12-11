import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/base/buttons/button';
import { apiGet, apiSend, errorMessage } from '../../api';
import { t } from '../../i18n';
import { ModalFrame, ModalHeader } from '../components/modal-frame';
import { Note } from '../components/note';
import { EmptyState } from '../components/empty-state';
import { spriteGlyph } from '../components/sprite-glyph';
import { busyProps, useAction } from '../settings/use-action';
import { CatalogAssignment, type MembershipTarget } from './catalog-membership';

const msg = (key: string, values: Record<string, unknown> = {}) => t(`catalog:classification.${key}`, values);
const Search = spriteGlyph('search');
interface SuggestedVideo { id: number; name: string; evidence: { source: string; value: string }[] }
interface Suggestion {
  id: number | null; kind: 'performer' | 'studio'; name: string; tentative: boolean; assets: SuggestedVideo[];
}
interface Suggestions { groups: Suggestion[]; checked: number; truncated: boolean }

export function CatalogSuggestions({ folder, recursive, close }: { folder: string; recursive: boolean; close(): void }) {
  const [selection, setSelection] = useState<{ group: Suggestion; target: MembershipTarget } | null>(null);
  const [page, setPage] = useState(0);
  const action = useAction();
  const query = useQuery({ queryKey: ['catalog-assignment-suggestions', folder, recursive],
    queryFn: ({ signal }) => apiGet<Suggestions>(`/api/catalog-membership/suggestions?${new URLSearchParams({
      folder, recursive: recursive ? '1' : '0' })}`, signal) });
  const choose = (group: Suggestion) => {
    if (group.id) { setSelection({ group, target: { id: group.id, name: group.name } }); return }
    void action.run('create', signal => apiSend<MembershipTarget>('/api/catalog-membership', {
      operation: 'create', kind: group.kind, name: group.name,
    }, 'POST', signal), target => setSelection({ group, target }));
  };
  if (selection) return <CatalogAssignment kind={selection.group.kind} targets={[selection.target]}
    initialVideos={selection.group.assets} close={() => setSelection(null)}
    onAdded={() => { setSelection(null); void query.refetch() }} />;
  const groups = query.data?.groups || [];
  const shown = groups.slice(page * 20, (page + 1) * 20);
  return <ModalFrame isOpen onOpenChange={on => { if (!on && !action.busy) close() }} width="form" fitVisualViewport>
    <div className="peach-react flex min-h-0 flex-col">
      <ModalHeader title={msg('title')} description={msg('description')} onClose={close} closeDisabled={!!action.busy} />
      <div data-modal-body="footer" data-modal-content="" className="flex flex-col gap-3 overflow-y-auto">
        {query.isPending ? <p role="status">{msg('loading')}</p> : null}
        {query.isError ? <Note tone="error" action={<Button size="small" variant="secondary" onClick={() => void query.refetch()}>
          {t('catalog:shared.retryNow')}</Button>}>{errorMessage(query.error)}</Note> : null}
        {query.data ? <>
          <p className="text-body-2-regular text-text-secondary">{msg('summary', { count: query.data.checked, groups: groups.length })}</p>
          {query.data.truncated ? <Note tone="warning">{msg('truncated')}</Note> : null}
          {!groups.length ? <EmptyState icon={Search} title={msg('empty')} size="compact" framed={false}>{msg('emptyHint')}</EmptyState> : null}
          <ul className="flex min-w-0 flex-col gap-4">
            {shown.map(group => <li key={`${group.kind}:${group.id || group.name}`} className="flex min-w-0 flex-col gap-2">
              <p className="wrap-anywhere text-body-medium">{msg(group.kind)} · {group.name}</p>
              <p className="text-caption-1-regular text-text-secondary">{msg('videos', { count: group.assets.length })}
                {group.tentative ? ` · ${msg('tentative')}` : ''}</p>
              <ul className="flex min-w-0 flex-col gap-1 text-caption-1-regular text-text-secondary">
                {group.assets.slice(0, 6).map(item => <li key={item.id} className="wrap-anywhere">
                  <span>{item.name}</span>
                  <span> — {item.evidence.map(hit => `${msg(hit.source)}: ${hit.value}`).join(' · ')}</span>
                </li>)}
              </ul>
              {group.assets.length > 6 ? <p className="text-caption-1-regular text-text-secondary">{msg('more', { count: group.assets.length - 6 })}</p> : null}
              <Button variant="secondary" size="small" disabled={!!action.busy} onClick={() => choose(group)} {...busyProps(!!action.busy)}>
                {msg(group.id ? 'select' : 'createAndSelect')}
              </Button>
            </li>)}
          </ul>
          {page || groups.length > 20 ? <div className="flex gap-2">
            <Button variant="secondary" size="small" disabled={!page} onClick={() => setPage(page - 1)}>{t('catalog:membership.previous')}</Button>
            <Button variant="secondary" size="small" disabled={(page + 1) * 20 >= groups.length} onClick={() => setPage(page + 1)}>{t('catalog:membership.next')}</Button>
          </div> : null}
        </> : null}
        {action.error ? <Note tone="error">{action.error}</Note> : null}
      </div>
      <footer data-modal-footer="actions"><Button variant="secondary" disabled={!!action.busy} onClick={close}>{t('catalog:shared.close')}</Button></footer>
    </div>
  </ModalFrame>;
}
