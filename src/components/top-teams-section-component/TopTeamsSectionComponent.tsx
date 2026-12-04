import topTeamsSectionComponentStyle from './TopTeamsSectionComponent.module.css'
import {Link} from "react-router-dom";
import {useEffect, useState} from "react";
import {supabase} from "../../lib/supabase.ts";
import type {TeamsModel} from "../../models/teams.model.ts";
import TopTeamsSkeletonSectionComponent
    from "../../skeleton-components/top-teams-skeleton-section-component/TopTeamsSkeletonSectionComponent.tsx";


function TopTeamsSectionComponent() {
    const [teams, setTeams] = useState<TeamsModel[]>([]);
    // const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        const getTeams = async () => {
            const { data, error } = await supabase
                .from("teams")
                .select("*");

            if (error) {
                // setError(error.message);
            } else {
                setTeams((data ?? []) as TeamsModel[]);
            }
            setLoading(false);
        };
        getTeams();
    }, []);

    return (
        <section className={topTeamsSectionComponentStyle.topTeamSection}>
            <div className={topTeamsSectionComponentStyle.topTeamSectionHeader}>
                <span>تیم های برتر</span>
                <span>
                    همه تیم ها
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                      <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12l4-4m-4 4 4 4"/>
                    </svg>
                </span>
            </div>
            <div className={topTeamsSectionComponentStyle.topTeamArticleList}>
                {loading ? (
                    <TopTeamsSkeletonSectionComponent count={4} />
                ) : (
                    teams.map((team) => (
                        <article className={topTeamsSectionComponentStyle.topTeamArticle}
                                 key={team.id}>
                            <div className={topTeamsSectionComponentStyle.topTeamArticleImage}>
                                {team.logo_path ? (
                                    <img src={supabase.storage.from('team-logos').getPublicUrl(team.logo_path).data.publicUrl} alt="عکس تیم"/>
                                ) : (
                                    <span>تصویری وجود ندارد</span>
                                )}
                            </div>
                            <div className={topTeamsSectionComponentStyle.topTeamArticleInformation}>
                                <span>{team.name}</span>
                                <span>{team.description}</span>
                                <Link to={`/team-details/${team.id}`} className={topTeamsSectionComponentStyle.topTeamArticleButton}>
                                    مشاهده تیم
                                </Link>
                            </div>
                        </article>
                    ))
                )}
            </div>
        </section>
    )
}

export default TopTeamsSectionComponent
