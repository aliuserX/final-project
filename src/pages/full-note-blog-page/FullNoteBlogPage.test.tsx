import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import FullNoteBlogPage from './FullNoteBlogPage'

const mocks = vi.hoisted(() => ({
    language: 'fa',
    from: vi.fn(),
    select: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn(),
    usePageMeta: vi.fn(),
}))

vi.mock('../../lib/supabase.ts', () => ({
    supabase: { from: mocks.from },
}))
vi.mock('../../lib/LanguageContext.tsx', () => ({
    useLanguage: () => ({ language: mocks.language }),
}))
vi.mock('../../lib/usePageMeta.ts', () => ({
    usePageMeta: mocks.usePageMeta,
}))
vi.mock('../../skeleton-components/blog-detail-skeleton-page-component/BlogDetailSkeletonPageComponent.tsx', () => ({
    default: () => <div data-testid="blog-skeleton" />,
}))
vi.mock('../../components/not-found-blog-page-component/NotFoundBlogPageComponent.tsx', () => ({
    default: () => <div data-testid="blog-not-found" />,
}))

const post = {
    id: 1,
    slug: 'first-post',
    title: 'اولین نوشته',
    en_title: 'First post',
    summary: 'خلاصه فارسی',
    en_summary: 'English summary',
    body: 'پاراگراف اول\n\nپاراگراف دوم',
    en_body: 'First paragraph\n\nSecond paragraph',
    published_at: '2025-01-02T12:00:00.000Z',
    created_at: '2025-01-01T12:00:00.000Z',
    members: [{
        id: 2,
        slug: 'ali',
        full_name: 'علی رضایی',
        en_full_name: 'Ali Rezaei',
    }],
    post_tag_links: [
        { post_tags: { id: 3, name: 'فناوری', en_name: 'Technology', slug: 'tech' } },
        { post_tags: [{ id: 4, name: 'آموزش', en_name: 'Education', slug: 'education' }] },
        { post_tags: null },
    ],
}

function renderPage(url = '/blog/first-post') {
    return render(
        <MemoryRouter initialEntries={[url]}>
            <Routes>
                <Route path="/blog/:blogSlug" element={<FullNoteBlogPage />} />
                <Route path="/blog" element={<FullNoteBlogPage />} />
            </Routes>
        </MemoryRouter>,
    )
}

beforeEach(() => {
    vi.clearAllMocks()
    mocks.language = 'fa'
    mocks.from.mockReturnValue({ select: mocks.select })
    mocks.select.mockReturnValue({ eq: mocks.eq })
    mocks.eq.mockReturnValue({ maybeSingle: mocks.maybeSingle })
    mocks.maybeSingle.mockResolvedValue({ data: post, error: null })
})

afterEach(() => cleanup())

describe('FullNoteBlogPage', () => {
    it('ابتدا اسکلت و سپس نوشتهٔ فارسی را با نویسنده و برچسب‌ها نمایش می‌دهد', async () => {
        let finishRequest!: (result: unknown) => void
        mocks.maybeSingle.mockReturnValueOnce(new Promise(resolve => {
            finishRequest = resolve
        }))

        renderPage()

        expect(screen.getByTestId('blog-skeleton')).toBeTruthy()
        expect(mocks.from).toHaveBeenCalledWith('posts')
        expect(mocks.select).toHaveBeenCalledWith(expect.stringContaining('post_tag_links'))
        expect(mocks.eq).toHaveBeenCalledWith('slug', 'first-post')
        expect(mocks.maybeSingle).toHaveBeenCalledOnce()

        await act(async () => {
            finishRequest({ data: post, error: null })
        })

        expect(screen.queryByTestId('blog-skeleton')).toBeNull()
        expect(screen.getByRole('heading', { name: 'اولین نوشته' })).toBeTruthy()
        expect(screen.getByText('خلاصه فارسی')).toBeTruthy()
        expect(screen.getByText('علی رضایی', { exact: false })).toBeTruthy()
        expect(screen.getByText('پاراگراف اول')).toBeTruthy()
        expect(screen.getByText('پاراگراف دوم')).toBeTruthy()
        expect(screen.getByRole('list', { name: 'برچسب‌های نوشته' }).textContent)
            .toBe('فناوریآموزش')
        expect(screen.getByText('بازگشت به نوشته‌ها').getAttribute('href')).toBe('/blog')
        expect(screen.getByText(/علی رضایی/).parentElement?.querySelector('time')?.getAttribute('dateTime'))
            .toBe(post.published_at)
        expect(mocks.usePageMeta).toHaveBeenLastCalledWith(
            'اولین نوشته',
            'خلاصه فارسی',
            expect.objectContaining({
                type: 'article',
                structuredData: expect.objectContaining({
                    '@type': 'BlogPosting',
                    headline: 'اولین نوشته',
                    description: 'خلاصه فارسی',
                }),
            }),
        )
    })

    it('متن، نویسنده و برچسب‌های انگلیسی را نمایش می‌دهد', async () => {
        mocks.language = 'en'
        renderPage()

        expect(await screen.findByRole('heading', { name: 'First post' })).toBeTruthy()
        expect(screen.getByText('English summary')).toBeTruthy()
        expect(screen.getByText('Ali Rezaei', { exact: false })).toBeTruthy()
        expect(screen.getByText('First paragraph')).toBeTruthy()
        expect(screen.getByText('Second paragraph')).toBeTruthy()
        expect(screen.getByRole('list', { name: 'Article tags' }).textContent)
            .toBe('TechnologyEducation')
        expect(screen.getByRole('link', { name: 'Back to articles' }).getAttribute('href'))
            .toBe('/blog')
        expect(mocks.usePageMeta).toHaveBeenLastCalledWith(
            'First post',
            'English summary',
            expect.objectContaining({
                type: 'article',
                structuredData: expect.objectContaining({
                    '@type': 'BlogPosting',
                    headline: 'First post',
                    description: 'English summary',
                    author: expect.objectContaining({ name: 'Ali Rezaei' }),
                }),
            }),
        )
    })

    it.each([
        ['داده‌ای برنگردد', { data: null, error: null }],
        ['Supabase خطا برگرداند', { data: null, error: { message: 'Database error' } }],
    ])('اگر %s، صفحهٔ پیدا نشد را نمایش می‌دهد', async (_scenario, result) => {
        mocks.maybeSingle.mockResolvedValueOnce(result)
        renderPage()

        expect(await screen.findByTestId('blog-not-found')).toBeTruthy()
        expect(screen.queryByTestId('blog-skeleton')).toBeNull()
    })

    it('در نبودن blogSlug درخواست نمی‌فرستد و صفحهٔ پیدا نشد را نمایش می‌دهد', async () => {
        renderPage('/blog')

        expect(await screen.findByTestId('blog-not-found')).toBeTruthy()
        expect(mocks.from).not.toHaveBeenCalled()
    })

    it('اگر تاریخ انتشار نباشد، تاریخ ایجاد را استفاده می‌کند', async () => {
        mocks.maybeSingle.mockResolvedValueOnce({
            data: { ...post, published_at: null },
            error: null,
        })
        renderPage()

        expect(await screen.findByRole('heading', { name: 'اولین نوشته' })).toBeTruthy()
        expect(screen.getByText(/علی رضایی/).parentElement?.querySelector('time')?.getAttribute('dateTime'))
            .toBe(post.created_at)
    })
})
