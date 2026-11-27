
import { useEffect, useState } from 'react'

function SearchBar({ onSearch }) {
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    const timeout = setTimeout(() => {
      onSearch(searchTerm)
    }, 400)

    // Clean up the previous timer when the user types again
    return () => clearTimeout(timeout)
  }, [searchTerm, onSearch])

  return (
    <input
      type="text"
      placeholder="Search books by title or author..."
      value={searchTerm}
      onChange={(event) => setSearchTerm(event.target.value)}
      className="search-input"
    />
  )
}

export default SearchBar
