import ProjectDetailPageComponentStyle from './ProjectDetailPage.module.css'
import {useTranslation} from "../../lib/useTranslation.ts";
import {useLanguage} from "../../lib/LanguageContext.tsx";
import type {ProjectModel} from "../../models/project.model.ts";
import {Link, useParams} from "react-router-dom";
import {useEffect, useState} from "react";
import {supabase} from "../../lib/supabase.ts";
import ProjectDetailPageSkeletonComponent from '../../skeleton-components/project-detail-page-skeleton-component/ProjectDetailPageSkeletonComponent.tsx'
import ErrorPageComponent from "../../components/error-page-component/errorPageComponent.tsx";
import NotFoundProjectPageComponent
    from "../../components/not-found-project-page-component/NotFoundProjectPageComponent.tsx";
import {useScrollToHash} from "../../lib/useScrollToHash.ts";

type ProjectRow = Omit<ProjectModel, 'members' | 'tags'> & {
    project_members: {
        members: NonNullable<ProjectModel['members']>[number] | null;
    }[];
    project_tag_links: {
        project_tags: NonNullable<ProjectModel['tags']>[number] | null;
    }[];
};

export default function ProjectDetailPage() {
    const t = useTranslation();
    const { language } = useLanguage();
    const { projectSlug } = useParams<{ projectSlug: string }>();
    const [project, setProject] = useState<ProjectModel | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const liveSiteUrl = project?.live_site_url?.trim();
    const githubRepoUrl = project?.github_repo_url?.trim();


    useEffect(() => {
        if (!projectSlug) {
            setLoading(false);
            return;
        }

        const getProject = async () => {
            setLoading(true);
            setError(null);

            try {
                const { data, error: supabaseError } = await supabase
                    .from('projects')
                    .select(`
                        *,
                        project_members (members (id, slug, full_name, en_full_name)),
                        project_tag_links (project_tags (id, name, slug, created_at))
                    `)
                    .eq('slug', projectSlug)
                    .maybeSingle();

                if (supabaseError) {
                    console.error('خطا در دریافت پروژه:', supabaseError.message);
                    setError(supabaseError.message);
                    return;
                }

                if (!data) {
                    console.warn('پروژه‌ای با این اسلاگ پیدا نشد:', projectSlug);
                    setProject(null);
                    return;
                }

                const row = data as unknown as ProjectRow;
                const { project_members, project_tag_links, ...projectFields } = row;
                const result: ProjectModel = {
                    ...projectFields,
                    members: project_members.flatMap(({ members }) => members ? [members] : []),
                    tags: project_tag_links.flatMap(({ project_tags }) => project_tags ? [project_tags] : []),
                };

                setProject(result);
            } catch (err: any) {
                console.error('خطای غیرمنتظره:', err);
                setError(err.message || 'خطای غیرمنتظره رخ داد.');
            } finally {
                setLoading(false);
            }
        };

        void getProject();
    }, [projectSlug]);

    useScrollToHash(!loading && !error && !!project);

    if (loading) return <ProjectDetailPageSkeletonComponent />;
    if (error) return <ErrorPageComponent />;
    if (!project) return <NotFoundProjectPageComponent />;

    return (
        <section className={ProjectDetailPageComponentStyle.projectDetailSectionStyle}>
            <article id="creators"
                     className={ProjectDetailPageComponentStyle.creatorsSectionStyle}>
                <span className={ProjectDetailPageComponentStyle.projectTitle}>{t('projectDetail.projectName')} {language === 'fa' ? project?.title : project?.en_title}</span>
                <span className={ProjectDetailPageComponentStyle.creatorsTitles}>{t('projectDetail.toolsUsed')}</span>
                <div className={ProjectDetailPageComponentStyle.creatorsToolsDiv}>
                    {project?.tags?.map((tag) => (
                        <span key={tag.id}>{tag.name}</span>
                    ))}
                </div>
                <span className={ProjectDetailPageComponentStyle.creatorsTitles}>{t('projectDetail.projectCreators')}</span>
                <div className={ProjectDetailPageComponentStyle.creatorsMemberDiv}>
                    {project?.members?.map((member) => (
                        <Link to={`/teamList/${member.slug}`} key={member.id}>
                            {language === 'fa'
                                ? member.full_name
                                : member.en_full_name ?? member.full_name}
                        </Link>
                    ))}
                </div>
                <div className={ProjectDetailPageComponentStyle.projectDetailButtonsDiv}>
                    <a
                        className={`${ProjectDetailPageComponentStyle.projectLiveButton} ${!liveSiteUrl ? ProjectDetailPageComponentStyle.disabledButton : ''}`}
                        href={liveSiteUrl
                            ? liveSiteUrl.startsWith('http') ? liveSiteUrl : `https://${liveSiteUrl}`
                            : undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-disabled={!liveSiteUrl}
                        tabIndex={liveSiteUrl ? undefined : -1}
                    >
                        {t('projectDetail.liveSite')}
                    </a>
                    <a
                        className={`${ProjectDetailPageComponentStyle.projectGitLinkButton} ${!githubRepoUrl ? ProjectDetailPageComponentStyle.disabledButton : ''}`}
                        href={githubRepoUrl || undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-disabled={!githubRepoUrl}
                        tabIndex={githubRepoUrl ? undefined : -1}
                    >
                        {t('projectDetail.GitHubLink')}
                    </a>
                </div>
            </article>
            <article className={ProjectDetailPageComponentStyle.projectDetailArticleStyle}>
                {project?.thumbnail_url && (
                    <img
                        src={supabase.storage
                            .from('projects-image')
                            .getPublicUrl(project.thumbnail_url).data.publicUrl}
                        alt={`تصویر ${language === 'fa' ? project.title : project.en_title}`}
                        loading="lazy"
                    />
                )}
                <div id="problem"
                     className={ProjectDetailPageComponentStyle.projectDetailArticleDivStyle}>
                    <span>{t('projectDetail.mainProblem')}</span>
                    <span>{language === 'fa' ? project?.problem : project?.en_problem}</span>
                </div>
                <div id="solution"
                     className={ProjectDetailPageComponentStyle.projectDetailArticleDivStyle}>
                    <span>{t('projectDetail.ourSolution')}</span>
                    <span>{language === 'fa' ? project?.solution : project?.en_solution}</span>
                </div>
                <div id="learnings"
                     className={ProjectDetailPageComponentStyle.projectDetailArticleDivStyle}>
                    <span>{t('projectDetail.weLearn')}</span>
                    <span>{language === 'fa' ? project?.learnings : project?.en_learnings}</span>
                </div>
            </article>
        </section>
    )
}
