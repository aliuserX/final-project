import NotFoundPageComponentStyle from './NotFoundPageComponent.module.css';
import {useTranslation} from "../../lib/useTranslation.ts";
import {Link} from "react-router-dom";

export default function NotFoundPageComponent() {
    const t = useTranslation();

    return (
        <section className={NotFoundPageComponentStyle.mainSection}>
            <article className={NotFoundPageComponentStyle.mainArticle}>
                <span>404</span>
                <span>{t('NotFoundPage.sorry')}</span>
                <span>{t('NotFoundPage.notFound')}</span>
                <Link to="/" className={NotFoundPageComponentStyle.heroSectionLoginButton}>
                    <svg className="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4"/>
                    </svg>
                    {t('NotFoundPage.backTHome')}
                </Link>
            </article>
        </section>
    )
}
