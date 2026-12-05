import MembersSectionComponentStyle from './MembersSectionComponent.module.css'
import {supabase} from "../../lib/supabase.ts";
import {useEffect, useState} from "react";
import type {MemberModel} from "../../models/member.model.ts";
import TopTeamsSkeletonSectionComponent
    from "../../skeleton-components/top-teams-skeleton-section-component/TopTeamsSkeletonSectionComponent.tsx";
export default function MembersSectionComponent() {

    const [members, setMembers] = useState<MemberModel[]>([]);
    // const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const getMembers = async () => {
            const { data, error } = await supabase
                .from("members")
                .select("*");

            if (error) {
                // setError(error.message);
            } else {
                setMembers((data ?? []) as MemberModel[]);
            }
            setLoading(false);
        };
        getMembers();
    }, []);

    return (
        <section className={MembersSectionComponentStyle.memberSection}>
            <div className={MembersSectionComponentStyle.memberSectionTitle}>
                <span>اعضا تیم ما</span>
            </div>
            <div className={MembersSectionComponentStyle.memberSectionTitleMemberDiv}>
                {loading ? (
                    <TopTeamsSkeletonSectionComponent count={3} />
                ) :(
                    members.map((member) => (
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
                            <span>{member.full_name}</span>
                            <span>{member.role}</span>
                        </div>
                    ))
                )}
            </div>
        </section>
    )
}
