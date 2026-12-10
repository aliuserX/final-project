import BlogPageComponentStyle from "./BlogPage.module.css";
import {supabase} from "../../lib/supabase.ts";
import {useEffect, useState} from "react";
import type {PostModel} from "../../models/post.model.ts";
import type {PostTagModel} from "../../models/postTag.model.ts";
import {useTranslation} from "../../lib/useTranslation.ts";
import {useLanguage} from "../../lib/LanguageContext.tsx";
import {Link} from "react-router-dom";
import {usePageMeta} from "../../lib/usePageMeta.ts";
import BlogSkeletonPageComponent
    from "../../skeleton-components/blog-skeleton-page-component/blogSkeletonPageComponent.tsx";
import ErrorPageComponent from "../../components/error-page-component/errorPageComponent.tsx";
import {useScrollToHash} from "../../lib/useScrollToHash.ts";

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
    const t = useTranslation();
    const { language } = useLanguage();
    usePageMeta(t('blogPage.mainTitle'), language === 'fa'
        ? 'مقاله‌ها و نوشته‌های تیم راکت دربارهٔ توسعهٔ نرم‌افزار و طراحی رابط کاربری.'
        : 'Articles and notes from the Rocket Team about software development and user interface design.', {
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'Blog',
            name: t('blogPage.mainTitle'),
            url: `${window.location.origin}/blog`,
            inLanguage: language === 'fa' ? 'fa-IR' : 'en',
        },
    });

    useEffect(() => {
        let cancelled = false;

        const getPosts = async () => {
            setLoading(true);
            setError(null);

            const { data, error } = await supabase
                .from("posts")
                .select(`
                    id, slug, title, en_title, summary, en_summary,
                    body, en_body, published_at, created_at,
                    members (id, slug, full_name, en_full_name),
                    post_tag_links (post_tags (id, name , en_name , slug))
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

    useScrollToHash(!loading && !error && posts.length > 0);

    if (loading) return <BlogSkeletonPageComponent />;
    if (error) return <ErrorPageComponent />;
    if (posts.length === 0) return <p>هنوز پستی ثبت نشده است.</p>;

    return (
        <section id="blog"
                 className={BlogPageComponentStyle.blogSectionStyle}>
            <h1 className={BlogPageComponentStyle.blogPageTitle}>{t('blogPage.mainTitle')}</h1>
            {posts.map((post) => (
                <article key={post.id} className={BlogPageComponentStyle.blogArticleStyle}>
                    <h2>{language === 'fa' ? post.title : post.en_title}</h2>
                    <span>{language === 'fa' ? post.summary : post.en_summary}</span>
                    <div className={BlogPageComponentStyle.blogInformationStyle}>
                        <span>
                            {t('blogPage.WrittenBy')}{' '}
                            {language === 'fa'
                                ? post.author?.full_name ?? 'نویسنده نامشخص'
                                : post.author?.en_full_name ?? 'Unknown author'}
                        </span>
                        <div className={BlogPageComponentStyle.blogInformationTags}>
                            {post.tags.map((tag) => (
                                <span key={tag.id} className={BlogPageComponentStyle.decision}>{language === 'fa' ? tag.name : tag.en_name}</span>
                            ))}
                            <Link to={`/blog/${post.slug}`}>
                                {t('blogPage.moreButtonText')}
                            </Link>
                        </div>
                    </div>
                </article>
            ))}
        </section>
    )
}
