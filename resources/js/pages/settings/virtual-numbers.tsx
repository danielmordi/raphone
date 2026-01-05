import { settings as settingsIndex } from '@/actions/App/Http/Controllers/SettingsController';
import { index as topUpIndex } from '@/actions/App/Http/Controllers/TopUpController';
import * as VirtualNumberController from '@/actions/App/Http/Controllers/VirtualNumberController';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import { SharedData } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    ChevronRight,
    Globe,
    Plus,
    Search,
    Smartphone,
    Wallet,
    Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface VirtualNumber {
    id: number;
    phone_number: string;
    friendly_name: string;
    country_code: string;
    is_active: boolean;
    monthly_cost: string;
    purchased_at: string;
    expires_at: string;
}

interface PageProps extends SharedData {
    numbers: VirtualNumber[];
    balance: string;
}

export default function VirtualNumbersPage({ numbers, balance }: PageProps) {
    const [isSearching, setIsSearching] = useState(false);
    const [availableNumbers, setAvailableNumbers] = useState<any[]>([]);
    const [countryCode, setCountryCode] = useState('US');
    const [areaCode, setAreaCode] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [buyError, setBuyError] = useState<string | null>(null);
    const [hasSearched, setHasSearched] = useState(false);
    const [selectedNumber, setSelectedNumber] = useState<any>(null);
    const [duration, setDuration] = useState('3');
    const [paymentMethod, setPaymentMethod] = useState('credits');
    const [isConfirming, setIsConfirming] = useState(false);
    const { flash } = usePage<PageProps>().props;

    useEffect(() => {
        if (flash.error) {
            setBuyError(flash.error);
        }
        if (flash.success) {
            setIsDialogOpen(false);
            setIsConfirming(false);
            setSelectedNumber(null);
            setAvailableNumbers([]);
            setAreaCode('');
            setBuyError(null);
        }
    }, [flash]);

    const handleSearch = async () => {
        setIsSearching(true);
        setBuyError(null);
        setHasSearched(false);
        try {
            const response = await axios.get(
                VirtualNumberController.search.url(),
                {
                    params: {
                        country_code: countryCode,
                        ...(areaCode ? { area_code: areaCode } : {}),
                    },
                },
            );
            setAvailableNumbers(response.data.numbers);
            setHasSearched(true);
        } catch (error) {
            console.error('Failed to search numbers', error);
            setBuyError('Failed to search numbers. Please try again.');
        } finally {
            setIsSearching(false);
        }
    };

    const handleBuy = () => {
        if (!selectedNumber) return;
        setBuyError(null);
        router.post(
            VirtualNumberController.store.url(),
            {
                phone_number: selectedNumber.phoneNumber,
                country_code: selectedNumber.isoCountry,
                type: selectedNumber.type,
                duration: parseInt(duration),
                payment_method: paymentMethod,
            },
            {
                onSuccess: () => {
                    // We handle success in the useEffect hook watching flash messages
                },
                onError: (errors) => {
                    setBuyError(Object.values(errors)[0] as string);
                },
            },
        );
    };

    const initiateConfirm = (num: any) => {
        setSelectedNumber(num);
        setIsConfirming(true);
    };

    return (
        <AppLayout>
            <Head title="Virtual Numbers" />
            <div className="flex min-h-screen flex-col bg-background pb-32">
                {/* Sticky Header */}
                <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-xl">
                    <div className="relative mx-auto flex h-16 items-center px-4">
                        <Link
                            href={settingsIndex().url}
                            className="-ml-2 rounded-full p-2 transition-colors hover:bg-muted"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </Link>
                        <h1 className="absolute left-1/2 -translate-x-1/2 text-lg font-semibold text-foreground">
                            Virtual Numbers
                        </h1>
                    </div>
                </header>

                <div className="mx-auto w-full space-y-8 px-4 py-6">
                    {/* Premium Balance Card */}
                    <Card className="relative overflow-hidden border-none bg-primary text-primary-foreground shadow-2xl">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Wallet className="-mt-8 -mr-8 h-24 w-24" />
                        </div>
                        <CardHeader className="pb-2">
                            <CardTitle className="flex items-center gap-2 text-sm font-medium opacity-80">
                                <Zap className="h-3 w-3 fill-current" />
                                Available Balance
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-end justify-between">
                            <div className="flex flex-col gap-1">
                                <div className="text-4xl font-bold tracking-tight">
                                    ${balance}
                                </div>
                                <div className="font-mono text-[10px] font-semibold tracking-widest uppercase opacity-60">
                                    RapHone Credit
                                </div>
                            </div>
                            <Button
                                variant="secondary"
                                className="h-10 gap-2 rounded-full px-6 font-semibold shadow-lg transition-all hover:shadow-xl"
                                onClick={() => router.visit(topUpIndex().url)}
                            >
                                <Plus className="h-4 w-4" />
                                Top Up
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Numbers List */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-1">
                            <div className="flex items-center gap-2">
                                <h2 className="text-base font-semibold text-foreground">
                                    Your Numbers
                                </h2>
                                <Badge
                                    variant="secondary"
                                    className="h-5 rounded-full px-2 py-0 text-[10px]"
                                >
                                    {numbers.length}
                                </Badge>
                            </div>
                        </div>

                        {numbers.length > 0 ? (
                            <div className="space-y-3">
                                {numbers.map((number) => (
                                    <div
                                        key={number.id}
                                        className="group relative flex items-center justify-between rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md active:scale-[0.98]"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                                                <Smartphone className="h-5 w-5 text-primary" />
                                            </div>
                                            <div className="space-y-0.5">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-base leading-none font-bold">
                                                        {number.friendly_name}
                                                    </p>
                                                    {number.is_active && (
                                                        <span className="flex h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                                                    <Badge
                                                        variant="outline"
                                                        className="h-4 rounded-sm px-1 text-[9px] tracking-tighter uppercase"
                                                    >
                                                        {number.country_code}
                                                    </Badge>
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-3 w-3" />
                                                        {new Date(
                                                            number.expires_at,
                                                        ).toLocaleDateString(
                                                            undefined,
                                                            {
                                                                month: 'short',
                                                                day: 'numeric',
                                                            },
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <p className="text-sm font-bold tracking-tight text-foreground">
                                                ${number.monthly_cost}/mo
                                            </p>
                                            <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Card className="border-dashed bg-muted/30">
                                <CardContent className="flex flex-col items-center justify-center space-y-4 py-12 text-center">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-background shadow-inner">
                                        <Globe className="h-10 w-10 text-muted-foreground/40" />
                                    </div>
                                    <div className="space-y-1">
                                        <CardTitle className="text-lg">
                                            No Numbers Yet
                                        </CardTitle>
                                        <CardDescription className="mx-auto max-w-[240px] text-sm leading-relaxed">
                                            Stay connected anywhere in the world
                                            with your own virtual numbers.
                                        </CardDescription>
                                    </div>
                                    <Dialog
                                        open={isDialogOpen}
                                        onOpenChange={setIsDialogOpen}
                                    >
                                        <DialogTrigger asChild>
                                            <Button
                                                variant="outline"
                                                className="rounded-full px-8"
                                            >
                                                Explore Options
                                            </Button>
                                        </DialogTrigger>
                                        {/* Dialog Content Integrated Below */}
                                    </Dialog>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {/* Floating Action Button */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <button className="group fixed right-6 bottom-28 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-primary-foreground/10 bg-primary text-primary-foreground shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all hover:scale-105 active:scale-95">
                            <Plus className="h-6 w-6 transition-transform duration-300 group-hover:rotate-90" />
                            <span className="sr-only">Buy New Number</span>
                        </button>
                    </DialogTrigger>
                    <DialogContent className="overflow-hidden border-none p-0 shadow-2xl sm:max-w-md sm:rounded-3xl">
                        <DialogHeader className="border-b bg-card p-6">
                            <DialogTitle className="text-2xl font-bold">
                                Buy Number
                            </DialogTitle>
                            <DialogDescription className="text-sm">
                                Choose a country and find your perfect number.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-6 p-2.5">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="country"
                                        className="ml-1 text-[10px] font-bold tracking-widest uppercase opacity-50"
                                    >
                                        Country
                                    </Label>
                                    <Select
                                        value={countryCode}
                                        onValueChange={setCountryCode}
                                    >
                                        <SelectTrigger
                                            id="country"
                                            className="h-12 rounded-xl border-muted transition-colors hover:border-primary/30"
                                        >
                                            <SelectValue placeholder="Select country" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="US">
                                                🇺🇸 United States
                                            </SelectItem>
                                            <SelectItem value="GB">
                                                🇬🇧 United Kingdom
                                            </SelectItem>
                                            <SelectItem value="CA">
                                                🇨🇦 Canada
                                            </SelectItem>
                                            <SelectItem value="AU">
                                                🇦🇺 Australia
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="areaCode"
                                        className="ml-1 text-[10px] font-bold tracking-widest uppercase opacity-50"
                                    >
                                        Area Code
                                    </Label>
                                    <Input
                                        id="areaCode"
                                        placeholder="Optional"
                                        value={areaCode}
                                        onChange={(e) =>
                                            setAreaCode(e.target.value)
                                        }
                                        className="h-12 rounded-xl border-muted focus-visible:ring-primary/20"
                                    />
                                </div>
                            </div>

                            <Button
                                onClick={handleSearch}
                                className="h-12 w-full gap-2 rounded-xl bg-primary text-base font-bold shadow-lg shadow-primary/20 transition-all hover:shadow-xl"
                                disabled={isSearching}
                            >
                                {isSearching ? (
                                    <span className="flex items-center gap-2">
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                                        Searching...
                                    </span>
                                ) : (
                                    <>
                                        <Search className="h-5 w-5" />
                                        Search Numbers
                                    </>
                                )}
                            </Button>

                            {buyError && (
                                <Alert
                                    variant="destructive"
                                    className="rounded-xl border-dashed"
                                >
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription className="text-xs font-medium">
                                        {buyError}
                                    </AlertDescription>
                                </Alert>
                            )}

                            <div className="custom-scrollbar max-h-[320px] space-y-3 overflow-y-auto pr-1">
                                {availableNumbers.length > 0 ? (
                                    availableNumbers.map((num) => (
                                        <div
                                            key={num.phoneNumber}
                                            className="flex items-center justify-between rounded-2xl border border-border bg-card/50 p-4 transition-all hover:border-primary/50 hover:bg-card"
                                        >
                                            <div className="space-y-1">
                                                <p className="text-lg leading-none font-bold tracking-tight">
                                                    {num.friendlyName}
                                                </p>
                                                {(num.locality ||
                                                    num.region) && (
                                                        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                            {num.locality && (
                                                                <span>
                                                                    {num.locality}
                                                                </span>
                                                            )}
                                                            {num.locality &&
                                                                num.region && (
                                                                    <span className="opacity-30">
                                                                        •
                                                                    </span>
                                                                )}
                                                            {num.region && (
                                                                <span>
                                                                    {num.region}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                <div className="mt-2 flex flex-wrap gap-1.5">
                                                    {num.capabilities.voice && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="h-4 border-none bg-primary/10 px-1.5 py-0 text-[9px] font-bold tracking-tighter text-primary uppercase"
                                                        >
                                                            Voice
                                                        </Badge>
                                                    )}
                                                    {num.capabilities.sms && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="h-4 border-none bg-primary/10 px-1.5 py-0 text-[9px] font-bold tracking-tighter text-primary uppercase"
                                                        >
                                                            SMS
                                                        </Badge>
                                                    )}
                                                    {num.capabilities.mms && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="h-4 border-none bg-primary/10 px-1.5 py-0 text-[9px] font-bold tracking-tighter text-primary uppercase"
                                                        >
                                                            MMS
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <Button
                                                size="sm"
                                                onClick={() =>
                                                    initiateConfirm(num)
                                                }
                                                className="h-9 rounded-full px-4 font-semibold shadow-sm transition-all hover:shadow-md"
                                            >
                                                $
                                                {num.price?.toFixed(2) ||
                                                    '2.15'}
                                            </Button>
                                        </div>
                                    ))
                                ) : (
                                    <div className="space-y-3 py-12 text-center">
                                        {!isSearching && !hasSearched && (
                                            <div className="flex flex-col items-center gap-2 opacity-30">
                                                <Search className="h-10 w-10" />
                                                <p className="text-sm font-medium">
                                                    Search for available numbers
                                                </p>
                                            </div>
                                        )}
                                        {hasSearched &&
                                            availableNumbers.length === 0 && (
                                                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                    <AlertCircle className="h-6 w-6 opacity-40" />
                                                    <p className="text-sm font-medium">
                                                        No numbers found.
                                                    </p>
                                                    <p className="text-xs opacity-60">
                                                        Try changing the area
                                                        code.
                                                    </p>
                                                </div>
                                            )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Confirmation Overlay */}
                        {isConfirming && selectedNumber && (
                            <div className="absolute inset-0 z-50 flex flex-col bg-background/95 p-6 backdrop-blur-md duration-300 slide-in-from-bottom">
                                <div className="mb-8 flex items-center gap-4">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => setIsConfirming(false)}
                                        className="rounded-full"
                                    >
                                        <ArrowLeft className="h-5 w-5" />
                                    </Button>
                                    <h3 className="text-xl font-bold">
                                        Confirm Purchase
                                    </h3>
                                </div>

                                <div className="flex-1 space-y-8">
                                    <div className="space-y-2 text-center">
                                        <p className="font-mono text-3xl font-bold tracking-tighter">
                                            {selectedNumber.friendlyName}
                                        </p>
                                        <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
                                            {selectedNumber.isoCountry} •{' '}
                                            {selectedNumber.type}
                                        </p>
                                    </div>

                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label className="ml-1 text-[10px] font-bold tracking-widest uppercase opacity-50">
                                                Plan Duration
                                            </Label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {[
                                                    {
                                                        label: '3 Months',
                                                        value: '3',
                                                        cryptoDisabled: true,
                                                    },
                                                    {
                                                        label: '6 Months',
                                                        value: '6',
                                                        cryptoDisabled: false,
                                                    },
                                                    {
                                                        label: '12 Months',
                                                        value: '12',
                                                        cryptoDisabled: false,
                                                    },
                                                ].map((opt) => {
                                                    const isCrypto = paymentMethod === 'nowpayments';
                                                    const isDisabled = isCrypto && opt.cryptoDisabled;
                                                    return (
                                                        <button
                                                            key={opt.value}
                                                            onClick={() => {
                                                                if (!isDisabled) {
                                                                    setDuration(opt.value);
                                                                }
                                                            }}
                                                            disabled={isDisabled}
                                                            className={cn(
                                                                'rounded-2xl border-2 py-3 text-xs font-bold transition-all',
                                                                duration === opt.value
                                                                    ? 'border-primary bg-primary/5 text-primary shadow-sm'
                                                                    : 'border-muted text-muted-foreground hover:border-muted-foreground/30',
                                                                isDisabled && 'cursor-not-allowed opacity-40',
                                                            )}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            {paymentMethod === 'nowpayments' && (
                                                <p className="ml-1 text-[10px] text-amber-600 dark:text-amber-400">
                                                    Crypto payments require minimum 6 months
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="ml-1 text-[10px] font-bold tracking-widest uppercase opacity-50">
                                                Payment Method
                                            </Label>
                                            <div className="grid grid-cols-3 gap-2">
                                                <button
                                                    onClick={() =>
                                                        setPaymentMethod('credits')
                                                    }
                                                    className={cn(
                                                        'flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition-all',
                                                        paymentMethod === 'credits'
                                                            ? 'border-primary bg-primary/5 text-primary shadow-sm'
                                                            : 'border-muted text-muted-foreground hover:border-muted-foreground/30',
                                                    )}
                                                >
                                                    <Wallet className="h-4 w-4" />
                                                    <span className="text-[9px] font-bold tracking-tight uppercase">
                                                        Credits
                                                    </span>
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setPaymentMethod('nowpayments');
                                                        // Auto-select 6 months if current is less than 6
                                                        if (parseInt(duration) < 6) {
                                                            setDuration('6');
                                                        }
                                                    }}
                                                    className={cn(
                                                        'flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition-all',
                                                        paymentMethod === 'nowpayments'
                                                            ? 'border-primary bg-primary/5 text-primary shadow-sm'
                                                            : 'border-muted text-muted-foreground hover:border-muted-foreground/30',
                                                    )}
                                                >
                                                    <Globe className="h-4 w-4" />
                                                    <span className="text-[9px] font-bold tracking-tight uppercase">
                                                        Crypto
                                                    </span>
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setPaymentMethod('opay')
                                                    }
                                                    className={cn(
                                                        'flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition-all',
                                                        paymentMethod === 'opay'
                                                            ? 'border-primary bg-primary/5 text-primary shadow-sm'
                                                            : 'border-muted text-muted-foreground hover:border-muted-foreground/30',
                                                    )}
                                                >
                                                    <Smartphone className="h-4 w-4" />
                                                    <span className="text-[9px] font-bold tracking-tight uppercase">
                                                        OPay
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4 pt-4">
                                        <div className="flex items-end justify-between px-1">
                                            <span className="text-sm font-medium opacity-60">
                                                Total Cost
                                            </span>
                                            <span className="text-2xl font-bold tracking-tight">
                                                $
                                                {(
                                                    (selectedNumber.price ||
                                                        2.15) *
                                                    parseInt(duration)
                                                ).toFixed(2)}
                                            </span>
                                        </div>

                                        {buyError && (
                                            <Alert
                                                variant="destructive"
                                                className="rounded-xl border-dashed py-3"
                                            >
                                                <AlertCircle className="h-4 w-4" />
                                                <AlertDescription className="text-xs font-medium">
                                                    {buyError}
                                                </AlertDescription>
                                            </Alert>
                                        )}

                                        <Button
                                            onClick={handleBuy}
                                            className="h-14 w-full rounded-2xl text-lg font-bold shadow-xl shadow-primary/20"
                                        >
                                            Pay & Activate
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
            <style>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: var(--border);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: var(--muted-foreground);
                }
            `}</style>
        </AppLayout>
    );
}
