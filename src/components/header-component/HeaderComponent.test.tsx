import { afterEach, beforeEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter , useLocation} from 'react-router-dom'
import { LanguageProvider } from '../../lib/LanguageContext'
import HeaderComponent from './HeaderComponent'
import fa from '../../locales/fa'
import en from '../../locales/en'

function renderHeader() {
    return render(
        <MemoryRouter>
            <LanguageProvider>
                <HeaderComponent />
            </LanguageProvider>
        </MemoryRouter>,
    )
}

beforeEach(() => {
    localStorage.clear()
    delete document.documentElement.dataset.theme
})

afterEach(() => {
    cleanup()
})

it('اگر تمی ذخیره نشده باشد، با حالت روشن شروع می‌کند', () => {
    renderHeader()

    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('theme')).toBe('light')
})

it('با کلیک روی دکمه، تم را تاریک و دوباره روشن می‌کند', () => {
    renderHeader()

    fireEvent.click(screen.getByRole('button', { name: 'فعال‌کردن تم تیره' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')

    fireEvent.click(screen.getByRole('button', { name: 'فعال‌کردن تم روشن' }))
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(localStorage.getItem('theme')).toBe('light')
})

it('هنگام باز شدن دوباره، تم تاریک ذخیره‌شده را می‌خواند', () => {
    localStorage.setItem('theme', 'dark')
    renderHeader()

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(screen.getByRole('button', { name: 'فعال‌کردن تم روشن' })).toBeTruthy()
})

it('با کلیک روی EN، زبان و متن منو انگلیسی می‌شود', () => {
    renderHeader()

    expect(screen.getByRole('link', { name: fa['nav.home'] })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'EN' }))

    expect(screen.getByRole('link', { name: en['nav.home'] })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'FA' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(localStorage.getItem('site-language')).toBe('en')
})

it('زبان انگلیسی ذخیره‌شده را هنگام باز شدن می‌خواند', () => {
    localStorage.setItem('site-language', 'en')
    renderHeader()

    expect(screen.getByRole('link', { name: en['nav.home'] })).toBeTruthy()
    expect(document.documentElement.lang).toBe('en')
    expect(document.documentElement.dir).toBe('ltr')
    expect(screen.getByRole('button', { name: 'FA' })).toBeTruthy()
})

it('با کلیک روی FA، زبان و متن منو دوباره فارسی می‌شود', () => {
    renderHeader()

    fireEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByRole('link', { name: en['nav.home'] })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'FA' }))

    expect(screen.getByRole('link', { name: fa['nav.home'] })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'EN' })).toBeTruthy()
    expect(document.documentElement.lang).toBe('fa')
    expect(document.documentElement.dir).toBe('rtl')
    expect(localStorage.getItem('site-language')).toBe('fa')
})

it('لینک‌های منو به مسیر درست می‌روند', () => {
    function CurrentPath() {
        const { pathname } = useLocation()
        return <span data-testid="current-path">{pathname}</span>
    }

    render(
        <MemoryRouter initialEntries={['/']}>
            <LanguageProvider>
                <HeaderComponent />
                <CurrentPath />
            </LanguageProvider>
        </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('link', { name: fa['nav.members'] }))
    expect(screen.getByTestId('current-path').textContent).toBe('/teamList')

    fireEvent.click(screen.getByRole('link', { name: fa['nav.projects'] }))
    expect(screen.getByTestId('current-path').textContent).toBe('/projectList')

    fireEvent.click(screen.getByRole('link', { name: fa['nav.blog'] }))
    expect(screen.getByTestId('current-path').textContent).toBe('/blog')

    fireEvent.click(screen.getByRole('link', { name: fa['nav.home'] }))
    expect(screen.getByTestId('current-path').textContent).toBe('/')
})


