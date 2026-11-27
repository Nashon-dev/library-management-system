
import { useState } from 'react'
import BookGrid from '../components/BookGrid'
import SearchBar from '../components/SearchBar'

function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [sortBy, setSortBy] = useState('')

  return (
    <main className="home-page">
      <h1>Library Book Catalogue</h1>
      <p>Browse our collection of books.</p>

      <div className="filters">
        <SearchBar onSearch={setSearch} />

        <select
          value={genreId}
          onChange={(event) => setGenreId(event.target.value)}
        >
          <option value="">All Genres</option>
          <option value="1">Fiction</option>
          <option value="2">Science</option>
          <option value="3">History</option>
          <option value="4">Technology</option>
        </select>

        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          <option value="">Default Order</option>
          <option value="title">Sort by Title</option>
          <option value="author">Sort by Author</option>
        </select>
      </div>

      <BookGrid
        genreId={genreId}
        search={search}
        sortBy={sortBy}
      />
    </main>
  )
}

export default HomePage
