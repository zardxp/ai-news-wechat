/**
 * 外链跳转的统一出口。
 *
 * 踩过的坑：window.open(url, '_blank', 'noopener,noreferrer') 只要 features 里带
 * noopener，按规范返回的永远是 null（拿不到窗口引用）。之前拿返回值判断「是否被拦截」，
 * 于是每次点「在浏览器打开」都会再走一遍 location.assign(url)，把应用自身替换成外部
 * 页面 —— PWA / 应用内 WebView 没有浏览器返回键，用户就再也回不来了。
 *
 * 现在只保留 window.open 打开新窗口/新标签，任何情况下都不再导航当前文档；
 * 万一被拦截，就复制链接并给一句提示，让用户自己粘贴到浏览器，绝不会把应用顶掉。
 */

export function webUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

function openInBrowser(url: string): boolean {
  let win: Window | null = null;
  try {
    win = window.open('', '_blank');
  } catch {
    return false;
  }
  if (!win) return false;
  try {
    win.opener = null;
    win.location.replace(url);
  } catch {
    win.close();
    return false;
  }
  try {
    win.focus?.();
  } catch {
    /* ignore */
  }
  return true;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 无权限或非安全上下文，走下面的兜底 */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    try {
      return document.execCommand('copy');
    } finally {
      ta.remove();
    }
  } catch {
    return false;
  }
}

let toastTimer = 0;

/** 轻量提示条：不依赖 React 上下文，任何页面都能调用 */
export function showToast(text: string, ms = 2600) {
  const id = 'app-toast';
  document.getElementById(id)?.remove();
  const el = document.createElement('div');
  el.id = id;
  el.setAttribute('role', 'status');
  el.textContent = text;
  el.style.cssText = [
    'position:fixed',
    'left:50%',
    'bottom:calc(2.5rem + env(safe-area-inset-bottom))',
    'transform:translateX(-50%)',
    'max-width:min(86vw,26rem)',
    'padding:.6rem .9rem',
    'border-radius:.75rem',
    'background:rgba(17,24,39,.92)',
    'color:#fff',
    'font-size:12px',
    'line-height:1.5',
    'text-align:center',
    'z-index:2147483647',
    'box-shadow:0 8px 24px rgba(0,0,0,.25)',
    'pointer-events:none',
  ].join(';');
  document.body.appendChild(el);
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.remove(), ms);
}

/**
 * 点击外链的统一处理。
 *
 * 现实情况：应用运行在飞书/豆包的应用内 WebView 里，页面脚本基本唤不起系统浏览器
 * （window.open 被拦，返回 null 或开出一个空白窗口）。所以这里先用点击手势把链接
 * 复制到剪贴板，再尝试开新窗口；两条路至少有一条能走通，并且始终不导航当前文档。
 *
 * 用法：<a href={url} onClick={(e) => { e.preventDefault(); handleExternal(url); }} />
 */
export async function handleExternal(url: string) {
  if (!webUrl(url)) return;
  // 复制必须在点击的同步阶段发起：await 之后手势就失效，WebView 会拒绝写剪贴板
  const copying = copyText(url);
  const opened = openInBrowser(url);
  const copied = await copying;

  if (opened) {
    showToast(
      copied
        ? '已复制原文链接；若新窗口空白（境外站点常见），可粘贴到浏览器打开'
        : '已在新窗口打开原文',
      2800,
    );
    return;
  }

  showToast(
    copied
      ? '应用内唤不起外部浏览器，原文链接已复制，粘贴到浏览器地址栏即可打开'
      : '应用内唤不起外部浏览器，请长按链接选择「在浏览器中打开」',
    3600,
  );
}
