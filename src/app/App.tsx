import {Outlet} from "react-router-dom";
import AppStyle from './App.module.css'
import HeaderComponent from "../components/header-component/HeaderComponent.tsx";
import FooterComponent from "../components/footer-component/FooterComponent.tsx";
import MobileHeaderComponent from "../components/mobile-header-component/MobileHeaderComponent.tsx";
import CommandPalette from "../components/command-palette-component/CommandPalette";


export default function App() {
    return (
        <>
            <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
            <HeaderComponent />
            <MobileHeaderComponent />

            <main id="main-content" className={AppStyle['main']}>
                <Outlet />
            </main>

            <FooterComponent />
            <CommandPalette />
        </>
    )
}
