import { expect, afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import matchers from "@testing-library/jest-dom/matchers";

// extends Vitest's expect method with methods from react-testing-library
expect.extend(matchers);

// runs a cleanup after each test case (e.g. clearing jsdom)
afterEach(() => {
  cleanup();
});

// Mock axios globally to prevent rate-limiting (429) and network dependency during tests
vi.mock("axios", () => {
  return {
    default: {
      get: vi.fn((url) => {
        if (url.includes("Harry%20Potter") || url.includes("Harry Potter")) {
          return Promise.resolve({
            data: {
              items: Array.from({ length: 8 }, (_, i) => ({
                id: `hp-book-${i}`,
                volumeInfo: {
                  title: `Harry Potter and the Chamber of Secrets ${i + 1}`,
                  authors: ["J.K. Rowling"],
                  imageLinks: {
                    thumbnail: `http://books.google.com/books/content?id=hp-${i}&zoom=1`
                  }
                }
              }))
            }
          });
        }
        return Promise.resolve({
          data: {
            items: []
          }
        });
      })
    }
  };
});
