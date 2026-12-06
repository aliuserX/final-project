import type {MemberModel} from "./member.model.ts";
import type {PostTagModel} from "./postTag.model.ts";

export type PostModel = {
    id: string;
    slug: string;
    title: string;
    en_title: string;
    summary: string | null;
    en_summary: string | null;
    body: string | null;
    en_body: string | null;
    published_at: string | null;
    created_at: string;
    author: Pick<MemberModel, "id" | "slug" | "full_name" | "en_full_name"> | null;
    tags: PostTagModel[];
};