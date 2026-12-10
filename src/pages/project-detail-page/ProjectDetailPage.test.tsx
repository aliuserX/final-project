import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ProjectDetailPage from './ProjectDetailPage'

const mocks = vi.hoisted(() => ({
    language: 'fa',
    maybeSingle: vi.fn(),
    eq: vi.fn(),
}))

vi.mock('../../lib/supabase.ts', () => ({
    supabase: {
        from: () => ({
            select: () => ({ eq: mocks.eq }),
        }),
        storage: {
            from: () => ({
                getPublicUrl: (path: string) => ({ data: { publicUrl: `/files/${path}` } }),
            }),
        },
    },
}))

vi.mock('../../lib/useTranslation.ts', () => ({
    useTranslation: () => (key: string) => key,
}))
vi.mock('../../lib/LanguageContext.tsx', () => ({
    useLanguage: () => ({ language: mocks.language }),
}))
vi.mock('../../skeleton-components/project-detail-page-skeleton-component/ProjectDetailPageSkeletonComponent.tsx', () => ({
    default: () => <div data-testid="project-loading" />,
}))
vi.mock('../../components/error-page-component/errorPageComponent.tsx', () => ({
    default: () => <div data-testid="project-error" />,
}))
vi.mock('../../components/not-found-project-page-component/NotFoundProjectPageComponent.tsx', () => ({
    default: () => <div data-testid="project-not-found" />,
}))

const project = {
    id: 1,
    slug: 'website',
    title: 'وب‌سایت تیم',
    en_title: 'Team Website',
    problem: 'مشکل فارسی',
    en_problem: 'English problem',
    solution: 'راه‌حل فارسی',
    en_solution: 'English solution',
    learnings: 'آموخته‌های فارسی',
    en_learnings: 'English learnings',
    thumbnail_url: 'website.png',
    live_site_url: 'example.com',
    github_repo_url: 'https://github.com/example/website',
    project_members: [
        { members: { id: 2, slug: 'ali', full_name: 'علی رضایی', en_full_name: 'Ali Rezaei' } },
        { members: null },
    ],
    project_tag_links: [
        { project_tags: { id: 3, name: 'React', slug: 'react' } },
        { project_tags: null },
    ],
}

function renderPage(slug = 'website') {
    return render(
        <MemoryRouter initialEntries={[`/projectList/${slug}`]}>
            <Routes>
                <Route path="/projectList/:projectSlug" element={<ProjectDetailPage />} />
            </Routes>
        </MemoryRouter>,
    )
}

beforeEach(() => {
    vi.resetAllMocks()
    mocks.language = 'fa'
    mocks.eq.mockImplementation(() => ({ maybeSingle: mocks.maybeSingle }))
    mocks.maybeSingle.mockResolvedValue({ data: project, error: null })
})

afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
})

describe('ProjectDetailPage', () => {
    it('ابتدا بارگذاری و سپس اطلاعات و لینک‌های پروژه را نمایش می‌دهد', async () => {
        let finishRequest!: (value: unknown) => void
        mocks.maybeSingle.mockReturnValueOnce(new Promise(resolve => {
            finishRequest = resolve
        }))

        renderPage()
        expect(screen.getByTestId('project-loading')).toBeTruthy()
        expect(mocks.eq).toHaveBeenCalledWith('slug', 'website')

        finishRequest({ data: project, error: null })

        expect(await screen.findByText('projectDetail.projectName وب‌سایت تیم')).toBeTruthy()
        expect(screen.getByText('React')).toBeTruthy()
        expect(screen.getByText('مشکل فارسی')).toBeTruthy()
        expect(screen.getByText('راه‌حل فارسی')).toBeTruthy()
        expect(screen.getByText('آموخته‌های فارسی')).toBeTruthy()
        expect(screen.getByRole('link', { name: 'علی رضایی' }).getAttribute('href'))
            .toBe('/teamList/ali')
        expect(screen.getByRole('link', { name: 'projectDetail.liveSite' }).getAttribute('href'))
            .toBe('https://example.com')
        expect(screen.getByRole('link', { name: 'projectDetail.GitHubLink' }).getAttribute('href'))
            .toBe('https://github.com/example/website')
        expect(screen.getByAltText('تصویر وب‌سایت تیم').getAttribute('src'))
            .toBe('/files/website.png')
    })

    it('متن انگلیسی و نام انگلیسی سازنده را نمایش می‌دهد', async () => {
        mocks.language = 'en'
        renderPage()

        expect(await screen.findByText('projectDetail.projectName Team Website')).toBeTruthy()
        expect(screen.getByText('English problem')).toBeTruthy()
        expect(screen.getByText('English solution')).toBeTruthy()
        expect(screen.getByText('English learnings')).toBeTruthy()
        expect(screen.getByRole('link', { name: 'Ali Rezaei' }).getAttribute('href'))
            .toBe('/teamList/ali')
    })

    it('برای پروژه‌ای که وجود ندارد صفحهٔ پیدا نشد را نمایش می‌دهد', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {})
        mocks.maybeSingle.mockResolvedValueOnce({ data: null, error: null })

        renderPage('unknown')

        expect(await screen.findByTestId('project-not-found')).toBeTruthy()
        expect(mocks.eq).toHaveBeenCalledWith('slug', 'unknown')
    })

    it('خطای برگشتی Supabase را نمایش می‌دهد', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mocks.maybeSingle.mockResolvedValueOnce({
            data: null,
            error: { message: 'Database error' },
        })

        renderPage()

        expect(await screen.findByTestId('project-error')).toBeTruthy()
    })

    it('خطای غیرمنتظره هنگام دریافت پروژه را هم نمایش می‌دهد', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mocks.maybeSingle.mockRejectedValueOnce(new Error('Network error'))

        renderPage()

        expect(await screen.findByTestId('project-error')).toBeTruthy()
    })
})
