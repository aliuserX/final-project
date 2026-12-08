import NotFoundProjectPageComponentStyle from './NotFoundProjectPageComponent.module.css';
import {useTranslation} from "../../lib/useTranslation.ts";
import {Link} from "react-router-dom";

export default function NotFoundProjectPageComponent() {
    const t = useTranslation();

    return (
        <section className={NotFoundProjectPageComponentStyle.mainSection}>
            <article className={NotFoundProjectPageComponentStyle.mainArticle}>
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="80" height="80" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 16H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v1M9 12H4m8 8V9h8v11h-8Zm0 0H9m8-4a1 1 0 1 0-2 0 1 1 0 0 0 2 0Z"/>
                </svg>
                <span>{t('NotFoundPage.sorry')}</span>
                <span>{t('NotFoundPage.projectNotFound')}</span>
                <Link to="/projectList"
                      className={NotFoundProjectPageComponentStyle.heroSectionLoginButton}>
                    <svg className="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9h13a5 5 0 0 1 0 10H7M3 9l4-4M3 9l4 4"/>
                    </svg>
                    {t('NotFoundPage.BackToProjectList')}
                </Link>
            </article>
        </section>
    )
}
