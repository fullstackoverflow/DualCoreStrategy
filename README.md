# DualCoreStrategy - 双币资产配置管理系统

<div align="center">

![Docker Image CI/CD](https://github.com/fullstackoverflow/DualCoreStrategy/workflows/Docker%20Image%20CI%2FCD/badge.svg)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

一个用于管理和跟踪多币（人民币/美元/港币）资产配置的全栈 Web 应用，帮助投资者实现跨币种资产管理。

[功能特性](#功能特性) • [快速开始](#快速开始) • [部署指南](#部署指南) • [开发文档](#本地开发)

</div>

## 🎬 演示

<div align="center">

![Demo](docs/images/demo.gif)

*应用界面演示*

</div>

---

## 📋 功能特性

- **多币种资产管理** - 支持人民币、美元、港币资产的统一管理
- **实时汇率跟踪** - 自动获取并更新 USD/CNY、HKD/CNY 汇率
- **资产配置分析** - 可视化展示资产分布、趋势和币种配置比例
- **智能策略建议** - 基于当前汇率和资产配置提供策略建议
- **历史数据追踪** - 记录每日资产快照，支持历史趋势分析
- **股票/ETF 查询** - 集成实时股票价格查询（A股、美股、港股）
- **定时任务调度** - 自动化数据采集和快照生成

## 🛠️ 技术栈

**前端**
- React 19 + TypeScript
- Ant Design 5 - UI 组件库
- Recharts - 数据可视化
- tRPC + React Query - 类型安全的 API 调用
- Vite - 构建工具

**后端**
- Node.js 22 + TypeScript
- tRPC - 端到端类型安全
- SQLite - 轻量级数据库
- Typia - 运行时类型验证
- Node-Cron - 定时任务

**DevOps**
- Docker + Docker Compose
- GitHub Actions - CI/CD
- GitHub Container Registry

---

## 🚀 快速开始

### 使用 Docker

#### 环境变量配置

创建 `.env` 文件并配置以下变量：

**本应用使用长桥证券的API接口用于获取实时价格，参考https://open.longbridge.com/zh-CN/account**

```bash
# 数据库路径
DB_PATH=/app/data/database.sqlite

# API 密钥（如需股票数据查询）
LONGPORT_APP_KEY=your_api_key_here

LONGPORT_APP_SECRET=your_api_secret_here

LONGPORT_ACCESS_TOKEN=your_access_token_here
```

**从 GitHub Container Registry 拉取镜像：**

```bash
docker pull ghcr.io/fullstackoverflow/dualcorestrategy:latest

docker run -d \
  --name dualcore \
  -p 3000:3000 \
  --env-file .env \
  -v $(pwd)/data:/app/data \
  ghcr.io/fullstackoverflow/dualcorestrategy:latest
```

访问 `http://localhost:3000` 即可使用。

## 🔧 常见问题

**Q: 如何更新已部署的容器？**

```bash
docker pull ghcr.io/fullstackoverflow/dualcorestrategy:latest
docker-compose down
docker-compose up -d
```

**Q: 数据持久化在哪里？**

数据库文件存储在 `DB_PATH` 指定的路径，Docker 部署时挂载到 `./data` 目录。

**Q: 如何备份数据？**

```bash
# 备份数据库文件
cp data/database.sqlite data/database.sqlite.backup
```

---

## 📝 策略参考

本系统配合以下双币资产配置策略使用效果更佳：

### 核心原则

在没有剧烈宏观信号时，保持 **1:1** 的资产比例，利用双币现金流抵御单一货币风险。

| 资产类别 | 推荐配置 | 核心功能 |
|---------|---------|---------|
| **人民币侧 (CNY)** | 中证红利 ETF / 红利低波 ETF | 获取 4.5% 左右分红 |
| **美元侧 (USD)** | NASDAQ / TLT | 4-5% 全球优质资产收益 |
| **流动性储备** | 货币基金 / 逆回购 | 10% 现金流储备 |

[查看完整策略文档](./docs/STRATEGY.md)
