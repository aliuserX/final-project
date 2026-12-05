import memberSkeletonComponentStyle from './MemberSkeletonComponent.module.css'
interface Props {
    count?: number;
}

export default function MemberSkeletonComponent({ count = 4 }: Props) {
    return (
        <>
            {Array.from({ length : count}).map((_, index) => (
                <article className={memberSkeletonComponentStyle.topTeamArticle}
                         key={index}>
                    <div className={memberSkeletonComponentStyle.topTeamArticleImage}></div>
                    <div className={memberSkeletonComponentStyle.topTeamArticleInformation}>
                        <span>.....</span>
                        <span>.........</span>
                        <span className={memberSkeletonComponentStyle.topTeamArticleButton}>
                    مشاهده تیم
                </span>
                    </div>
                </article>
            ))}
        </>
    )
}