import MobileHeaderComponentStyle from './MobileHeaderComponent.module.css';
import {NavLink} from "react-router-dom";
import {useTranslation} from "../../lib/useTranslation.ts";

export default function MobileHeaderComponent() {
    const t = useTranslation();

    return (
        <nav aria-label={t('nav.primary')} className={MobileHeaderComponentStyle.mobileHeader}>
            <NavLink
                to="/"
                end
                className={({ isActive }) =>
                    `${MobileHeaderComponentStyle.headerButton} ${
                        isActive ? MobileHeaderComponentStyle.activeHeaderButton : ""
                    }`
                }>
                <svg  aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="m4 12 8-8 8 8M6 10.5V19a1 1 0 0 0 1 1h3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3h3a1 1 0 0 0 1-1v-8.5"/>
                </svg>
                <span>{t('nav.home')}</span>
            </NavLink>
            <NavLink
                to="/projectList"
                className={({ isActive }) =>
                    `${MobileHeaderComponentStyle.headerButton} ${
                        isActive ? MobileHeaderComponentStyle.activeHeaderButton : ""
                    }`
                }>
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 16H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v1M9 12H4m8 8V9h8v11h-8Zm0 0H9m8-4a1 1 0 1 0-2 0 1 1 0 0 0 2 0Z"/>
                </svg>
                {t('nav.projects')}
            </NavLink>
            <NavLink
                to="/teamList"
                className={({ isActive }) =>
                    `${MobileHeaderComponentStyle.headerButton} ${
                        isActive ? MobileHeaderComponentStyle.activeHeaderButton : ""
                    }`
                }>
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" d="M4.5 17H4a1 1 0 0 1-1-1 3 3 0 0 1 3-3h1m0-3.05A2.5 2.5 0 1 1 9 5.5M19.5 17h.5a1 1 0 0 0 1-1 3 3 0 0 0-3-3h-1m0-3.05a2.5 2.5 0 1 0-2-4.45m.5 13.5h-7a1 1 0 0 1-1-1 3 3 0 0 1 3-3h3a3 3 0 0 1 3 3 1 1 0 0 1-1 1Zm-1-9.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z"/>
                </svg>
                {t('nav.members')}
            </NavLink>
            <NavLink
                to="/blog"
                className={({ isActive }) =>
                    `${MobileHeaderComponentStyle.headerButton} ${
                        isActive ? MobileHeaderComponentStyle.activeHeaderButton : ""
                    }`
                }>
                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="none" viewBox="0 0 24 24">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M7.556 8.5h8m-8 3.5H12m7.111-7H4.89a.896.896 0 0 0-.629.256.868.868 0 0 0-.26.619v9.25c0 .232.094.455.26.619A.896.896 0 0 0 4.89 16H9l3 4 3-4h4.111a.896.896 0 0 0 .629-.256.868.868 0 0 0 .26-.619v-9.25a.868.868 0 0 0-.26-.619.896.896 0 0 0-.63-.256Z"/>
                </svg>
                {t('nav.blog')}
            </NavLink>
        </nav>
    )
}
