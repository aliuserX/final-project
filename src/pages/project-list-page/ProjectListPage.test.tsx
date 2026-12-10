import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { LanguageProvider } from '../../lib/LanguageContext'
import ProjectListPage from './ProjectListPage'

const { from } = vi.hoisted(() => ({ from: vi.fn() }))

vi.mock('../../lib/supabase.ts', () => ({
    supabase: {
        from,
        storage: {
            from: () => ({ getPublicUrl: () => ({ data: { publicUrl: '' } }) }),
        },
    },
}))

vi.mock(
    '../../skeleton-components/project-list-skeleton-page-component/ProjectListSkeletonPageComponent.tsx',
    () => ({ default: () => <div data-testid="projects-skeleton" /> }),
)

vi.mock(
    '../../skeleton-components/serach-options-skeleton-component/SearchOptionsSkeletonComponent.tsx',
    () => ({ default: () => <div data-testid="options-skeleton" /> }),
)

const projects = [
    {
        id: 1,
        slug: 'rocket-site',
        title: 'سایت راکت',
        en_title: 'Rocket Site',
        project_members: [
            { members: [{ id: 10, slug: 'ali', full_name: 'علی', en_full_name: 'Ali' }] },
        ],
        project_tag_links: [
            { project_tags: [{ id: 20, name: 'React', slug: 'react', created_at: '' }] },
        ],
    },
    {
        id: 2,
        slug: 'shop',
        title: 'فروشگاه',
        en_title: 'Shop',
        project_members: [],
        project_tag_links: [],
    },
]

function mockRequests(projectsResult: Promise<unknown>) {
    from.mockImplementation((table: string) => ({
        select: () => {
            if (table === 'projects') return projectsResult
            if (table === 'members') {
                return Promise.resolve({
                    data: [{ id: 10, full_name: 'علی', en_full_name: 'Ali' }],
                    error: null,
                })
            }
            if (table === 'project_tags') {
                return Promise.resolve({
                    data: [{ id: 20, name: 'React', slug: 'react', created_at: '' }],
                    error: null,
                })
            }
            throw new Error(`Unexpected table: ${table}`)
        },
    }))
}

function renderPage() {
    return render(
        <MemoryRouter initialEntries={['/projectList']}>
            <LanguageProvider>
                <ProjectListPage />
            </LanguageProvider>
        </MemoryRouter>,
    )
}

beforeEach(() => {
    localStorage.clear()
    from.mockReset()
})

afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
})

it('تا رسیدن پاسخ، پروژه‌ها را نشان نمی‌دهد و بعد لینک جزئیات را می‌سازد', async () => {
    let finishRequest!: (value: unknown) => void
    const pendingRequest = new Promise<unknown>((resolve) => {
        finishRequest = resolve
    })
    mockRequests(pendingRequest)

    renderPage()
    expect(screen.queryByText(/سایت راکت/)).toBeNull()

    finishRequest({ data: projects, error: null })

    expect(await screen.findByText(/سایت راکت/)).toBeTruthy()
    const projectLink = screen.getAllByRole('link').find(
        (link) => link.getAttribute('href') === '/projectList/rocket-site',
    )
    expect(projectLink).toBeTruthy()
})

it('با جستجو و فیلتر عضو، فقط پروژهٔ مطابق را نشان می‌دهد', async () => {
    mockRequests(Promise.resolve({ data: projects, error: null }))
    renderPage()

    expect(await screen.findByText(/سایت راکت/)).toBeTruthy()
    expect(screen.getByText(/فروشگاه/)).toBeTruthy()

    fireEvent.change(screen.getByRole('searchbox'), {
        target: { value: 'راکت' },
    })
    expect(screen.getByText(/سایت راکت/)).toBeTruthy()
    expect(screen.queryByText(/فروشگاه/)).toBeNull()

    fireEvent.click(screen.getByRole('checkbox', { name: 'علی' }))
    expect(screen.getByText(/سایت راکت/)).toBeTruthy()
    expect(screen.queryByText(/فروشگاه/)).toBeNull()

    fireEvent.change(screen.getByRole('searchbox'), {
        target: { value: 'چیزی که وجود ندارد' },
    })
    expect(screen.getByText('پروژه‌ای با این جستجو و فیلترها پیدا نشد.')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'پاک‌کردن فیلترها' }))
    expect(screen.getByText(/فروشگاه/)).toBeTruthy()
})

it('اگر دریافت پروژه‌ها خطا بدهد، پیام خطا نشان می‌دهد', async () => {
    mockRequests(Promise.resolve({ data: null, error: { message: 'DB error' } }))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    renderPage()

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.queryByText(/سایت راکت/)).toBeNull()
})
