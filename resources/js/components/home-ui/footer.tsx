import { Link } from '@inertiajs/react';

export default function Footer() {
    return (
        <footer className="border-t border-border bg-secondary/50 py-12 md:py-16">
            <div className="container mx-auto px-4 md:px-6">
                <div className="mb-8 grid grid-cols-2 gap-8 md:grid-cols-4">
                    <div>
                        <h3 className="mb-4 font-semibold text-foreground">
                            Product
                        </h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Features
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Pricing
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Security
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-4 font-semibold text-foreground">
                            Company
                        </h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    About
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Blog
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Careers
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-4 font-semibold text-foreground">
                            Legal
                        </h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Privacy
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Terms
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Contact
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-4 font-semibold text-foreground">
                            Follow
                        </h3>
                        <ul className="space-y-2">
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    Twitter
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    LinkedIn
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="#"
                                    className="text-foreground/60 transition hover:text-foreground"
                                >
                                    GitHub
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-between border-t border-border pt-8 md:flex-row">
                    <div className="mb-4 flex items-center gap-2 md:mb-0">
                        <div className="h-6 w-6 rounded-full bg-primary" />
                        <span className="font-bold text-foreground">
                            Raphone
                        </span>
                    </div>
                    <p className="text-sm text-foreground/60">
                        © 2025 Raphone. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
