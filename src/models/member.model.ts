import type {MemberExperienceModel} from "./memberExperience.model.ts";
import type {ProjectModel} from "./project.model.ts";

export interface MemberModel {
    id: string;
    team_id: string | null;
    slug: string;
    full_name: string;
    role: string;
    professional_title: string | null;
    bio: string | null;
    avatar_url: string ;
    resume_pdf_url: string | null;
    github_url: string | null;
    linkedin_url: string | null;
    email: string | null;
    created_at: string;
    member_skills?: {
        skills: {
            id: string;
            name: string;
            slug: string;
        } | null;
    }[];
    member_experiences?: MemberExperienceModel[];
    projects?:ProjectModel[];
}