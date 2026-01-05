import { login, register } from '@/routes';
import { Link } from '@inertiajs/react';
import { Button } from '../ui/button';

export default function Header() {
    return (
        <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
                <Link
                    href="/"
                    className="flex items-center gap-2 text-xl font-bold"
                >
                    <div className="h-8 w-8 rounded-full bg-primary" />
                    <span className="text-foreground">Raphone</span>
                </Link>

                <nav className="hidden items-center gap-8 md:flex">
                    <Link
                        href="#features"
                        className="text-foreground/70 transition hover:text-foreground"
                    >
                        Features
                    </Link>
                    <Link
                        href="#pricing"
                        className="text-foreground/70 transition hover:text-foreground"
                    >
                        Pricing
                    </Link>
                    <Link
                        href="#why"
                        className="text-foreground/70 transition hover:text-foreground"
                    >
                        Why Raphone
                    </Link>
                </nav>

                <div className="flex items-center gap-3">
                    <Button variant="ghost" className="hidden sm:inline-flex">
                        <Link href={login()}>Sign In</Link>
                    </Button>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Link href={register()}>Get Started</Link>
                    </Button>
                </div>
            </div>
        </header>
    );
}
