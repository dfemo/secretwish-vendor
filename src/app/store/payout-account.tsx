"use client";

import { useState } from "react";
import { Globe2, Landmark } from "lucide-react";
import { useApi } from "@/shared/lib/api";
import { Badge, Button, Card, CardHeader, Notice, Spinner } from "@/shared/ui/primitives";
import { BankAccountForm } from "@/shared/ui/bank-account";

type Account = { bankName: string; accountName: string; accountNumber: string; updatedAt: string; bankCode: string | null; verified: boolean; needsBankCode: boolean };
type Data = {
  account: Account | null; stripeConnected: boolean;
  /** The bank account is the one checked when the store was verified. */
  fromVerification: boolean;
  /** A new account VeilWish still has to check, and whether payouts wait for it. */
  waiting: "bank" | "stripe" | null; held: boolean;
};

/** Where VeilWish pays the store: a Nigerian bank account (checked with the bank), or Stripe for stores outside Nigeria. */
export function PayoutAccountCard() {
  const { data, loading, reload } = useApi<Data>("/vendor/payout-account");
  const { data: banks } = useApi<{ engine: string | null }>("/payments/banks?country=NG");
  const { data: stripe } = useApi<{ connected: boolean; payoutsEnabled: boolean; available: boolean }>("/payments/connect/status?for=store");
  const [editing, setEditing] = useState(false);
  const account = data?.account;
  const showForm = editing || (!loading && !account && !stripe?.connected);

  return (
    <Card>
      <CardHeader title="Payout account" description="Where VeilWish sends your earnings. The account number is encrypted; only its last 4 digits are shown." />
      <div className="space-y-4 p-5 pt-0">
        {loading && <Spinner />}
        {data?.waiting && !editing && (
          <Notice tone="warning" title={data.waiting === "stripe" ? "We're checking your Stripe account" : "We're checking this account"}>
            {data.held ? "Your payouts wait until that's done. We'll tell you when it is." : "Until that's done, payouts go to the bank account below."} If you didn&apos;t change it, contact support straight away.
          </Notice>
        )}
        {account?.needsBankCode && !data?.fromVerification && banks?.engine && !editing && <Notice tone="warning">Choose your bank again from the list so payouts can be sent to this account.</Notice>}
        {account && !editing && (
          <div className="flex items-center gap-3">
            <Landmark className="size-6 text-plum-700" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{account.bankName} {account.accountNumber}</p>
              <p className="text-xs text-ink-500">{account.accountName}{data?.fromVerification ? " · checked when your store was verified" : account.verified ? " · confirmed by your bank" : ""}</p>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>Change</Button>
          </div>
        )}
        {stripe?.connected && (
          <p className="flex items-center gap-2 text-sm">
            <Globe2 className="size-4 text-plum-700" aria-hidden /> Stripe payouts
            {!stripe.payoutsEnabled ? <Badge tone="warning">Finish setting up on Stripe</Badge> : data?.waiting === "stripe" ? <Badge tone="warning">Being checked</Badge> : <Badge tone="success">Ready</Badge>}
          </p>
        )}
        {editing && <Notice>We check every new account before paying into it, so your payouts may wait. The bank account checked when your store was verified can be used straight away.</Notice>}
        {showForm && (
          <BankAccountForm endpoint="/vendor/payout-account" connectFor="store" submitLabel="Save payout account"
            onSaved={() => { setEditing(false); reload(); }} onCancel={account ? () => setEditing(false) : undefined} />
        )}
      </div>
    </Card>
  );
}
