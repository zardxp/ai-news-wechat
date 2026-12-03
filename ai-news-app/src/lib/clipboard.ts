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
