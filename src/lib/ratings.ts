import { EarnProduct, ExchangeId } from "@/lib/types";
import { RwaYieldItem, TradFiEtfItem } from "@/lib/tradfi";

export type RatingGrade = "AAA" | "AAA-" | "AA+" | "AA" | "AA-" | "A+" | "A" | "A-" | "B+";

export interface RatingInfo {
  grade: RatingGrade;
  riskLabel: "极低风险" | "低风险" | "中低风险" | "中等风险" | "中高风险";
  summary: string;
  tone: "emerald" | "cyan" | "sky" | "amber" | "rose";
}

export const EXCHANGE_RATINGS: Record<ExchangeId, RatingInfo> = {
  binance: {
    grade: "AA",
    riskLabel: "低风险",
    summary: "全球第一大流动性与交易深度，定期公布默克尔树储备证明 (PoR) 与 SAFU 保障基金",
    tone: "cyan",
  },
  okx: {
    grade: "AA-",
    riskLabel: "低风险",
    summary: "头部合规交易所，月度 zk-STARK 储备证明透明度领先，持新加坡 MAS / 迪拜 VARA 等牌照",
    tone: "cyan",
  },
  bybit: {
    grade: "A+",
    riskLabel: "中低风险",
    summary: "全球前列衍生品与理财平台，公开储备证明 (PoR)，产品覆盖活期与链上质押",
    tone: "sky",
  },
  gate: {
    grade: "A",
    riskLabel: "中低风险",
    summary: "老牌多币种交易所，支持零知识证明储备审计，余币宝长尾币种利率波动相对较大",
    tone: "sky",
  },
};

export function getEarnProductRating(product: EarnProduct): RatingInfo {
  const base = EXCHANGE_RATINGS[product.exchange];

  // High-volatility exotic lending spike warning
  if (product.baseApr >= 50) {
    return {
      grade: "B+",
      riskLabel: "中高风险",
      summary: `${base.grade} 交易所 · 当前借贷池瞬时年化极高（${product.baseApr.toFixed(
        1
      )}%），利率与标的波动风险较大`,
      tone: "rose",
    };
  }

  // On-chain staking adds smart contract / slashing / redemption period risk
  if (product.productType === "onchain") {
    return {
      grade: "A-",
      riskLabel: "中等风险",
      summary: `${base.grade} 交易所代投链上协议 · 存在智能合约、协议脱锚与赎回周期风险`,
      tone: "amber",
    };
  }

  // Locked term has liquidity lockup risk compared to flexible
  if (product.productType === "locked") {
    return {
      ...base,
      summary: `${base.summary} · 定期产品锁仓期间提前赎回可能损失已计利息`,
    };
  }

  return base;
}

export function getEtfRating(etf: TradFiEtfItem): RatingInfo {
  if (etf.category === "纯美债 T-Bills" || etf.category === "浮息美债") {
    return {
      grade: "AAA",
      riskLabel: "极低风险",
      summary: "美国 SEC 注册 ETF · 底层 100% 美国主权国库券（T-Bills / FRN），久期极短、信用等级最高",
      tone: "emerald",
    };
  }
  if (etf.category === "期权合成短债") {
    return {
      grade: "AA+",
      riskLabel: "低风险",
      summary: "美国 SEC 注册 ETF · 通过 OCC 中央清算所箱式期权模拟短债收益，免派息税拖累但结构较纯美债略复杂",
      tone: "emerald",
    };
  }
  return {
    grade: "AA",
    riskLabel: "低风险",
    summary: "美国 SEC 注册主动短债 ETF · 含高评级投资级企业短债与商票，收益略高于纯国债、信用风险极低",
    tone: "cyan",
  };
}

export function getRwaRating(item: RwaYieldItem): RatingInfo {
  switch (item.symbol) {
    case "BUIDL":
      return {
        grade: "AAA-",
        riskLabel: "极低风险",
        summary: "贝莱德官方链上货币市场基金 · 100% 现金、美国国库券与隔夜回购，机构级合规托管",
        tone: "emerald",
      };
    case "USYC":
    case "OUSG":
    case "STBT":
      return {
        grade: "AA+",
        riskLabel: "极低风险",
        summary:
          item.symbol === "STBT"
            ? "BIT.com（原 Matrixport / Matrixdock）旗下美债代币 · 100% 6 个月内美国国库券与逆回购，独立 SPV 破产隔离与链上储备证明"
            : "底层 100% 短期美国国债与回购（或 BUIDL），合规发行与资产隔离托管",
        tone: "emerald",
      };
    case "USDG":
      return {
        grade: "AA",
        riskLabel: "低风险",
        summary: "Paxos 在新加坡 MAS 框架下合规发行 · 1:1 美元稳定币，短期美债储备背书",
        tone: "cyan",
      };
    case "USDY":
      return {
        grade: "AA-",
        riskLabel: "低风险",
        summary: "Ondo 发行 · 短期美债与银行活期超额担保，二级市场 7×24h 交易存在轻微盘口点差",
        tone: "cyan",
      };
    case "sUSDS":
      return {
        grade: "A+",
        riskLabel: "中低风险",
        summary: "Sky（原 MakerDAO）去中心化储蓄利率 · TVL 超 28 亿美元，混合美债 RWA 与加密超额抵押，含智能合约风险",
        tone: "sky",
      };
    case "sUSDe":
      return {
        grade: "B+",
        riskLabel: "中高风险",
        summary: "非美债产品 · 依赖加密永续合约资金费率套利，极端行情存在负费率与托管对手方风险",
        tone: "rose",
      };
    default:
      return {
        grade: "A",
        riskLabel: "中低风险",
        summary: "链上生息美元资产，请留意发行方储备透明度与智能合约审计情况",
        tone: "sky",
      };
  }
}

export const RATING_LEGEND: Array<{
  grade: string;
  risk: string;
  desc: string;
  toneClass: string;
}> = [
  {
    grade: "AAA / AA+",
    risk: "极低风险",
    desc: "SEC 注册纯美债 ETF（SGOV/BIL/BOXX）及贝莱德/Circle 合规美债基金",
    toneClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35",
  },
  {
    grade: "AA / AA-",
    risk: "低风险",
    desc: "头部交易所（Binance/OKX）活期理财、投资级超短债 ETF 及合规美债稳定币",
    toneClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/35",
  },
  {
    grade: "A+ / A",
    risk: "中低风险",
    desc: "主流交易所（Bybit/Gate.io）活期理财及头部去中心化美债储蓄协议（Sky sUSDS）",
    toneClass: "bg-sky-500/15 text-sky-300 border-sky-500/35",
  },
  {
    grade: "A- / B+",
    risk: "中 / 中高风险",
    desc: "交易所代投链上质押、高波动借贷池或合约资金费率策略（如 sUSDe，非美债）",
    toneClass: "bg-rose-500/15 text-rose-300 border-rose-500/35",
  },
];
