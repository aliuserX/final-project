import TeamListPageComponentStyle from './TeamListPage.module.css'
import {useEffect, useState} from "react";
import type {MemberModel} from "../../models/member.model.ts";
import {supabase} from "../../lib/supabase.ts";
import MemberSkeletonComponent
    from "../../skeleton-components/member-skeleton-component/MemberSkeletonComponent.tsx";
import {Link} from "react-router-dom";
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
    usePageMeta(t('nav.members'), 'با اعضای تیم راکت، مهارت‌ها و رزومه هر یک از توسعه‌دهندگان آشنا شوید.');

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
            <h1>{t('nav.members')}</h1>
            <div className={TeamListPageComponentStyle.memberSectionTitleMemberDiv}>
                {loading ? (
                    <MemberSkeletonComponent count={3} />
                ) :(
                    members.map((member) => (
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
                        </div>
                    ))
                )}
            </div>
        </section>
    )
}
