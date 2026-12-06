
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { readingList, addBook } = useReadingList();

  // Check whether this book is already in the reading list
  const isAdded = readingList.some(
    (item) => String(item.id) === String(book.id)
  );

  const handleAddToReadingList = () => {
    addBook(book);
  };

  return (
    <div className="book-card">
      <h3>{book.title}</h3>

      <p>Author: {book.author}</p>

      <p>ISBN: {book.isbn}</p>

      <p>Total Copies: {book.totalCopies}</p>

      <Link to={`/books/${book.id}`}>
        View Details
      </Link>

      <div style={{ marginTop: '12px' }}>
        <button
          onClick={handleAddToReadingList}
          disabled={isAdded}
        >
          {isAdded ? 'Added to Reading List' : 'Add to Reading List'}
        </button>
      </div>
    </div>
  );
}

export default BookCard;
