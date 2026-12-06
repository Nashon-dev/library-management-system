
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function ReadingListPage() {
  const { readingList, removeBook, clearList } = useReadingList();

  return (
    <main style={{ padding: '24px 5%' }}>
      <h1>My Reading List</h1>

      {readingList.length === 0 ? (
        <div>
          <p>Your reading list is currently empty.</p>
          <Link to="/">Browse Books</Link>
        </div>
      ) : (
        <>
          <p>You have {readingList.length} saved book(s).</p>

          <button onClick={clearList}>
            Clear Reading List
          </button>

          <div className="book-grid" style={{ marginTop: '24px' }}>
            {readingList.map((book) => (
              <div className="book-card" key={book.id}>
                <h3>{book.title}</h3>

                <p>Author: {book.author}</p>

                <p>ISBN: {book.isbn}</p>

                <Link to={`/books/${book.id}`}>
                  View Details
                </Link>

                <div style={{ marginTop: '12px' }}>
                  <button onClick={() => removeBook(book.id)}>
                    Remove from Reading List
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default ReadingListPage;
