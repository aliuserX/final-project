export interface MemberExperienceModel {
    id: string;
    member_id: string;
    title: string;
    en_title : string;
    description: string | null;
    start_date: string | null;
    end_date: string | null;
    sort_order: number;
    experience_image : string;
}
