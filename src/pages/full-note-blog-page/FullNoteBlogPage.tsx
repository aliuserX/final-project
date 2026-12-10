import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { PostModel } from '../../models/post.model.ts';
import { supabase } from '../../lib/supabase.ts';
import { useLanguage } from '../../lib/LanguageContext.tsx';
import { usePageMeta } from '../../lib/usePageMeta.ts';
import styles from './FullNoteBlogPage.module.css';
import NotFoundBlogPageComponent from "../../components/not-found-blog-page-component/NotFoundBlogPageComponent.tsx";
import BlogDetailSkeletonPageComponent
    from "../../skeleton-components/blog-detail-skeleton-page-component/BlogDetailSkeletonPageComponent.tsx";

export default function FullNoteBlogPage() {
    const { blogSlug } = useParams<{ blogSlug: string }>();
    const { language } = useLanguage();
    const [post, setPost] = useState<PostModel | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let cancelled = false;
        async function loadPost() {
            if (!blogSlug) {
                setLoading(false);
                return;
            }
            const { data, error: queryError } = await supabase
                .from('posts')
                .select('id, slug, title, en_title, summary, en_summary, body, en_body, published_at, created_at, members (id, slug, full_name, en_full_name), post_tag_links (post_tags (id, name, en_name, slug))')
                .eq('slug', blogSlug)
                .maybeSingle();
            if (cancelled) return;
            if (queryError || !data) {
                setError(true);
            } else {
                const row = data as unknown as PostModel & {
                    members: PostModel['author'] | PostModel['author'][];
                    post_tag_links: { post_tags: PostModel['tags'][number] | PostModel['tags'][number][] | null }[];
                };
                setPost({
                    ...row,
                    author: Array.isArray(row.members) ? row.members[0] ?? null : row.members,
                    tags: row.post_tag_links.flatMap(({ post_tags }) => post_tags ? (Array.isArray(post_tags) ? post_tags : [post_tags]) : []),
                });
            }
            setLoading(false);
        }
        void loadPost();
        return () => { cancelled = true; };
    }, [blogSlug]);

    const title = post ? (language === 'fa' ? post.title : post.en_title) : 'وبلاگ';
    const summary = post ? (language === 'fa' ? post.summary : post.en_summary) : undefined;
    usePageMeta(title, summary ?? undefined, {
        type: 'article',
        structuredData: post ? {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: title,
            description: summary ?? undefined,
            datePublished: post.published_at ?? post.created_at,
            author: post.author ? {
                '@type': 'Person',
                name: language === 'fa' ? post.author.full_name : post.author.en_full_name,
                url: `${window.location.origin}/teamList/${post.author.slug}`,
            } : undefined,
            mainEntityOfPage: window.location.href.split(/[?#]/, 1)[0],
        } : undefined,
    });

    if (loading) return <BlogDetailSkeletonPageComponent />;
    if (error || !post) return <NotFoundBlogPageComponent /> ;

    const body = language === 'fa' ? post.body : post.en_body;
    const author = language === 'fa' ? post.author?.full_name : post.author?.en_full_name;

    return (
        <article className={styles.articlePage}>
            <header className={styles.articleHeader}>
                <h1>{title}</h1>
                {summary && <p>{summary}</p>}
                <p>
                    {author && <span>{author} · </span>}
                    <time dateTime={post.published_at ?? post.created_at}>
                        {new Intl.DateTimeFormat(language === 'fa' ? 'fa-IR' : 'en', { dateStyle: 'long' }).format(new Date(post.published_at ?? post.created_at))}
                    </time>
                </p>
            </header>
            {body && <div>{body.split('\n').filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>}
            <ul aria-label={language === 'fa' ? 'برچسب‌های نوشته' : 'Article tags'}>
                {post.tags.map((tag) => <li key={tag.id}>{language === 'fa' ? tag.name : tag.en_name}</li>)}
            </ul>
            <Link to="/blog">{language === 'fa' ? 'بازگشت به نوشته‌ها' : 'Back to articles'}</Link>
        </article>
    );
}
