
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import 'dotenv/config';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

function normalize(value: string): string {
  return value
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function bookKey(title: string, author: string): string {
  return `${normalize(title)}::${normalize(author)}`;
}

async function main() {
  // 1. Create or verify genres
  const fiction = await prisma.genre.upsert({
    where: { name: 'Fiction' },
    update: {},
    create: { name: 'Fiction' },
  });

  const science = await prisma.genre.upsert({
    where: { name: 'Science' },
    update: {},
    create: { name: 'Science' },
  });

  const history = await prisma.genre.upsert({
    where: { name: 'History' },
    update: {},
    create: { name: 'History' },
  });

  const technology = await prisma.genre.upsert({
    where: { name: 'Technology' },
    update: {},
    create: { name: 'Technology' },
  });

  // 2. Define sample books
  const books = [
    {
      isbn: 'LIB-FIC-001',
      title: 'Things Fall Apart',
      author: 'Chinua Achebe',
      description: 'A novel exploring Igbo culture and colonialism.',
      totalCopies: 5,
      genreId: fiction.id,
    },
    {
      isbn: 'LIB-FIC-002',
      title: 'The River Between',
      author: "Ngugi wa Thiong'o",
      description: 'A novel about tradition, culture, and change.',
      totalCopies: 4,
      genreId: fiction.id,
    },
    {
      isbn: 'LIB-FIC-003',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      description: 'A story exploring wealth, love, and the American Dream.',
      totalCopies: 3,
      genreId: fiction.id,
    },
    {
      isbn: 'LIB-FIC-004',
      title: 'Animal Farm',
      author: 'George Orwell',
      description: 'A political allegory about power and corruption.',
      totalCopies: 6,
      genreId: fiction.id,
    },
    {
      isbn: 'LIB-SCI-001',
      title: 'A Brief History of Time',
      author: 'Stephen Hawking',
      description: 'An introduction to cosmology and the universe.',
      totalCopies: 4,
      genreId: science.id,
    },
    {
      isbn: 'LIB-SCI-002',
      title: 'The Selfish Gene',
      author: 'Richard Dawkins',
      description: 'An exploration of evolution and genetics.',
      totalCopies: 3,
      genreId: science.id,
    },
    {
      isbn: 'LIB-SCI-003',
      title: 'Cosmos',
      author: 'Carl Sagan',
      description: 'A journey through space, science, and discovery.',
      totalCopies: 5,
      genreId: science.id,
    },
    {
      isbn: 'LIB-SCI-004',
      title: 'The Origin of Species',
      author: 'Charles Darwin',
      description: 'A foundational work on biological evolution.',
      totalCopies: 2,
      genreId: science.id,
    },
    {
      isbn: 'LIB-HIS-001',
      title: 'The Art of War',
      author: 'Sun Tzu',
      description: 'An ancient text on strategy and military thinking.',
      totalCopies: 3,
      genreId: history.id,
    },
    {
      isbn: 'LIB-HIS-002',
      title: 'Long Walk to Freedom',
      author: 'Nelson Mandela',
      description: 'An autobiography of Nelson Mandela.',
      totalCopies: 5,
      genreId: history.id,
    },
    {
      isbn: 'LIB-HIS-003',
      title: 'The Wretched of the Earth',
      author: 'Frantz Fanon',
      description: 'A study of colonialism and decolonization.',
      totalCopies: 2,
      genreId: history.id,
    },
    {
      isbn: 'LIB-HIS-004',
      title: 'Guns, Germs, and Steel',
      author: 'Jared Diamond',
      description: 'An exploration of the development of human societies.',
      totalCopies: 4,
      genreId: history.id,
    },
    {
      isbn: 'LIB-TEC-001',
      title: 'Clean Code',
      author: 'Robert C. Martin',
      description: 'Principles and practices for writing maintainable code.',
      totalCopies: 5,
      genreId: technology.id,
    },
    {
      isbn: 'LIB-TEC-002',
      title: 'The Pragmatic Programmer',
      author: 'David Thomas and Andrew Hunt',
      description: 'Practical advice for software development.',
      totalCopies: 3,
      genreId: technology.id,
    },
    {
      isbn: 'LIB-TEC-003',
      title: 'Introduction to Algorithms',
      author: 'Thomas H. Cormen et al.',
      description: 'A comprehensive introduction to computer algorithms.',
      totalCopies: 2,
      genreId: technology.id,
    },
  ];

  // 3. Load existing catalogue identifiers
  const existingBooks = await prisma.book.findMany({
    select: {
      isbn: true,
      title: true,
      author: true,
    },
  });

  const existingIsbns = new Set(
    existingBooks.map((book) => book.isbn),
  );

  const existingBookKeys = new Set(
    existingBooks.map((book) => bookKey(book.title, book.author)),
  );

  // 4. Insert only books that do not already exist
  let insertedCount = 0;
  let skippedCount = 0;

  for (const book of books) {
    const key = bookKey(book.title, book.author);

    if (
      existingIsbns.has(book.isbn) ||
      existingBookKeys.has(key)
    ) {
      skippedCount++;
      continue;
    }

    await prisma.book.create({
      data: book,
    });

    // Update the sets immediately to prevent duplicates
    // within the same seed execution.
    existingIsbns.add(book.isbn);
    existingBookKeys.add(key);

    insertedCount++;
  }

  // 5. Display results
  console.log('Database seeding completed successfully!');
  console.log(`New books added: ${insertedCount}`);
  console.log(`Existing books skipped: ${skippedCount}`);
  console.log(`Genres created or verified: 4`);
  console.log(`Total sample books processed: ${books.length}`);
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
