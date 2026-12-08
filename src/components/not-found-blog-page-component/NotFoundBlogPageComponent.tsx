import NotFoundBlogPageComponentStyle from './NotFoundBlogPageComponent.module.css';
import {useTranslation} from "../../lib/useTranslation.ts";
import {Link} from "react-router-dom";

export default function NotFoundBlogPageComponent() {
    const t = useTranslation();

    return (
        <section className={NotFoundBlogPageComponentStyle.mainSection}>
            <article className={NotFoundBlogPageComponentStyle.mainArticle}>
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="80" height="80" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M7.556 8.5h8m-8 3.5H12m7.111-7H4.89a.896.896 0 0 0-.629.256.868.868 0 0 0-.26.619v9.25c0 .232.094.455.26.619A.896.896 0 0 0 4.89 16H9l3 4 3-4h4.111a.896.896 0 0 0 .629-.256.868.868 0 0 0 .26-.619v-9.25a.868.868 0 0 0-.26-.619.896.896 0 0 0-.63-.256Z"/>
                </svg>
                <span>{t('NotFoundPage.sorry')}</span>
                <span>{t('NotFoundPage.blogNotFound')}</span>
                <Link to="/blog"
                      className={NotFoundBlogPageComponentStyle.heroSectionLoginButton}>
                    <svg className="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4"/>
                    </svg>
                    {t('NotFoundPage.BackToBlogList')}
                </Link>
            </article>
        </section>
    )
}
