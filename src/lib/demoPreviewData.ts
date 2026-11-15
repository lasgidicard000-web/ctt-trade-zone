// Read-only demo snapshot of Jeremy Element's account, used only by the /demo preview page
// while the live backend is paused. Values mirror the last known real records.
export const DEMO_ACCOUNT = {
  name: "Jeremy Element",
  email: "jeremyelement@gmail.com",
  plans: ["Field Marshal Plan", "General Plan"],
  btcAddress: "bc1q76qphckpcegrj3qc5y57qr4vvs8p9hprlypsrk",
  tronAddress: "TFyYSnWZTUyEWJyqWHW4fE6FSwJhtYVq9L",
  balances: [
    { symbol: "BTC", amount: 0.03139389, usd: 0.03139389 * 82800.64 },
    { symbol: "USDT", amount: 1119.80699941, usd: 1119.81 },
  ],
  tronGas: {
    balance: 300,
    hash: "fdd4cd14ab3a4baeca65303df0e335018dde90b517356b502aa297326af20d0c",
    note: "TRON deposit verified on-chain — 942.565823 TRX",
  },
  transactions: [
    { date: "2026-11-09", type: "TRON gas deposit", amount: 300, note: "Field Marshal gas fee — paid" },
    { date: "2026-11-05", type: "Deposit", amount: 1195, note: "Manually entered external BTC deposit" },
    { date: "2026-11-02", type: "Deposit", amount: 161, note: "External BTC deposit" },
    { date: "2026-10-30", type: "Withdrawal", amount: -630, note: "Administrative balance adjustment — $630.00 debit" },
    { date: "2026-10-28", type: "Deposit", amount: 1970, note: "External BTC deposit — delayed by 24-hour CTT rebranding" },
    { date: "2026-10-25", type: "Deposit", amount: 1750, note: "Administrative balance adjustment — $1,750.00 credit" },
    { date: "2026-10-24", type: "Withdrawal", amount: -160, note: "Live trading withdrawal — approved" },
  ],
};
