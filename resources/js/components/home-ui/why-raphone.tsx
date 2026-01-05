import { Card } from '../ui/card';

export default function WhyRaphone() {
    const reasons = [
        {
            title: 'Trusted by 1M+ Users',
            description:
                'Join millions of businesses and individuals who rely on Raphone for their communication needs.',
        },
        {
            title: 'Industry-Leading Reliability',
            description:
                '99.9% uptime guarantee with redundant infrastructure across multiple data centers.',
        },
        {
            title: 'Complete Privacy',
            description:
                'Your data is encrypted end-to-end. We never sell or share your information.',
        },
        {
            title: 'Instant Support',
            description:
                'Get help when you need it. Our support team responds within minutes, not hours.',
        },
    ];

    return (
        <section id="why" className="bg-secondary/50 py-20 md:py-32">
            <div className="container mx-auto px-4 md:px-6">
                <div className="mb-12 text-center md:mb-16">
                    <h2 className="mb-4 text-3xl font-bold text-balance text-foreground md:text-4xl">
                        Why choose Raphone
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-foreground/60">
                        Built for reliability, security, and ease of use.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    {reasons.map((reason, index) => (
                        <Card key={index} className="border border-border p-8">
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                <div className="h-6 w-6 text-lg font-bold text-primary">
                                    ✓
                                </div>
                            </div>
                            <h3 className="mb-3 text-xl font-semibold text-foreground">
                                {reason.title}
                            </h3>
                            <p className="leading-relaxed text-foreground/70">
                                {reason.description}
                            </p>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
