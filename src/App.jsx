import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const BOOKS_API_URL = "https://www.googleapis.com/books/v1/volumes";

function App() {
  const [query, setQuery] = useState("react js");
  const [books, setBooks] = useState([]);

  useEffect(() => {
    if (!query.trim()) {
      setBooks([]);
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      try {
        const response = await axios.get(BOOKS_API_URL, {
          params: { q: query },
          signal: controller.signal,
        });

        setBooks(response.data.items ?? []);
      } catch (error) {
        if (error.code === "ERR_CANCELED") return;
        console.error("Error fetching data: ", error);
        setBooks([]);
      }
    }, 500);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  return (
    <div className="App" style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>Find a Book</h1>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ padding: "5px", width: "250px", fontSize: "16px" }}
      />
      <ul style={{ marginTop: "20px", lineHeight: "1.6" }}>
        {books.map((book) => (
          <li key={book.id}>{book.volumeInfo.title}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
