import type {ProjectTagModel} from "./projectTag.model.ts";
import type {MemberModel} from "./member.model.ts";

export interface ProjectModel {
    id: string;
    slug: string;
    title: string;
    en_title: string;
    thumbnail_url: string | null;
    summary: string | null;
    problem: string | null;
    en_problem: string | null;
    solution: string | null;
    en_solution: string | null;
    learnings: string | null;
    en_learnings: string | null;
    github_repo_url: string;
    live_site_url: string;
    created_at: string;
    tags? : ProjectTagModel[];
    members? : Pick<MemberModel, "id" | "slug" | "full_name" | "en_full_name">[];
}