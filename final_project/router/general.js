const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// Register a new user
public_users.post("/register", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(404).json({ message: "Unable to register user. Username and password are required." });
    }
    if (!isValid(username)) {
        return res.status(404).json({ message: "User already exists!" });
    }
    users.push({ "username": username, "password": password });
    return res.status(200).json({ message: "User successfully registered. Now you can login" });
});

// ---------------------------------------------------------------------------
// Tasks 1-4: synchronous data access wrapped in Promises
// ---------------------------------------------------------------------------

const getAllBooks = () => {
    return new Promise((resolve, reject) => {
        resolve(books);
    });
};

const getBookByISBN = (isbn) => {
    return new Promise((resolve, reject) => {
        if (books[isbn]) {
            resolve(books[isbn]);
        } else {
            reject({ status: 404, message: `Book with ISBN ${isbn} not found` });
        }
    });
};

const getBooksByAuthor = (author) => {
    return new Promise((resolve, reject) => {
        const result = Object.keys(books)
            .filter((isbn) => books[isbn].author.toLowerCase() === author.toLowerCase())
            .map((isbn) => ({ isbn, title: books[isbn].title, reviews: books[isbn].reviews }));
        if (result.length > 0) {
            resolve(result);
        } else {
            reject({ status: 404, message: `No books found by author ${author}` });
        }
    });
};

const getBooksByTitle = (title) => {
    return new Promise((resolve, reject) => {
        const result = Object.keys(books)
            .filter((isbn) => books[isbn].title.toLowerCase() === title.toLowerCase())
            .map((isbn) => ({ isbn, author: books[isbn].author, reviews: books[isbn].reviews }));
        if (result.length > 0) {
            resolve(result);
        } else {
            reject({ status: 404, message: `No books found with title ${title}` });
        }
    });
};

// Get the book list available in the shop (async/await)
public_users.get('/', async function (req, res) {
    try {
        const allBooks = await getAllBooks();
        return res.status(200).send(JSON.stringify({ books: allBooks }, null, 4));
    } catch (err) {
        return res.status(500).json({ message: "Error retrieving books" });
    }
});

// Get book details based on ISBN (Promise callbacks)
public_users.get('/isbn/:isbn', function (req, res) {
    getBookByISBN(req.params.isbn)
        .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
        .catch((err) => res.status(err.status || 500).json({ message: err.message }));
});

// Get book details based on author (Promise callbacks)
public_users.get('/author/:author', function (req, res) {
    getBooksByAuthor(req.params.author)
        .then((booksByAuthor) => res.status(200).send(JSON.stringify({ booksbyauthor: booksByAuthor }, null, 4)))
        .catch((err) => res.status(err.status || 500).json({ message: err.message }));
});

// Get all books based on title (async/await)
public_users.get('/title/:title', async function (req, res) {
    try {
        const booksByTitle = await getBooksByTitle(req.params.title);
        return res.status(200).send(JSON.stringify({ booksbytitle: booksByTitle }, null, 4));
    } catch (err) {
        return res.status(err.status || 500).json({ message: err.message });
    }
});

// Get book review
public_users.get('/review/:isbn', function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
    }
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
});

// ---------------------------------------------------------------------------
// Tasks 10-13: client functions that call the API above using Axios
// (async/await and Promise callbacks)
// ---------------------------------------------------------------------------

// Task 10: get all books using async/await with Axios
const fetchAllBooks = async () => {
    try {
        const response = await axios.get(`${BASE_URL}/`);
        return response.data;
    } catch (error) {
        throw new Error(`Error fetching all books: ${error.message}`);
    }
};

// Task 11: get book details by ISBN using Promise callbacks with Axios
const fetchBookByISBN = (isbn) => {
    return axios.get(`${BASE_URL}/isbn/${isbn}`)
        .then((response) => response.data)
        .catch((error) => {
            throw new Error(`Error fetching book with ISBN ${isbn}: ${error.message}`);
        });
};

// Task 12: get book details by author using async/await with Axios
const fetchBooksByAuthor = async (author) => {
    try {
        const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
        return response.data;
    } catch (error) {
        throw new Error(`Error fetching books by author ${author}: ${error.message}`);
    }
};

// Task 13: get book details by title using Promise callbacks with Axios
const fetchBooksByTitle = (title) => {
    return axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`)
        .then((response) => response.data)
        .catch((error) => {
            throw new Error(`Error fetching books with title ${title}: ${error.message}`);
        });
};

module.exports.general = public_users;
module.exports.fetchAllBooks = fetchAllBooks;
module.exports.fetchBookByISBN = fetchBookByISBN;
module.exports.fetchBooksByAuthor = fetchBooksByAuthor;
module.exports.fetchBooksByTitle = fetchBooksByTitle;
