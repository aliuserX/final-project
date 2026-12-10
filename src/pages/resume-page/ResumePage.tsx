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
import type { PostModel } from '../../models/post.model';
import ResumePageSkeletonComponent
    from "../../skeleton-components/resume-page-skeleton-component/ResumePageSkeletonComponent.tsx";
import ErrorPageComponent from "../../components/error-page-component/errorPageComponent.tsx";
import NotFoundMemberPageComponent
    from "../../components/not-found-member-page-component/NotFoundMemberPageComponent.tsx";
import {useScrollToHash} from "../../lib/useScrollToHash.ts";


type MemberPost = Pick<
    PostModel,
    'id' | 'slug' | 'title' | 'en_title' | 'summary' | 'en_summary'
>;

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
    const [posts, setPosts] = useState<MemberPost[]>([]);

    useEffect(() => {
        if (!memberSlug) {
            setLoading(false);
            return;
        }

        const getMember = async () => {
            setLoading(true);
            setError(null);
            setMember(null);
            setPosts([]);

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

                const { data: memberPosts, error: postsError } = await supabase
                    .from('posts')
                    .select('id, slug, title, en_title, summary, en_summary')
                    .eq('author_member_id', row.id);

                if (postsError) {
                    setError(postsError.message);
                    setLoading(false);
                    return;
                } else {
                    setPosts(memberPosts ?? []);
                }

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

    useScrollToHash(!loading && !error && !!member);

    if (loading) return <ResumePageSkeletonComponent />;
    if (error) return <ErrorPageComponent />;
    if (!member) return <NotFoundMemberPageComponent />;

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

    const truncateText = (text: string | null | undefined, maxLength = 110) => {
        const value = text ?? '';
        return value.length > maxLength
            ? `${value.slice(0, maxLength)}...`
            : value;
    };

    return (
        <section className={ResumePageComponentStyle.resumeSectionStyle}>
            <div id="profileMember"
                 className={ResumePageComponentStyle.profileMemberDiv}>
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
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 15v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2m-8 1V4m0 12-4-4m4 4 4-4"/>
                    </svg>
                    <span className={`${ResumePageComponentStyle.profileContactButtonText} ${ResumePageComponentStyle.profileContactButtonTextAbsolute}`}>
                        {t('memberSlug.downloadResumeButton')}
                    </span>
                </button>
                <div className={ResumePageComponentStyle.mainProfileContactDiv}>
                    {member.ready_to_collaborate && (
                        <button className={`${ResumePageComponentStyle.profileContactButton} ${ResumePageComponentStyle.readyToCollaborateStyle}`}>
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
                            <span className={`${ResumePageComponentStyle.profileContactButtonText} ${ResumePageComponentStyle.profileContactButtonTextAbsolute}`}>
                                 {t('memberSlug.Collaboration')}
                            </span>
                        </button>
                    )}
                    {member.phone?.trim() && (
                        <button className={ResumePageComponentStyle.profileContactButton}
                                onClick={async () => {
                                    try {
                                        await navigator.clipboard.writeText(member.phone!.trim());
                                    } catch (error) {
                                        console.error('کپی شماره تلفن انجام نشد:', error);
                                    }
                                }}>
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18.427 14.768 17.2 13.542a1.733 1.733 0 0 0-2.45 0l-.613.613a1.732 1.732 0 0 1-2.45 0l-1.838-1.84a1.735 1.735 0 0 1 0-2.452l.612-.613a1.735 1.735 0 0 0 0-2.452L9.237 5.572a1.6 1.6 0 0 0-2.45 0c-3.223 3.2-1.702 6.896 1.519 10.117 3.22 3.221 6.914 4.745 10.12 1.535a1.601 1.601 0 0 0 0-2.456Z" />
                            </svg>
                            <span className={ResumePageComponentStyle.profileContactButtonText}>
                                {member.phone}
                            </span>
                        </button>
                    )}
                    {member.github_url?.trim() && (
                        <a
                            className={ResumePageComponentStyle.profileContactButton}
                            href={/^https?:\/\//i.test(member.github_url.trim())
                                ? member.github_url.trim()
                                : `https://${member.github_url.trim()}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M12.006 2a9.847 9.847 0 0 0-6.484 2.44 10.32 10.32 0 0 0-3.393 6.17 10.48 10.48 0 0 0 1.317 6.955 10.045 10.045 0 0 0 5.4 4.418c.504.095.683-.223.683-.494 0-.245-.01-1.052-.014-1.908-2.78.62-3.366-1.21-3.366-1.21a2.711 2.711 0 0 0-1.11-1.5c-.907-.637.07-.621.07-.621.317.044.62.163.885.346.266.183.487.426.647.71.135.253.318.476.538.655a2.079 2.079 0 0 0 2.37.196c.045-.52.27-1.006.635-1.37-2.219-.259-4.554-1.138-4.554-5.07a4.022 4.022 0 0 1 1.031-2.75 3.77 3.77 0 0 1 .096-2.713s.839-.275 2.749 1.05a9.26 9.26 0 0 1 5.004 0c1.906-1.325 2.74-1.05 2.74-1.05.37.858.406 1.828.101 2.713a4.017 4.017 0 0 1 1.029 2.75c0 3.939-2.339 4.805-4.564 5.058a2.471 2.471 0 0 1 .679 1.897c0 1.372-.012 2.477-.012 2.814 0 .272.18.592.687.492a10.05 10.05 0 0 0 5.388-4.421 10.473 10.473 0 0 0 1.313-6.948 10.32 10.32 0 0 0-3.39-6.165A9.847 9.847 0 0 0 12.007 2Z" clipRule="evenodd"/>
                            </svg>
                            <span className={ResumePageComponentStyle.profileContactButtonText}>
                                {member.github_url}
                            </span>
                        </a>
                    )}
                    {member.instagram?.trim() && (
                        <button className={ResumePageComponentStyle.profileContactButton}>
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24">
                                <path fill="currentColor" fillRule="evenodd" d="M3 8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8Zm5-3a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8Zm7.597 2.214a1 1 0 0 1 1-1h.01a1 1 0 1 1 0 2h-.01a1 1 0 0 1-1-1ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm-5 3a5 5 0 1 1 10 0 5 5 0 0 1-10 0Z" clipRule="evenodd"/>
                            </svg>
                            <span className={ResumePageComponentStyle.profileContactButtonText}>
                                {member.instagram}
                            </span>
                        </button>
                    )}
                    {member.linkedin_url?.trim() && (
                        <button className={ResumePageComponentStyle.profileContactButton}>
                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 24 24">
                                <path fillRule="evenodd" d="M12.51 8.796v1.697a3.738 3.738 0 0 1 3.288-1.684c3.455 0 4.202 2.16 4.202 4.97V19.5h-3.2v-5.072c0-1.21-.244-2.766-2.128-2.766-1.827 0-2.139 1.317-2.139 2.676V19.5h-3.19V8.796h3.168ZM7.2 6.106a1.61 1.61 0 0 1-.988 1.483 1.595 1.595 0 0 1-1.743-.348A1.607 1.607 0 0 1 5.6 4.5a1.601 1.601 0 0 1 1.6 1.606Z" clipRule="evenodd"/>
                                <path d="M7.2 8.809H4V19.5h3.2V8.809Z"/>
                            </svg>
                            <span className={ResumePageComponentStyle.profileContactButtonText}>
                                {member.linkedin_url}
                            </span>
                        </button>
                    )}
                    {member.email?.trim() && (
                        <a
                            className={ResumePageComponentStyle.profileContactButton}
                            href={`mailto:${member.email.trim()}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none"
                                 stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                                 className="lucide lucide-mail preview-icon">
                                <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/>
                                <rect x="2" y="4" width="20" height="16" rx="2"/>
                            </svg>
                            <span className={ResumePageComponentStyle.profileContactButtonText}>
                                {member.email}
                            </span>
                        </a>
                    )}
                </div>
            </div>
            <div className={ResumePageComponentStyle.bioMemberDiv}>
                <section id="aboutMe"
                         className={ResumePageComponentStyle.aboutMeSection}>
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
                <section id="skills"
                         className={ResumePageComponentStyle.aboutMeSection}>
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
                <section id="expriences"
                         className={ResumePageComponentStyle.aboutMeSection}>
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
                <section id="projects"
                         className={ResumePageComponentStyle.aboutMeSection}>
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
                                    {project.slug && (
                                        <Link to={`/projectList/${project.slug}`}
                                            className={ResumePageComponentStyle.openProjectButton}
                                        >
                                            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="none" viewBox="0 0 24 24">
                                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 4h4m0 0v4m0-4-5 5M8 20H4m0 0v-4m0 4 5-5" />
                                            </svg>
                                            {t('memberSlug.projectDetails')}
                                        </Link>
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
                <section id="writings"
                         className={ResumePageComponentStyle.aboutMeSection}>
                    <span className={ResumePageComponentStyle.sectionSpanSvg}>
                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
                          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 11V8a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1Zm0 0v2a4 4 0 0 1-4 4H5m14-6V8a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1Zm0 0v2a4 4 0 0 1-4 4h-1"/>
                        </svg>
                    </span>
                    <article className={ResumePageComponentStyle.aboutMeArticle}>
                        <span>{t('memberSlug.myWritings')}</span>
                        {posts.map((post) => (
                            <div className={ResumePageComponentStyle.noteDiv}
                                 key={post.id}>
                                <div className={ResumePageComponentStyle.headerNoteDiv}>
                                    <span>{language === 'fa' ? post.title : post.en_title}</span>
                                    <Link to={`/blog/${post.slug}`}>
                                        {t('blogPage.moreButtonText')}
                                    </Link>
                                </div>
                                <span>
                                    {truncateText(language === 'fa' ? post.summary : post.en_summary)}
                                </span>
                            </div>
                        ))}
                    </article>
                </section>
            </div>
        </section>
    )
}
