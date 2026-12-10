import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, useLocation } from 'react-router-dom'
import TeamListPage from './TeamListPage'

const mocks = vi.hoisted(() => ({
    language: 'fa',
    select: vi.fn(),
    from: vi.fn(),
    getPublicUrl: vi.fn(),
}))

vi.mock('../../lib/supabase.ts', () => ({
    supabase: {
        from: mocks.from,
        storage: { from: () => ({ getPublicUrl: mocks.getPublicUrl }) },
    },
}))
vi.mock('../../lib/useTranslation.ts', () => ({
    useTranslation: () => (key: string) => key,
}))
vi.mock('../../lib/LanguageContext.tsx', () => ({
    useLanguage: () => ({ language: mocks.language }),
}))
vi.mock('../../lib/usePageMeta.ts', () => ({ usePageMeta: vi.fn() }))
vi.mock('../../skeleton-components/member-skeleton-component/MemberSkeletonComponent.tsx', () => ({
    default: ({ count }: { count: number }) => (
        <div data-testid="member-skeleton">{count}</div>
    ),
}))
vi.mock('../../components/error-page-component/errorPageComponent.tsx', () => ({
    default: () => <div data-testid="team-error" />,
}))

const members = [
    {
        id: 1,
        slug: 'ali',
        full_name: 'علی رضایی',
        en_full_name: 'Ali Rezaei',
        role: 'توسعه‌دهنده',
        en_role: 'Developer',
        avatar_url: 'ali.jpg',
        ready_to_collaborate: true,
        member_skills: [
            { skills: { id: 11, name: 'React', slug: 'react' } },
            { skills: null },
        ],
    },
    {
        id: 2,
        slug: 'sara',
        full_name: 'سارا احمدی',
        en_full_name: 'Sara Ahmadi',
        role: 'طراح',
        en_role: 'Designer',
        avatar_url: 'sara.jpg',
        ready_to_collaborate: false,
        member_skills: [],
    },
]

function CurrentUrl() {
    const location = useLocation()
    return <output data-testid="current-url">{location.search}</output>
}

function renderPage(url = '/teamList') {
    return render(
        <MemoryRouter initialEntries={[url]}>
            <CurrentUrl />
            <TeamListPage />
        </MemoryRouter>,
    )
}

beforeEach(() => {
    vi.clearAllMocks()
    mocks.language = 'fa'
    mocks.from.mockReturnValue({ select: mocks.select })
    mocks.select.mockResolvedValue({ data: members, error: null })
    mocks.getPublicUrl.mockImplementation((path: string) => ({
        data: { publicUrl: `/images/${path}` },
    }))
})

afterEach(() => cleanup())

describe('TeamListPage', () => {
    it('هنگام بارگذاری اسکلت و سپس اطلاعات اعضا را نمایش می‌دهد', async () => {
        let finishRequest!: (result: unknown) => void
        mocks.select.mockReturnValueOnce(new Promise(resolve => {
            finishRequest = resolve
        }))

        renderPage()
        expect(screen.getByTestId('member-skeleton').textContent).toBe('3')
        expect(mocks.from).toHaveBeenCalledWith('members')
        expect(mocks.select).toHaveBeenCalledWith(
            '* , member_skills (skills (id, name, slug))',
        )

        await act(async () => {
            finishRequest({ data: members, error: null })
        })

        expect(screen.queryByTestId('member-skeleton')).toBeNull()
        expect(screen.getByText('علی رضایی')).toBeTruthy()
        expect(screen.getByText('سارا احمدی')).toBeTruthy()
        expect(screen.getByText('React')).toBeTruthy()
        const resumeLinks = screen.getAllByRole('link', {
            name: 'memberList.resumeButton',
        })
        expect(resumeLinks.map(link => link.getAttribute('href')))
            .toEqual(['/teamList/ali', '/teamList/sara'])
        expect(screen.getByAltText('تصویر علی رضایی').getAttribute('src'))
            .toBe('/images/ali.jpg')
        expect(mocks.getPublicUrl).toHaveBeenCalledWith('ali.jpg')
    })

    it('فیلتر همکاری را از URL می‌خواند و با تغییر آن سایر پارامترها را نگه می‌دارد', async () => {
        renderPage('/teamList?source=home&ready=true')
        await screen.findByText('علی رضایی')

        const checkbox = screen.getByRole('checkbox', {
            name: 'memberSlug.Collaboration',
        }) as HTMLInputElement
        expect(checkbox.checked).toBe(true)
        expect(screen.queryByText('سارا احمدی')).toBeNull()

        fireEvent.click(checkbox)
        expect(checkbox.checked).toBe(false)
        expect(screen.getByText('سارا احمدی')).toBeTruthy()
        expect(new URLSearchParams(screen.getByTestId('current-url').textContent ?? '').get('source'))
            .toBe('home')
        expect(new URLSearchParams(screen.getByTestId('current-url').textContent ?? '').has('ready'))
            .toBe(false)

        fireEvent.click(checkbox)
        expect(checkbox.checked).toBe(true)
        expect(screen.queryByText('سارا احمدی')).toBeNull()
        expect(new URLSearchParams(screen.getByTestId('current-url').textContent ?? '').get('ready'))
            .toBe('true')
    })

    it('نام و نقش انگلیسی اعضا را نمایش می‌دهد', async () => {
        mocks.language = 'en'
        renderPage()

        expect(await screen.findByText('Ali Rezaei')).toBeTruthy()
        expect(screen.getByText('Developer')).toBeTruthy()
        expect(screen.getByText('Sara Ahmadi')).toBeTruthy()
        expect(screen.getByText('Designer')).toBeTruthy()
    })

    it('برای پاسخ بدون عضو، اسکلت را حذف می‌کند و کارتی نشان نمی‌دهد', async () => {
        mocks.select.mockResolvedValueOnce({ data: [], error: null })
        renderPage()

        expect(await screen.findByRole('checkbox')).toBeTruthy()
        // خروج از حالت بارگذاری با حذف اسکلت مشخص می‌شود.
        await act(async () => {})
        expect(screen.queryByTestId('member-skeleton')).toBeNull()
        expect(screen.queryByRole('link', { name: 'memberList.resumeButton' })).toBeNull()
    })

    it('در صورت خطای Supabase صفحهٔ خطا را نمایش می‌دهد', async () => {
        mocks.select.mockResolvedValueOnce({
            data: null,
            error: { message: 'Database error' },
        })
        renderPage()

        expect(await screen.findByTestId('team-error')).toBeTruthy()
        expect(screen.queryByTestId('member-skeleton')).toBeNull()
    })
})
