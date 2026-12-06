
import { createContext, useContext, useEffect, useReducer } from 'react';

// Create the context
const ReadingListContext = createContext(null);

// LocalStorage key
const STORAGE_KEY = 'readingList';

// Restore saved books when the application loads
const getInitialReadingList = () => {
  try {
    const savedList = localStorage.getItem(STORAGE_KEY);
    return savedList ? JSON.parse(savedList) : [];
  } catch (error) {
    console.error('Failed to restore reading list:', error);
    return [];
  }
};

// Reading list reducer
export const readingListReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_BOOK': {
      const bookExists = state.some(
        (book) => String(book.id) === String(action.payload.id)
      );

      if (bookExists) return state;

      return [...state, action.payload];
    }

    case 'UPDATE_BOOK':
      return state.map((book) =>
        String(book.id) === String(action.payload.id)
          ? { ...book, ...action.payload.updates }
          : book
      );

    case 'REMOVE_BOOK':
      return state.filter(
        (book) => String(book.id) !== String(action.payload)
      );

    case 'CLEAR_LIST':
      return [];

    default:
      return state;
  }
};

// Provider component
export const ReadingListProvider = ({ children }) => {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialReadingList
  );

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList));
    } catch (error) {
      console.error('Failed to save reading list:', error);
    }
  }, [readingList]);

  // Reading list actions
  const addBook = (book) => {
    dispatch({ type: 'ADD_BOOK', payload: book });
  };

  const updateBook = (id, updates) => {
    dispatch({
      type: 'UPDATE_BOOK',
      payload: { id, updates },
    });
  };

  const removeBook = (id) => {
    dispatch({ type: 'REMOVE_BOOK', payload: id });
  };

  const clearList = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  return (
    <ReadingListContext.Provider
      value={{
        readingList,
        readingListCount: readingList.length,
        addBook,
        updateBook,
        removeBook,
        clearList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
};

// Custom hook for accessing reading list state
export const useReadingList = () => {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      'useReadingList must be used within a ReadingListProvider'
    );
  }

  return context;
};
