import BlogDetailSkeletonPageComponentStyles from './BlogDetailSkeletonPageComponent.module.css';

export default function BlogDetailSkeletonPageComponent() {
    return (
        <article className={BlogDetailSkeletonPageComponentStyles.skeletonArticlePage} aria-hidden="true">
            {/* بخش هدر مقاله */}
            <header className={BlogDetailSkeletonPageComponentStyles.skeletonHeader}>
                {/* عنوان h1 */}
                <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonTitle} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                {/* خلاصه مقاله */}
                <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonSummary} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                {/* نویسنده و تاریخ */}
                <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonMeta} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
            </header>

            {/* بخش بدنه و پاراگراف‌ها */}
            <div className={BlogDetailSkeletonPageComponentStyles.skeletonBody}>
                {/* پاراگراف اول */}
                <div className={BlogDetailSkeletonPageComponentStyles.skeletonParagraph}>
                    <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonLine} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                    <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonLine} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                    <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonLineShort} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                </div>
                {/* پاراگراف دوم */}
                <div className={BlogDetailSkeletonPageComponentStyles.skeletonParagraph}>
                    <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonLine} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                    <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonLine} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                    <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonLineShort} ${BlogDetailSkeletonPageComponentStyles.bone}`} style={{ width: '80%' }} />
                </div>
            </div>

            {/* برچسب‌های نوشته */}
            <ul className={BlogDetailSkeletonPageComponentStyles.skeletonTags}>
                <li className={`${BlogDetailSkeletonPageComponentStyles.skeletonTag} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                <li className={`${BlogDetailSkeletonPageComponentStyles.skeletonTag} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
                <li className={`${BlogDetailSkeletonPageComponentStyles.skeletonTag} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
            </ul>

            {/* لینک بازگشت به نوشته‌ها */}
            <div className={`${BlogDetailSkeletonPageComponentStyles.skeletonBackButton} ${BlogDetailSkeletonPageComponentStyles.bone}`} />
        </article>
    );
}
