import { cleanup, render, screen, waitFor } from '@testing-library/react';
import {afterEach , beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import HomePage from './Homepage';
import '@testing-library/jest-dom/vitest';

const mocks = vi.hoisted(() => ({
    language: 'fa',
    from: vi.fn(),
    select: vi.fn(),
    storageFrom: vi.fn(),
    getPublicUrl: vi.fn(),
    usePageMeta: vi.fn(),
}));

vi.mock('../../lib/supabase.ts', () => ({
    supabase: {
        from: mocks.from,
        storage: { from: mocks.storageFrom },
    },
}));
vi.mock('../../lib/useTranslation.ts', () => ({
    useTranslation: () => (key: string) => key,
}));
vi.mock('../../lib/LanguageContext.tsx', () => ({
    useLanguage: () => ({ language: mocks.language }),
}));
vi.mock('../../lib/usePageMeta.ts', () => ({
    usePageMeta: mocks.usePageMeta,
}));
vi.mock('../../skeleton-components/member-skeleton-component/MemberSkeletonComponent.tsx', () => ({
    default: () => <div data-testid="members-skeleton" />,
}));

const member = {
    id: 1,
    slug: 'ali',
    full_name: 'علی',
    en_full_name: 'Ali',
    role: 'برنامه‌نویس',
    en_role: 'Developer',
    avatar_url: 'ali.jpg',
};

function renderHomePage() {
    return render(
        <MemoryRouter>
            <HomePage />
        </MemoryRouter>,
    );
}

beforeEach(() => {
    vi.clearAllMocks();
    mocks.language = 'fa';
    mocks.from.mockReturnValue({ select: mocks.select });
    mocks.select.mockResolvedValue({ data: [], error: null });
    mocks.storageFrom.mockReturnValue({ getPublicUrl: mocks.getPublicUrl });
    mocks.getPublicUrl.mockReturnValue({
        data: { publicUrl: 'https://example.com/ali.jpg' },
    });
});

afterEach(() => {
    cleanup();
});

describe('HomePage', () => {
    it('بخش‌های اصلی، لینک‌ها و متادیتای صفحه را نمایش می‌دهد', async () => {
        renderHomePage();

        expect(screen.getByRole('heading', { level: 1, name: 'heroSection.miniTitle' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { level: 2, name: 'homepageDescription.text1' })).toBeInTheDocument();
        expect(screen.getByText('homepageMemberListTitle.title')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'heroSection.projectsButtonText' }))
            .toHaveAttribute('href', '/projectList');
        expect(screen.getByRole('link', { name: 'heroSection.contactButtonText' }))
            .toHaveAttribute('href', '/teamList');
        expect(mocks.usePageMeta).toHaveBeenCalledWith(
            'توسعه فرانت‌اند و طراحی رابط کاربری',
            'homepageDescription.text2',
            {
                structuredData: {
                    '@context': 'https://schema.org',
                    '@type': 'WebSite',
                    name: 'nav.title',
                    url: window.location.origin,
                    inLanguage: ['fa-IR', 'en'],
                },
            },
        );
        await waitFor(() => {
            expect(mocks.from).toHaveBeenCalledWith('members');
            expect(mocks.select).toHaveBeenCalledWith('*');
        });
    });

    it('اعضا را از Supabase دریافت می‌کند و رزومهٔ آن‌ها را لینک می‌دهد', async () => {
        mocks.select.mockResolvedValue({ data: [member], error: null });
        renderHomePage();

        expect(await screen.findByText('علی')).toBeInTheDocument();
        expect(screen.getByText('برنامه‌نویس')).toBeInTheDocument();
        expect(screen.getByRole('img', { name: 'تصویر علی' }))
            .toHaveAttribute('src', 'https://example.com/ali.jpg');
        expect(screen.getByRole('link', { name: 'memberList.resumeButton' }))
            .toHaveAttribute('href', '/teamList/ali');
        expect(mocks.storageFrom).toHaveBeenCalledWith('memberImages');
        expect(mocks.getPublicUrl).toHaveBeenCalledWith('ali.jpg');
    });

    it('در زبان انگلیسی نام و نقش انگلیسی عضو را نمایش می‌دهد', async () => {
        mocks.language = 'en';
        mocks.select.mockResolvedValue({ data: [member], error: null });
        renderHomePage();

        expect(await screen.findByText('Ali')).toBeInTheDocument();
        expect(screen.getByText('Developer')).toBeInTheDocument();
        expect(screen.queryByText('علی')).not.toBeInTheDocument();
    });

    it('در صورت خطای دریافت اعضا، صفحه همچنان نمایش داده می‌شود', async () => {
        mocks.select.mockResolvedValue({ data: null, error: { message: 'Database error' } });
        renderHomePage();

        await waitFor(() => {
            expect(screen.queryByTestId('members-skeleton')).not.toBeInTheDocument();
        });
        expect(screen.getByRole('heading', { level: 1, name: 'heroSection.miniTitle' })).toBeInTheDocument();
        expect(screen.queryByRole('link', { name: 'memberList.resumeButton' })).not.toBeInTheDocument();
    });
});
