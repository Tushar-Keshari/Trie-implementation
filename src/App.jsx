import { useEffect, useState } from 'react'
import './App.css'

const DATAMUSE_URL = 'https://api.datamuse.com/sug'

function App() {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)

  useEffect(() => {
    const prefix = query.trim()

    if (!prefix) {
      return undefined
    }

    const controller = new AbortController()
    const timeoutId = window.setTimeout(async () => {
      setIsLoading(true)
      setError('')

      try {
        const response = await fetch(
          `${DATAMUSE_URL}?s=${encodeURIComponent(prefix)}&max=10`,
          { signal: controller.signal },
        )

        if (!response.ok) {
          throw new Error(`Datamuse returned ${response.status}`)
        }

        const data = await response.json()
        if (!controller.signal.aborted) {
          setSuggestions(data.map((item) => item.word))
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setSuggestions([])
          setError('Unable to load suggestions. Please try again.')
          console.error(requestError)
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }, 300)

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [query])

  const chooseWord = (word) => {
    setQuery(word)
    setIsOpen(false)
    setActiveIndex(-1)
  }

  const handleKeyDown = (event) => {
    if (!isOpen || suggestions.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((index) => (index + 1) % suggestions.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => (index <= 0 ? suggestions.length - 1 : index - 1))
    } else if (event.key === 'Enter' && activeIndex >= 0) {
      event.preventDefault()
      chooseWord(suggestions[activeIndex])
    } else if (event.key === 'Escape') {
      setIsOpen(false)
    }
  }

  const prefixLength = query.trim().length

  return (
    <main className="page">
      <section className="search-card">
        <p className="eyebrow">Word explorer</p>
        <h1>Find your next word.</h1>
        <p className="subtitle">Start typing and explore suggestions from Datamuse.</p>

        <div className="search">
          <label htmlFor="word-search">Search words</label>
          <div className="input-wrap">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m21 21-4.35-4.35m2.35-5.4A7.75 7.75 0 1 1 3.5 11.25a7.75 7.75 0 0 1 15.5 0Z" />
            </svg>
            <input
              id="word-search"
              value={query}
              placeholder="Type a prefix..."
              autoComplete="off"
              aria-expanded={isOpen}
              aria-controls="word-suggestions"
              onChange={(event) => {
                setQuery(event.target.value)
                setSuggestions([])
                setIsOpen(true)
                setActiveIndex(-1)
                if (!event.target.value.trim()) {
                  setError('')
                  setIsLoading(false)
                }
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
            />
          </div>

          {isOpen && query.trim() && (
            <div className="dropdown" id="word-suggestions" role="listbox">
              {isLoading ? (
                <p className="empty">Searching...</p>
              ) : error ? (
                <p className="empty">{error}</p>
              ) : suggestions.length > 0 ? (
                suggestions.map((word, index) => (
                  <button
                    type="button"
                    role="option"
                    aria-selected={activeIndex === index}
                    className={activeIndex === index ? 'active' : ''}
                    key={`${word}-${index}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => chooseWord(word)}
                  >
                    <span>
                      <strong>{word.slice(0, prefixLength)}</strong>
                      {word.slice(prefixLength)}
                    </span>
                    <span className="arrow">↗</span>
                  </button>
                ))
              ) : (
                <p className="empty">No words found for “{query.trim()}”</p>
              )}
            </div>
          )}
        </div>

        <p className="hint">
          <kbd>↑</kbd><kbd>↓</kbd> to navigate <span>·</span> <kbd>Enter</kbd> to select
        </p>
      </section>
    </main>
  )
}

export default App
