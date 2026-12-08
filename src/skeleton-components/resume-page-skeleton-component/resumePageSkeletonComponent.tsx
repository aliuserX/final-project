import resumePageSkeletonComponentStyle from './resumePageSkeletonComponent.module.css';

export default function ResumePageSkeleton() {
    return (
        <section className={resumePageSkeletonComponentStyle.resumeSectionStyle} aria-busy="true">
            {/* ستون پروفایل سمت چپ/راست */}
            <div className={resumePageSkeletonComponentStyle.profileMemberDiv}>
                <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.avatar}`} />
                <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.name}`} />
                <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.button}`} />

                <div className={resumePageSkeletonComponentStyle.contactsContainer}>
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.contactBtn}`} />
                    ))}
                </div>
            </div>

            {/* بدنه و بخش‌های محتوایی */}
            <div className={resumePageSkeletonComponentStyle.bioMemberDiv}>
                {/* ۱. درباره من */}
                <section className={resumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={resumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.titleLine}`} />
                        <div className={resumePageSkeletonComponentStyle.textLines}>
                            <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.line}`} />
                            <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.line}`} />
                            <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.line} ${resumePageSkeletonComponentStyle.shortLine}`} />
                        </div>
                    </article>
                </section>

                {/* ۲. مهارت‌ها */}
                <section className={resumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={resumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.titleLine}`} />
                        <div className={resumePageSkeletonComponentStyle.skillsDiv}>
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.skillChip}`} />
                            ))}
                        </div>
                    </article>
                </section>

                {/* ۳. دوره‌ها و سوابق */}
                <section className={resumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={resumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.titleLine}`} />
                        {[1, 2].map((i) => (
                            <div key={i} className={resumePageSkeletonComponentStyle.coursesDiv}>
                                <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.coursesImg}`} />
                                <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.coursesTitle}`} />
                            </div>
                        ))}
                    </article>
                </section>

                {/* ۴. پروژه‌ها */}
                <section className={resumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={resumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.titleLine}`} />
                        <div className={resumePageSkeletonComponentStyle.mainProjectDiv}>
                            {[1, 2].map((i) => (
                                <div key={i} className={resumePageSkeletonComponentStyle.projectDiv}>
                                    <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.projectImg}`} />
                                    <div className={resumePageSkeletonComponentStyle.projectInfo}>
                                        <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.line}`} />
                                        <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.line} ${resumePageSkeletonComponentStyle.shortLine}`} />
                                        <div className={resumePageSkeletonComponentStyle.skillsDiv}>
                                            <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.skillChip}`} />
                                            <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.skillChip}`} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>
                </section>

                {/* ۵. یادداشت‌ها / بلاگ */}
                <section className={resumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={resumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.titleLine}`} />
                        {[1, 2].map((i) => (
                            <div key={i} className={resumePageSkeletonComponentStyle.noteDiv}>
                                <div className={resumePageSkeletonComponentStyle.noteHeader}>
                                    <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.noteTitle}`} />
                                    <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.noteButton}`} />
                                </div>
                                <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.line}`} />
                                <div className={`${resumePageSkeletonComponentStyle.shimmer} ${resumePageSkeletonComponentStyle.line} ${resumePageSkeletonComponentStyle.shortLine}`} />
                            </div>
                        ))}
                    </article>
                </section>
            </div>
        </section>
    );
}
