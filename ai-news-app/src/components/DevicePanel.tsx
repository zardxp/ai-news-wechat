import { useState } from 'react';
import { accept, disconnect, pairing, snapshot, synchronize } from '@/lib/device-sync';

export function DevicePanel() {
  const [linked, setLinked] = useState(() => !!pairing());
  const [code, setCode] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const button = 'rounded-lg border border-slate-300 bg-white px-3 py-2 disabled:opacity-50';
  const address = code.trim().split('#')[0];
  async function sync() {
    setBusy(true);
    try {
      await synchronize(linked ? pairing() : code.trim());
      setLinked(!!pairing());
      setCode('');
      setStatus('已合并设备记录');
    } catch { setStatus('同步失败，记录仍保留在本机。请检查配对码或网络。'); }
    finally { setBusy(false); }
  }
  function download() {
    try {
      const blob = new Blob([JSON.stringify(snapshot())], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'next-ai-reading.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch { setStatus('无法导出，请检查浏览器存储权限。'); }
  }
  return (
    <section className="mt-7 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
      <h2 className="mb-2 text-base font-bold">设备同步</h2>
      {linked ? <p>已配对。打开应用、返回前台及阅读期间自动同步。断开后保留已合并的记录。</p> : (
        <>
          <p className="leading-6">在自己的设备上使用同一服务配对码。连接后将上传并合并本机已有的全部阅读日期、文章编号和时长。仅使用你信任的服务。</p>
          <input type="password" autoComplete="off" aria-label="同步服务配对码" placeholder="粘贴配对码"
            className="my-3 w-full rounded-lg border border-slate-300 bg-white p-3"
            value={code} onChange={e => setCode(e.target.value)} />
          {address && <p className="break-all">同步至 {address}</p>}
        </>
      )}
      <div className="my-3 flex flex-wrap gap-2">
        <button className={button} disabled={busy || (!linked && !code.trim())} onClick={sync}>
          {busy ? '正在同步…' : linked ? '立即同步' : '连接并合并'}
        </button>
        {linked && <button className={button} disabled={busy} onClick={() => {
          disconnect(); setLinked(false); setStatus('已断开自动同步');
        }}>断开</button>}
      </div>
      <p className="mb-2 text-slate-600">没有同步服务时，可将文件传到另一台设备导入。重复导入不会重复计时。</p>
      <div className="flex gap-2">
        <button className={button} onClick={download}>导出记录</button>
        <label className={button + ' cursor-pointer focus-within:ring'}>
          导入合并
          <input type="file" className="sr-only" accept=".json,application/json" onChange={async e => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try {
              if (file.size > 4000000) throw Error();
              accept(JSON.parse(await file.text()));
              setStatus('已合并文件记录');
            } catch { setStatus('无法合并，请检查文件格式、大小或可用存储空间。'); }
          }} />
        </label>
      </div>
      <p role="status" className="mt-2">{status}</p>
    </section>
  );
}
