import { Button } from '../ui/button';

export default function CTA() {
    return (
        <section className="py-20 md:py-32">
            <div className="container mx-auto px-4 md:px-6">
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-12 text-center md:p-16">
                    <h2 className="mb-4 text-3xl font-bold text-balance text-foreground md:text-4xl">
                        Ready to get started?
                    </h2>
                    <p className="mx-auto mb-8 max-w-2xl text-lg text-foreground/70">
                        Join thousands of businesses already using Raphone to
                        stay connected with their customers worldwide.
                    </p>
                    <div className="flex flex-col justify-center gap-4 sm:flex-row">
                        <Button
                            size="lg"
                            className="bg-primary px-8 text-base text-primary-foreground hover:bg-primary/90"
                        >
                            Start Free Trial Today
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="bg-transparent px-8 text-base"
                        >
                            Schedule a Demo
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
