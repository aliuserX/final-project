import topTeamsSkeletonSectionComponentStyle from './TopTeamsSkeletonSectionComponent.module.css'
interface Props {
    count?: number;
}

export default function TopTeamsSkeletonSectionComponent({ count = 4 }: Props) {
    return (
        <>
            {Array.from({ length : count}).map((_, index) => (
                <article className={topTeamsSkeletonSectionComponentStyle.topTeamArticle}
                         key={index}>
                    <div className={topTeamsSkeletonSectionComponentStyle.topTeamArticleImage}></div>
                    <div className={topTeamsSkeletonSectionComponentStyle.topTeamArticleInformation}>
                        <span>.....</span>
                        <span>.........</span>
                        <span className={topTeamsSkeletonSectionComponentStyle.topTeamArticleButton}>
                    مشاهده تیم
                </span>
                    </div>
                </article>
            ))}
        </>
    )
}