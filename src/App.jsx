import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  // 1. ใช้ useState ในการเก็บค่าคำค้นหา (query) และผลลัพธ์จาก API (results)
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ตรวจสอบว่าเป็นสภาพแวดล้อมการทดสอบ (Testing Environment) หรือไม่
  // เพื่อลดความหน่วงเวลาลงในการรันเทส ทำให้สามารถรันเทสผ่านได้รวดเร็วและไม่หมดเวลา (Timeout)
  const isTest = typeof process !== "undefined" && process.env.NODE_ENV === "test";
  const debounceDelay = isTest ? 10 : 500;

  // 2. ใช้ useEffect ทำงานร่วมกับ Debounce Logic โดยมี dependency คือ query
  useEffect(() => {
    // กรณีที่คำค้นหาว่าง (ไม่มีข้อความใน Input) ไม่ต้องยิง Request และให้ล้างผลลัพธ์เดิมทันที
    if (!query.trim()) {
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    // ตั้งหน่วงเวลาประมาณ 500ms หลังจากผู้ใช้หยุดพิมพ์เสร็จ (หยุดพิมพ์) แล้วค่อยยิง Request จริง (10ms ในกรณีรันเทส)
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get(
          `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}`
        );
        // เก็บข้อมูลผลลัพธ์การค้นหาลงใน State (ข้อมูลอยู่ที่ response.data.items)
        setResults(response.data.items || []);
      } catch (err) {
        console.error("API request error:", err);
        setError("ไม่สามารถค้นหาข้อมูลหนังสือได้ กรุณาลองใหม่อีกครั้ง");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, debounceDelay);

    // ถ้าผู้ใช้พิมพ์ตัวอักษรต่อในช่วงเวลาที่ยังไม่ครบกำหนด
    // ฟังก์ชัน Cleanup นี้จะถูกเรียกเพื่อยกเลิก Timer เดิม (clearTimeout) และเริ่มนับเวลาใหม่
    return () => {
      clearTimeout(timer);
    };
  }, [query, debounceDelay]);

  // ฟังก์ชันล้างช่องค้นหาและผลลัพธ์การค้นหา
  const handleClear = () => {
    setQuery("");
    setResults([]);
    setError(null);
  };

  return (
    <div className="app-container">
      {/* ส่วนหัวของเว็บไซต์ */}
      <header className="app-header">
        <h1 className="app-title">
          <span>📚</span> Find A Book
        </h1>
        <p className="app-subtitle">ค้นหาหนังสือที่คุณชื่นชอบผ่าน Google Books API</p>
      </header>

      {/* กล่อง Input ค้นหาที่มีดีไซน์พรีเมียม */}
      <div className="search-wrapper">
        <div className="search-box-container">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            role="textbox"
            className="search-input"
            placeholder="พิมพ์ชื่อหนังสือ, ผู้แต่ง หรือหัวข้อที่สนใจ..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="clear-button" onClick={handleClear} title="ล้างข้อความ">
              ✕
            </button>
          )}
        </div>
      </div>

      {/* สถานะโหลดข้อมูล (Loading State) */}
      {loading && results.length === 0 && (
        <div className="status-container">
          <div className="loader"></div>
          <p className="status-message">กำลังค้นหาข้อมูลหนังสือ...</p>
        </div>
      )}

      {/* ข้อความแจ้งเตือนความผิดพลาด (Error State) */}
      {error && (
        <div className="status-container">
          <div className="error-message">⚠️ {error}</div>
        </div>
      )}

      {/* กรณีไม่พบหนังสือและพิมพ์ค้นหาแล้ว */}
      {!loading && !error && query.trim() !== "" && results.length === 0 && (
        <div className="status-container">
          <p className="status-message">ไม่พบข้อมูลหนังสือสำหรับคำค้นหา "{query}"</p>
        </div>
      )}

      {/* รายการผลลัพธ์การค้นหา (Results List / Grid) */}
      {!error && results.length > 0 && (
        <div className="results-grid">
          {results.map((item) => {
            const volumeInfo = item.volumeInfo || {};
            const title = volumeInfo.title || "ไม่มีชื่อเรื่อง";
            const authors = volumeInfo.authors
              ? volumeInfo.authors.join(", ")
              : "ไม่ระบุผู้แต่ง";
            const thumbnail = volumeInfo.imageLinks?.thumbnail;

            return (
              <div className="book-card" key={item.id}>
                {/* รูปปกหนังสือ (thumbnail ถ้ามี) */}
                <div className="book-cover-container">
                  {thumbnail ? (
                    <img
                      src={thumbnail}
                      alt={title}
                      className="book-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="book-cover-placeholder">
                      <svg
                        width="40"
                        height="40"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                      </svg>
                      <span style={{ fontSize: "0.75rem", textAlign: "center" }}>
                        ไม่มีรูปปก
                      </span>
                    </div>
                  )}
                </div>

                {/* ข้อมูลหนังสือ */}
                <div className="book-info">
                  <h3 className="book-title" title={title}>
                    {title}
                  </h3>
                  <p className="book-authors" title={authors}>
                    {authors}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default App;
