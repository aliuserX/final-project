import TeamDetailsPageStyle from './TeamDetailsPage.module.css';

function TeamDetailsPage() {


    return (
        <div className={TeamDetailsPageStyle['team-details-page-style']}>
            <section className={TeamDetailsPageStyle['team-description-section']}>
                <figure className={TeamDetailsPageStyle['team-image-figure']}>

                </figure>
                <article className={TeamDetailsPageStyle['team-figcaption-article']}>
                    <span>ما تیم پارس کد هستیم</span>
                    <span>ما تیم فرانتذ در حوضه ریعکت هستیم</span>
                </article>
            </section>
            <div className={TeamDetailsPageStyle['team-members-div']}>
                <section className={TeamDetailsPageStyle['team-members-section']}>
                    <article className={TeamDetailsPageStyle['team-member-article']}>
                    </article>
                    <article className={TeamDetailsPageStyle['team-member-article']}>
                    </article>
                    <article className={TeamDetailsPageStyle['team-member-article']}>
                    </article>
                </section>
            </div>
        </div>
    )
}

export default TeamDetailsPage
