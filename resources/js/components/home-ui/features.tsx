import { Card } from '../ui/card';

export default function Features() {
    const features = [
        {
            title: 'Instant Activation',
            description:
                'Get your virtual number within seconds. No waiting, no paperwork.',
        },
        {
            title: 'Global Coverage',
            description:
                'Access local numbers from 150+ countries and regions worldwide.',
        },
        {
            title: 'Pay As You Go',
            description:
                'Simple transparent pricing. Only pay for what you use, no contracts.',
        },
        {
            title: 'Call & Text',
            description:
                'Send and receive SMS messages and make calls from anywhere.',
        },
        {
            title: 'Easy Integration',
            description:
                'Connect via API or web dashboard. Full control in your hands.',
        },
        {
            title: '24/7 Support',
            description:
                'Round-the-clock customer support to help you succeed.',
        },
    ];

    return (
        <section id="features" className="py-20 md:py-32">
            <div className="container mx-auto px-4 md:px-6">
                <div className="mb-12 text-center md:mb-16">
                    <h2 className="mb-4 text-3xl font-bold text-balance text-foreground md:text-4xl">
                        Everything you need
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-foreground/60">
                        Powerful features designed to make communication
                        seamless and affordable.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {features.map((feature, index) => (
                        <Card
                            key={index}
                            className="border border-border p-6 transition hover:border-primary/50"
                        >
                            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                                <div className="h-6 w-6 rounded-md bg-primary" />
                            </div>
                            <h3 className="mb-2 text-xl font-semibold text-foreground">
                                {feature.title}
                            </h3>
                            <p className="text-foreground/70">
                                {feature.description}
                            </p>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
