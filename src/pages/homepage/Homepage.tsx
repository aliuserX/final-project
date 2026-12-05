import HeroSectionComponent from "../../components/hero-section-component/heroSectionComponent.tsx";
import MembersSectionComponent
    from "../../components/members-section-component/MembersSectionComponent.tsx";
import HomepageDescriptionComponent
    from "../../components/homepage-description-component/homepageDescriptionComponent.tsx";

function HomePage() {
    return (
        <>
            <HeroSectionComponent />
            <HomepageDescriptionComponent />
            <MembersSectionComponent />
        </>
    )
}

export default HomePage
