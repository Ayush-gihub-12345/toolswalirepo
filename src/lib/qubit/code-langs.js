// The languages the QubitTools code runner offers. `id` must match a runner in public/vendor/qubit/code-worker.js.
// `engine` says what runs it, so the page can say where it comes from. Everything runs in the visitor's browser.
export const CODE_LANGUAGES = [
  {
    id: "javascript", label: "JavaScript", engine: "Your browser's own JavaScript", note: "Runs in a worker, so an infinite loop cannot freeze the page.",
    example: "// Use console.log to print\nconst nums = [1, 2, 3, 4];\nconst squares = nums.map((n) => n * n);\nconsole.log(\"squares:\", squares.join(\", \"));\nsquares.reduce((a, b) => a + b, 0);",
  },
  {
    id: "lua", label: "Lua", engine: "Lua 5.4 compiled to WebAssembly (wasmoon)", note: "Use print() to show output.",
    example: "-- Lua 5.4\nfor i = 1, 5 do\n  print(i, i * i)\nend\nprint(\"2 ^ 10 =\", 2 ^ 10)",
  },
  {
    id: "sql", label: "SQL", engine: "SQLite compiled to WebAssembly (sql.js)", note: "Each statement runs in a fresh in-memory database.",
    example: "CREATE TABLE books (title TEXT, year INTEGER);\nINSERT INTO books VALUES ('Dune', 1965), ('Neuromancer', 1984), ('Hyperion', 1989);\nSELECT title, year FROM books WHERE year > 1970 ORDER BY year;",
  },
  {
    id: "scheme", label: "Scheme", engine: "BiwaScheme (R6RS/R7RS in JavaScript)", note: "Use display or newline to print.",
    example: "(define (fact n) (if (= n 0) 1 (* n (fact (- n 1)))))\n(display (fact 10))\n(newline)\n(display (map (lambda (x) (* x x)) '(1 2 3 4)))",
  },
  {
    id: "prolog", label: "Prolog", engine: "Tau Prolog (an ISO-style Prolog in JavaScript)", note: "Write rules, then define main :- ... and the runner calls it.",
    example: "parent(tom, bob).\nparent(bob, ann).\nparent(bob, pat).\n\ngrandparent(X, Z) :- parent(X, Y), parent(Y, Z).\n\nmain :- grandparent(tom, Who), write(Who), nl.",
  },
  {
    id: "wat", label: "WebAssembly (WAT)", engine: "wabt: WAT text compiled to a real WebAssembly module", note: "A function named main is called and its result shown.",
    example: "(module\n  (func (export \"main\") (result i32)\n    i32.const 6\n    i32.const 7\n    i32.mul))",
  },
];

export const codeLanguageById = (id) => CODE_LANGUAGES.find((l) => l.id === id) || null;
