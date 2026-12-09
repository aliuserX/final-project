import TeamListPageComponentStyle from './TeamListPage.module.css'
import {useEffect, useState} from "react";
import type {MemberModel} from "../../models/member.model.ts";
import {supabase} from "../../lib/supabase.ts";
import MemberSkeletonComponent
    from "../../skeleton-components/member-skeleton-component/MemberSkeletonComponent.tsx";
import {Link , useSearchParams} from "react-router-dom";
import {useTranslation} from "../../lib/useTranslation.ts";
import {useLanguage} from "../../lib/LanguageContext.tsx";
import {usePageMeta} from "../../lib/usePageMeta.ts";
import ErrorPageComponent from "../../components/error-page-component/errorPageComponent.tsx";


export default function TeamListPage() {
    const [members, setMembers] = useState<MemberModel[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const t = useTranslation();
    const { language } = useLanguage();
    const [searchParams, setSearchParams] = useSearchParams();
    const readyOnly = searchParams.get('ready') === 'true';

    const toggleReadyFilter = () => {
        const nextParams = new URLSearchParams(searchParams);
        if (readyOnly) nextParams.delete('ready');
        else nextParams.set('ready', 'true');
        setSearchParams(nextParams);
    };

    const visibleMembers = readyOnly
        ? members.filter((member) => member.ready_to_collaborate === true)
        : members;

    usePageMeta(t('nav.members'), language === 'fa'
        ? 'با اعضای تیم راکت، مهارت‌ها و رزومهٔ هر یک از توسعه‌دهندگان آشنا شوید.'
        : 'Meet the Rocket Team members, explore their skills, and view their developer resumes.');

    useEffect(() => {
        const getMembers = async () => {
            const { data, error } = await supabase
                .from("members")
                .select("* , member_skills (skills (id, name, slug))");

            setLoading(false);
            if (error) {
                setError(error.message);
                return;
            } else {
                setMembers((data ?? []) as MemberModel[]);
            }
        };
        getMembers();
    }, []);

    if (error) return <ErrorPageComponent />;

    return (
        <section className={TeamListPageComponentStyle.memberSection}>
            <aside className={TeamListPageComponentStyle.mainSearchDiv}>
                <span className={TeamListPageComponentStyle.searchTitles}>{t('searchPanel.readyToCollaborate')}</span>
                <div className={TeamListPageComponentStyle.filterElementDiv}>
                    <input
                        id="ready-to-collaborate"
                        type="checkbox"
                        checked={readyOnly}
                        onChange={toggleReadyFilter}
                    />
                    <label htmlFor="ready-to-collaborate">
                        {t('memberSlug.Collaboration')}
                    </label>
                </div>
            </aside>
            <div className={TeamListPageComponentStyle.memberSectionTitleMemberDiv}>
                {loading ? (
                    <MemberSkeletonComponent count={3} />
                ) :(
                    visibleMembers.map((member) => (
                        <div className={TeamListPageComponentStyle.memberDiv}
                             key={member.id}>
                            <div>
                                <img
                                    src={supabase.storage
                                        .from("memberImages")
                                        .getPublicUrl(member.avatar_url).data.publicUrl}
                                    alt={`تصویر ${member.full_name}`}
                                    loading="lazy"
                                />
                            </div>
                            <span>{language === 'fa' ? member.full_name : member.en_full_name}</span>
                            <span>{language === 'fa' ? member.role : member.en_role}</span>
                            <div className={TeamListPageComponentStyle.skillsDiv}>
                                {member.member_skills?.map((item) =>
                                    item.skills ? (
                                        <span key={item.skills.id}>{item.skills.name}</span>
                                    ) : null
                                )}
                            </div>
                            <Link to={`/teamList/${member.slug}`}
                                  className={TeamListPageComponentStyle.resumeButton}>
                                {t('memberList.resumeButton')}
                            </Link>
                            {member.ready_to_collaborate && (
                                <button className={`${TeamListPageComponentStyle.profileContactButton} ${TeamListPageComponentStyle.readyToCollaborateStyle}`}>
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="28"
                                        height="28"
                                        viewBox="0 0 48 48"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                        strokeWidth="3">
                                        <path d="m34.1272,23.7684c6.5203-5.0844,10.4422-10.1258,9.1158-12.107-1.5885-2.3726-10.1026.5421-19.0168,6.5103-8.9142,5.9682-14.8529,12.7297-13.2644,15.1023,1.1434,1.7078,5.8751.6762,11.7615-2.2619" />
                                        <path d="m12.2706,28.7992c-5.0608,2.2347-8.1783,4.666-7.7275,6.3898.6966,2.6639,9.6515,2.6292,20.0013-.0775,10.3497-2.7067,18.1751-7.0603,17.4785-9.7242-.3823-1.4617-3.2511-2.1109-7.4726-1.952" />
                                    </svg>
                                    <span className={`${TeamListPageComponentStyle.profileContactButtonText} ${TeamListPageComponentStyle.profileContactButtonTextAbsolute}`}>
                                         {t('memberSlug.Collaboration')}
                                    </span>
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </section>
    )
}
