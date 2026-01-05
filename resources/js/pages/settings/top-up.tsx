import * as TopUpController from '@/actions/App/Http/Controllers/TopUpController';
import * as VirtualNumberController from '@/actions/App/Http/Controllers/VirtualNumberController';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Clock,
    Globe,
    RefreshCw,
    Smartphone,
    Wallet,
    Zap,
} from 'lucide-react';
import { useState } from 'react';

interface Transaction {
    id: number;
    amount: string;
    description: string;
    balance_after: string;
    created_at: string;
}

interface PageProps {
    balance: string;
    recentTransactions: Transaction[];
}

export default function TopUpPage({ balance, recentTransactions }: PageProps) {
    const { data, setData, post, processing, errors } = useForm({
        amount: '10',
        payment_method: 'nowpayments',
    });

    const [selectedAmount, setSelectedAmount] = useState<string>('10');
    // We can rely on data.payment_method but let's keep a sync if needed or just use data directly.
    // Simplifying to use data.payment_method directly via setPaymentMethod helper
    const paymentMethod = data.payment_method;
    const setPaymentMethod = (method: string) => setData('payment_method', method);

    const amounts = ['5', '10', '25', '50', '100'];

    const handleAmountSelect = (amount: string) => {
        setSelectedAmount(amount);
        setData('amount', amount);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post(TopUpController.store.url());
    };

    return (
        <AppLayout>
            <Head title="Top Up Credits" />
            <div className="flex min-h-screen flex-col bg-background pb-32">
                {/* Sticky Header */}
                <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-xl">
                    <div className="relative mx-auto flex h-16 items-center px-4">
                        <Link
                            href={VirtualNumberController.index.url()}
                            className="-ml-2 rounded-full p-2 transition-colors hover:bg-muted"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-semibold text-foreground">
                            Top Up Credits
                        </h1>
                    </div>
                </header>

                <div className="mx-auto w-full space-y-8 px-4 py-8">
                    {/* Balance Preview Card */}
                    <Card className="relative overflow-hidden border-none bg-primary text-primary-foreground shadow-2xl">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Wallet className="-mt-8 -mr-8 h-24 w-24" />
                        </div>
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-sm font-medium opacity-80">
                                <Zap className="h-3 w-3 fill-current" />
                                Current Balance
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold tracking-tight">
                                ${balance}
                            </div>
                            <p className="mt-1 font-mono text-[10px] font-semibold tracking-widest uppercase opacity-60">
                                RapHone Credits
                            </p>
                        </CardContent>
                    </Card>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-4">
                            <Label className="ml-1 text-[10px] font-bold tracking-widest uppercase opacity-50">
                                Select Amount
                            </Label>
                            <div className="grid grid-cols-3 gap-3">
                                {amounts.map((amount) => (
                                    <button
                                        key={amount}
                                        type="button"
                                        onClick={() =>
                                            handleAmountSelect(amount)
                                        }
                                        className={cn(
                                            'group relative rounded-2xl border-2 py-4 transition-all',
                                            selectedAmount === amount
                                                ? 'border-primary bg-primary/5 text-primary shadow-md'
                                                : 'border-muted text-muted-foreground hover:border-muted-foreground/30',
                                        )}
                                    >
                                        <div className="font-mono text-xl font-bold">
                                            ${amount}
                                        </div>
                                        {selectedAmount === amount && (
                                            <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-background bg-primary text-primary-foreground">
                                                <CheckCircle2 className="h-3 w-3" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                                <div className="relative">
                                    <Input
                                        type="number"
                                        placeholder="Custom"
                                        value={
                                            selectedAmount === 'custom'
                                                ? data.amount
                                                : ''
                                        }
                                        onChange={(e) => {
                                            setSelectedAmount('custom');
                                            setData('amount', e.target.value);
                                        }}
                                        className="h-full rounded-2xl border-2 border-muted text-center font-mono text-lg font-bold focus-visible:ring-primary/20"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Label className="ml-1 text-[10px] font-bold tracking-widest uppercase opacity-50">
                                Payment Method
                            </Label>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('nowpayments')}
                                    className={cn(
                                        'flex items-center gap-4 rounded-2xl border-2 p-4 transition-all',
                                        paymentMethod === 'nowpayments'
                                            ? 'border-primary bg-primary/5 text-primary shadow-sm'
                                            : 'border-muted text-muted-foreground hover:border-muted-foreground/30',
                                    )}
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20">
                                        <Globe className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-bold">
                                            Crypto (NowPayments)
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                            BTC, ETH, LTC, USDT...
                                        </p>
                                    </div>
                                    {paymentMethod === 'nowpayments' && <CheckCircle2 className="ml-auto h-5 w-5 text-primary" />}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('opay')}
                                    className={cn(
                                        'flex items-center gap-4 rounded-2xl border-2 p-4 transition-all',
                                        paymentMethod === 'opay'
                                            ? 'border-primary bg-primary/5 text-primary shadow-sm'
                                            : 'border-muted text-muted-foreground hover:border-muted-foreground/30',
                                    )}
                                >
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20">
                                        <Wallet className="h-6 w-6 text-primary" />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-bold">
                                            Pay with Opay
                                        </p>
                                        <p className="text-[10px] text-muted-foreground">
                                            Bank Card, Transfer...
                                        </p>
                                    </div>
                                    {paymentMethod === 'opay' && <CheckCircle2 className="ml-auto h-5 w-5 text-primary" />}
                                </button>
                            </div>
                        </div>

                        {/* Minimum Amount Warning for Crypto */}
                        {paymentMethod === 'nowpayments' && parseFloat(data.amount || '0') < 15 && (
                            <Alert variant="destructive" className="rounded-2xl border-dashed">
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Miniumum top-up amount for Crypto is $15.
                                </AlertDescription>
                            </Alert>
                        )}

                        {errors.amount && (
                            <Alert
                                variant="destructive"
                                className="rounded-2xl border-dashed"
                            >
                                <AlertCircle className="h-4 w-4" />
                                <AlertDescription>
                                    {errors.amount}
                                </AlertDescription>
                            </Alert>
                        )}

                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-14 w-full rounded-2xl bg-primary text-lg font-bold text-white shadow-xl shadow-primary/20 transition-all hover:bg-primary/95"
                        >
                            {processing ? (
                                <span className="flex items-center gap-2">
                                    <RefreshCw className="h-5 w-5 animate-spin" />
                                    Redirecting to Gateway...
                                </span>
                            ) : (
                                `Proceed to Pay $${data.amount || '0'}`
                            )}
                        </Button>
                    </form>

                    {/* History Section */}
                    {recentTransactions.length > 0 && (
                        <div className="space-y-4 pt-4">
                            <div className="flex items-center justify-between px-1">
                                <h2 className="text-base font-bold">
                                    Recent History
                                </h2>
                                <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                                    Last 5
                                </span>
                            </div>
                            <div className="space-y-3">
                                {recentTransactions.map((tx) => (
                                    <div
                                        key={tx.id}
                                        className="flex items-center justify-between rounded-2xl border border-border/50 bg-card p-4 shadow-sm"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div
                                                className={cn(
                                                    'flex h-10 w-10 items-center justify-center rounded-xl',
                                                    parseFloat(tx.amount) > 0
                                                        ? 'bg-emerald-500/10'
                                                        : 'bg-red-500/10',
                                                )}
                                            >
                                                {parseFloat(tx.amount) > 0 ? (
                                                    <Zap className="h-5 w-5 text-emerald-600" />
                                                ) : (
                                                    <Smartphone className="h-5 w-5 text-red-600" />
                                                )}
                                            </div>
                                            <div className="space-y-0.5">
                                                <p className="text-sm leading-none font-bold">
                                                    {tx.description}
                                                </p>
                                                <div className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
                                                    <Clock className="h-3 w-3" />
                                                    {new Date(
                                                        tx.created_at,
                                                    ).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-0.5 text-right">
                                            <p
                                                className={cn(
                                                    'text-sm font-bold tracking-tight',
                                                    parseFloat(tx.amount) > 0
                                                        ? 'text-emerald-600'
                                                        : 'text-red-600',
                                                )}
                                            >
                                                {parseFloat(tx.amount) > 0
                                                    ? '+'
                                                    : ''}
                                                {tx.amount}
                                            </p>
                                            <p className="font-mono text-[9px] text-muted-foreground">
                                                Bal: ${tx.balance_after}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
