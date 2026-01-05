import Comparison from '@/components/home-ui/comparison';
import CostCalculator from '@/components/home-ui/cost-calculator';
import CTA from '@/components/home-ui/cta';
import Features from '@/components/home-ui/features';
import Footer from '@/components/home-ui/footer';
import Header from '@/components/home-ui/header';
import Hero from '@/components/home-ui/hero';
import HowItWorks from '@/components/home-ui/how-it-works';
import WhyRaphone from '@/components/home-ui/why-raphone';

export default function Home() {
    return (
        <>
            <Header />
            <Hero />
            <Features />
            <HowItWorks />
            <WhyRaphone />
            <Comparison />
            <CostCalculator />
            <CTA />
            <Footer />
        </>
    );
}
