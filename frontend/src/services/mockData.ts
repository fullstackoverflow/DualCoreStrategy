import type { Asset, MacroIndicators, Portfolio, Currency, AssetType } from '../types';

// Mock current exchange rate
const CURRENT_EXCHANGE_RATE = 7.25;

export const mockAssets: Asset[] = [
  {
    id: '1',
    name: '中证红利 ETF',
    symbol: '515080',
    market: 'SH',
    currency: 'CNY',
    type: 'Dividend',
    currentPrice: 1.45,
    holdingAmount: 10000,
    averageCost: 1.40,
  },
  {
    id: '2',
    name: 'SCHD (US Dividend)',
    symbol: 'SCHD',
    market: 'US',
    currency: 'USD',
    type: 'Dividend',
    currentPrice: 78.50,
    holdingAmount: 200,
    averageCost: 75.00,
  },
  {
    id: '3',
    name: 'VOO (S&P 500)',
    symbol: 'VOO',
    market: 'US',
    currency: 'USD',
    type: 'Growth',
    currentPrice: 450.20,
    holdingAmount: 50,
    averageCost: 420.00,
  },
  {
    id: '4',
    name: 'USD Cash',
    symbol: 'USD',
    currency: 'USD',
    type: 'Cash',
    currentPrice: 1.0,
    holdingAmount: 5000,
    averageCost: 1.0,
  },
];

export const mockMacroIndicators: MacroIndicators = {
  exchangeRate: CURRENT_EXCHANGE_RATE,
};

export const calculatePortfolio = (assets: Asset[], usdCnyRate: number, hkdCnyRate: number): Portfolio => {
  let totalValueCNY = 0;
  let totalCostCNY = 0;

  assets.forEach((asset) => {
    const value = asset.currentPrice * asset.holdingAmount;
    const cost = asset.averageCost * asset.holdingAmount;

    if (asset.currency === 'CNY') {
      totalValueCNY += value;
      totalCostCNY += cost;
    } else if (asset.currency === 'USD') {
      totalValueCNY += value * usdCnyRate;
      totalCostCNY += cost * usdCnyRate;
    } else if (asset.currency === 'HKD') {
      totalValueCNY += value * hkdCnyRate;
      totalCostCNY += cost * hkdCnyRate;
    }
  });

  return {
    assets,
    totalValueCNY,
    totalValueUSD: 0, // 不再使用
    totalCostCNY,
    exchangeRate: usdCnyRate,
  };
};

// --- Mock Search Data ---

interface MarketData {
    symbol: string;
    name: string;
    price: number;
    currency: Currency;
    type: AssetType;
}

const mockMarketDatabase: MarketData[] = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 185.50, currency: 'USD', type: 'Growth' },
    { symbol: 'MSFT', name: 'Microsoft Corp.', price: 420.00, currency: 'USD', type: 'Growth' },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 210.00, currency: 'USD', type: 'Growth' },
    { symbol: 'NVDA', name: 'NVIDIA Corp.', price: 950.00, currency: 'USD', type: 'Growth' },
    { symbol: 'SCHD', name: 'Schwab US Dividend Equity ETF', price: 78.50, currency: 'USD', type: 'Dividend' },
    { symbol: 'O', name: 'Realty Income', price: 52.30, currency: 'USD', type: 'Dividend' },
    { symbol: 'TLT', name: 'iShares 20+ Year Treasury Bond', price: 92.10, currency: 'USD', type: 'Bond' },
    { symbol: 'GLD', name: 'SPDR Gold Shares', price: 215.00, currency: 'USD', type: 'Gold' },
    
    { symbol: '510300', name: '沪深300ETF', price: 3.50, currency: 'CNY', type: 'Growth' },
    { symbol: '510050', name: '上证50ETF', price: 2.45, currency: 'CNY', type: 'Growth' },
    { symbol: '515080', name: '中证红利ETF', price: 1.45, currency: 'CNY', type: 'Dividend' },
    { symbol: '510880', name: '红利ETF', price: 2.80, currency: 'CNY', type: 'Dividend' },
    { symbol: '518880', name: '黄金ETF', price: 4.50, currency: 'CNY', type: 'Gold' },
    { symbol: '159915', name: '创业板ETF', price: 1.80, currency: 'CNY', type: 'Growth' },
];

export const searchAssets = async (query: string): Promise<MarketData[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (!query) return [];
    
    const lowerQuery = query.toLowerCase();
    return mockMarketDatabase.filter(item => 
        item.symbol.toLowerCase().includes(lowerQuery) || 
        item.name.toLowerCase().includes(lowerQuery)
    );
};
