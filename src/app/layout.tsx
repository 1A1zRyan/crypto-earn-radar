import type { Metadata } from "next";
import { I18nProvider } from "@/components/I18nProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "EarnRadar — 数字货币交易所 Earn 实时收益看板",
  description:
    "实时聚合 Binance、OKX、Bybit、Gate.io 活期/定期/链上质押及美债 ETF/RWA 年化收益率，支持中英法三语、阶梯加息拆解与真实收益测算。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen bg-[#070b14] text-slate-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <I18nProvider>{children}</I18nProvider>
      </body>
    </html>
  );
}
