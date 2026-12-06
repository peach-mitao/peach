import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const artifacts = fileURLToPath(new URL('../../build/sentry/browser', import.meta.url));
const publicDist = fileURLToPath(new URL('../../web/dist', import.meta.url));
/* 正式 JavaScript：两个固定名入口加主包按页拆出的 chunk（ADR-0118）。 */
const shippedScript = /^(?:peach-pages\.js|peach-app(?:\.[A-Za-z0-9_-]+)?\.js)$/;

/** 校验待上传文件与分发文件逐字节一致、一一对应；配置缺失时不会启动 CLI。
 *  CLI 上传只确认 JS 与 map 成对，map 的结构在这里核对：缺了就停，不交给接收端兜底。 */
export function prepareBrowserUpload(env: Record<string, string | undefined>, directory = artifacts, shipped = publicDist): string[] {
  for (const name of ['SENTRY_AUTH_TOKEN', 'SENTRY_ORG', 'SENTRY_PROJECT']) {
    if (!env[name]?.trim()) throw new Error(`上传 source map 需要 ${name}`);
  }
  const scripts = (folder: string) => readdirSync(folder).filter(name => shippedScript.test(name)).sort();
  const names = scripts(shipped);
  if (!names.includes('peach-app.js') || !names.includes('peach-pages.js')) throw new Error('分发产物缺少固定名入口');
  const built = scripts(directory);
  if (built.join('\n') !== names.join('\n')) throw new Error(`私有构建与分发产物的文件不一致：${built.join('、')} ≠ ${names.join('、')}`);
  for (const name of names) {
    const javascript = readFileSync(resolve(directory, name));
    if (!javascript.equals(readFileSync(resolve(shipped, name)))) throw new Error(`${name} 与分发产物不一致`);
    const debugId = javascript.toString('utf8').match(/\/\/# debugId=([a-f0-9-]+)\s*$/i)?.[1];
    const map = JSON.parse(readFileSync(resolve(directory, `${name}.map`), 'utf8'));
    const complete = map.version === 3 && typeof map.mappings === 'string' && map.mappings.length > 0
      && Array.isArray(map.sources) && map.sources.length > 0 && map.sourcesContent?.length === map.sources.length;
    if (!debugId || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(debugId) || map.debug_id !== debugId || !complete) {
      throw new Error(`${name} 缺少匹配的 source map 和 Debug ID`);
    }
  }
  // `--wait` 最多等 300 秒，接收端处理失败时非零退出；文件已带 Debug ID，CLI 不再改写，上传内容与分发产物逐字节相同。
  return ['sourcemap', 'upload', '--url-prefix', 'app:///', '--wait', directory];
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args = prepareBrowserUpload(process.env);
    const { createSentrySDK } = await import('@sentry/cli');
    // 凭据只取显式环境变量，不用本机 `sentry auth login` 存下的登录；CLI 自身遥测关闭，不写本机状态。
    // 上传要调组织级的 artifact bundle 接口，SDK 默认把会话限定在 org/project 内会拒绝它，所以只把两者当默认值。
    const sentry = createSentrySDK({
      token: process.env.SENTRY_AUTH_TOKEN ?? '', org: process.env.SENTRY_ORG ?? '', project: process.env.SENTRY_PROJECT ?? '',
      limitToTarget: false, text: true, persist: false, env: { ...process.env, SENTRY_CLI_NO_TELEMETRY: '1' },
    });
    console.log(await sentry.run(...args));
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'source map 上传失败');
    process.exitCode = 1;
  }
}
