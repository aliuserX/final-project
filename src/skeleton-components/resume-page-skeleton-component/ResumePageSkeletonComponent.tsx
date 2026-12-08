import ResumePageSkeletonComponentStyle from './ResumePageSkeletonComponent.module.css';

export default function ResumePageSkeletonComponent() {
    return (
        <section className={ResumePageSkeletonComponentStyle.resumeSectionStyle} aria-busy="true">
            {/* ستون پروفایل سمت چپ/راست */}
            <div className={ResumePageSkeletonComponentStyle.profileMemberDiv}>
                <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.avatar}`} />
                <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.name}`} />
                <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.button}`} />

                <div className={ResumePageSkeletonComponentStyle.contactsContainer}>
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.contactBtn}`} />
                    ))}
                </div>
            </div>

            {/* بدنه و بخش‌های محتوایی */}
            <div className={ResumePageSkeletonComponentStyle.bioMemberDiv}>
                {/* ۱. درباره من */}
                <section className={ResumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={ResumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.titleLine}`} />
                        <div className={ResumePageSkeletonComponentStyle.textLines}>
                            <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.line}`} />
                            <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.line}`} />
                            <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.line} ${ResumePageSkeletonComponentStyle.shortLine}`} />
                        </div>
                    </article>
                </section>

                {/* ۲. مهارت‌ها */}
                <section className={ResumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={ResumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.titleLine}`} />
                        <div className={ResumePageSkeletonComponentStyle.skillsDiv}>
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.skillChip}`} />
                            ))}
                        </div>
                    </article>
                </section>

                {/* ۳. دوره‌ها و سوابق */}
                <section className={ResumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={ResumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.titleLine}`} />
                        {[1, 2].map((i) => (
                            <div key={i} className={ResumePageSkeletonComponentStyle.coursesDiv}>
                                <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.coursesImg}`} />
                                <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.coursesTitle}`} />
                            </div>
                        ))}
                    </article>
                </section>

                {/* ۴. پروژه‌ها */}
                <section className={ResumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={ResumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.titleLine}`} />
                        <div className={ResumePageSkeletonComponentStyle.mainProjectDiv}>
                            {[1, 2].map((i) => (
                                <div key={i} className={ResumePageSkeletonComponentStyle.projectDiv}>
                                    <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.projectImg}`} />
                                    <div className={ResumePageSkeletonComponentStyle.projectInfo}>
                                        <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.line}`} />
                                        <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.line} ${ResumePageSkeletonComponentStyle.shortLine}`} />
                                        <div className={ResumePageSkeletonComponentStyle.skillsDiv}>
                                            <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.skillChip}`} />
                                            <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.skillChip}`} />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>
                </section>

                {/* ۵. یادداشت‌ها / بلاگ */}
                <section className={ResumePageSkeletonComponentStyle.aboutMeSection}>
                    <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.sectionSpanSvg}`} />
                    <article className={ResumePageSkeletonComponentStyle.aboutMeArticle}>
                        <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.titleLine}`} />
                        {[1, 2].map((i) => (
                            <div key={i} className={ResumePageSkeletonComponentStyle.noteDiv}>
                                <div className={ResumePageSkeletonComponentStyle.noteHeader}>
                                    <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.noteTitle}`} />
                                    <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.noteButton}`} />
                                </div>
                                <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.line}`} />
                                <div className={`${ResumePageSkeletonComponentStyle.shimmer} ${ResumePageSkeletonComponentStyle.line} ${ResumePageSkeletonComponentStyle.shortLine}`} />
                            </div>
                        ))}
                    </article>
                </section>
            </div>
        </section>
    );
}
