import BlogSkeletonPageComponentstyles from './blogSkeletonPageComponent.module.css';

export default function BlogSkeletonPageComponent() {
    return (
        <section className={BlogSkeletonPageComponentstyles.blogSectionStyle} aria-label="در حال بارگذاری مطالب" aria-busy="true">
            <div className={`${BlogSkeletonPageComponentstyles.skeleton} ${BlogSkeletonPageComponentstyles.pageTitle}`} />

            {Array.from({ length: 3 }, (_, index) => (
                <article key={index} className={BlogSkeletonPageComponentstyles.blogArticleStyle}>
                    <div className={`${BlogSkeletonPageComponentstyles.skeleton} ${BlogSkeletonPageComponentstyles.articleTitle}`} />
                    <div className={BlogSkeletonPageComponentstyles.summary}>
                        <div className={`${BlogSkeletonPageComponentstyles.skeleton} ${BlogSkeletonPageComponentstyles.summaryLine}`} />
                        <div className={`${BlogSkeletonPageComponentstyles.skeleton} ${BlogSkeletonPageComponentstyles.summaryShortLine}`} />
                    </div>

                    <div className={BlogSkeletonPageComponentstyles.blogInformationStyle}>
                        <div className={`${BlogSkeletonPageComponentstyles.skeleton} ${BlogSkeletonPageComponentstyles.author}`} />
                        <div className={BlogSkeletonPageComponentstyles.blogInformationTags}>
                            <div className={`${BlogSkeletonPageComponentstyles.skeleton} ${BlogSkeletonPageComponentstyles.tag}`} />
                            <div className={`${BlogSkeletonPageComponentstyles.skeleton} ${BlogSkeletonPageComponentstyles.tag}`} />
                            <div className={`${BlogSkeletonPageComponentstyles.skeleton} ${BlogSkeletonPageComponentstyles.moreButton}`} />
                        </div>
                    </div>
                </article>
            ))}
        </section>
    );
}
