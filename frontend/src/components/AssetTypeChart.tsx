import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card } from 'antd';
import type { Asset, AssetType } from '../types';

interface AssetTypeChartProps {
  assets: Asset[];
  usdCnyRate: number;
  hkdCnyRate: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const assetTypeMap: Record<AssetType, string> = {
  Dividend: '红利',
  Growth: '成长',
  Bond: '债券',
  Cash: '现金',
  Gold: '黄金',
};

const AssetTypeChart: React.FC<AssetTypeChartProps> = ({ assets, usdCnyRate, hkdCnyRate }) => {
  // Calculate value by type
  const dataMap = new Map<string, number>();
  
  assets.forEach(asset => {
    let value = asset.currentPrice * asset.holdingAmount;
    if (asset.currency === 'USD') {
      value *= usdCnyRate;
    } else if (asset.currency === 'HKD') {
      value *= hkdCnyRate;
    }
    const typeName = assetTypeMap[asset.type];
    dataMap.set(typeName, (dataMap.get(typeName) || 0) + value);
  });

  const data = Array.from(dataMap.entries()).map(([name, value]) => ({ name, value }));

  return (
    <Card title="资产类型分布" bordered={false}>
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
            <Tooltip formatter={(value: number | undefined) => `¥${(value ?? 0).toFixed(2)}`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default AssetTypeChart;
