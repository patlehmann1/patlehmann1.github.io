import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { DiscGolfStats } from '../discgolf-stats'
import { getDiscGolfStats, type DiscGolfStats as Stats } from '@/lib/discgolf'

const stats: Stats = {
  player: { name: 'Test Player', pdgaNumber: '1', classification: 'A', rating: 860, ratingDate: '2026-02-10' },
  seasons: [
    { year: 2026, division: 'Recreational', divisionCode: 'MA3', events: 4, ratedRounds: 9, points: 1200, rating: 860 },
    { year: 2025, division: 'Novice', divisionCode: 'MA4', events: 2, ratedRounds: 9, points: null, rating: 840 },
  ],
  field: {
    year: 2026,
    division: 'Recreational',
    players: 10,
    lowerRated: 7,
    rating: 860,
    binSize: 25,
    bins: [{ min: 825, count: 7 }, { min: 850, count: 2 }, { min: 875, count: 1 }],
  },
  ratingHistory: [
    { date: '2026-02-10', rating: 860, rounds: 9 },
    { date: '2026-01-13', rating: 840, rounds: 7 },
  ],
}

describe('DiscGolfStats', () => {
  it('shows the rating, career totals, and profile links', () => {
    render(<DiscGolfStats {...stats} />)
    expect(screen.getByText('Current Rating').nextSibling).toHaveTextContent('860')
    expect(screen.getByText('Career Events').nextSibling).toHaveTextContent('6')
    expect(screen.getByText('Career Points').nextSibling).toHaveTextContent('1,200')
    expect(screen.getByText('Rating vs. 2025').nextSibling).toHaveTextContent('+20')
    expect(screen.getByRole('link', { name: 'Test Player' })).toHaveAttribute('href', 'https://www.pdga.com/player/1')
    expect(screen.getByText('Rating effective Feb 10, 2026, based on 9 rounds')).toBeInTheDocument()
  })

  it('shows progress to the next rating milestone', () => {
    render(<DiscGolfStats {...stats} />)
    expect(screen.getByRole('progressbar', { name: 'Progress to a 900 rating' })).toHaveAttribute('aria-valuenow', '860')
    expect(screen.getByText('40 to go')).toBeInTheDocument()
  })

  it('charts the rating history and the field', () => {
    render(<DiscGolfStats {...stats} />)
    expect(screen.getByRole('img', { name: 'Rating from 840 on Jan 13, 2026 to 860 on Feb 10, 2026' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Rating history' })).getByText('+20')).toBeInTheDocument()
    expect(screen.getByText('Rated higher than 70% of 10 US Recreational players in 2026.')).toBeInTheDocument()
    expect(screen.getByText('Me').parentElement).toHaveTextContent('850-874: 2 players')
  })

  it('combines the lowest-rated 1% of the field into one bar', () => {
    const bins = [{ min: 25, count: 1 }, { min: 50, count: 0 }, { min: 825, count: 150 }, { min: 850, count: 49 }]
    render(<DiscGolfStats {...stats} field={{ ...stats.field!, players: 200, bins }} />)
    expect(screen.getByText('Under 825: 1 player')).toBeInTheDocument()
    expect(screen.queryByText(/^25-49/)).not.toBeInTheDocument()
  })

  it('omits the rating comparison with only one season', () => {
    render(<DiscGolfStats {...stats} seasons={stats.seasons.slice(0, 1)} />)
    expect(screen.queryByText(/Rating vs\./)).not.toBeInTheDocument()
  })

  it('lists seasons', () => {
    render(<DiscGolfStats {...stats} />)
    const seasons = screen.getByRole('region', { name: 'Season stats' })
    expect(within(seasons).getByText('Recreational (MA3)')).toBeInTheDocument()
    expect(within(seasons).getByText('-')).toBeInTheDocument()
  })

  it('explains the missing chart when there is only one rating', () => {
    render(<DiscGolfStats {...stats} ratingHistory={stats.ratingHistory.slice(0, 1)} />)
    expect(screen.queryByRole('region', { name: 'Rating history' })).not.toBeInTheDocument()
    expect(screen.getByText(/I just started tracking this/)).toBeInTheDocument()
  })

  it('replays the throw on click', () => {
    render(<DiscGolfStats {...stats} />)
    const button = screen.getByRole('button', { name: 'Throw the disc again' })
    const scene = button.firstChild
    fireEvent.click(button)
    expect(button.firstChild).not.toBe(scene)
  })

  it('counts up to the value once in view', () => {
    jest.useFakeTimers()
    const original = global.IntersectionObserver
    global.IntersectionObserver = jest.fn((callback: IntersectionObserverCallback) => {
      const observer = { observe: () => callback([{ isIntersecting: true } as IntersectionObserverEntry], observer), disconnect: jest.fn() } as unknown as IntersectionObserver
      return observer
    }) as unknown as typeof IntersectionObserver
    render(<DiscGolfStats {...stats} />)
    for (let i = 0; i < 20; i++) act(() => { jest.advanceTimersByTime(50) })
    expect(screen.getAllByText('1,200').length).toBeGreaterThanOrEqual(2)
    global.IntersectionObserver = original
    jest.useRealTimers()
  })

  it('credits the PDGA even before the first sync', () => {
    render(<DiscGolfStats player={null} seasons={[]} field={null} ratingHistory={[]} />)
    expect(screen.getByText('Stats are on the way.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'PDGA' })).toHaveAttribute('href', 'https://www.pdga.com')
  })
})

describe('getDiscGolfStats', () => {
  it('loads the synced data file', () => {
    expect(getDiscGolfStats()).toEqual(expect.objectContaining({
      seasons: expect.any(Array),
      ratingHistory: expect.any(Array),
    }))
  })
})
