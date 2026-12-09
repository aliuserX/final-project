import { useEffect } from 'react';

const DEFAULT_DESCRIPTION = 'تیم راکت؛ گروهی از توسعه‌دهندگان فرانت‌اند که با React و طراحی رابط کاربری، تجربه‌های دیجیتال می‌سازند.';
type PageMetaOptions = {
    type?: 'website' | 'article' | 'profile';
    image?: string;
    structuredData?: Record<string, unknown>;
};

function setMeta(name: string, content: string, attribute: 'name' | 'property' = 'name') {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
    if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
    }
    element.content = content;
}

export function usePageMeta(title: string, description = DEFAULT_DESCRIPTION, options: PageMetaOptions = {}) {
    const { type = 'website', image, structuredData } = options;
    const structuredDataJson = structuredData ? JSON.stringify(structuredData) : '';
    useEffect(() => {
        const pageTitle = `${title} | تیم راکت`;
        document.title = pageTitle;
        setMeta('description', description);
        setMeta('og:title', pageTitle, 'property');
        setMeta('og:description', description, 'property');
        setMeta('og:type', type, 'property');
        setMeta('og:url', window.location.href.split(/[?#]/, 1)[0], 'property');
        setMeta('twitter:title', pageTitle);
        setMeta('twitter:description', description);
        setMeta('twitter:card', image ? 'summary_large_image' : 'summary');
        if (image) setMeta('og:image', image, 'property');
        else document.head.querySelector('meta[property="og:image"]')?.remove();

        let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.rel = 'canonical';
            document.head.appendChild(canonical);
        }
        canonical.href = window.location.href.split(/[?#]/, 1)[0];

        let jsonLd = document.head.querySelector<HTMLScriptElement>('script[data-page-structured-data]');
        if (structuredDataJson) {
            if (!jsonLd) {
                jsonLd = document.createElement('script');
                jsonLd.type = 'application/ld+json';
                jsonLd.dataset.pageStructuredData = 'true';
                document.head.appendChild(jsonLd);
            }
            jsonLd.textContent = structuredDataJson;
        } else {
            jsonLd?.remove();
        }
    }, [title, description, type, image, structuredDataJson]);
}
