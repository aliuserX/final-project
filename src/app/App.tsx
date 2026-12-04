import {Outlet} from "react-router-dom";
import AppStyle from './App.module.css'
import HeaderComponent from "../components/header-component/HeaderComponent.tsx";
import FooterComponent from "../components/footer-component/FooterComponent.tsx";
import MobileHeaderComponent from "../components/mobile-header-component/MobileHeaderComponent.tsx";

export default function App() {
    return (
        <>
            <HeaderComponent />
            <MobileHeaderComponent />
            <main className={AppStyle['main']}>
                <Outlet />
            </main>

            <FooterComponent />
        </>
    )
}