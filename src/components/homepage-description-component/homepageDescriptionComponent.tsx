import HomepageDescriptionComponentStyle from './homepageDescriptionComponent.module.css'
import {useTranslation} from "../../lib/useTranslation.ts";


export default function HomepageDescriptionComponent() {
    const t = useTranslation();

    return (
        <section id="HomepageDescription"
                 className={HomepageDescriptionComponentStyle.HomepageDescriptionComponentStyle}>
            <h2>{t('homepageDescription.text1')}</h2>
            <p>{t('homepageDescription.text2')}</p>
            <p>{t('homepageDescription.text3')}</p>
            <p>{t('homepageDescription.text4')}</p>
            <p>{t('homepageDescription.text5')}</p>
        </section>
    )
}
