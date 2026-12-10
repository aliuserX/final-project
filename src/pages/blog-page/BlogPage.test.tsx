import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import BlogPage from './BlogPage'

const mocks = vi.hoisted(() => ({
    language: 'fa',
    from: vi.fn(),
    select: vi.fn(),
    order: vi.fn(),
    usePageMeta: vi.fn(),
}))

vi.mock('../../lib/supabase.ts', () => ({
    supabase: { from: mocks.from },
}))
vi.mock('../../lib/useTranslation.ts', () => ({
    useTranslation: () => (key: string) => key,
}))
vi.mock('../../lib/LanguageContext.tsx', () => ({
    useLanguage: () => ({ language: mocks.language }),
}))
vi.mock('../../lib/usePageMeta.ts', () => ({
    usePageMeta: mocks.usePageMeta,
}))
vi.mock('../../skeleton-components/blog-skeleton-page-component/blogSkeletonPageComponent.tsx', () => ({
    default: () => <div data-testid="blog-skeleton" />,
}))
vi.mock('../../components/error-page-component/errorPageComponent.tsx', () => ({
    default: () => <div data-testid="blog-error" />,
}))

const posts = [
    {
        id: 1,
        slug: 'first-post',
        title: 'نوشته اول',
        en_title: 'First post',
        summary: 'خلاصه اول',
        en_summary: 'First summary',
        body: 'متن اول',
        en_body: 'First body',
        published_at: '2025-01-02T12:00:00.000Z',
        created_at: '2025-01-01T12:00:00.000Z',
        members: [{
            id: 10,
            slug: 'ali',
            full_name: 'علی رضایی',
            en_full_name: 'Ali Rezaei',
        }],
        post_tag_links: [
            { post_tags: { id: 20, slug: 'react', name: 'ری‌اکت', en_name: 'React' } },
            { post_tags: [{ id: 21, slug: 'test', name: 'تست', en_name: 'Testing' }] },
            { post_tags: null },
        ],
    },
    {
        id: 2,
        slug: 'second-post',
        title: 'نوشته دوم',
        en_title: 'Second post',
        summary: 'خلاصه دوم',
        en_summary: 'Second summary',
        body: 'متن دوم',
        en_body: 'Second body',
        published_at: null,
        created_at: '2025-01-03T12:00:00.000Z',
        members: null,
        post_tag_links: [],
    },
]

function renderPage() {
    return render(
        <MemoryRouter>
            <BlogPage />
        </MemoryRouter>,
    )
}

beforeEach(() => {
    vi.clearAllMocks()
    mocks.language = 'fa'
    mocks.from.mockReturnValue({ select: mocks.select })
    mocks.select.mockReturnValue({ order: mocks.order })
    mocks.order.mockResolvedValue({ data: posts, error: null })
})

afterEach(() => cleanup())

describe('BlogPage', () => {
    it('ابتدا اسکلت و سپس نوشته‌های فارسی، برچسب‌ها و لینک جزئیات را نشان می‌دهد', async () => {
        let finishRequest!: (result: unknown) => void
        mocks.order.mockReturnValueOnce(new Promise(resolve => {
            finishRequest = resolve
        }))

        renderPage()

        expect(screen.getByTestId('blog-skeleton')).toBeTruthy()
        expect(mocks.from).toHaveBeenCalledWith('posts')
        expect(mocks.select).toHaveBeenCalledWith(expect.stringContaining('post_tag_links'))
        expect(mocks.order).toHaveBeenCalledWith('created_at', { ascending: false })

        await act(async () => {
            finishRequest({ data: posts, error: null })
        })

        expect(screen.queryByTestId('blog-skeleton')).toBeNull()
        expect(screen.getByRole('heading', { level: 1, name: 'blogPage.mainTitle' })).toBeTruthy()
        expect(screen.getByRole('heading', { level: 2, name: 'نوشته اول' })).toBeTruthy()
        expect(screen.getByRole('heading', { level: 2, name: 'نوشته دوم' })).toBeTruthy()
        expect(screen.getByText('خلاصه اول')).toBeTruthy()
        expect(screen.getByText(/علی رضایی/)).toBeTruthy()
        expect(screen.getByText('ری‌اکت')).toBeTruthy()
        expect(screen.getByText('تست')).toBeTruthy()
        expect(screen.getByText(/نویسنده نامشخص/)).toBeTruthy()
        expect(screen.getAllByRole('link', { name: 'blogPage.moreButtonText' })
            .map(link => link.getAttribute('href')))
            .toEqual(['/blog/first-post', '/blog/second-post'])
        expect(mocks.usePageMeta).toHaveBeenCalledWith(
            'blogPage.mainTitle',
            'مقاله‌ها و نوشته‌های تیم راکت دربارهٔ توسعهٔ نرم‌افزار و طراحی رابط کاربری.',
            expect.objectContaining({
                structuredData: expect.objectContaining({
                    '@type': 'Blog',
                    name: 'blogPage.mainTitle',
                    inLanguage: 'fa-IR',
                }),
            }),
        )
    })

    it('عنوان، خلاصه، نویسنده و برچسب‌های انگلیسی را نشان می‌دهد', async () => {
        mocks.language = 'en'
        renderPage()

        expect(await screen.findByRole('heading', { name: 'First post' })).toBeTruthy()
        expect(screen.getByText('First summary')).toBeTruthy()
        expect(screen.getByText(/Ali Rezaei/)).toBeTruthy()
        expect(screen.getByText('React')).toBeTruthy()
        expect(screen.getByText('Testing')).toBeTruthy()
        expect(screen.getByRole('heading', { name: 'Second post' })).toBeTruthy()
        expect(screen.getByText(/Unknown author/)).toBeTruthy()
    })

    it('برای فهرست خالی پیام مناسب نمایش می‌دهد', async () => {
        mocks.order.mockResolvedValueOnce({ data: [], error: null })
        renderPage()

        expect(await screen.findByText('هنوز پستی ثبت نشده است.')).toBeTruthy()
        expect(screen.queryByTestId('blog-skeleton')).toBeNull()
        expect(screen.queryByRole('link', { name: 'blogPage.moreButtonText' })).toBeNull()
    })

    it('دادهٔ null را مانند فهرست خالی مدیریت می‌کند', async () => {
        mocks.order.mockResolvedValueOnce({ data: null, error: null })
        renderPage()

        expect(await screen.findByText('هنوز پستی ثبت نشده است.')).toBeTruthy()
    })

    it('در صورت خطای Supabase صفحهٔ خطا را نشان می‌دهد', async () => {
        mocks.order.mockResolvedValueOnce({
            data: null,
            error: { message: 'Database error' },
        })
        renderPage()

        expect(await screen.findByTestId('blog-error')).toBeTruthy()
        expect(screen.queryByTestId('blog-skeleton')).toBeNull()
        expect(screen.queryByRole('heading', { name: 'نوشته اول' })).toBeNull()
    })
})
