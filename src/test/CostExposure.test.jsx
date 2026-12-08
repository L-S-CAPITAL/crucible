import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import CostExposure from '../pages/CostExposure'
import { STORAGE_KEY } from '../utils/costExposure'

function renderPage() {
  return render(
    <MemoryRouter>
      <CostExposure />
    </MemoryRouter>,
  )
}

describe('CostExposure page', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('is usable without an account and labels the example as not a market price', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1, name: /copper cost-exposure estimator/i })).toBeInTheDocument()
    expect(screen.getByText(/no account/i)).toBeInTheDocument()
    expect(screen.getByText(/not quoting the market/i)).toBeInTheDocument()
    expect(screen.getAllByText(/\+\$13,515/).length).toBeGreaterThan(0)
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('recalculates from an edited quantity and drops the example banner', async () => {
    const user = userEvent.setup()
    renderPage()
    const dwellings = screen.getByRole('textbox', { name: /dwellings/i })
    await user.clear(dwellings)
    await user.type(dwellings, '24')
    expect(screen.queryByText(/not quoting the market/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/\+\$13,515/)).not.toBeInTheDocument()
    expect(screen.getAllByText(/\+\$6,758/).length).toBeGreaterThan(0)
  })
})
