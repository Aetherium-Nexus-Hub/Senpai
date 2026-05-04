import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface TelemetryPoint {
  time: string;
  health: number;
}

export default function TelemetryChart({ data }: { data: TelemetryPoint[] }) {
  return (
    <div className="h-48 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#00F0FF" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
          <XAxis 
            dataKey="time" 
            hide 
          />
          <YAxis 
            domain={[0, 100]} 
            hide 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#050505', border: '1px solid #00F0FF', borderRadius: 0 }}
            itemStyle={{ color: '#00F0FF' }}
            labelStyle={{ display: 'none' }}
          />
          <Area 
            type="monotone" 
            dataKey="health" 
            stroke="#00F0FF" 
            fillOpacity={1} 
            fill="url(#colorHealth)" 
            isAnimationActive={true}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
