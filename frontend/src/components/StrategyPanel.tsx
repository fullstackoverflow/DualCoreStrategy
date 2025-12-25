import React from 'react';
import { Card, Statistic, Row, Col } from 'antd';

interface StrategyPanelProps {
  usdCnyRate: number;
  hkdCnyRate: number;
  totalValueCNY: number;
  totalYieldRate: number;
}

const StrategyPanel: React.FC<StrategyPanelProps> = ({ usdCnyRate, hkdCnyRate, totalValueCNY, totalYieldRate }) => {
  return (
    <Row gutter={16} style={{ marginBottom: 24 }}>
      <Col span={6}>
        <Card bordered={false}>
          <Statistic 
            title="美元/人民币汇率" 
            value={usdCnyRate} 
            precision={4} 
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card bordered={false}>
          <Statistic 
            title="港币/人民币汇率" 
            value={hkdCnyRate} 
            precision={4} 
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card bordered={false}>
          <Statistic 
            title="总资产 (CNY计价)" 
            value={totalValueCNY} 
            precision={2} 
            prefix="¥"
          />
        </Card>
      </Col>
      <Col span={6}>
        <Card bordered={false}>
          <Statistic 
            title="总收益率" 
            value={totalYieldRate} 
            precision={2} 
            suffix="%"
            valueStyle={{ color: totalYieldRate >= 0 ? '#3f8600' : '#cf1322' }}
          />
        </Card>
      </Col>
    </Row>
  );
};

export default StrategyPanel;
