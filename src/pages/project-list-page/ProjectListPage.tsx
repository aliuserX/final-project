import ProjectListPageComponentStyle from './ProjectListPage.module.css'
import {supabase} from "../../lib/supabase.ts";
import {Link , useSearchParams} from "react-router-dom";
import {useTranslation} from "../../lib/useTranslation.ts";
import {useLanguage} from "../../lib/LanguageContext.tsx";
import {useEffect , useMemo , useState} from "react";
import type {ProjectModel} from "../../models/project.model.ts";
import type {ProjectTagModel} from "../../models/projectTag.model.ts";
import type {MemberModel} from "../../models/member.model.ts";
import ProjectListSkeletonPageComponent
    from "../../skeleton-components/project-list-skeleton-page-component/ProjectListSkeletonPageComponent.tsx";
import SearchOptionsSkeletonComponent
    from "../../skeleton-components/serach-options-skeleton-component/SearchOptionsSkeletonComponent.tsx";

type MemberOption = Pick<MemberModel, 'id' | 'full_name' | 'en_full_name'>;

export default function ProjectListPage() {
    const t = useTranslation();
    const { language } = useLanguage();
    const [projects, setProjects] = useState<ProjectModel[]>([]);
    const [projectTags, setProjectTags] = useState<ProjectTagModel[]>([]);
    const [members, setMembers] = useState<MemberOption[]>([]);
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get('q') ?? '';
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [projectsError, setProjectsError] = useState<string | null>(null);

    const [membersLoading, setMembersLoading] = useState(true);
    const [membersError, setMembersError] = useState<string | null>(null);

    const [tagsLoading, setTagsLoading] = useState(true);
    const [tagsError, setTagsError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;

        const getProjects = async () => {
            setProjectsLoading(true);
            setProjectsError(null);

            try {
                const { data, error } = await supabase
                    .from('projects')
                    .select(`
                    *,
                    project_members (members (id, slug, full_name, en_full_name)),
                    project_tag_links (project_tags (id, name, slug, created_at))
                `);

                if (error) throw error;
                if (!active) return;

                setProjects((data ?? []).map(({ project_members, project_tag_links, ...project }) => ({
                    ...project,
                    members: project_members.flatMap(
                        ({ members }: { members: NonNullable<ProjectModel['members']> }) => members ?? []
                    ),
                    tags: project_tag_links.flatMap(
                        ({ project_tags }: { project_tags: NonNullable<ProjectModel['tags']> }) => project_tags ?? []
                    ),
                })));
            } catch (error) {
                if (!active) return;

                console.error(error);
                setProjectsError(t('ErrorPage.error'));
            } finally {
                if (active) setProjectsLoading(false);
            }
        };

        void getProjects();

        return () => {
            active = false;
        };
    }, []);


    useEffect(() => {
        let active = true;

        const getProjectTags = async () => {
            setTagsLoading(true);
            setTagsError(null);

            try {
                const { data, error } = await supabase
                    .from('project_tags')
                    .select('id, name, slug, created_at');

                if (error) throw error;
                if (!active) return;

                setProjectTags(data ?? []);
            } catch (error) {
                if (!active) return;

                console.error(error);
                setTagsError(t('ErrorPage.error'));
            } finally {
                if (active) setTagsLoading(false);
            }
        };

        void getProjectTags();

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;

        const getMembers = async () => {
            setMembersLoading(true);
            setMembersError(null);

            try {
                const { data, error } = await supabase
                    .from('members')
                    .select('id, full_name, en_full_name');

                if (error) throw error;
                if (!active) return;

                setMembers(data ?? []);
            } catch (error) {
                if (!active) return;

                console.error(error);
                setMembersError(t('ErrorPage.error'));
            } finally {
                if (active) setMembersLoading(false);
            }
        };

        void getMembers();

        return () => {
            active = false;
        };
    }, []);


    const selectedMemberIds = (searchParams.get('members') ?? '')
        .split(',')
        .filter(Boolean);
    const selectedTagIds = (searchParams.get('tags') ?? '')
        .split(',')
        .filter(Boolean);

    const updateQuery = (value: string) => {
        const nextParams = new URLSearchParams(searchParams);

        if (value.trim()) {
            nextParams.set('q', value);
        } else {
            nextParams.delete('q');
        }

        setSearchParams(nextParams, { replace: true });
    };

    const toggleFilter = (key: 'members' | 'tags', id: string) => {
        const nextParams = new URLSearchParams(searchParams);
        const selectedIds = new Set(
            (nextParams.get(key) ?? '').split(',').filter(Boolean)
        );

        if (selectedIds.has(id)) {
            selectedIds.delete(id);
        } else {
            selectedIds.add(id);
        }

        if (selectedIds.size > 0) {
            nextParams.set(key, [...selectedIds].join(','));
        } else {
            nextParams.delete(key);
        }

        setSearchParams(nextParams);
    };

    const filteredProjects = useMemo(() => {
        const normalizedQuery = query.trim().toLocaleLowerCase();

        return projects.filter((project) => {
            const title = language === 'fa' ? project.title : project.en_title;
            const matchesTitle = (title ?? '')
                .toLocaleLowerCase()
                .includes(normalizedQuery);

            const matchesMember = selectedMemberIds.length === 0 ||
                project.members?.some((member) =>
                    selectedMemberIds.includes(String(member.id))
                );

            const matchesTag = selectedTagIds.length === 0 ||
                project.tags?.some((tag) =>
                    selectedTagIds.includes(String(tag.id))
                );

            return matchesTitle && matchesMember && matchesTag;
        });
    }, [projects, language, query, searchParams]);

    const hasActiveFilters = Boolean(
        query || selectedMemberIds.length || selectedTagIds.length
    );

    const clearFilters = () => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('q');
        nextParams.delete('members');
        nextParams.delete('tags');
        setSearchParams(nextParams);
    };


    return (
        <section className={ProjectListPageComponentStyle.projectListSectionStyle}>
            <aside className={ProjectListPageComponentStyle.mainSearchDiv}>
                <span className={ProjectListPageComponentStyle.searchTitles}>{t('searchPanel.search')}</span>
                <div className={ProjectListPageComponentStyle.searchDiv}>
                    <input
                        className={ProjectListPageComponentStyle.inputDiv}
                        type="search"
                        value={query}
                        onChange={(event) => updateQuery(event.target.value)}
                        placeholder={language === 'fa' ? 'جستجو بر اساس عنوان' : 'Search by title'}
                    />
                    <svg className={ProjectListPageComponentStyle.searchIcon} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeWidth="3" d="m21 21-3.5-3.5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"/>
                    </svg>
                </div>
                <span className={ProjectListPageComponentStyle.searchTitles}>{t('searchPanel.filterByMemberName')}</span>
                {membersLoading ? (
                    <SearchOptionsSkeletonComponent />
                ) : membersError ? (
                    <p role="alert">{membersError}</p>
                ) : (
                    members.map((member) => (
                        <div
                            key={member.id}
                            className={ProjectListPageComponentStyle.filterElementDiv}
                        >
                            <input
                                type="checkbox"
                                id={`member-${member.id}`}
                                checked={selectedMemberIds.includes(String(member.id))}
                                onChange={() => toggleFilter('members', String(member.id))}
                            />
                            <label htmlFor={`member-${member.id}`}>
                                {language === 'fa' ? member.full_name : member.en_full_name}
                            </label>
                        </div>
                    ))
                )}
                <span className={ProjectListPageComponentStyle.searchTitles}>{t('searchPanel.filterByTool')}</span>
                {tagsLoading ? (
                    <SearchOptionsSkeletonComponent />
                ) : tagsError ? (
                    <p role="alert">{tagsError}</p>
                ) : (
                    projectTags.map((tag) => (
                        <div
                            key={tag.id}
                            className={ProjectListPageComponentStyle.filterElementDiv}
                        >
                            <input
                                type="checkbox"
                                id={`tag-${tag.id}`}
                                checked={selectedTagIds.includes(String(tag.id))}
                                onChange={() => toggleFilter('tags', String(tag.id))}
                            />
                            <label htmlFor={`tag-${tag.id}`}>{tag.name}</label>
                        </div>
                    ))
                )}
            </aside>
            <article className={ProjectListPageComponentStyle.mainProjectListDiv}>
                <span>{t('projectList.projectListTitle')}</span>
                <div className={ProjectListPageComponentStyle.mainProjectDiv}>
                    {!projectsLoading && !projectsError &&
                        filteredProjects.length === 0 && hasActiveFilters && (
                        <div>
                            <p>{language === 'fa'
                                ? 'پروژه‌ای با این جستجو و فیلترها پیدا نشد.'
                                : 'No projects match your search and filters.'}</p>
                            <button  className={ProjectListPageComponentStyle.clearFilterButtonStyle}
                                     type="button"
                                     onClick={clearFilters}>
                                {language === 'fa' ? 'پاک‌کردن فیلترها' : 'Clear filters'}
                            </button>
                        </div>
                    )}
                    {projectsLoading ? (
                        <ProjectListSkeletonPageComponent />
                    ) : projectsError ? (
                        <p role="alert">{projectsError}</p>
                    ) : (
                        filteredProjects.map((project) => (
                            <div key={project.id} className={ProjectListPageComponentStyle.projectDiv}>
                                {project.slug && (
                                    <Link
                                        to={`/projectList/${project.slug}`}
                                        className={ProjectListPageComponentStyle.openProjectButton}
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
                                            .from('projects-image')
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
                                            <Link to={`/teamList/${creator.slug}`} key={creator.id}>
                                                {language === 'fa' ? creator.full_name : creator.en_full_name}
                                            </Link>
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
                        ))
                    )}
                </div>
            </article>
        </section>
    )
}
