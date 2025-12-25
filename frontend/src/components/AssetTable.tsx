import React from 'react';
import { Table, Tag, Card, InputNumber, Button, Popconfirm, Select } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import type { Asset, AssetType } from '../types';

interface AssetTableProps {
  assets: Asset[];
  onUpdateAsset: (id: string, field: 'holdingAmount' | 'averageCost' | 'type', value: number | string) => void;
  onDeleteAsset?: (id: string) => void;
}

const assetTypeMap: Record<AssetType, string> = {
  Dividend: '红利',
  Growth: '成长',
  Bond: '债券',
  Cash: '现金',
  Gold: '黄金',
};

const AssetTable: React.FC<AssetTableProps> = ({ assets, onUpdateAsset, onDeleteAsset }) => {
  const columns: ColumnsType<Asset> = [
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '代码',
      dataIndex: 'symbol',
      key: 'symbol',
    },
    {
      title: '市场',
      dataIndex: 'market',
      key: 'market',
      render: (market) => market && <Tag>{market}</Tag>,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      render: (type: AssetType, record) => (
        record.type === 'Cash' ? (
          <Tag color="blue">{assetTypeMap[type]}</Tag>
        ) : (
          <Select
            defaultValue={type}
            style={{ width: 100 }}
            onChange={(value) => onUpdateAsset(record.id, 'type', value)}
            options={[
              { value: 'Dividend', label: '红利' },
              { value: 'Growth', label: '成长' },
              { value: 'Bond', label: '债券' },
              { value: 'Gold', label: '黄金' },
            ]}
          />
        )
      ),
    },
    {
      title: '币种',
      dataIndex: 'currency',
      key: 'currency',
      render: (currency) => <Tag color={currency === 'USD' ? 'gold' : 'red'}>{currency}</Tag>,
    },
    {
      title: '持仓数量',
      dataIndex: 'holdingAmount',
      key: 'holdingAmount',
      render: (val, record) => (
        <InputNumber
          min={0}
          defaultValue={val}
          onBlur={(e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value) && value !== val) {
              onUpdateAsset(record.id, 'holdingAmount', value);
            }
          }}
        />
      ),
    },
    {
      title: '持仓成本',
      dataIndex: 'averageCost',
      key: 'averageCost',
      render: (val, record) => (
        <InputNumber
          min={0}
          step={0.01}
          defaultValue={val}
          onBlur={(e) => {
            const value = parseFloat(e.target.value);
            if (!isNaN(value) && value !== val) {
              onUpdateAsset(record.id, 'averageCost', value);
            }
          }}
        />
      ),
    },
    {
      title: '当前价格',
      dataIndex: 'currentPrice',
      key: 'currentPrice',
      render: (val) => val.toFixed(2),
    },
    {
      title: '市值',
      key: 'marketValue',
      render: (_, record) => (record.holdingAmount * record.currentPrice).toFixed(2),
    },
    {
      title: '收益率',
      key: 'return',
      render: (_, record) => {
        const ret = ((record.currentPrice - record.averageCost) / record.averageCost) * 100;
        return (
          <span style={{ color: ret >= 0 ? 'green' : 'red' }}>
            {ret.toFixed(2)}%
          </span>
        );
      },
    },
    ...(onDeleteAsset ? [{
      title: '操作',
      key: 'action',
      render: (_: any, record: Asset) => (
        record.type === 'Cash' ? null : (
          <Popconfirm
            title="确定删除此资产吗？"
            onConfirm={() => onDeleteAsset(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        )
      ),
    }] : []),
  ];

  return (
    <Card title="持仓明细" bordered={false}>
      <Table columns={columns} dataSource={assets} rowKey="id" pagination={false} />
    </Card>
  );
};

export default AssetTable;
