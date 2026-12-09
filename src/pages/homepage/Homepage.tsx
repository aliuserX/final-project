import HeroSectionComponent from "../../components/hero-section-component/heroSectionComponent.tsx";
import MembersSectionComponent
    from "../../components/members-section-component/MembersSectionComponent.tsx";
import HomepageDescriptionComponent
    from "../../components/homepage-description-component/homepageDescriptionComponent.tsx";
import { useTranslation } from "../../lib/useTranslation.ts";
import { usePageMeta } from "../../lib/usePageMeta.ts";

export default function HomePage() {
    const t = useTranslation();
    usePageMeta('توسعه فرانت‌اند و طراحی رابط کاربری', t('homepageDescription.text2'), {
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: t('nav.title'),
            url: window.location.origin,
            inLanguage: ['fa-IR', 'en'],
        },
    });
    return (
        <>
            <HeroSectionComponent />
            <HomepageDescriptionComponent />
            <MembersSectionComponent />
        </>
    )
}
