import { ChevronDown, Phone, Sparkles } from 'lucide-react';
import { useState } from 'react';

export default function CostCalculator() {
    const [destination, setDestination] = useState('United States');
    const [callType, setCallType] = useState('mobile');
    const [destinationOpen, setDestinationOpen] = useState(false);

    const getPricing = () => {
        const prices: Record<string, Record<string, number>> = {
            'United States': { mobile: 0.02, landline: 0.01 },
            'United Kingdom': { mobile: 0.08, landline: 0.05 },
            Canada: { mobile: 0.03, landline: 0.02 },
            Australia: { mobile: 0.15, landline: 0.12 },
            India: { mobile: 0.04, landline: 0.03 },
            Mexico: { mobile: 0.05, landline: 0.03 },
        };
        return prices[destination]?.[callType] || 0.02;
    };

    const cost = getPricing();
    const destinations = [
        'United States',
        'United Kingdom',
        'Canada',
        'Australia',
        'India',
        'Mexico',
    ];

    const getCountryFlag = (country: string) => {
        const flags: Record<string, string> = {
            'United States': '🇺🇸',
            'United Kingdom': '🇬🇧',
            Canada: '🇨🇦',
            Australia: '🇦🇺',
            India: '🇮🇳',
            Mexico: '🇲🇽',
        };
        return flags[country] || '';
    };

    return (
        <section className="bg-background py-20 md:py-32">
            <div className="container mx-auto px-4 md:px-6">
                {/* Header */}
                <div className="mb-12 space-y-4 text-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary/5 px-4 py-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-muted-foreground">
                            Transparent Pricing
                        </span>
                    </div>
                    <h2 className="text-4xl font-bold text-foreground md:text-5xl">
                        Calculate Your Call Cost
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                        See exactly how much your international calls will cost
                        before you dial
                    </p>
                </div>

                <div className="mx-auto max-w-4xl">
                    {/* Enterprise Banner */}
                    <div className="mb-8 text-center">
                        <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card px-5 py-3 shadow-sm">
                            <span className="text-sm text-muted-foreground">
                                Need Raphone for the team?
                            </span>
                            <button className="text-sm font-semibold text-primary transition-colors hover:text-primary/80">
                                See enterprise plans →
                            </button>
                        </div>
                    </div>

                    {/* Calculator Card */}
                    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
                        <div className="p-8 md:p-10">
                            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                                {/* Left Column - Inputs */}
                                <div className="space-y-8 lg:col-span-3">
                                    {/* Destination Select */}
                                    <div className="space-y-3">
                                        <label className="text-sm font-medium text-muted-foreground">
                                            I'm calling
                                        </label>
                                        <div className="relative">
                                            <button
                                                onClick={() =>
                                                    setDestinationOpen(
                                                        !destinationOpen,
                                                    )
                                                }
                                                className="flex h-14 w-full items-center justify-between rounded-lg border-2 border-input bg-background px-4 text-left text-foreground transition-colors hover:border-ring focus:border-ring focus:outline-none"
                                            >
                                                <span className="flex items-center gap-3 text-base font-medium">
                                                    <span className="text-2xl">
                                                        {getCountryFlag(
                                                            destination,
                                                        )}
                                                    </span>
                                                    <span>{destination}</span>
                                                </span>
                                                <ChevronDown
                                                    className={`h-5 w-5 text-muted-foreground transition-transform ${destinationOpen ? 'rotate-180' : ''}`}
                                                />
                                            </button>

                                            {destinationOpen && (
                                                <div className="absolute top-full right-0 left-0 z-10 mt-2 overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
                                                    {destinations.map(
                                                        (dest) => (
                                                            <button
                                                                key={dest}
                                                                onClick={() => {
                                                                    setDestination(
                                                                        dest,
                                                                    );
                                                                    setDestinationOpen(
                                                                        false,
                                                                    );
                                                                }}
                                                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-popover-foreground transition-colors hover:bg-accent"
                                                            >
                                                                <span className="text-xl">
                                                                    {getCountryFlag(
                                                                        dest,
                                                                    )}
                                                                </span>
                                                                <span className="font-medium">
                                                                    {dest}
                                                                </span>
                                                            </button>
                                                        ),
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Call Type */}
                                    <div className="space-y-3">
                                        <label className="text-sm font-medium text-muted-foreground">
                                            To a
                                        </label>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() =>
                                                    setCallType('mobile')
                                                }
                                                className={`h-14 rounded-lg font-semibold transition-all ${
                                                    callType === 'mobile'
                                                        ? 'bg-primary text-primary-foreground shadow-md'
                                                        : 'border border-border bg-secondary text-secondary-foreground hover:bg-secondary/80'
                                                }`}
                                            >
                                                Mobile
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setCallType('landline')
                                                }
                                                className={`h-14 rounded-lg font-semibold transition-all ${
                                                    callType === 'landline'
                                                        ? 'bg-primary text-primary-foreground shadow-md'
                                                        : 'border border-border bg-secondary text-secondary-foreground hover:bg-secondary/80'
                                                }`}
                                            >
                                                Landline
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column - Cost Display */}
                                <div className="flex items-center lg:col-span-2">
                                    <div className="w-full space-y-2 rounded-xl border-2 border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-6 text-center">
                                        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                            Cost per minute
                                        </p>
                                        <div className="flex items-baseline justify-center gap-1">
                                            <span className="text-5xl font-bold text-foreground md:text-6xl">
                                                ${cost.toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-center gap-2 pt-2 text-xs text-muted-foreground">
                                            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary"></div>
                                            <span>Live pricing</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* CTA Button */}
                            <button className="mt-8 flex h-14 w-full items-center justify-center gap-2 rounded-lg bg-primary font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg">
                                <Phone className="h-5 w-5" />
                                <span>
                                    Call {getCountryFlag(destination)}{' '}
                                    {destination} now
                                </span>
                            </button>
                        </div>

                        {/* Footer Note */}
                        <div className="border-t border-border bg-muted/30 px-8 py-4">
                            <p className="text-center text-xs text-muted-foreground">
                                No hidden fees • Crystal clear connections • Pay
                                only for what you use
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
