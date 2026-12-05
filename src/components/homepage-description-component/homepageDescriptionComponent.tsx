import HomepageDescriptionComponentStyle from './homepageDescriptionComponent.module.css'
import {useTranslation} from "../../lib/useTranslation.ts";


export default function HomepageDescriptionComponent() {
    const t = useTranslation();

    return (
        <section className={HomepageDescriptionComponentStyle.HomepageDescriptionComponentStyle}>
            <span>{t('homepageDescription.text1')}</span>
            <span>{t('homepageDescription.text2')}</span>
            <span>{t('homepageDescription.text3')}</span>
            <span>{t('homepageDescription.text4')}</span>
            <span>{t('homepageDescription.text5')}</span>
        </section>
    )
}
