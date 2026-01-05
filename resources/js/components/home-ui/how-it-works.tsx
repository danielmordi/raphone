import { Card } from '../ui/card';

export default function HowItWorks() {
    const steps = [
        {
            number: '01',
            title: 'Create Account',
            description: 'Sign up in seconds with your email or phone number.',
        },
        {
            number: '02',
            title: 'Choose Number',
            description:
                'Select from available numbers in your desired country.',
        },
        {
            number: '03',
            title: 'Start Using',
            description:
                'Instantly make calls and send texts from your virtual number.',
        },
        {
            number: '04',
            title: 'Manage & Scale',
            description:
                'Add more numbers as your business grows. Easy to manage from dashboard.',
        },
    ];

    return (
        <section className="bg-secondary/50 py-20 md:py-32">
            <div className="container mx-auto px-4 md:px-6">
                <div className="mb-12 text-center md:mb-16">
                    <h2 className="mb-4 text-3xl font-bold text-balance text-foreground md:text-4xl">
                        How it works
                    </h2>
                    <p className="mx-auto max-w-2xl text-lg text-foreground/60">
                        Get started in four simple steps.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {steps.map((step, index) => (
                        <Card
                            key={index}
                            className="relative border border-border p-6"
                        >
                            {index < steps.length - 1 && (
                                <div className="absolute top-1/2 -right-6 hidden h-px w-6 bg-border lg:block" />
                            )}
                            <div className="mb-4 text-4xl font-bold text-primary/20">
                                {step.number}
                            </div>
                            <h3 className="mb-2 text-lg font-semibold text-foreground">
                                {step.title}
                            </h3>
                            <p className="text-sm text-foreground/70">
                                {step.description}
                            </p>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
}
