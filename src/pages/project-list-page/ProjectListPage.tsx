import ProjectListPageComponentStyle from './ProjectListPage.module.css'
import {supabase} from "../../lib/supabase.ts";
import {Link} from "react-router-dom";
import {useTranslation} from "../../lib/useTranslation.ts";
import {useLanguage} from "../../lib/LanguageContext.tsx";
import {useEffect, useState} from "react";
import type {ProjectModel} from "../../models/project.model.ts";
import type {ProjectTagModel} from "../../models/projectTag.model.ts";
import type {MemberModel} from "../../models/member.model.ts";

type MemberOption = Pick<MemberModel, 'id' | 'full_name' | 'en_full_name'>;

export default function ProjectListPage() {
    const t = useTranslation();
    const { language } = useLanguage();
    const [projects, setProjects] = useState<ProjectModel[]>([]);
    const [projectTags, setProjectTags] = useState<ProjectTagModel[]>([]);
    const [members, setMembers] = useState<MemberOption[]>([]);

    useEffect(() => {
        const getProjects = async () => {
            const { data, error } = await supabase
                .from('projects')
                .select(`
                *,
                project_members (members (id, slug, full_name, en_full_name)),
                project_tag_links (project_tags (id, name, slug, created_at))
            `);

            if (error) {
                console.error(error.message);
                return;
            }

            setProjects((data ?? []).map(({ project_members, project_tag_links, ...project }) => ({
                ...project,
                members: project_members.flatMap(
                    ({ members }: { members: NonNullable<ProjectModel['members']> }) => members ?? []
                ),
                tags: project_tag_links.flatMap(
                    ({ project_tags }: { project_tags: NonNullable<ProjectModel['tags']> }) => project_tags ?? []
                ),
            })));
        };

        void getProjects();
    }, []);

    useEffect(() => {
        const getProjectTags = async () => {
            const { data, error } = await supabase
                .from('project_tags')
                .select('id, name, slug, created_at');

            if (error) {
                console.error(error.message);
                return;
            }

            setProjectTags(data ?? []);
        };

        void getProjectTags();
    }, []);

    useEffect(() => {
        const getMembers = async () => {
            const { data, error } = await supabase
                .from('members')
                .select('id, full_name, en_full_name');

            if (error) {
                console.error(error.message);
                return;
            }

            setMembers(data ?? []);
        };

        void getMembers();
    }, []);

    return (
        <section className={ProjectListPageComponentStyle.projectListSectionStyle}>
            <aside className={ProjectListPageComponentStyle.mainSearchDiv}>
                <span className={ProjectListPageComponentStyle.searchTitles}>{t('searchPanel.search')}</span>
                <div className={ProjectListPageComponentStyle.searchDiv}>
                    <input className={ProjectListPageComponentStyle.inputDiv}
                           placeholder={language === 'fa' ? 'جستجو بر اساس عنوان' : 'Search by title'}/>
                    <svg className={ProjectListPageComponentStyle.searchIcon} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="3" d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"/>
                    </svg>
                </div>
                <span className={ProjectListPageComponentStyle.searchTitles}>{t('searchPanel.filterByMemberName')}</span>
                {members.map((member) => (
                    <div key={member.id} className={ProjectListPageComponentStyle.filterElementDiv}>
                        <input type="checkbox" id={`member-${member.id}`} />
                        <label htmlFor={`member-${member.id}`}>
                            {language === 'fa' ? member.full_name : member.en_full_name}
                        </label>
                    </div>
                ))}
                <span className={ProjectListPageComponentStyle.searchTitles}>{t('searchPanel.filterByTool')}</span>
                {projectTags.map((tag) => (
                    <div key={tag.id} className={ProjectListPageComponentStyle.filterElementDiv}>
                        <input type="checkbox" id={`tag-${tag.id}`} />
                        <label htmlFor={`tag-${tag.id}`}>{tag.name}</label>
                    </div>
                ))}
            </aside>
            <article className={ProjectListPageComponentStyle.mainProjectListDiv}>
                <span>{t('projectList.projectListTitle')}</span>
                <div className={ProjectListPageComponentStyle.mainProjectDiv}>
                    {projects?.map((project) => (
                        <div key={project.id} className={ProjectListPageComponentStyle.projectDiv}>
                            {project.live_site_url && (
                                <a
                                    className={ProjectListPageComponentStyle.openProjectButton}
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
                            <div className={ProjectListPageComponentStyle.projectInformationDiv}>
                                <span>{t('memberSlug.projectName')} {language === 'fa' ? project.title : project.en_title}</span>
                                <span>{t('memberSlug.projectCreators')}</span>
                                <div className={ProjectListPageComponentStyle.projectCreators}>
                                    {project.members?.map((creator) => (
                                        <Link to={`/teamList/${creator.slug}`} key={creator.id}>{language === 'fa' ? creator.full_name : creator.en_full_name}</Link>
                                    ))}
                                </div>
                                <span>{t('memberSlug.toolsUsed')}</span>
                                <div className={ProjectListPageComponentStyle.skillsDiv}>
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
    )
}
