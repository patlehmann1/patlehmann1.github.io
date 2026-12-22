import { act, fireEvent, render, screen } from '@testing-library/react'
import { MusicToggle } from '@/components/ui/music-toggle'
import { decodeLoop, encodeLoop, presetPattern, PRESETS } from '@/lib/sequencer'
import { fakeContext } from '@/lib/test-utils/fake-audio-context'
import { Synth } from '../synth'

const cell = (name: string) => screen.getByRole('button', { name })

describe('Synth', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/synth/')
    HTMLCanvasElement.prototype.getContext = jest.fn(() => ({ clearRect: jest.fn(), fillRect: jest.fn(), canvas: document.body })) as never
    window.AudioContext = jest.fn(() => ({ ...fakeContext().ctx, currentTime: 1 })) as never
  })

  it('toggles steps by click and by painting with the mouse', () => {
    render(<Synth />)
    fireEvent.click(cell('Snare, step 1'))
    expect(cell('Snare, step 1')).toHaveAttribute('aria-pressed', 'true')
    expect(cell('Night Drive')).toHaveAttribute('aria-pressed', 'false')

    const down = new MouseEvent('pointerdown', { bubbles: true, button: 0 })
    Object.defineProperty(down, 'pointerType', { value: 'mouse' })
    fireEvent(cell('Snare, step 2'), down)
    fireEvent.pointerEnter(cell('Snare, step 3'))
    fireEvent.pointerUp(window)
    fireEvent.pointerEnter(cell('Snare, step 4'))
    expect(cell('Snare, step 2')).toHaveAttribute('aria-pressed', 'true')
    expect(cell('Snare, step 3')).toHaveAttribute('aria-pressed', 'true')
    expect(cell('Snare, step 4')).toHaveAttribute('aria-pressed', 'false')
  })

  it('toggles once per press for taps that Safari reports as mouse clicks, mouse clicks, and the keyboard', () => {
    render(<Synth />)
    const press = (pointerType: string) => {
      for (const [type, init, reported] of [['pointerdown', { button: 0 }, pointerType], ['click', { detail: 1 }, 'mouse']] as const) {
        const event = new MouseEvent(type, { bubbles: true, ...init })
        Object.defineProperty(event, 'pointerType', { value: reported })
        fireEvent(cell('Snare, step 1'), event)
      }
    }
    const expectOn = (isOn: boolean) => expect(cell('Snare, step 1')).toHaveAttribute('aria-pressed', String(isOn))

    press('touch')
    expectOn(true)
    press('mouse')
    expectOn(false)
    fireEvent.click(cell('Snare, step 1'), { detail: 0 })
    expectOn(true)
    press('touch')
    expectOn(false)
  })

  it('moves between steps with the arrow keys', () => {
    render(<Synth />)
    act(() => cell('B5, step 1').focus())
    fireEvent.keyDown(cell('B5, step 1'), { key: 'ArrowLeft' })
    expect(cell('B5, step 16')).toHaveFocus()
    fireEvent.keyDown(cell('B5, step 16'), { key: 'ArrowUp' })
    expect(cell('Hat, step 16')).toHaveFocus()
    fireEvent.keyDown(cell('Hat, step 16'), { key: 'a' })
    expect(cell('Hat, step 16')).toHaveFocus()
  })

  it('loads presets, clears, and randomizes', () => {
    render(<Synth />)
    fireEvent.click(cell('Boss Fight'))
    expect(screen.getByText('150 BPM')).toBeInTheDocument()
    fireEvent.click(cell('Clear'))
    expect(screen.queryAllByRole('button', { name: /, step/, pressed: true })).toHaveLength(0)
    fireEvent.click(cell('Random'))
    expect(cell('Kick, step 1')).toHaveAttribute('aria-pressed', 'true')
  })

  it('shares a link that opens the same loop', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    render(<Synth />)
    fireEvent.change(screen.getByRole('slider', { name: /Tempo/ }), { target: { value: '120' } })
    fireEvent.click(cell('Share'))
    expect(await screen.findByText('Link copied')).toBeInTheDocument()
    expect(decodeLoop(writeText.mock.calls[0][0].split('#')[1])).toEqual({ tempo: 120, pattern: presetPattern(PRESETS[0]) })
  })

  it('falls back to the address bar when copying is blocked', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true })
    render(<Synth />)
    fireEvent.click(cell('Share'))
    expect(await screen.findByText(/address bar/)).toBeInTheDocument()
  })

  it('opens a shared loop from the URL', () => {
    window.history.replaceState(null, '', `#${encodeLoop({ tempo: 76, pattern: presetPattern(PRESETS[1]) })}`)
    render(<Synth />)
    expect(screen.getByText('76 BPM')).toBeInTheDocument()
  })

  it('plays, shows the chord, and hands audio over to the site music', async () => {
    render(<><Synth /><MusicToggle /></>)
    fireEvent.click(cell('Play'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(cell('Stop')).toBeInTheDocument()

    fireEvent.click(cell('Play synthwave music'))
    expect(cell('Play')).toBeInTheDocument()
    expect(cell('Stop synthwave music')).toBeInTheDocument()

    fireEvent.click(cell('Play'))
    expect(cell('Play synthwave music')).toBeInTheDocument()
    fireEvent.click(cell('Stop'))
    expect(cell('Play')).toBeInTheDocument()
  })
})
