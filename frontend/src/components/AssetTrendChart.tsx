import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, Button, Popconfirm } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';

interface AssetTrendChartProps {
  data: Array<{ date: string; totalValueCny: number }>;
  onReset?: () => void;
}

const AssetTrendChart: React.FC<AssetTrendChartProps> = ({ data, onReset }) => {
  const chartData = data.map(item => ({
    date: item.date,
    value: item.totalValueCny,
  }));

  return (
    <Card 
      title="资产趋势" 
      bordered={false}
      extra={
        onReset && (
          <Popconfirm
            title="确定清空所有历史数据吗？"
            description="此操作不可恢复"
            onConfirm={onReset}
            okText="确定"
            cancelText="取消"
            okButtonProps={{ danger: true }}
          >
            <Button icon={<ReloadOutlined />} size="small">
              重置
            </Button>
          </Popconfirm>
        )
      }
    >
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `¥${(value / 10000).toFixed(1)}万`}
            />
            <Tooltip 
              formatter={(value: number | undefined) => [`¥${(value ?? 0).toFixed(2)}`, '总资产']}
              labelFormatter={(label) => `日期: ${label}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#1890ff" 
              strokeWidth={2}
              name="总资产(CNY)"
              dot={{ r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
};

export default AssetTrendChart;
