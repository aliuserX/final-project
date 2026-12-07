import { useEffect } from 'react';

const DEFAULT_DESCRIPTION = 'تیم راکت؛ گروهی از توسعه‌دهندگان فرانت‌اند که با React و طراحی رابط کاربری، تجربه‌های دیجیتال می‌سازند.';

function setMeta(name: string, content: string, attribute: 'name' | 'property' = 'name') {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
    if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
    }
    element.content = content;
}

export function usePageMeta(title: string, description = DEFAULT_DESCRIPTION) {
    useEffect(() => {
        const pageTitle = `${title} | تیم راکت`;
        document.title = pageTitle;
        setMeta('description', description);
        setMeta('og:title', pageTitle, 'property');
        setMeta('og:description', description, 'property');
        setMeta('og:type', 'website', 'property');
        setMeta('twitter:card', 'summary');

        let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.rel = 'canonical';
            document.head.appendChild(canonical);
        }
        canonical.href = window.location.href.split(/[?#]/, 1)[0];
    }, [title, description]);
}
