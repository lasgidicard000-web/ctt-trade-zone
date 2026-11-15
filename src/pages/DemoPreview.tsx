import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DEMO_ACCOUNT as d } from "@/lib/demoPreviewData";

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function DemoPreview() {
  const total = d.balances.reduce((s, b) => s + b.usd, 0);
  return (
    <div className="container mx-auto max-w-4xl space-y-6 px-4 py-10">
      <div className="rounded-md border border-border bg-muted p-3 text-sm text-muted-foreground">
        Demo preview — a read-only snapshot shown while the live system is paused. Nothing here can be changed or paid.
      </div>
      <div>
        <h1 className="text-3xl font-bold text-foreground">{d.name}</h1>
        <p className="text-muted-foreground">{d.email}</p>
        <div className="mt-2 flex gap-2">{d.plans.map((p) => <Badge key={p}>{p}</Badge>)}</div>
      </div>

      <Card className="border-primary">
        <CardHeader><CardTitle className="flex items-center gap-2">TRON gas fee balance: {usd(d.tronGas.balance)} <Badge variant="secondary">Paid</Badge></CardTitle></CardHeader>
        <CardContent className="space-y-1 text-sm text-muted-foreground">
          <p>Only TRON (TRX / TRC-20) is accepted. Used for BTC conversions and USDT withdrawals.</p>
          <p>Fees: $5 under $100 · $10 from $100–$1,000 · $100 above $1,000.</p>
          <p className="break-all">Gas address: {d.tronAddress}</p>
          <p className="break-all">Deposit hash: {d.tronGas.hash}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Wallet — {usd(total)}</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {d.balances.map((b) => (
            <div key={b.symbol} className="flex justify-between border-b border-border pb-2 last:border-0">
              <span className="font-medium">{b.symbol}</span>
              <span>{b.amount} ({usd(b.usd)})</span>
            </div>
          ))}
          <p className="break-all pt-2 text-xs text-muted-foreground">BTC deposit address: {d.btcAddress}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent transactions</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {d.transactions.map((t, i) => (
            <div key={i} className="flex justify-between gap-4 border-b border-border pb-2 text-sm last:border-0">
              <div><p className="font-medium">{t.type}</p><p className="text-muted-foreground">{t.note} · {t.date}</p></div>
              <span className={t.amount < 0 ? "text-destructive" : "text-primary"}>{usd(t.amount)}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
