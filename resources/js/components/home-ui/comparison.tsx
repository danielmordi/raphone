import { ArrowRight, Check, X, Zap } from 'lucide-react';

export default function Comparison() {
    const features = [
        {
            name: 'Browser-Based',
            description:
                'Make calls directly from your web browser, no apps required',
            raphone: true,
            googleVoice: true,
            viber: false,
        },
        {
            name: 'No Phone Authentication Required',
            description:
                'Start calling immediately without verifying your phone number',
            raphone: true,
            googleVoice: false,
            viber: false,
        },
        {
            name: 'Call any Country Worldwide',
            description: 'Call any country worldwide without restrictions',
            raphone: true,
            googleVoice: false,
            viber: false,
        },
        {
            name: 'Instant Setup',
            description: 'No waiting time or verification process',
            raphone: true,
            googleVoice: false,
            viber: false,
        },
        {
            name: 'No Subscription Required',
            description: 'Pay only for what you use',
            raphone: true,
            googleVoice: true,
            viber: true,
        },
        {
            name: 'Competitive Rates',
            description: 'Best-in-class pricing for international calls',
            raphone: true,
            googleVoice: true,
            viber: false,
        },
        {
            name: 'No Restrictions',
            description: 'No country or usage limitations',
            raphone: true,
            googleVoice: false,
            viber: false,
        },
    ];

    return (
        <section className="bg-background py-20 md:py-32">
            <div className="container mx-auto px-4 md:px-6">
                {/* Header */}
                <div className="mb-16 space-y-4 text-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary/5 px-4 py-2">
                        <Zap className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium text-muted-foreground">
                            Feature Comparison
                        </span>
                    </div>
                    <h2 className="text-4xl font-bold text-foreground md:text-5xl">
                        Why Choose Raphone?
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
                        See how we stack up against the competition
                    </p>
                </div>

                {/* Comparison Table */}
                <div className="mx-auto max-w-5xl">
                    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
                        {/* Table Header */}
                        <div className="grid grid-cols-4 gap-4 border-b border-border bg-muted/30 p-6">
                            <div className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                                Features
                            </div>
                            <div className="text-center">
                                <div className="inline-flex items-center justify-center rounded-full bg-primary px-3 py-1.5 text-sm font-bold text-primary-foreground">
                                    Raphone
                                </div>
                            </div>
                            <div className="text-center text-sm font-medium text-muted-foreground">
                                Google Voice
                            </div>
                            <div className="text-center text-sm font-medium text-muted-foreground">
                                Viber
                            </div>
                        </div>

                        {/* Feature Rows */}
                        <div className="divide-y divide-border">
                            {features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="grid grid-cols-4 gap-4 p-6 transition-colors hover:bg-muted/20"
                                >
                                    <div className="space-y-1">
                                        <div className="text-sm font-semibold text-foreground">
                                            {feature.name}
                                        </div>
                                        {feature.description && (
                                            <div className="text-xs leading-relaxed text-muted-foreground">
                                                {feature.description}
                                            </div>
                                        )}
                                    </div>

                                    {/* Raphone Column */}
                                    <div className="flex items-start justify-center pt-1">
                                        {feature.raphone ? (
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10">
                                                <Check
                                                    className="h-4 w-4 text-primary"
                                                    strokeWidth={3}
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive/10">
                                                <X
                                                    className="h-4 w-4 text-destructive"
                                                    strokeWidth={3}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {/* Google Voice Column */}
                                    <div className="flex items-start justify-center pt-1">
                                        {feature.googleVoice ? (
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted">
                                                <Check
                                                    className="h-4 w-4 text-muted-foreground"
                                                    strokeWidth={3}
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive/10">
                                                <X
                                                    className="h-4 w-4 text-destructive/60"
                                                    strokeWidth={3}
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {/* Viber Column */}
                                    <div className="flex items-start justify-center pt-1">
                                        {feature.viber ? (
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted">
                                                <Check
                                                    className="h-4 w-4 text-muted-foreground"
                                                    strokeWidth={3}
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-destructive/10">
                                                <X
                                                    className="h-4 w-4 text-destructive/60"
                                                    strokeWidth={3}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Footer Stats */}
                        <div className="grid grid-cols-4 gap-4 border-t border-border bg-muted/30 p-6">
                            <div className="text-xs font-medium text-muted-foreground uppercase">
                                Total
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-primary">
                                    {features.filter((f) => f.raphone).length}/
                                    {features.length}
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-muted-foreground">
                                    {
                                        features.filter((f) => f.googleVoice)
                                            .length
                                    }
                                    /{features.length}
                                </div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-muted-foreground">
                                    {features.filter((f) => f.viber).length}/
                                    {features.length}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CTA Section */}
                <div className="mt-16 space-y-6 text-center">
                    <div className="space-y-2">
                        <h3 className="text-3xl font-bold text-foreground md:text-4xl">
                            Ready to experience the Raphone difference?
                        </h3>
                        <p className="mx-auto max-w-2xl text-muted-foreground">
                            Start making cheap international calls today with no
                            setup, no subscriptions, and no restrictions.
                        </p>
                    </div>

                    <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                        <button className="group flex h-12 items-center gap-2 rounded-lg bg-primary px-8 font-bold text-primary-foreground shadow-md transition-all hover:bg-primary/90 hover:shadow-lg">
                            <span>Try Raphone Now</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </button>
                        <button className="h-12 rounded-lg border border-border bg-secondary px-8 font-semibold text-secondary-foreground transition-all hover:bg-secondary/80">
                            View Pricing
                        </button>
                    </div>

                    {/* Trust Indicators */}
                    <div className="flex items-center justify-center gap-8 pt-8 text-xs text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-primary"></div>
                            <span>No credit card required</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-primary"></div>
                            <span>Start in 30 seconds</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-primary"></div>
                            <span>Cancel anytime</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
