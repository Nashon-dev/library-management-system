
import { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from './BookCard'

function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchBooks() {
      try {
        setLoading(true)
        setError('')

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/books`,
          {
            params: {
              ...(genreId ? { genreId } : {}),
              ...(search ? { search } : {}),
            },
          },
        )

        setBooks(response.data.data)
      } catch (err) {
        console.error('Failed to fetch books:', err)
        setError('Unable to load books. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchBooks()
  }, [genreId, search])

  // Sort books alphabetically by title or author
  const sortedBooks = [...books].sort((a, b) => {
    if (!sortBy) return 0

    return a[sortBy].localeCompare(b[sortBy])
  })

  if (loading) {
    return (
      <div className="book-grid">
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="book-skeleton" key={index}>
            <div className="skeleton-title"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-text"></div>
            <div className="skeleton-button"></div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return <p>{error}</p>
  }

  if (sortedBooks.length === 0) {
    return <p>No books found.</p>
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  )
}

export default BookGrid
