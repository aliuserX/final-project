import HeaderComponentStyle from './HeaderComponent.module.css'
import {Link, NavLink} from "react-router-dom";
import {useLayoutEffect, useState} from "react";
import { useLanguage } from '../../lib/LanguageContext';
import {useTranslation} from "../../lib/useTranslation.ts";

type Theme = 'light' | 'dark';

export default function HeaderComponent() {

    const t = useTranslation();

    const { language, toggleLanguage } = useLanguage();

    const [theme, setTheme] = useState<Theme>(() =>
        localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'
    );

    useLayoutEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('theme', theme);
    }, [theme]);

    function toggleTheme() {
        if (theme === 'light') {
            setTheme('dark');
        } else {
            setTheme('light');
        }
    }

    return (
        <header className={HeaderComponentStyle.siteHeader}>
            <div className={HeaderComponentStyle.mainHeaderDiv}>
                <Link to="/" aria-label="صفحه اصلی تیم راکت">
                    <svg className="w-6 h-6 text-gray-800 dark:text-white" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="35" height="35" fill="#12A593" viewBox="0 0 24 24">
                        <path fillRule="evenodd" d="M20.337 3.664c.213.212.354.486.404.782.294 1.711.657 5.195-.906 6.76-1.77 1.768-8.485 5.517-10.611 6.683a.987.987 0 0 1-1.176-.173l-.882-.88-.877-.884a.988.988 0 0 1-.173-1.177c1.165-2.126 4.913-8.841 6.682-10.611 1.562-1.563 5.046-1.198 6.757-.904.296.05.57.191.782.404ZM5.407 7.576l4-.341-2.69 4.48-2.857-.334a.996.996 0 0 1-.565-1.694l2.112-2.111Zm11.357 7.02-.34 4-2.111 2.113a.996.996 0 0 1-1.69-.565l-.422-2.807 4.563-2.74Zm.84-6.21a1.99 1.99 0 1 1-3.98 0 1.99 1.99 0 0 1 3.98 0Z" clipRule="evenodd"/>
                    </svg>
                    {t('nav.title')}
                </Link>
                <nav aria-label={t('nav.primary')} className={HeaderComponentStyle.headerMenuButtonsDiv}>
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            isActive ? HeaderComponentStyle.activeHeaderActionButton : ""
                        }>
                        {t('nav.home')}
                    </NavLink>
                    <NavLink
                        to="/teamList"
                        className={({ isActive }) =>
                            isActive ? HeaderComponentStyle.activeHeaderActionButton : ""
                        }>
                        {t('nav.members')}
                    </NavLink>
                    <NavLink
                        to="/projectList"
                        className={({ isActive }) =>
                            isActive ? HeaderComponentStyle.activeHeaderActionButton : ""
                        }>
                        {t('nav.projects')}
                    </NavLink>
                    <NavLink
                        to="/blog"
                        className={({ isActive }) =>
                            isActive ? HeaderComponentStyle.activeHeaderActionButton : ""
                        }>
                        {t('nav.blog')}
                    </NavLink>
                </nav>
                <div className={HeaderComponentStyle.headerActionButtonsDiv}>
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={theme === 'light' ? 'فعال‌کردن تم تیره' : 'فعال‌کردن تم روشن'}
                    >
                        {theme === 'light' ? (
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 21a9 9 0 0 1-.5-17.986V3c-.354.966-.5 1.911-.5 3a9 9 0 0 0 9 9c.239 0 .254.018.488 0A9.004 9.004 0 0 1 12 21Z"/>
                            </svg>
                        ) : (
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M11.675 2.015a.998.998 0 0 0-.403.011C6.09 2.4 2 6.722 2 12c0 5.523 4.477 10 10 10 4.356 0 8.058-2.784 9.43-6.667a1 1 0 0 0-1.02-1.33c-.08.006-.105.005-.127.005h-.001l-.028-.002A5.227 5.227 0 0 0 20 14a8 8 0 0 1-8-8c0-.952.121-1.752.404-2.558a.996.996 0 0 0 .096-.428V3a1 1 0 0 0-.825-.985Z" clipRule="evenodd"/>
                            </svg>
                        )}
                    </button>
                    <button type="button" onClick={toggleLanguage}>
                        { language === 'fa' ? 'EN' : 'FA' }
                    </button>
                </div>
            </div>
        </header>
    )
}
