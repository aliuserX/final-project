import ProjectDetailPageSkeletonComponentStyle from './ProjectDetailPageSkeletonComponent.module.css';


export default function ProjectDetailPageSkeletonComponent() {
    return (
        <section
            className={`${ProjectDetailPageSkeletonComponentStyle.projectDetailSectionStyle} ${ProjectDetailPageSkeletonComponentStyle.skeleton}`}
            aria-label="در حال بارگذاری جزئیات پروژه"
            aria-busy="true"
        >
            <article className={ProjectDetailPageSkeletonComponentStyle.creatorsSectionStyle}>
                <span className={`${ProjectDetailPageSkeletonComponentStyle.skeletonLine} ${ProjectDetailPageSkeletonComponentStyle.skeletonTitle}`} />

                <span className={`${ProjectDetailPageSkeletonComponentStyle.skeletonLine} ${ProjectDetailPageSkeletonComponentStyle.skeletonLabel}`} />
                <div className={ProjectDetailPageSkeletonComponentStyle.creatorsToolsDiv}>
                    {[70, 95, 65, 85].map((width, index) => (
                        <span
                            key={index}
                            className={ProjectDetailPageSkeletonComponentStyle.skeletonTag}
                            style={{ width }}
                        />
                    ))}
                </div>

                <span className={`${ProjectDetailPageSkeletonComponentStyle.skeletonLine} ${ProjectDetailPageSkeletonComponentStyle.skeletonLabel}`} />
                <div className={ProjectDetailPageSkeletonComponentStyle.creatorsMemberDiv}>
                    <span className={ProjectDetailPageSkeletonComponentStyle.skeletonMember} />
                    <span className={ProjectDetailPageSkeletonComponentStyle.skeletonMember} />
                </div>

                <div className={ProjectDetailPageSkeletonComponentStyle.projectDetailButtonsDiv}>
                    <span className={`${ProjectDetailPageSkeletonComponentStyle.skeletonButton} ${ProjectDetailPageSkeletonComponentStyle.skeletonButtonGrow}`} />
                    <span className={ProjectDetailPageSkeletonComponentStyle.skeletonButton} />
                </div>
            </article>

            <article className={ProjectDetailPageSkeletonComponentStyle.projectDetailArticleStyle}>
                <div className={ProjectDetailPageSkeletonComponentStyle.skeletonImage} />

                {[0, 1, 2].map((item) => (
                    <div
                        key={item}
                        className={`${ProjectDetailPageSkeletonComponentStyle.projectDetailArticleDivStyle} ${ProjectDetailPageSkeletonComponentStyle.skeletonContentCard}`}
                    >
                        <span className={`${ProjectDetailPageSkeletonComponentStyle.skeletonLine} ${ProjectDetailPageSkeletonComponentStyle.skeletonHeading}`} />
                        <div className={ProjectDetailPageSkeletonComponentStyle.skeletonParagraph}>
                            <span className={ProjectDetailPageSkeletonComponentStyle.skeletonLine} />
                            <span className={ProjectDetailPageSkeletonComponentStyle.skeletonLine} />
                            <span className={`${ProjectDetailPageSkeletonComponentStyle.skeletonLine} ${ProjectDetailPageSkeletonComponentStyle.skeletonShortLine}`} />
                        </div>
                    </div>
                ))}
            </article>
        </section>
    );
}
