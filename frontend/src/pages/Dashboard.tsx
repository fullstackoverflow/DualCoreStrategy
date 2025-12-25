import React, { useState, useEffect } from 'react';
import { Layout, Row, Col, Typography, Button, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import AssetTable from '../components/AssetTable';
import StrategyPanel from '../components/StrategyPanel';
import AllocationChart from '../components/AllocationChart';
import AssetTypeChart from '../components/AssetTypeChart';
import AssetTrendChart from '../components/AssetTrendChart';
import AddAssetModal from '../components/AddAssetModal';
import { calculatePortfolio } from '../services/mockData';
import type { Portfolio, Asset } from '../types';
import { trpc } from '../trpc';

const { Header, Content } = Layout;
const { Title } = Typography;

const Dashboard: React.FC = () => {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const usdCnyRateQuery = trpc.exchange_rate.useQuery({ code: 'USDCNY' });
  const hkdCnyRateQuery = trpc.exchange_rate.useQuery({ code: 'HKDCNY' });
  const targetsQuery = trpc.targets.useQuery();
  const dailySnapshotsQuery = trpc.dailySnapshots.useQuery();
  
  const utils = trpc.useUtils();
  const addTargetMutation = trpc.addTarget.useMutation({
    onSuccess: () => {
      utils.targets.invalidate();
      message.success('添加成功');
    },
    onError: () => {
      message.error('添加失败');
    },
  });
  
  const updateTargetMutation = trpc.updateTarget.useMutation({
    onSuccess: () => {
      utils.targets.invalidate();
    },
    onError: () => {
      message.error('更新失败');
    },
  });
  
  const deleteTargetMutation = trpc.deleteTarget.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        utils.targets.invalidate();
        message.success('删除成功');
      } else {
        message.error(data.error || '删除失败');
      }
    },
    onError: () => {
      message.error('删除失败');
    },
  });

  const resetSnapshotsMutation = trpc.resetSnapshots.useMutation({
    onSuccess: () => {
      utils.dailySnapshots.invalidate();
      message.success('快照数据已清空');
    },
    onError: () => {
      message.error('重置失败');
    },
  });

  // 初始化持仓数据
  useEffect(() => {
    if (usdCnyRateQuery.isLoading || hkdCnyRateQuery.isLoading || targetsQuery.isLoading) return;
    if (!targetsQuery.data) return;

    const usdCnyRate = usdCnyRateQuery.data?.rate ?? 7.2;
    const hkdCnyRate = hkdCnyRateQuery.data?.rate ?? 0.92;
    
    // 将后端数据转换为前端格式，保留已有的currentPrice和name
    const assets: Asset[] = targetsQuery.data.map(target => {
      const existingAsset = portfolio?.assets.find(
        a => a.id === target.id
      );
      
      return {
        id: target.id,
        name: existingAsset?.name || target.symbol, // 保留已查询的名称
        symbol: target.symbol,
        market: target.market as any,
        currency: target.currency as any,
        type: target.type as any,
        currentPrice: existingAsset?.currentPrice || target.averageCost, // 保留已查询的价格
        holdingAmount: target.holdingAmount,
        averageCost: target.averageCost,
      };
    });

    setPortfolio(calculatePortfolio(assets, usdCnyRate, hkdCnyRate));
  }, [targetsQuery.data, usdCnyRateQuery.data, hkdCnyRateQuery.data, usdCnyRateQuery.isLoading, hkdCnyRateQuery.isLoading, targetsQuery.isLoading]);

  // 实时查询股票价格
  const stockQueryInput = React.useMemo(() => {
    if (!portfolio) return [];
    return portfolio.assets
      .filter(a => a.market && a.symbol)
      .map(a => ({ market: a.market as any, symbol: a.symbol }));
  }, [portfolio?.assets.map(a => `${a.market}-${a.symbol}`).join(',')]);

  const stockQuery = trpc.stock.useQuery(stockQueryInput, {
    enabled: !!stockQueryInput.length,
    refetchOnWindowFocus: false,
  });

  // 更新实时价格
  useEffect(() => {
    if (stockQuery.data && portfolio) {
      const newAssets = portfolio.assets.map(asset => {
        const stockData = stockQuery.data.find(s => s.symbol.toUpperCase() === asset.symbol.toUpperCase());
        if (stockData) {
          return { ...asset, currentPrice: stockData.price, name: stockData.name };
        }
        return asset;
      });

      const hasChanges = newAssets.some((a, i) => 
        a.currentPrice !== portfolio.assets[i].currentPrice || a.name !== portfolio.assets[i].name
      );

      if (hasChanges) {
        const usdCnyRate = usdCnyRateQuery.data?.rate ?? 7.2;
        const hkdCnyRate = hkdCnyRateQuery.data?.rate ?? 0.92;
        const updatedPortfolio = calculatePortfolio(newAssets, usdCnyRate, hkdCnyRate);
        setPortfolio(updatedPortfolio);
      }
    }
  }, [stockQuery.data]);

  const handleUpdateAsset = (id: string, field: 'holdingAmount' | 'averageCost' | 'type', value: number | string) => {
    if (!portfolio) return;
    
    const asset = portfolio.assets.find(a => a.id === id);
    if (!asset) return;
    
    // 更新后端
    updateTargetMutation.mutate({
      id: asset.id,
      symbol: asset.symbol,
      market: asset.market,
      type: field === 'type' ? value as string : asset.type,
      currency: asset.currency,
      holdingAmount: field === 'holdingAmount' ? value as number : asset.holdingAmount,
      averageCost: field === 'averageCost' ? value as number : asset.averageCost,
    });
    
    // 更新前端状态
    const newAssets = portfolio.assets.map(a => {
      if (a.id === id) {
        return { ...a, [field]: value };
      }
      return a;
    });
    const usdCnyRate = usdCnyRateQuery.data?.rate ?? 7.2;
    const hkdCnyRate = hkdCnyRateQuery.data?.rate ?? 0.92;
    const updatedPortfolio = calculatePortfolio(newAssets, usdCnyRate, hkdCnyRate);
    setPortfolio(updatedPortfolio);
  };

  const handleAddAsset = (values: Omit<Asset, 'id'>) => {
    // 添加到后端
    addTargetMutation.mutate({
      symbol: values.symbol,
      market: values.market,
      type: values.type,
      currency: values.currency,
      holdingAmount: values.holdingAmount,
      averageCost: values.averageCost,
    });
    
    setIsModalVisible(false);
  };

  const handleDeleteAsset = (id: string) => {
    if (!portfolio) return;
    
    const asset = portfolio.assets.find(a => a.id === id);
    if (!asset) return;
    
    // 从后端删除
    deleteTargetMutation.mutate({
      id: asset.id,
    });
  };

  const handleResetSnapshots = () => {
    resetSnapshotsMutation.mutate();
  };

  if (!portfolio || usdCnyRateQuery.isLoading || hkdCnyRateQuery.isLoading || targetsQuery.isLoading) {
    return <div>Loading...</div>;
  }

  const usdCnyRate = usdCnyRateQuery.data?.rate ?? 7.2;
  const hkdCnyRate = hkdCnyRateQuery.data?.rate ?? 0.92;
  const totalYieldRate = portfolio.totalCostCNY > 0 
    ? ((portfolio.totalValueCNY - portfolio.totalCostCNY) / portfolio.totalCostCNY) * 100 
    : 0;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Title level={3} style={{ color: 'white', margin: 0 }}>
          多核策略
        </Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsModalVisible(true)}>
          添加资产
        </Button>
      </Header>
      <Content style={{ padding: '24px' }}>
        <StrategyPanel 
          usdCnyRate={usdCnyRate}
          hkdCnyRate={hkdCnyRate}
          totalValueCNY={portfolio.totalValueCNY} 
          totalYieldRate={totalYieldRate}
        />
        
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={8}>
             <AllocationChart assets={portfolio.assets} usdCnyRate={usdCnyRate} hkdCnyRate={hkdCnyRate} />
          </Col>
          <Col xs={24} md={8}>
             <AssetTypeChart assets={portfolio.assets} usdCnyRate={usdCnyRate} hkdCnyRate={hkdCnyRate} />
          </Col>
          <Col xs={24} md={8}>
             <AssetTrendChart data={dailySnapshotsQuery.data || []} onReset={handleResetSnapshots} />
          </Col>
        </Row>

        <Row gutter={[16, 16]}>
          <Col span={24}>
             <AssetTable 
               assets={portfolio.assets} 
               onUpdateAsset={handleUpdateAsset}
               onDeleteAsset={handleDeleteAsset}
             />
          </Col>
        </Row>

        <AddAssetModal
          visible={isModalVisible}
          onCreate={handleAddAsset}
          onCancel={() => setIsModalVisible(false)}
        />
      </Content>
    </Layout>
  );
};

export default Dashboard;
