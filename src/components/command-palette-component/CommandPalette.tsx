import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Command } from "cmdk";
import CommandPaletteComponentstyles from "./CommandPalette.module.css";
import { supabase } from "../../lib/supabase";
import {useTranslation} from "../../lib/useTranslation.ts";
import {useLanguage} from "../../lib/LanguageContext.tsx";

type SearchItem = {
    kind: "member" | "post" | "project";
    slug: string;
    title: string;
    enTitle: string;
};

export default function CommandPalette() {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const [items, setItems] = useState<SearchItem[]>([]);
    const [loading, setLoading] = useState(false);
    const t = useTranslation();
    const { language } = useLanguage();
    const labels = {
        member: { fa: "عضو تیم", en: "Team member" },
        post: { fa: "نوشته", en: "Post" },
        project: { fa: "پروژه", en: "Project" },
    };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (
                (event.ctrlKey || event.metaKey) &&
                event.key.toLowerCase() === "k"
            ) {
                event.preventDefault();
                setOpen((isOpen) => !isOpen);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    const goTo = (path: string) => {
        navigate(path);
        setOpen(false);
    };

    useEffect(() => {
        if (!open) return;

        let cancelled = false;
        setLoading(true);

        async function loadSearchItems() {
            const [members, posts, projects] = await Promise.all([
                supabase.from("members").select("slug,full_name,en_full_name").limit(200),
                supabase.from("posts").select("slug,title,en_title").limit(200),
                supabase.from("projects").select("slug,title,en_title").limit(200),
            ]);

            if (cancelled) return;
            setLoading(false);

            if (members.error || posts.error || projects.error) {
                console.error("Command palette search failed", {
                    members: members.error,
                    posts: posts.error,
                    projects: projects.error,
                });
                return;
            }

            setItems([
                ...(members.data ?? []).map((row) => ({
                    kind: "member" as const,
                    slug: row.slug,
                    title: row.full_name,
                    enTitle: row.en_full_name,
                })),
                ...(posts.data ?? []).map((row) => ({
                    kind: "post" as const,
                    slug: row.slug,
                    title: row.title,
                    enTitle: row.en_title,
                })),
                ...(projects.data ?? []).map((row) => ({
                    kind: "project" as const,
                    slug: row.slug,
                    title: row.title,
                    enTitle: row.en_title,
                })),
            ]);
        }

        void loadSearchItems();
        return () => {
            cancelled = true;
        };
    }, [open]);

    return (
        <Command.Dialog
            open={open}
            onOpenChange={setOpen}
            label="پالت فرمان"
            className={CommandPaletteComponentstyles.dialog}
        >
            <Command.Input
                className={CommandPaletteComponentstyles.input}
                placeholder={language === 'fa' ? 'جستجو...' : 'Search...'}
            />
            <Command.List className={CommandPaletteComponentstyles.list}>
                {loading && <div role="status">{language === 'fa' ? 'در حال بارگذاری نتایج…' : 'Loading results…'}</div>}
                {!loading && <Command.Empty>{language === 'fa' ? 'نتیجه‌ای پیدا نشد.' : 'No result'}</Command.Empty>}

                <Command.Empty className={CommandPaletteComponentstyles.empty}>
                    {language === 'fa' ? 'نتیجه‌ای پیدا نشد.' : 'No result'}
                </Command.Empty>
                <Command.Group>
                    <Command.Item
                        className={CommandPaletteComponentstyles.item}
                        onSelect={() => goTo("/")}
                    >
                        {t('nav.home')}
                    </Command.Item>
                    <Command.Item
                        className={CommandPaletteComponentstyles.item}
                        onSelect={() => goTo("/projectList")}
                    >
                        {t('nav.projects')}
                    </Command.Item>
                    <Command.Item
                        className={CommandPaletteComponentstyles.item}
                        onSelect={() => goTo("/blog")}
                    >
                        {t('nav.blog')}
                    </Command.Item>
                    <Command.Item
                        className={CommandPaletteComponentstyles.item}
                        onSelect={() => goTo("/teamList")}
                    >
                        {t('nav.members')}
                    </Command.Item>
                </Command.Group>
                <Command.Group>
                    {items.map((item) => {
                        const basePath = {
                            member: "/teamList",
                            post: "/blog",
                            project: "/projectList",
                        }[item.kind];

                        const category = labels[item.kind][language === "fa" ? "fa" : "en"];
                        const displayTitle = language === "fa"
                            ? item.title
                            : item.enTitle;

                        return (
                            <Command.Item
                                key={`${item.kind}-${item.slug}`}
                                className={CommandPaletteComponentstyles.item}
                                value={`${item.title} ${item.enTitle} ${item.slug} ${labels[item.kind].fa} ${labels[item.kind].en}`}
                                onSelect={() => goTo(`${basePath}/${encodeURIComponent(item.slug)}`)}
                            >
                                {displayTitle} · {category}
                            </Command.Item>
                        );
                    })}
                </Command.Group>
            </Command.List>
        </Command.Dialog>
    );
}
