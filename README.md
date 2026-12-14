# EarnRadar — 数字货币交易所 Earn 实时收益统计看板

实时聚合 **Binance（币安）**、**OKX（欧易）**、**Bybit**、**Gate.io** 四家主流数字货币交易所的公开 Earn（理财/余币宝/锁仓质押）年化收益率，无需 API Key，开箱即用。

## 核心特性

- **四所公开接口实时聚合**：服务端并发拉取并标准化 Binance、OKX、Bybit、Gate.io 的活期、定期与链上质押产品，内置 45 秒 TTL 缓存与每所延迟/健康状态监控。
- **「基础年化」vs「最高阶梯年化」双视角**：自动拆解 Binance 与 Bybit 的小额加息阶梯（例如 USDT 前 100/200U 高息与超额基础利率），避免被小额噱头利率误导。
- **核心币种跨所对比矩阵**：一屏横向对比 USDT、USDC、BTC、ETH、SOL、BNB 等主流币种的跨所收益与套利利差。
- **智能阶梯收益计算器**：输入任意币种、本金与持有天数，按各交易所真实阶梯上限分段计息，自动计算大额资金的真实综合年化与预计收益。
- **48 小时历史利率趋势**：点击任意币种打开详情抽屉，查看全所产品明细与 OKX 活期市场 48 小时历史年化曲线。
- **一键部署 Vercel**：标准 Next.js App Router + TypeScript 架构，内置后端 API 代理，天然无跨域（CORS）问题。

## 数据来源（公开免鉴权接口）

| 交易所 | 覆盖产品 | 公开接口 |
| :--- | :--- | :--- |
| **Binance** | Simple Earn 活期（含阶梯加息）+ 定期锁仓 | `bapi/earn/v1/friendly/lending/daily/product/list`<br>`bapi/earn/v1/friendly/pos/union` |
| **OKX** | 余币宝活期汇总 + 48h 小时级历史利率 | `/api/v5/finance/savings/lending-rate-summary`<br>`/api/v5/finance/savings/lending-rate-history` |
| **Bybit** | Easy Earn 活期（含阶梯）+ On-Chain 链上质押 | `/v5/earn/product?category=FlexibleSaving`<br>`/v5/earn/product?category=OnChain` |
| **Gate.io** | 余币宝实时预估年化 + 申购限额 | `/api/v4/earn/uni/rate`<br>`/api/v4/earn/uni/currencies` |

## 技术栈

- **框架**：Next.js 15 (App Router) + React 19 + TypeScript
- **样式**：Tailwind CSS v4
- **图标**：lucide-react

## 本地运行

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000) 即可访问。

## 生产构建与部署

```bash
npm run typecheck
npm run build
npm run start
```

### 部署到 Vercel

直接将本 GitHub 仓库导入 [Vercel](https://vercel.com/new)，无需额外环境变量即可一键部署上线。

> **免责声明**：本项目仅聚合各交易所公开行情数据用于收益对比与学习参考，不构成任何投资建议。部分交易所对特定云服务商 IP 可能存在区域限制，实际利率请以交易所官网为准。
