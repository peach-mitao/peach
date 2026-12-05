import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { confirmModal } from '@peach/legacy/ui';

import { Button, ButtonLink } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Select, SelectItem } from '../components/select';

import { apiGet, apiSend, errorMessage } from '../../api';
import { t } from '../../i18n';
import { Fieldset, FieldsetTitle } from '../components/fieldset';
import { Note } from '../components/note';
import { busyProps } from '../settings/use-action';

const URL = '/api/library-adoption';
const PREVIEW_URL = '/api/library-adoption/preview';
const DIRECTORIES_URL = '/api/library-processing?directories=1';
type Group = 'metadata' | 'covers' | 'cast' | 'playback' | 'favorites' | 'ratings';
type SourceKind = '' | 'jellyfin' | 'emby';
interface Source { kind: Exclude<SourceKind, ''>; url: string; user_id: string; token: string; remote_root: string }
interface Request { directory: string; groups: Group[]; source?: Source }
interface PreviewRow {
  path: string; status: string; fields: { fill: string[]; conflict: string[] };
  remote_fields: { fill: string[]; conflict: string[] };
}
interface Preview {
  directory: string; counts: Record<string, number>; reasons: Record<string, number>;
  rows: PreviewRow[]; truncated: boolean; complete: boolean; fingerprint: string;
}
interface Batch { id: string; directory: string; status: string; created_at: string }
interface Job { status?: string; batch_id?: string; counts?: Record<string, number>; error?: string }
interface Status { job: Job | null; batches: Batch[] }
interface Receipt { ok: boolean; batch_id: string; counts: Record<string, number> }
const GROUPS: Group[] = ['metadata', 'covers', 'cast', 'playback', 'favorites', 'ratings'];
const REMOTE_GROUPS: Group[] = ['playback', 'favorites', 'ratings'];
const count = (value: number | undefined) => Number(value || 0).toLocaleString();

export function LibraryAdoptionCard() {
  const directories = useQuery({ queryKey: ['library-adoption-directories'],
    queryFn: ({ signal }) => apiGet<{ directories: { path: string; name: string }[] }>(DIRECTORIES_URL, signal) });
  const status = useQuery({ queryKey: ['library-adoption-status'],
    queryFn: ({ signal }) => apiGet<Status>(URL, signal), refetchInterval: 2500 });
  const [chosen, setChosen] = useState('');
  const roots = directories.data?.directories ?? [];
  const directory = roots.some(root => root.path === chosen) ? chosen : roots[0]?.path ?? '';
  const [groups, setGroups] = useState<Group[]>(['metadata', 'covers', 'cast']);
  const [kind, setKind] = useState<SourceKind>('');
  const [server, setServer] = useState('');
  const [user, setUser] = useState('');
  const [token, setToken] = useState('');
  const [remoteRoot, setRemoteRoot] = useState('');
  const [plan, setPlan] = useState<{ result: Preview; request: Request } | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const preview = useMutation({ mutationFn: (request: Request) => apiSend<Preview>(PREVIEW_URL, request),
    onSuccess: (result, request) => { setPlan({ result, request }); setReceipt(null); } });
  const apply = useMutation({ mutationFn: (request: Request & { fingerprint: string }) =>
    apiSend<Job>(URL, { action: 'apply', ...request }),
    onSuccess: () => { setPlan(null); void status.refetch(); } });
  const act = useMutation({ mutationFn: (command: { action: 'rollback' | 'resume'; batch_id: string }) =>
    apiSend<Receipt | Job>(URL, command),
    onSuccess: result => { if ('ok' in result) setReceipt(result); void status.refetch(); } });

  const changed = () => { setPlan(null); preview.reset(); };
  const setSourceKind = (value: SourceKind) => {
    setKind(value);
    if (!value) setGroups(current => current.filter(group => !REMOTE_GROUPS.includes(group)));
    changed();
  };
  const toggle = (group: Group, checked: boolean) => {
    setGroups(current => checked ? [...current, group] : current.filter(value => value !== group));
    changed();
  };
  const request = (): Request => ({ directory, groups,
    ...(kind ? { source: { kind, url: server.trim(), user_id: user.trim(), token,
                           remote_root: remoteRoot.trim() } } : {}) });
  const runPreview = () => { if (directory && groups.length) preview.mutate(request()); };
  const runApply = () => {
    if (!plan || !plan.result.complete) return;
    const current = plan;
    void confirmModal({ title: t('cleanup:libraryAdoption.apply'),
      body: t('cleanup:libraryAdoption.applyConfirm', { count: count(current.result.counts.videos) }),
      confirmLabel: t('cleanup:libraryAdoption.apply'),
      onConfirm: () => apply.mutateAsync({ ...current.request, fingerprint: current.result.fingerprint }) });
  };
  const rollback = (batch: Batch) => void confirmModal({
    title: t('cleanup:libraryAdoption.rollback'),
    body: t('cleanup:libraryAdoption.rollbackConfirm', { directory: batch.directory }),
    confirmLabel: t('cleanup:libraryAdoption.rollback'),
    onConfirm: () => act.mutateAsync({ action: 'rollback', batch_id: batch.id }),
  });
  const busy = preview.isPending || apply.isPending || act.isPending;
  const job = status.data?.job;
  const latestError = preview.error || apply.error || act.error || status.error || directories.error;

  return <section id="libraryAdoption" className="scroll-mt-20" aria-labelledby="library-adoption-title">
    <Fieldset layout="stack" labelledBy="library-adoption-title" footer={
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={!directory || !groups.length || busy} {...busyProps(preview.isPending)} onClick={runPreview}>
          {t('cleanup:libraryAdoption.preview')}
        </Button>
        <Button disabled={!plan?.result.complete || busy} {...busyProps(apply.isPending)} onClick={runApply}>
          {t('cleanup:libraryAdoption.apply')}
        </Button>
      </div>
    }>
      <FieldsetTitle id="library-adoption-title" gap="small">{t('cleanup:libraryAdoption.title')}</FieldsetTitle>
      <p className="text-body-2-regular text-text-secondary">{t('cleanup:libraryAdoption.help')}</p>
      {!roots.length && !directories.isPending ? <Note tone="warning" action={<ButtonLink href="/settings/library" size="small" variant="secondary">{t('cleanup:libraryAdoption.settings')}</ButtonLink>}>
        {t('cleanup:libraryAdoption.noDirectories')}
      </Note> : null}
      {roots.length ? <div className="mt-4 flex flex-col gap-4">
        <Select aria-label={t('cleanup:libraryAdoption.directory')} prefix={t('cleanup:libraryAdoption.directory')}
          selectedKey={directory} onSelectionChange={key => { setChosen(String(key ?? '')); changed(); }}>
          {roots.map(root => <SelectItem key={root.path} id={root.path}>{root.name}</SelectItem>)}
        </Select>
        <div className="flex flex-wrap gap-4" role="group" aria-label={t('cleanup:libraryAdoption.groups')}>
          {GROUPS.map(group => <Checkbox key={group} isSelected={groups.includes(group)}
            isDisabled={!kind && REMOTE_GROUPS.includes(group)} onChange={checked => toggle(group, checked)}>
            {t('cleanup:libraryAdoption.group.' + group)}
          </Checkbox>)}
        </div>
        <Select aria-label={t('cleanup:libraryAdoption.source')} prefix={t('cleanup:libraryAdoption.source')}
          selectedKey={kind || 'none'} onSelectionChange={key => setSourceKind(key === 'jellyfin' || key === 'emby' ? key : '')}>
          <SelectItem id="none">{t('cleanup:libraryAdoption.localOnly')}</SelectItem>
          <SelectItem id="jellyfin">Jellyfin</SelectItem><SelectItem id="emby">Emby</SelectItem>
        </Select>
        {kind ? <div className="flex flex-col gap-3 @md:flex-row @md:flex-wrap">
          <label className="flex flex-col gap-1 text-body-2-medium">{t('cleanup:libraryAdoption.server')}
            <Input value={server} onChange={value => { setServer(value); changed(); }} placeholder="http://media.example.test:8096" /></label>
          <label className="flex flex-col gap-1 text-body-2-medium">{t('cleanup:libraryAdoption.user')}
            <Input value={user} onChange={value => { setUser(value); changed(); }} /></label>
          <label className="flex flex-col gap-1 text-body-2-medium">{t('cleanup:libraryAdoption.token')}
            <Input type="password" value={token} onChange={value => { setToken(value); changed(); }} autoComplete="off" /></label>
          <label className="flex flex-col gap-1 text-body-2-medium">{t('cleanup:libraryAdoption.remoteRoot')}
            <Input value={remoteRoot} onChange={value => { setRemoteRoot(value); changed(); }} placeholder="/media/videos" /></label>
        </div> : null}
      </div> : null}
    </Fieldset>
    <div className="mt-4 flex flex-col gap-3" aria-live="polite">
      {latestError ? <Note tone="error">{errorMessage(latestError)}</Note> : null}
      {plan ? <Note tone={plan.result.complete ? 'info' : 'warning'} title={t('cleanup:libraryAdoption.previewResult')}>
        {t('cleanup:libraryAdoption.previewCounts', { videos: count(plan.result.counts.videos),
          new: count(plan.result.counts.unregistered), conflicts: count(
            (plan.result.counts.metadata_conflict || 0) + (plan.result.counts.remote_metadata_conflict || 0)),
          unmatched: count(plan.result.reasons.remote_unmatched) })}
        <br />{t('cleanup:libraryAdoption.plannedCounts', {
          cast: count(plan.result.counts.cast_planned), playback: count(plan.result.counts.playback_planned),
          favorites: count(plan.result.counts.favorites_planned), ratings: count(plan.result.counts.ratings_planned),
          conflicts: count((plan.result.counts.playback_conflict || 0) + (plan.result.counts.favorites_conflict || 0)
            + (plan.result.counts.ratings_conflict || 0)),
        })}
        {!plan.result.complete ? <><br />{t('cleanup:libraryAdoption.incomplete')}</> : null}
      </Note> : null}
      {plan?.result.rows.length ? <ul className="max-h-48 overflow-y-auto text-body-2-regular text-text-secondary">
        {plan.result.rows.slice(0, 8).map(row => <li key={row.path} className="truncate" title={row.path}>
          {row.path} · {t('cleanup:libraryAdoption.status.' + row.status)}
        </li>)}
        {plan.result.truncated ? <li>{t('cleanup:libraryAdoption.moreRows')}</li> : null}
      </ul> : null}
      {job?.status === 'running' ? <Note tone="info">{t('cleanup:libraryAdoption.running')}</Note> : null}
      {job?.status === 'failed' ? <Note tone="error">{job.error || t('cleanup:libraryAdoption.failed')}</Note> : null}
      {job?.status === 'complete' && job.batch_id ? <Note tone="success">
        {t('cleanup:libraryAdoption.completed', { count: count(job.counts?.created) })}
      </Note> : null}
      {receipt ? <Note tone={receipt.counts.retained ? 'warning' : 'success'}>
        {t('cleanup:libraryAdoption.rollbackResult', { reverted: count(receipt.counts.reverted),
          retained: count(receipt.counts.retained) })}
      </Note> : null}
      {(status.data?.batches ?? []).filter(batch => batch.status !== 'reverted').length ? <div className="flex flex-col gap-2">
        <p className="text-body-medium">{t('cleanup:libraryAdoption.batches')}</p>
        {status.data?.batches.filter(batch => batch.status !== 'reverted').map(batch =>
          <div key={batch.id} className="flex flex-wrap items-center justify-between gap-2 text-body-2-regular">
            <span className="min-w-0 truncate" title={batch.directory}>{batch.directory} · {batch.created_at}</span>
            <div className="flex gap-2">
              {batch.status === 'partial' || batch.status === 'applying' ? <Button variant="secondary" size="small" disabled={busy}
                onClick={() => act.mutate({ action: 'resume', batch_id: batch.id })}>{t('cleanup:libraryAdoption.resume')}</Button> : null}
              <Button variant="secondary" size="small" disabled={busy} onClick={() => rollback(batch)}>
                {t('cleanup:libraryAdoption.rollback')}
              </Button>
            </div>
          </div>)}
      </div> : null}
    </div>
  </section>;
}
