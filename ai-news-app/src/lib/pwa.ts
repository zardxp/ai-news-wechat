const MANIFEST_PREFIX = 'data:application/manifest+json;charset=utf-8,';

export function setManifestBase(basePath: string) {
  const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
  if (!link?.href.startsWith(MANIFEST_PREFIX)) return;

  try {
    const manifest = JSON.parse(decodeURIComponent(link.href.slice(MANIFEST_PREFIX.length)));
    const scope = new URL(`${basePath.replace(/\/$/, '')}/`, window.location.origin).href;
    if (
      manifest.id === scope &&
      manifest.start_url === scope &&
      manifest.scope === scope &&
      manifest.orientation === 'any'
    ) {
      return;
    }

    // 同一个构建产物可通过豆包和飞书访问，安装入口必须与当前页面同源，并允许横屏浏览。
    manifest.id = scope;
    manifest.start_url = scope;
    manifest.scope = scope;
    manifest.orientation = 'any';
    link.href = MANIFEST_PREFIX + encodeURIComponent(JSON.stringify(manifest));
  } catch {
    // 清单异常时仍允许浏览资讯。
  }
}
