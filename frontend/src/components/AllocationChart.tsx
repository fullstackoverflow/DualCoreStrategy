import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from 'antd';
import type { Asset } from '../types';

interface AllocationChartProps {
    assets: Asset[];
    usdCnyRate: number;
    hkdCnyRate: number;
}

const COLORS = ['#d32f2f', '#1976d2', '#ff9800']; // Red for CNY, Blue for USD, Orange for HKD

const AllocationChart: React.FC<AllocationChartProps> = ({ assets, usdCnyRate, hkdCnyRate }) => {
    let cnyValue = 0;
    let usdValue = 0;
    let hkdValue = 0;

    assets.forEach(asset => {
        const value = asset.currentPrice * asset.holdingAmount;
        if (asset.currency === 'CNY') {
            cnyValue += value;
        } else if (asset.currency === 'USD') {
            usdValue += value;
        } else if (asset.currency === 'HKD') {
            hkdValue += value;
        }
    });

    const data = [
        { name: '人民币资产', value: cnyValue },
        { name: '美元资产 (折合人民币)', value: usdValue * usdCnyRate },
        { name: '港币资产 (折合人民币)', value: hkdValue * hkdCnyRate },
    ].filter(item => item.value > 0);

    return (
        <Card title="资产配置" bordered={false}>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                        >
                            {data.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip formatter={(value: number | undefined) => `¥${value?.toFixed(2)}`} />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

        </Card>
    );
};

export default AllocationChart;
