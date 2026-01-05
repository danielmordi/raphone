import { Button } from '../ui/button';

export default function Hero() {
    return (
        <section className="relative overflow-hidden py-20 md:py-32 lg:py-40">
            <div className="container mx-auto px-4 md:px-6">
                <div className="mx-auto max-w-3xl text-center">
                    <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
                        <span className="relative flex h-2 w-2 rounded-full bg-primary">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
                        </span>
                        New: Global numbers in 150+ countries
                    </div>

                    <h1 className="mb-6 text-4xl font-bold tracking-tight text-balance text-foreground md:text-5xl lg:text-6xl">
                        Virtual numbers for calling & texting worldwide
                    </h1>

                    <p className="mb-8 text-lg leading-relaxed text-pretty text-foreground/70 md:text-xl">
                        Get local phone numbers in any country and receive calls
                        and texts instantly. Transparent pricing with no hidden
                        fees. Start for free.
                    </p>

                    <div className="flex flex-col justify-center gap-4 sm:flex-row">
                        <Button
                            size="lg"
                            className="bg-primary px-8 text-base text-primary-foreground hover:bg-primary/90"
                        >
                            Start Free Trial
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="bg-transparent px-8 text-base"
                        >
                            Watch Demo
                        </Button>
                    </div>

                    <div className="mt-12 grid grid-cols-3 gap-4 md:gap-8">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-foreground md:text-3xl">
                                150+
                            </div>
                            <div className="text-sm text-foreground/60">
                                Countries
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-foreground md:text-3xl">
                                1M+
                            </div>
                            <div className="text-sm text-foreground/60">
                                Users
                            </div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-foreground md:text-3xl">
                                99.9%
                            </div>
                            <div className="text-sm text-foreground/60">
                                Uptime
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
