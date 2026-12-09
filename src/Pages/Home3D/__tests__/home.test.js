/** @jest-environment jsdom */
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

jest.mock('../../../Components/WriteToUs', () => () => <form data-testid="write-to-us" />)
jest.mock('swiper/react', () => ({ Swiper: ({ children }) => <div>{children}</div>, SwiperSlide: ({ children }) => <div>{children}</div> }), { virtual: true })
jest.mock('swiper/modules', () => ({ Autoplay: {} }), { virtual: true })
jest.mock('swiper/css', () => ({}), { virtual: true })

beforeAll(() => {
  // reduced-motion → static (accessible, no-WebGL) rendering path
  window.matchMedia = (q) => ({ matches: /reduced-motion/.test(q), addEventListener() {}, removeEventListener() {}, media: q })
  window.scrollTo = () => {}
  HTMLCanvasElement.prototype.getContext = () => null
})

test('static fallback renders all real content, links and the existing contact form', () => {
  const Home = require('../../Home').default
  render(<MemoryRouter><Home /></MemoryRouter>)
  expect(screen.getByRole('heading', { level: 1 }).getAttribute('aria-label')).toMatch(/Build what’s next/)
  ;['Alpha AI BOT', 'Mumtalikati', 'Investi', 'iBiz', 'iSolvency'].forEach((n) => expect(screen.getAllByText(n).length).toBeGreaterThan(0))
  ;['Artificial intelligence', 'Fintech', 'Consulting', 'Digital transformation'].forEach((n) => expect(screen.getAllByText(n).length).toBeGreaterThan(0))
  expect(screen.getByText('Faheem Aslam')).toBeTruthy()
  expect(screen.getByTestId('write-to-us')).toBeTruthy()
  expect(document.querySelector('canvas')).toBeNull()                       // no WebGL when static
  expect(document.body.classList.contains('h3d-docked')).toBe(true)         // header logo visible
  const hrefs = [...document.querySelectorAll('a')].map((a) => a.getAttribute('href'))
  ;['/contactus', '/consultancy', '/capabilities/trending/ai-integration', '/industries/banking-finance', '/services/product-engineering/digital-transformation'].forEach((h) => expect(hrefs).toContain(h))
  // tap interaction: details are toggled by an accessible button
  const btn = screen.getAllByRole('button', { name: /show details/i })[0]
  expect(btn.getAttribute('aria-expanded')).toBe('false'); fireEvent.click(btn); expect(btn.getAttribute('aria-expanded')).toBe('true')
  // theme switch persists
  fireEvent.click(screen.getByRole('button', { name: /switch to (light|dark) theme/i }))
  expect(['light', 'dark']).toContain(localStorage.getItem('alphai-theme'))
})

test('unmount removes page-scoped classes so other routes are unaffected', () => {
  const Home = require('../../Home').default
  const { unmount } = render(<MemoryRouter><Home /></MemoryRouter>)
  unmount()
  expect(document.body.className).not.toMatch(/h3d/)
  expect(document.documentElement.getAttribute('data-h3d-theme')).toBeNull()
})
