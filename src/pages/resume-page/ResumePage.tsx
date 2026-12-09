import ResumePageComponentStyle from './ResumePage.module.css'
import {supabase} from "../../lib/supabase.ts";
import {Link, useParams} from "react-router-dom";
import type {MemberModel} from "../../models/member.model.ts";
import {useEffect, useState} from "react";
import {useTranslation} from "../../lib/useTranslation.ts";
import type {ProjectModel} from "../../models/project.model.ts";
import type {ProjectTagModel} from "../../models/projectTag.model.ts";
import {useLanguage} from "../../lib/LanguageContext.tsx";
import {usePageMeta} from "../../lib/usePageMeta.ts";
type ProjectRow = Omit<ProjectModel, "members" | "tags"> & {
    project_members: {
        members: Pick<MemberModel, "id" | "slug" | "full_name" | "en_full_name"> | null;
    }[];
    project_tag_links: {
        project_tags: ProjectTagModel | null;
    }[];
};

type MemberRow = MemberModel & {
    project_members: { projects: ProjectRow | null }[];
};

export default function ResumePage() {
    const { memberSlug } = useParams<{ memberSlug: string }>();
    const [member, setMember] = useState<MemberModel | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const t = useTranslation();
    const { language } = useLanguage();
    usePageMeta(
        member ? (language === 'fa' ? member.full_name : member.en_full_name) : 'رزومه اعضا',
        member
            ? (language === 'fa' ? member.bio : member.en_bio) ?? (language === 'fa' ? `رزومه، مهارت‌ها و نمونه‌کارهای ${member.full_name}.` : `Resume, skills, and portfolio of ${member.en_full_name}.`)
            : (language === 'fa' ? 'رزومه و نمونه‌کارهای اعضای تیم راکت.' : 'Resumes and portfolios of the Rocket Team members.'),
        {
        type: 'profile',
        structuredData: member ? {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: language === 'fa' ? member.full_name : member.en_full_name,
            jobTitle: language === 'fa' ? member.role : member.en_role,
            description: language === 'fa' ? member.bio : member.en_bio,
            image: supabase.storage.from('memberImages').getPublicUrl(member.avatar_url).data.publicUrl,
            url: `${window.location.origin}/teamList/${member.slug}`,
            sameAs: [member.github_url, member.linkedin_url].filter(Boolean),
        } : undefined,
        }
    );

    useEffect(() => {
        if (!memberSlug) {
            setLoading(false);
            return;
        }

        const getMember = async () => {
            setLoading(true);
            setError(null);
            setMember(null);

            const { data, error } = await supabase
                .from("members")
                .select(`
                    *,
                    member_skills (skills (id, name, slug)),
                    member_experiences (
                        id, member_id, title , en_title, description,
                        start_date, end_date, sort_order, experience_image
                    ),
                    project_members (
                        projects (
                            *,
                            project_members (members (id, slug, full_name , en_full_name)),
                            project_tag_links (project_tags (*))
                        )
                    )
                `)
                .eq("slug", memberSlug)
                .maybeSingle();

            if (error){
                setError(error.message);
            } else if (data) {
                const row = data as MemberRow;

                const projects: ProjectModel[] = row.project_members.flatMap(({ projects: project }) => {
                    if (!project) return [];

                    const { project_members, project_tag_links, ...projectFields } = project;

                    return [{
                        ...projectFields,
                        members: project_members.flatMap(({ members }) =>
                            members ? [members] : []
                        ),
                        tags: project_tag_links.flatMap(({ project_tags }) =>
                            project_tags ? [project_tags] : []
                        ),
                    }];
                });
                setMember({ ...row, projects });
            } else {
                setMember(null);
            }

            setLoading(false);
        };

        getMember();
    }, [memberSlug]);

    if (loading) return <p>در حال بارگذاری...</p>;
    if (error) return <p>خطا: {error}</p>;
    if (!member) return <p>عضو پیدا نشد.</p>;

    const handleDownloadResume = async () => {
        if (!member?.resume_pdf_url) return;

        const fileName = member.resume_pdf_url;
        const { data, error } = await supabase.storage
            .from("members-resume")
            .download(fileName);

        if (error) {
            alert(`دانلود رزومه ناموفق بود: ${error.message}`);
            return;
        }

        const url = URL.createObjectURL(data);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    return (
        <section className={ResumePageComponentStyle.resumeSectionStyle}>
            <div className={ResumePageComponentStyle.profileMemberDiv}>
                <img
                    src={supabase.storage
                        .from("memberImages")
                        .getPublicUrl(member.avatar_url).data.publicUrl}
                    alt={`تصویر ${member.full_name}`}
                    loading="lazy"
                />
                <h1>{language === 'fa' ? member.full_name : member.en_full_name}</h1>
                <button className={ResumePageComponentStyle.resumeButton}
                        type="button"
                        onClick={handleDownloadResume}
                        disabled={!member?.resume_pdf_url}>
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 15v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2m-8 1V4m0 12-4-4m4 4 4-4"/>
                    </svg>
                    {t('memberSlug.downloadResumeButton')}
                </button>
            </div>
            <div className={ResumePageComponentStyle.bioMemberDiv}>
                <section className={ResumePageComponentStyle.aboutMeSection}>
                    <span className={ResumePageComponentStyle.sectionSpanSvg}>
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                          <path fillRule="evenodd" d="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-2 9a4 4 0 0 0-4 4v1a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1a4 4 0 0 0-4-4h-4Z" clipRule="evenodd"/>
                        </svg>
                    </span>
                    <article className={ResumePageComponentStyle.aboutMeArticle}>
                        <span>{t('memberSlug.aboutMe')}</span>
                        <span>{language === 'fa' ? member.bio : member.en_bio}</span>
                    </article>
                </section>
                <section className={ResumePageComponentStyle.aboutMeSection}>
                    <span className={ResumePageComponentStyle.sectionSpanSvg}>
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m8 8-4 4 4 4m8 0 4-4-4-4m-2-3-4 14"/>
                        </svg>
                    </span>
                    <article className={ResumePageComponentStyle.aboutMeArticle}>
                        <span>{t('memberSlug.Skills')}</span>
                        <div className={ResumePageComponentStyle.skillsDiv}>
                            {member.member_skills?.map((item) =>
                                item.skills ? (
                                    <span key={item.skills.id}>{item.skills.name}</span>
                                ) : null
                            )}
                        </div>
                    </article>
                </section>
                <section className={ResumePageComponentStyle.aboutMeSection}>
                    <span className={ResumePageComponentStyle.sectionSpanSvg}>
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.78552 9.5 12.7855 14l9-4.5-9-4.5-8.99998 4.5Zm0 0V17m3-6v6.2222c0 .3483 2 1.7778 5.99998 1.7778 4 0 6-1.3738 6-1.7778V11"/>
                        </svg>
                    </span>
                    <article className={ResumePageComponentStyle.aboutMeArticle}>
                        <span>{t('memberSlug.experienceAndEducation')}</span>
                        {member.member_experiences?.map((experience) => (
                            <div
                                key={experience.id}
                                className={ResumePageComponentStyle.coursesDiv}
                            >
                                {experience.experience_image && (
                                    <img
                                        src={supabase.storage
                                            .from("expriences-image")
                                            .getPublicUrl(experience.experience_image).data.publicUrl}
                                        alt={`تصویر ${experience.title}`}
                                        loading="lazy"
                                    />
                                )}
                                <span>{language === 'fa' ? experience.title : experience.en_title}</span>
                            </div>
                        ))}
                    </article>
                </section>
                <section className={ResumePageComponentStyle.aboutMeSection}>
                    <span className={ResumePageComponentStyle.sectionSpanSvg}>
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 16H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v1M9 12H4m8 8V9h8v11h-8Zm0 0H9m8-4a1 1 0 1 0-2 0 1 1 0 0 0 2 0Z"/>
                        </svg>
                    </span>
                    <article className={ResumePageComponentStyle.aboutMeArticle}>
                        <span>{t('memberSlug.portfolioPieces')}</span>
                        <div className={ResumePageComponentStyle.mainProjectDiv}>
                            {member.projects?.map((project) => (
                                <div key={project.id} className={ResumePageComponentStyle.projectDiv}>
                                    {project.live_site_url && (
                                        <a
                                            className={ResumePageComponentStyle.openProjectButton}
                                            href={project.live_site_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" viewBox="0 0 24 24">
                                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 4h4m0 0v4m0-4-5 5M8 20H4m0 0v-4m0 4 5-5" />
                                            </svg>
                                            {t('memberSlug.projectDetails')}
                                        </a>
                                    )}
                                    {project.thumbnail_url && (
                                        <img
                                            src={supabase.storage
                                                .from("projects-image")
                                                .getPublicUrl(project.thumbnail_url).data.publicUrl}
                                            alt={`تصویر ${project.title}`}
                                            loading="lazy"
                                        />
                                    )}
                                    <div className={ResumePageComponentStyle.projectInformationDiv}>
                                        <span>{t('memberSlug.projectName')} {language === 'fa' ? project.title : project.en_title}</span>
                                        <span>{t('memberSlug.projectCreators')}</span>
                                        <div className={ResumePageComponentStyle.projectCreators}>
                                            {project.members?.map((creator) => (
                                                <Link to={`/teamList/${creator.slug}`} key={creator.id}>{language === 'fa' ? creator.full_name : creator.en_full_name}</Link>
                                            ))}
                                        </div>
                                        <span>{t('memberSlug.toolsUsed')}</span>
                                        <div className={ResumePageComponentStyle.skillsDiv}>
                                            {project.tags?.map((tag) => (
                                                <span key={tag.id}>{tag.name}</span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>
                </section>
                <section className={ResumePageComponentStyle.aboutMeSection}>
                    <span className={ResumePageComponentStyle.sectionSpanSvg}>
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 11V8a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1Zm0 0v2a4 4 0 0 1-4 4H5m14-6V8a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1Zm0 0v2a4 4 0 0 1-4 4h-1"/>
                        </svg>
                    </span>
                    <article className={ResumePageComponentStyle.aboutMeArticle}>
                        <span>{t('memberSlug.myWritings')}</span>
                    </article>
                </section>
            </div>
        </section>
    )
}
