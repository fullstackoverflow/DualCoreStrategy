import React, { useState } from 'react';
import { Modal, Form, Input, Select, InputNumber, Button, Row, Col, message, Divider } from 'antd';
import type { Asset } from '../types';
import { trpc } from '../trpc';

interface AddAssetModalProps {
  visible: boolean;
  onCreate: (values: Omit<Asset, 'id'>) => void;
  onCancel: () => void;
}

const AddAssetModal: React.FC<AddAssetModalProps> = ({ visible, onCreate, onCancel }) => {
  const [form] = Form.useForm();
  const [searchMarket, setSearchMarket] = useState<'US' | 'HK' | 'SH' | 'SZ'>('US');
  const [searchSymbol, setSearchSymbol] = useState('');
  
  // TRPC Query for stock search
  const { refetch, isFetching } = trpc.stock.useQuery(
    [{ market: searchMarket, symbol: searchSymbol }],
    { 
      enabled: false,
      retry: false
    }
  );

  const handleSearch = async () => {
    if (!searchSymbol) {
      message.warning('请输入股票代码');
      return;
    }

    try {
      const result = await refetch();
      if (result.data && result.data.length > 0) {
        const assetData = result.data[0];
        form.setFieldsValue({
          name: assetData.name,
          symbol: assetData.symbol,
          currency: assetData.currency,
          currentPrice: assetData.price,
        });
        message.success('获取行情成功');
      } else if (result.error) {
        message.error(`查询失败: ${result.error.message}`);
      } else {
        message.warning('未找到相关资产');
      }
    } catch (e) {
      message.error('查询出错');
    }
  };

  const handleTypeChange = () => {
    // 切换类型时清空部分字段
    form.setFieldsValue({
      name: undefined,
      symbol: undefined,
      currentPrice: undefined,
      averageCost: undefined,
    });
  };

  return (
    <Modal
      open={visible}
      title="添加新资产"
      okText="添加"
      cancelText="取消"
      onCancel={() => {
        form.resetFields();
        setSearchSymbol('');
        onCancel();
      }}
      onOk={() => {
        form
          .validateFields()
          .then((values) => {
            form.resetFields();
            setSearchSymbol('');
            onCreate(values);
          })
          .catch((info) => {
            console.log('Validate Failed:', info);
          });
      }}
    >
      <Form
        form={form}
        layout="vertical"
        name="form_in_modal"
        initialValues={{ 
          currency: 'CNY', 
          type: 'Dividend', 
          market: 'US',
          currentPrice: undefined,
          averageCost: undefined,
          holdingAmount: undefined
        }}
      >
        <Divider>第一步：选择资产类型</Divider>
        <Form.Item
          name="type"
          label="资产类型"
          rules={[{ required: true, message: '请选择资产类型' }]}
        >
          <Select onChange={handleTypeChange}>
            <Select.Option value="Dividend">红利</Select.Option>
            <Select.Option value="Growth">成长</Select.Option>
            <Select.Option value="Bond">债券</Select.Option>
            <Select.Option value="Gold">黄金</Select.Option>
          </Select>
        </Form.Item>

        <Divider>第二步：搜索资产</Divider>
            <Row gutter={8}>
              <Col span={6}>
                <Form.Item name="market" label="市场" rules={[{ required: true }]}>
                  <Select onChange={(val) => setSearchMarket(val)}>
                    <Select.Option value="US">美股</Select.Option>
                    <Select.Option value="HK">港股</Select.Option>
                    <Select.Option value="SH">沪市</Select.Option>
                    <Select.Option value="SZ">深市</Select.Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item label="代码" required>
                  <Input 
                    placeholder="例如: AAPL, 700, 600519" 
                    value={searchSymbol}
                    onChange={(e) => setSearchSymbol(e.target.value.toUpperCase())}
                    onPressEnter={handleSearch}
                  />
                </Form.Item>
              </Col>
              <Col span={6}>
                <Form.Item label=" ">
                  <Button type="primary" onClick={handleSearch} loading={isFetching} block>
                    搜索
                  </Button>
                </Form.Item>
              </Col>
            </Row>

        <Divider>第三步：确认信息</Divider>
        
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="name"
              label="资产名称"
              rules={[{ required: true, message: '请输入资产名称' }]}
            >
              <Input disabled />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="symbol"
              label="资产代码"
              rules={[{ required: true, message: '请输入资产代码' }]}
            >
              <Input disabled />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="currency"
              label="币种"
              rules={[{ required: true, message: '请选择币种' }]}
            >
              <Select disabled>
                <Select.Option value="CNY">人民币 (CNY)</Select.Option>
                <Select.Option value="USD">美元 (USD)</Select.Option>
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="currentPrice"
              label="当前价格"
              rules={[{ required: true, message: '请输入当前价格' }]}
            >
              <InputNumber 
                style={{ width: '100%' }} 
                min={0} 
                step={0.01} 
                disabled
              />
            </Form.Item>
          </Col>
        </Row>

        <Divider>第四步：持仓详情</Divider>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="holdingAmount"
              label="持仓数量"
              rules={[{ required: true, message: '请输入持仓数量' }]}
            >
              <InputNumber style={{ width: '100%' }} min={0} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="averageCost"
              label="持仓成本 (单价)"
              rules={[{ required: true, message: '请输入持仓成本' }]}
            >
              <InputNumber style={{ width: '100%' }} min={0} step={0.01} />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};

export default AddAssetModal;
