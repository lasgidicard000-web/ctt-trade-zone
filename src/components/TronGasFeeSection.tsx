import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Check, Fuel, AlertTriangle, ChevronDown, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useFieldMarshalUpgrade } from "@/hooks/useFieldMarshalUpgrade";
import { supabase } from "@/integrations/supabase/client";

export const TRON_GAS_ADDRESS = "TFyYSnWZTUyEWJyqWHW4fE6FSwJhtYVq9L";

/** Gas fee section shown at the top of Field Marshal dashboards — TRON only. */
export const TronGasFeeSection = ({ userId }: { userId?: string }) => {
  const { status } = useFieldMarshalUpgrade(userId);
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const [gasBalance, setGasBalance] = useState<number | null>(null);
  const [gasBalanceError, setGasBalanceError] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const load = async () => {
      const { data, error } = await supabase
        .from("field_marshal_gas_balances")
        .select("balance_usd")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) {
        setGasBalance(null);
        setGasBalanceError(true);
        return;
      }
      setGasBalance(Number(data?.balance_usd ?? 0));
      setGasBalanceError(false);
    };
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [userId]);

  useEffect(() => {
    QRCode.toDataURL(TRON_GAS_ADDRESS, { width: 160, margin: 1 }).then(setQr).catch(() => {});
  }, []);

  if (!userId || status === "loading" || status === "not-member") return null;

  const copy = async () => {
    await navigator.clipboard.writeText(TRON_GAS_ADDRESS);
    setCopied(true);
    toast.success("TRON gas fee address copied");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="mb-6 rounded-md border border-border bg-card p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {gasBalance !== null && gasBalance > 0 ? (
            <ShieldCheck className="mt-1 h-5 w-5 shrink-0 text-primary" />
          ) : (
            <Fuel className="mt-1 h-5 w-5 shrink-0 text-primary" />
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold">Field Marshal TRON gas funds</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">
              {gasBalance === null ? "—" : `$${gasBalance.toFixed(2)}`}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {gasBalanceError
                ? "The balance could not be loaded. Please refresh and try again."
                : gasBalance === null
                  ? "Loading your gas balance…"
                  : gasBalance > 0
                    ? "Your gas deposit is paid and available. Withdrawal fees are taken from this balance when requested."
                    : "No gas credit is available yet. Add TRON funds before requesting a withdrawal."}
            </p>
          </div>
        </div>
        <Badge variant={gasBalance === null ? "outline" : gasBalance > 0 ? "secondary" : "destructive"}>
          {gasBalanceError ? "Unavailable" : gasBalance === null ? "Loading" : gasBalance > 0 ? "PAID · ACTIVE" : "NOT FUNDED"}
        </Badge>
      </div>

      <div className="mt-5">
        <p className="mb-2 text-xs font-medium text-muted-foreground">Fee deducted per withdrawal</p>
        <div className="grid gap-2 sm:grid-cols-3">
          <div className="rounded-md border border-border bg-background p-3">
            <p className="text-lg font-semibold tabular-nums">$5</p>
            <p className="text-xs text-muted-foreground">Under $100</p>
          </div>
          <div className="rounded-md border border-border bg-background p-3">
            <p className="text-lg font-semibold tabular-nums">$10</p>
            <p className="text-xs text-muted-foreground">$100–$1,000</p>
          </div>
          <div className="rounded-md border border-border bg-background p-3">
            <p className="text-lg font-semibold tabular-nums">$100</p>
            <p className="text-xs text-muted-foreground">Over $1,000</p>
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-border pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium">Need to add TRON gas funds?</p>
          <Button size="sm" variant="outline" onClick={() => setDepositOpen((open) => !open)}>
            <ChevronDown className={`mr-2 h-4 w-4 transition-transform ${depositOpen ? "rotate-180" : ""}`} />
            {depositOpen ? "Hide deposit details" : "Show deposit details"}
          </Button>
        </div>
        {(depositOpen || gasBalance === 0) && (
          <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center">
            {qr && (
              <img src={qr} alt="TRON gas address QR code" className="h-32 w-32 shrink-0 rounded-md bg-background p-1" />
            )}
            <div className="min-w-0 space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 text-muted-foreground" />
                <p className="text-sm font-medium">TRON (TRX / TRC-20) only</p>
              </div>
              <p className="text-xs text-muted-foreground">Only send TRON (TRX / TRC-20) to this address.</p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="break-all rounded bg-muted px-2 py-1 text-xs">{TRON_GAS_ADDRESS}</code>
                <Button size="sm" variant="outline" onClick={copy}>
                  {copied ? <Check className="mr-1 h-4 w-4" /> : <Copy className="mr-1 h-4 w-4" />}
                  {copied ? "Copied" : "Copy address"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
