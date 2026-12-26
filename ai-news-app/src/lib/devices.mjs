// A device owns its cumulative counters. Replaying a snapshot must not add it twice.
export function mergeDevices(...snapshots) {
  const result = {};
  for (const data of snapshots) {
    if (!data || data.version !== 1 || !record(data.devices)) throw Error('无效的阅读记录');
    for (const [id, days] of Object.entries(data.devices)) {
      if (!/^[a-f0-9]{32}$/.test(id) || !record(days)) throw Error('设备格式错误');
      const device = result[id] ??= {};
      for (const [day, entries] of Object.entries(days)) {
        if (!/^[1-9]\d{0,5}$/.test(day) || !record(entries)) throw Error('日期格式错误');
        const row = device[day] ??= {};
        for (const [article, ms] of Object.entries(entries)) {
          if (!/^\d{8}-[a-z0-9-]{1,200}$/.test(article) ||
              !Number.isSafeInteger(ms) || ms < 1 || ms > 86400000) throw Error('阅读时长格式错误');
          row[article] = Math.max(row[article] || 0, ms);
        }
      }
    }
  }
  return { version: 1, devices: result };
}

function record(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

export function combinedLog(snapshot) {
  const total = {};
  for (const days of Object.values(snapshot.devices)) {
    for (const [day, entries] of Object.entries(days)) {
      const row = total[day] ??= {};
      for (const [article, ms] of Object.entries(entries)) row[article] = (row[article] || 0) + ms;
    }
  }
  return total;
}
