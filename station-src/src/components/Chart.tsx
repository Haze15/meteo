import {Area, Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {useStation} from '../store';

/* Graphique temporel commun. Les couleurs viennent des variables CSS du thème (--c1 … --c4),
   donc chaque thème recolore ses graphiques sans code en plus. */

export interface Series {key: string; name: string; type?: 'line' | 'area' | 'bar'; color?: string; unit?: string; axis?: 'l' | 'r'; dash?: boolean; opacity?: number}
type Row = Record<string, number | string | null>;

const fmt = (v: unknown, u?: string) => typeof v === 'number' ? `${v.toLocaleString('fr-FR', {maximumFractionDigits: 1})}${u ? ' ' + u : ''}` : '—';

export function TimeChart({data, series, height = 220, xKey = 't', domain}: {data: Row[]; series: Series[]; height?: number; xKey?: string; domain?: [number | 'auto' | 'dataMin', number | 'auto' | 'dataMax']}) {
  const {settings} = useStation();
  const anim = !settings.reducedMotion;
  const right = series.some(s => s.axis === 'r');
  return (
    <div className="chart" style={{height}}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{top: 8, right: right ? 0 : 8, bottom: 0, left: -12}}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.key} id={'g-' + s.key} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={s.color || `var(--c${i + 1})`} stopOpacity={0.45} />
                <stop offset="1" stopColor={s.color || `var(--c${i + 1})`} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid stroke="var(--grid)" strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey={xKey} tick={{fill: 'var(--muted)', fontSize: 11}} tickLine={false} axisLine={{stroke: 'var(--grid)'}} minTickGap={18} />
          <YAxis yAxisId="l" tick={{fill: 'var(--muted)', fontSize: 11}} tickLine={false} axisLine={false} width={44} domain={domain || ['auto', 'auto']} allowDecimals={false} />
          {right && <YAxis yAxisId="r" orientation="right" tick={{fill: 'var(--muted)', fontSize: 11}} tickLine={false} axisLine={false} width={36} />}
          <Tooltip
            cursor={{stroke: 'var(--accent)', strokeOpacity: .4}}
            contentStyle={{background: 'var(--panel-solid)', border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', color: 'var(--fg)', fontFamily: 'var(--font-body)'}}
            labelStyle={{color: 'var(--muted)'}}
            formatter={(v, _n, p) => [fmt(v, series.find(s => s.key === p.dataKey)?.unit), series.find(s => s.key === p.dataKey)?.name]}
          />
          {series.map((s, i) => {
            const c = s.color || `var(--c${i + 1})`;
            const common = {key: s.key, dataKey: s.key, name: s.name, yAxisId: s.axis || 'l', isAnimationActive: anim, animationDuration: 700};
            if (s.type === 'bar') return <Bar {...common} fill={c} fillOpacity={s.opacity ?? .85} radius={[3, 3, 0, 0]} maxBarSize={18} />;
            if (s.type === 'area') return <Area {...common} type="monotone" stroke={c} strokeWidth={2} fill={`url(#g-${s.key})`} connectNulls={false} dot={false} />;
            return <Line {...common} type="monotone" stroke={c} strokeWidth={2} dot={false} strokeDasharray={s.dash ? '5 4' : undefined} connectNulls={false} />;
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
