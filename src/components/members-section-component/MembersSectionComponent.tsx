import MembersSectionComponentStyle from './MembersSectionComponent.module.css'
import {supabase} from "../../lib/supabase.ts";
import {useEffect, useState} from "react";
import type {MemberModel} from "../../models/member.model.ts";
import MemberSkeletonComponent
    from "../../skeleton-components/member-skeleton-component/MemberSkeletonComponent.tsx";
import {useTranslation} from "../../lib/useTranslation.ts";
import {useLanguage} from "../../lib/LanguageContext.tsx";
import {Link} from "react-router-dom";
import {useScrollToHash} from "../../lib/useScrollToHash.ts";
export default function MembersSectionComponent() {

    const [members, setMembers] = useState<MemberModel[]>([]);
    const [loading, setLoading] = useState(true);
    const t = useTranslation();
    const { language } = useLanguage();

    useEffect(() => {
        const getMembers = async () => {
            const { data, error } = await supabase
                .from("members")
                .select("*");

            if (error) {
            } else {
                setMembers((data ?? []) as MemberModel[]);
            }
            setLoading(false);
        };
        getMembers();
    }, []);

    useScrollToHash(!loading);

    return (
        <section className={MembersSectionComponentStyle.memberSection}>
            <div className={MembersSectionComponentStyle.memberSectionTitle}>
                <span>{t('homepageMemberListTitle.title')}</span>
            </div>
            {loading ? (
                <div className={MembersSectionComponentStyle.memberSectionTitleMemberDiv}>
                    <MemberSkeletonComponent count={3} />
                </div>
            ) : (
                <div id="members"
                     className={MembersSectionComponentStyle.memberSectionTitleMemberDiv}>
                    {members.map((member) => (
                        <div className={MembersSectionComponentStyle.memberDiv}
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
                            <Link to={`/teamList/${member.slug}`}
                                  className={MembersSectionComponentStyle.resumeButton}>
                                {t('memberList.resumeButton')}
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}
