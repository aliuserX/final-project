import HeroSectionComponent from "../../components/hero-section-component/heroSectionComponent.tsx";
import MembersSectionComponent
    from "../../components/members-section-component/MembersSectionComponent.tsx";
import HomepageDescriptionComponent
    from "../../components/homepage-description-component/homepageDescriptionComponent.tsx";
import { useTranslation } from "../../lib/useTranslation.ts";
import { usePageMeta } from "../../lib/usePageMeta.ts";

export default function HomePage() {
    const t = useTranslation();
    usePageMeta(t('nav.title'), t('homepageDescription.text2'));
    return (
        <>
            <HeroSectionComponent />
            <HomepageDescriptionComponent />
            <MembersSectionComponent />
        </>
    )
}
