import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ResumePage from './ResumePage'

const mocks = vi.hoisted(() => ({
    language: 'fa',
    memberResult: vi.fn(),
    postsResult: vi.fn(),
    download: vi.fn(),
}))

vi.mock('../../lib/supabase.ts', () => ({
    supabase: {
        from: (table: string) => ({
            select: () => ({
                eq: () => table === 'members'
                    ? { maybeSingle: mocks.memberResult }
                    : mocks.postsResult(),
            }),
        }),
        storage: {
            from: () => ({
                getPublicUrl: (path: string) => ({ data: { publicUrl: `/files/${path}` } }),
                download: mocks.download,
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
vi.mock('../../lib/usePageMeta.ts', () => ({ usePageMeta: () => {} }))
vi.mock('../../skeleton-components/resume-page-skeleton-component/ResumePageSkeletonComponent.tsx', () => ({
    default: () => <div data-testid="resume-loading" />,
}))
vi.mock('../../components/error-page-component/errorPageComponent.tsx', () => ({
    default: () => <div data-testid="resume-error" />,
}))
vi.mock('../../components/not-found-member-page-component/NotFoundMemberPageComponent.tsx', () => ({
    default: () => <div data-testid="member-not-found" />,
}))

const member = {
    id: 1,
    slug: 'ali',
    full_name: 'علی رضایی',
    en_full_name: 'Ali Rezaei',
    bio: 'توسعه‌دهنده وب',
    en_bio: 'Web developer',
    avatar_url: 'ali.png',
    resume_pdf_url: 'ali.pdf',
    member_skills: [{ skills: { id: 1, name: 'React', slug: 'react' } }],
    member_experiences: [],
    project_members: [{
        projects: {
            id: 10,
            slug: 'website',
            title: 'وب‌سایت',
            en_title: 'Website',
            thumbnail_url: 'website.png',
            project_members: [{
                members: { id: 1, slug: 'ali', full_name: 'علی رضایی', en_full_name: 'Ali Rezaei' },
            }],
            project_tag_links: [{ project_tags: { id: 2, name: 'TypeScript' } }],
        },
    }],
}

const posts = [{
    id: 3,
    slug: 'first-post',
    title: 'نوشته اول',
    en_title: 'First post',
    summary: 'خلاصه نوشته',
    en_summary: 'Post summary',
}]

function renderPage(slug = 'ali') {
    return render(
        <MemoryRouter initialEntries={[`/teamList/${slug}`]}>
            <Routes>
                <Route path="/teamList/:memberSlug" element={<ResumePage />} />
            </Routes>
        </MemoryRouter>,
    )
}

beforeEach(() => {
    vi.resetAllMocks()
    mocks.language = 'fa'
    mocks.memberResult.mockResolvedValue({ data: member, error: null })
    mocks.postsResult.mockResolvedValue({ data: posts, error: null })
})

afterEach(() => cleanup())

describe('ResumePage', () => {
    it('ابتدا بارگذاری را نشان می‌دهد و سپس اطلاعات، پروژه و پست عضو را نمایش می‌دهد', async () => {
        let finishRequest!: (value: unknown) => void
        mocks.memberResult.mockReturnValueOnce(new Promise(resolve => {
            finishRequest = resolve
        }))

        renderPage()
        expect(screen.getByTestId('resume-loading')).toBeTruthy()

        finishRequest({ data: member, error: null })
        expect(await screen.findByRole('heading', { name: 'علی رضایی' })).toBeTruthy()
        expect(screen.getByText('توسعه‌دهنده وب')).toBeTruthy()
        expect(screen.getByText('React')).toBeTruthy()
        expect(screen.getByText('TypeScript')).toBeTruthy()
        expect(screen.getByRole('link', { name: 'memberSlug.projectDetails' }).getAttribute('href'))
            .toBe('/projectList/website')
        expect(screen.getByRole('link', { name: 'blogPage.moreButtonText' }).getAttribute('href'))
            .toBe('/blog/first-post')
        expect(mocks.postsResult).toHaveBeenCalledOnce()
    })

    it('اگر عضو وجود نداشته باشد صفحه پیدا نشد را نشان می‌دهد', async () => {
        mocks.memberResult.mockResolvedValueOnce({ data: null, error: null })
        renderPage('unknown')
        expect(await screen.findByTestId('member-not-found')).toBeTruthy()
        expect(mocks.postsResult).not.toHaveBeenCalled()
    })

    it('خطای دریافت عضو را نشان می‌دهد', async () => {
        mocks.memberResult.mockResolvedValueOnce({ data: null, error: { message: 'Member error' } })
        renderPage()
        expect(await screen.findByTestId('resume-error')).toBeTruthy()
    })

    it('خطای دریافت پست‌های عضو را نشان می‌دهد', async () => {
        mocks.postsResult.mockResolvedValueOnce({ data: null, error: { message: 'Posts error' } })
        renderPage()
        expect(await screen.findByTestId('resume-error')).toBeTruthy()
    })

    it('در صورت نبود فایل رزومه دکمه دانلود را غیرفعال می‌کند', async () => {
        mocks.memberResult.mockResolvedValueOnce({
            data: { ...member, resume_pdf_url: null }, error: null,
        })
        renderPage()
        const button = await screen.findByRole('button', { name: 'memberSlug.downloadResumeButton' })
        expect((button as HTMLButtonElement).disabled).toBe(true)
    })

    it('فایل رزومه را از Storage دریافت و دانلود می‌کند', async () => {
        const blob = new Blob(['resume'], { type: 'application/pdf' })
        mocks.download.mockResolvedValueOnce({ data: blob, error: null })
        const createObjectURL = vi.fn(() => 'blob:resume-test')
        const originalCreateObjectURL = URL.createObjectURL
        const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
        URL.createObjectURL = createObjectURL

        try {
            renderPage()
            fireEvent.click(await screen.findByRole('button', { name: 'memberSlug.downloadResumeButton' }))
            await waitFor(() => expect(click).toHaveBeenCalledOnce())
            expect(mocks.download).toHaveBeenCalledWith('ali.pdf')
            expect(createObjectURL).toHaveBeenCalledWith(blob)
        } finally {
            URL.createObjectURL = originalCreateObjectURL
            click.mockRestore()
        }
    })
})
