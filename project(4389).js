const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const FILE_PATH = path.join(__dirname, 'books.json');

function readBooks() {
  try {
    const data = fs.readFileSync(FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading books file:', err);
    return [];
  }
}

function writeBooks(books) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error('Error writing to books file:', err);
  }
}

app.get('/books', (req, res) => {
  res.json(readBooks());
});

app.get('/books/available', (req, res) => {
  const availableBooks = readBooks().filter(b => b.available);
  res.json(availableBooks);
});

app.post('/books', (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || typeof available !== 'boolean') {
    return res.status(400).json({ message: 'Invalid book data' });
  }
  const books = readBooks();
  const newBook = { id: books.length ? books[books.length - 1].id + 1 : 1, title, author, available };
  books.push(newBook);
  writeBooks(books);
  res.status(201).json(newBook);
});

app.put('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;
  const books = readBooks();
  const book = books.find(b => b.id === id);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  if (title !== undefined) book.title = title;
  if (author !== undefined) book.author = author;
  if (available !== undefined) book.available = available;

  writeBooks(books);
  res.json(book);
});

app.delete('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const books = readBooks();
  const filteredBooks = books.filter(b => b.id !== id);
  if (books.length === filteredBooks.length) return res.status(404).json({ message: 'Book not found' });

  writeBooks(filteredBooks);
  res.json({ message: 'Book deleted successfully' });
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));



