import { useEffect, useState } from 'react';

export function SystemClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => n.toString().padStart(2, '0');
  const hours = pad(time.getUTCHours());
  const mins = pad(time.getUTCMinutes());
  const secs = pad(time.getUTCSeconds());
  const date = time.toISOString().slice(0, 10);

  return (
    <div className="flex flex-col items-end">
      <div className="mono text-lg font-bold text-slate-200 leading-none tabular-nums">
        {hours}
        <span className="animate-blink mx-0.5 text-cyan-500">:</span>
        {mins}
        <span className="animate-blink mx-0.5 text-cyan-500">:</span>
        {secs}
        <span className="ml-1.5 text-[10px] text-slate-500 font-normal">UTC</span>
      </div>
      <div className="mono text-[9px] text-slate-600 mt-0.5">{date}</div>
    </div>
  );
}