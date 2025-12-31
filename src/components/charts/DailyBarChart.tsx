import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
    data: { date: string; amount: number }[];
    isMini?: boolean;
}

export const DailyBarChart: React.FC<Props> = ({ data, isMini = false }) => {
    return (
        <div className="w-full h-full mt-4">
            <ResponsiveContainer width="100%" height={isMini ? "100%" : 300}>
                <BarChart data={data}>
                    {!isMini && (
                        <XAxis
                            dataKey="date"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10, fill: '#9CA3AF' }}
                            interval={0}
                        />
                    )}
                    <Tooltip
                        cursor={{ fill: '#F3F4F6', radius: 4 }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        formatter={(value: number | undefined) => [`₪${value || 0}`, 'Spent']}
                    />
                    <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.amount > 200 ? '#EF4444' : '#6366F1'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};
