import BlogPageComponentStyle from "./BlogPage.module.css";
import {supabase} from "../../lib/supabase.ts";
import {useEffect, useState} from "react";
import type {PostModel} from "../../models/post.model.ts";
import type {PostTagModel} from "../../models/postTag.model.ts";

type PostRow = Omit<PostModel, "author" | "tags"> & {
    members: NonNullable<PostModel["author"]> | NonNullable<PostModel["author"]>[] | null;
    post_tag_links: {
        post_tags: PostTagModel | PostTagModel[] | null;
    }[];
};

export default function BlogPage() {
    const [posts, setPosts] = useState<PostModel[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        const getPosts = async () => {
            setLoading(true);
            setError(null);

            const { data, error } = await supabase
                .from("posts")
                .select(`
                    id, slug, title, summary, body, published_at, created_at,
                    members (id, slug, full_name),
                    post_tag_links (
                        post_tags (id, name, slug)
                    )
                `)
                .order("created_at", { ascending: false });

            if (cancelled) return;

            if (error) {
                setError(error.message);
                setPosts([]);
            } else {
                const rows = (data ?? []) as PostRow[];
                setPosts(rows.map(({ members, post_tag_links, ...postFields }) => ({
                    ...postFields,
                    author: Array.isArray(members) ? members[0] ?? null : members,
                    tags: post_tag_links.flatMap(({ post_tags }) => post_tags ?? []),
                })));
            }

            setLoading(false);
        };

        void getPosts();
        return () => { cancelled = true; };
    }, []);

    if (loading) return <p>در حال بارگذاری...</p>;
    if (error) return <p>خطا: {error}</p>;
    if (posts.length === 0) return <p>هنوز پستی ثبت نشده است.</p>;

    return (
        <section className={BlogPageComponentStyle.blogSectionStyle}>
            <span className={BlogPageComponentStyle.blogPageTitle}>نوشته های تیم</span>
            {posts.map((post) => (
                <article key={post.id} className={BlogPageComponentStyle.blogArticleStyle}>
                    <span>{post.title}</span>
                    <span>{post.summary}</span>
                    <div className={BlogPageComponentStyle.blogInformationStyle}>
                        <span>
                            نوشته شده توسط:  {post.author?.full_name ?? "نویسنده نامشخص"}
                        </span>
                        <div className={BlogPageComponentStyle.blogInformationTags}>
                            {post.tags.map((tag) => (
                                <span key={tag.id} className={BlogPageComponentStyle.decision}>{tag.name}</span>
                            ))}
                            <button>مشاهده کل نوشته</button>
                        </div>
                    </div>
                </article>
            ))}
        </section>
    )
}