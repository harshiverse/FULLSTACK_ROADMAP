window.APP_DATA = window.APP_DATA || {};
window.APP_DATA.tests = [
  {
    "week": 1,
    "title": "Week 1 Assessment · Java Fundamentals, Time Complexity & Arrays (70 Marks)",
    "test_date": "2027-01-19",
    "sections": [
      "Java (5 marks): Explain JVM, JDK and JRE",
      "Java (5 marks): Write a Java program to check prime numbers",
      "Arrays (5 marks): Reverse an array without using another array",
      "Arrays (5 marks): Find the second-largest distinct element",
      "Complexity (10 marks): Analyse nested loops and determine Big-O",
      "Complexity (5 marks): Compare O(n), O(n log n) and O(n²)",
      "Prefix sums (10 marks): Implement range-sum queries",
      "Frequency (5 marks): Find the frequency of each element",
      "Kadane (10 marks): Find the maximum subarray sum",
      "Optimization (10 marks): Explain brute force versus optimized approaches"
    ],
    "pass": "50/70 minimum; ≥60% in practical coding; no copied solutions; must explain complexity. Rule: Do not advance to Week 2 if fundamentals are not independent—run a catch-up session first.",
    "review": "Formal assessment on Tuesday, 19 January (shifted 1 day due to Lohri & Makar Sankranti holidays). Rewrite missed templates and re-solve weak problems after 1, 3, 7, and 14 days."
  },
  {
    "week": 2,
    "title": "Week 2 Assessment · Strings, Hashing, Two Pointers & Sliding Window (70 Marks)",
    "test_date": "2027-01-25",
    "sections": [
      "Strings (5 marks): Explain String immutability and StringBuilder",
      "Strings (5 marks): Reverse words in a sentence",
      "Hashing (5 marks): Find the first non-repeating character",
      "Hashing (10 marks): Group anagrams using HashMap",
      "Two pointers (5 marks): Solve Two Sum II using two pointers",
      "Two pointers (5 marks): Remove duplicates in-place",
      "Sliding window (10 marks): Find maximum sum of a fixed-size window",
      "Sliding window (10 marks): Find longest substring without repeating characters",
      "Complexity (5 marks): Compare brute-force and optimized approaches",
      "Pattern recognition (10 marks): Identify the correct pattern for three unseen problems"
    ],
    "pass": "Minimum 50/70; at least 60% in practical coding; correct time & space complexity analysis; able to explain why a pattern was selected.",
    "review": "Formal assessment and correction session on Jan 25 before Week 3 introduction. Use daily 45–60m catch-up block to rewrite weak solutions from scratch."
  },
  {
    "week": 3,
    "title": "Week 3 Assessment · Searching, Sorting & Binary Search (70 Marks)",
    "test_date": "2027-02-01",
    "sections": [
      "Explain linear vs binary search with complexities (5 marks)",
      "Implement binary search iteratively in Java (5 marks)",
      "Implement lower bound and explain its boundary logic (5 marks)",
      "Implement insertion sort (5 marks)",
      "Compare bubble, selection and insertion sort (5 marks)",
      "Find first and last occurrence in a sorted array (10 marks)",
      "Search in a rotated sorted array (10 marks)",
      "Solve a binary search on answer problem and justify monotonicity (10 marks)",
      "Implement merge sort and explain its complexity (10 marks)",
      "Merge overlapping intervals (5 marks)"
    ],
    "pass": "Minimum 50/70; ≥60% practical coding marks; explain time & space complexity; identify when binary search applies; write ≥1 sorting algorithm without notes.",
    "review": "If score is below 50, use the next study block to repair weak areas rather than blindly advancing to Week 4 (Linked Lists, Stacks & Queues)."
  },
  {
    "week": 4,
    "title": "Week 4 Assessment · Linked Lists, Stacks & Queues (70 Marks)",
    "test_date": "2027-02-08",
    "sections": [
      "Explain arrays vs linked lists (5 marks)",
      "Implement insertion and deletion in a singly linked list (5 marks)",
      "Reverse a linked list iteratively (10 marks)",
      "Detect a linked list cycle and explain Floyd's algorithm (5 marks)",
      "Find the nth node from the end (5 marks)",
      "Implement a stack using an array or linked list (5 marks)",
      "Solve a balanced parentheses problem (5 marks)",
      "Implement a queue and explain circular queue operations (10 marks)",
      "Solve a next greater element problem using a monotonic stack (10 marks)",
      "Explain and implement sliding window maximum using a deque (10 marks)"
    ],
    "pass": "Minimum 50/70; ≥60% practical coding marks; explain pointer manipulation, LIFO vs FIFO, stack/queue/deque selection & time complexity.",
    "review": "If unable to reverse a linked list or implement basic stack/queue operations independently, fix those gaps before advancing to Week 5 (Recursion & Backtracking)."
  },
  {
    "week": 5,
    "title": "Week 5 Assessment · Recursion & Backtracking (70 Marks)",
    "test_date": "2027-02-15",
    "sections": [
      "Explain recursion, base case and recursive case (5 marks)",
      "Write factorial and Fibonacci using recursion (5 marks)",
      "Trace a recursive function and draw its call stack (5 marks)",
      "Check whether an array is sorted recursively (5 marks)",
      "Generate all subsets of a given array (10 marks)",
      "Generate permutations of distinct elements (10 marks)",
      "Solve a Combination Sum problem (10 marks)",
      "Generate balanced parentheses using backtracking (10 marks)",
      "Solve a basic grid-based backtracking problem (10 marks)"
    ],
    "pass": "Minimum 50/70; ≥60% practical coding marks; identify base cases, explain choose–explore–undo, draw recursion tree & restore state.",
    "review": "If unable to explain what each recursive call represents, repair fundamentals before advancing into Trees/BSTs and Dynamic Programming."
  },
  {
    "week": 6,
    "title": "Week 6 Assessment · Binary Trees & Binary Search Trees (70 Marks)",
    "test_date": "2027-02-22",
    "sections": [
      "Explain binary tree terminology and types (5 marks)",
      "Implement preorder, inorder and postorder traversal (10 marks)",
      "Implement level-order traversal using a queue (5 marks)",
      "Find the height and diameter of a binary tree (10 marks)",
      "Check whether a binary tree is balanced (5 marks)",
      "Implement BST search and insertion (10 marks)",
      "Validate whether a binary tree is a BST (5 marks)",
      "Implement BST deletion and explain its three cases (10 marks)",
      "Find the kth smallest element in a BST (5 marks)",
      "Solve a tree LCA problem and explain the approach (5 marks)"
    ],
    "pass": "Minimum 50/70; ≥60% practical coding marks; implement all 4 traversals independently; explain binary tree vs BST and BST search/insert/delete.",
    "review": "If unable to trace recursive traversals or explain the 3 BST deletion cases, run another practice session before Week 7 (Heaps, Priority Queues, Tries & Greedy)."
  },
  {
    "week": 7,
    "title": "Week 7 Assessment · Heaps, Tries & Greedy Algorithms (70 Marks)",
    "test_date": "2027-03-01",
    "sections": [
      "Explain min-heap vs max-heap and their operations (5 marks)",
      "Implement a heap-based solution for Kth Largest Element (10 marks)",
      "Explain Top K Frequent Elements and its complexity (5 marks)",
      "Implement Trie insert, search and startsWith (10 marks)",
      "Explain trie complexity and applications (5 marks)",
      "Solve a prefix-based trie problem (5 marks)",
      "Solve a basic greedy scheduling problem (10 marks)",
      "Solve Jump Game and explain the greedy choice (10 marks)",
      "Analyze a greedy problem where the strategy fails or needs justification (5 marks)",
      "Identify the correct pattern for two unseen problems (5 marks)"
    ],
    "pass": "Minimum 50/70; ≥60% practical coding marks; explain time & space complexity and why the selected algorithm works (no copied solutions).",
    "review": "Do not rush into Week 8 (Graphs) if still unable to implement a heap, trie, or basic greedy solution independently."
  },
  {
    "week": 8,
    "title": "Week 8 Assessment · Graphs (BFS, DFS, Cycles, Topo Sort & DSU) (70 Marks)",
    "test_date": "2027-03-08",
    "sections": [
      "Explain graph representations and their complexities (5 marks)",
      "Implement BFS (5 marks)",
      "Implement DFS (5 marks)",
      "Solve Number of Islands or equivalent grid traversal (10 marks)",
      "Find connected components (5 marks)",
      "Detect a cycle in an undirected graph (5 marks)",
      "Explain directed cycle detection (5 marks)",
      "Implement Kahn's topological sorting algorithm (10 marks)",
      "Implement DSU with path compression and union by size (10 marks)",
      "Solve a DSU-based connectivity problem (5 marks)",
      "Explain the difference between BFS, DFS and DSU (5 marks)"
    ],
    "pass": "Minimum 50/70; ≥60% practical coding marks; explain complexities, handle disconnected graphs, and demonstrate visited/parent/indegree tracking.",
    "review": "Become comfortable drawing a graph, tracing visited states manually, and translating into Java before moving into Week 9 (Shortest Paths, MSTs & DP Foundations)."
  },
  {
    "week": 9,
    "title": "Week 9 Assessment · Advanced Graphs & Dynamic Programming Foundations (70 Marks)",
    "test_date": "2027-03-15",
    "sections": [
      "Explain Dijkstra's algorithm and its limitations (5 marks)",
      "Implement Dijkstra using a priority queue (10 marks)",
      "Explain Bellman-Ford and negative-cycle detection (5 marks)",
      "Compare Prim's and Kruskal's algorithms (5 marks)",
      "Implement Kruskal using DSU (5 marks)",
      "Explain memoization vs tabulation (5 marks)",
      "Implement Climbing Stairs using DP (5 marks)",
      "Solve House Robber using space-optimized DP (10 marks)",
      "Solve Unique Paths or Minimum Path Sum (10 marks)",
      "Solve a Coin Change or Subset Sum problem (10 marks)"
    ],
    "pass": "Minimum 50/70; ≥60% practical coding marks; explain DP state definitions & transitions and graph algorithm selection without copying templates.",
    "review": "If struggling with DP state transitions, spend additional time on Week 9 before moving into Week 10 Advanced DP, Bit Manipulation, Math & Mock Interviews."
  },
  {
    "week": 10,
    "title": "Final DSA Evaluation · Complete 10-Week Assessment (70 Marks)",
    "test_date": "2027-03-22",
    "sections": [
      "Arrays and strings: Solve one unseen array/string problem (10 marks)",
      "Searching and sorting: Binary search or sorting problem (5 marks)",
      "Linked lists, stacks and queues: Implement or solve one problem (5 marks)",
      "Trees and BST: Traversal, BST or LCA problem (5 marks)",
      "Heaps and tries: Top K or prefix-search problem (5 marks)",
      "Greedy: Explain and implement a greedy strategy (5 marks)",
      "Graphs: BFS/DFS or cycle detection (10 marks)",
      "Advanced graphs: Shortest path or DSU problem (5 marks)",
      "Dynamic Programming: One medium DP problem (10 marks)",
      "Bit manipulation / mathematics: One implementation problem (5 marks)",
      "Complexity and explanation: Analyze solutions and defend choices (5 marks)"
    ],
    "pass": "Minimum 50/70; ≥60% practical coding marks; no editorials or AI assistance; explain complexity, edge cases & independent reasoning.",
    "review": "Keep an ongoing DSA revision cadence alongside Frontend (HTML/CSS/JS) rather than abandoning DSA practice."
  },
  {
    "week": 11,
    "title": "Week 11 Assessment — HTML5, Semantics, Forms, Tables, Accessibility & SEO (70 Marks)",
    "test_date": "2027-03-29",
    "sections": [
      "1. Document Structure & Meta (6m): Explain the purpose of <!DOCTYPE html>, <meta charset=\"UTF-8\">, viewport meta, and <head> vs <body>.",
      "2. Elements & Nesting (6m): Distinguish block-level, inline, and void elements with 3 HTML5 examples of each.",
      "3. Semantic Landmarks (8m): Contrast <div> against <header>, <nav>, <main>, <article>, <section>, <aside>, and <footer>; explain valid heading hierarchy.",
      "4. Hyperlinks & Navigation Safety (6m): Explain relative vs absolute URLs, #fragment links, mailto:/tel: URIs, and why external target=\"_blank\" links use rel=\"noopener noreferrer\".",
      "5. Lists & Media Accessibility (6m): Compare <ul>, <ol>, and <dl>, and write a semantic <figure>/<figcaption> image block with accessible alt text and intrinsic dimensions.",
      "6. Forms & HTTP Methods (8m): Compare GET vs POST on <form>; wire an accessible password + email login form using explicit <label for=\"...\"> associations.",
      "7. Form Validation (6m): Use required, min, max, and pattern for native HTML validation, and explain why client-side validation never replaces server-side checks.",
      "8. Accessible HTML Tables (8m): Build a college timetable fragment using <caption>, <thead>, <tbody>, <tfoot>, <th scope=\"col|row\">, rowspan, and colspan.",
      "9. Web Accessibility & ARIA (8m): Explain keyboard focus order, accessible form error labeling, and the First Rule of ARIA (\"do not use ARIA when native HTML suffices\").",
      "10. SEO & Open Graph Metadata (4m): Write title, meta description, canonical <link>, and Open Graph tags suitable for a multi-page college portal.",
      "11. Practical Debugging (4m): Describe how to use Browser DevTools Elements pane and the W3C Nu Validator to diagnose unclosed tags or broken nesting."
    ],
    "pass": "Score >= 52/70 marks (~75%), build semantic multi-page HTML cleanly without frameworks, pass W3C Nu HTML Validator with 0 errors on your 5-page College Website, and verify full keyboard navigation.",
    "review": "Re-read MDN HTML Elements/Forms guides for any missed tags, inspect failed validator messages on your 5-page College Website, and fix semantic/a11y gaps before starting Week 12 CSS."
  },
  {
    "week": 12,
    "title": "Week 12 Assessment — CSS3, Selectors, Box Model, Flexbox, Grid & Responsive Design (70 Marks)",
    "test_date": "2027-04-05",
    "sections": [
      "1. CSS Syntax & Stylesheet Types (5m): Explain CSS rule anatomy and contrast inline, internal and external stylesheets (including why external stylesheets scale cleanly).",
      "2. Selectors & Specificity (10m): Use descendant, child, sibling, attribute, pseudo-class and pseudo-element selectors; compute exact specificity weights and explain cascade/!important risks.",
      "3. CSS Box Model (5m): Explain content, padding, border, margin, content-box vs border-box and vertical margin collapsing.",
      "4. Flexbox Navigation Bar (5m): Implement a horizontal responsive navbar with logo left, links right, centered vertical alignment and consistent gap.",
      "5. CSS Grid Layout (10m): Build a responsive multi-card layout using grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)), gap and grid areas.",
      "6. Positioning & Stacking Contexts (5m): Differentiate static, relative, absolute, fixed and sticky positioning and explain how z-index and stacking contexts interact.",
      "7. Media Queries & Responsiveness (10m): Adapt a multi-column layout cleanly across desktop, tablet and mobile breakpoints using content-driven media queries.",
      "8. Responsive Typography (5m): Write fluid typography with clamp(), explain rem vs em vs vw, and maintain readable line-height.",
      "9. Transitions & Keyframe Animations (5m): Create an interactive hover transition and a @keyframes entrance animation respecting prefers-reduced-motion.",
      "10. Layout & Overflow Debugging (5m): Diagnose horizontal overflow, unintended element wrapping and broken flexbox shrinking using browser DevTools.",
      "11. CSS Architecture & Reusable Styles (5m): Organize CSS variables (:root), separate layout vs component styles and avoid over-specific selectors."
    ],
    "pass": "Score >= 50/70 marks (~71%), achieve >= 60% of practical marks, verify responsive rendering across multiple viewport widths with zero unnecessary !important usage, build Flexbox & Grid independently, and clearly distinguish layout vs positioning vs responsiveness.",
    "review": "Inspect failed layout sections in Chrome DevTools Computed/Grid/Flex panes, recreate a target webpage screenshot cleanly from a blank HTML/CSS file without copying source code, and eliminate horizontal overflow before moving into Week 13 JavaScript."
  },
  {
    "week": 13,
    "title": "Week 13 Assessment — Responsive UI + Browser + JavaScript Basics (70 Marks)",
    "test_date": "2027-04-12",
    "sections": [
      "1. JavaScript & Execution Environment (5m): Explain how browsers execute JS (V8, runtime, console), JS vs Java, and script defer vs async.",
      "2. var vs let vs const (5m): Contrast scope, reassignment, redeclaration, hoisting behavior and Temporal Dead Zone across var, let and const.",
      "3. Primitive vs Reference Types (5m): List JS primitive types vs objects/arrays and trace mutation vs value copying with typeof examples.",
      "4. Type Conversion & Coercion (5m): Demonstrate explicit vs implicit conversion (Number(), parseInt(), Boolean()) and == vs === edge cases.",
      "5. Conditionals & Loops Programming (10m): Write a clean multi-condition loop program using guard clauses, for/for...of and avoid off-by-one/infinite errors.",
      "6. Functions & Return Values (5m): Compare declarations, expressions and arrow functions; explain explicit return vs implicit undefined and callbacks.",
      "7. Array Methods Problem-Solving (10m): Solve an array transformation task independently using filter(), map(), and reduce() while keeping original data unmutated.",
      "8. Objects, Destructuring & Spread (5m): Extract nested properties with object destructuring and clone/update properties safely via spread syntax.",
      "9. Scope, Hoisting & Call Stack (10m): Trace global/function/block scope chain lookups, hoisting behavior and call stack frames during function execution.",
      "10. Basic DOM Interaction (10m): Select elements via querySelector, attach addEventListener, prevent default form reload if applicable, and create/update DOM nodes dynamically.",
      "11. Responsive UI & Browser Craft Integration: Verify mobile-first responsiveness, clean positioning/z-index stacking, prefers-reduced-motion transitions and accessible form interaction alongside JS DOM logic."
    ],
    "pass": "Score >= 50/70 marks (~71%), earn >= 60% in practical coding, write functions independently without tutorial reference, explain array methods (map vs forEach) and scope/hoisting clearly, and demonstrate working DOM interaction.",
    "review": "Re-read JavaScript.info sections on functions, closures/scope and array methods; trace any hoisting/reference bugs line by line in Chrome DevTools debugger; rewrite DOM click/list handlers from blank JS before moving into Week 14 DOM Events & Browser APIs."
  },
  {
    "week": 14,
    "title": "Week 14 Assessment — JS, DOM, ES6+, Async Fetch, TypeScript & React (70 Marks)",
    "test_date": "2027-04-20",
    "sections": [
      "1. JavaScript Fundamentals & Scope (10m): Explain var/let/const, hoisting & TDZ, primitive vs reference types, coercion and global/function/block scope.",
      "2. DOM & Event Handling (10m): Select/mutate nodes dynamically and implement event delegation + form validation using addEventListener().",
      "3. ES6+, Closures & Array Methods (10m): Solve data-transformation tasks using destructuring, spread/rest, closures, map, filter and reduce.",
      "4. Promises, Async/Await & Fetch (10m): Trace event-loop microtasks and write async/await Fetch error handling checking response.ok.",
      "5. TypeScript Fundamentals & Generics (10m): Define interfaces, union types, narrowing guards, generic <T> functions and Partial/Pick/Omit utility types.",
      "6. React Components, Props & State (10m): Build typed functional React components using props, keyed list rendering, useState and useEffect.",
      "7. Practical Application & Debugging (10m): Debug an API/state bug in the React GitHub Developer Dashboard cleanly without tutorial assistance."
    ],
    "pass": "Score >= 50/70 marks (~71%), push all 5 Week 14 deliverables/repos (including javascript-task-manager, github-user-explorer & github-developer-dashboard) with READMEs & screenshots, and verify responsive + API error states.",
    "review": "Revisit failed topics in wesbos/JavaScript30 or You Don't Know JS Yet, verify all GitHub READMEs & clean TypeScript builds, and confirm mastery before Week 15 Router/Context/Testing."
  },
  {
    "week": 15,
    "title": "Week 15 Assessment — React Architecture, Router, Context, APIs, Testing & Performance (70 Marks)",
    "test_date": "2027-04-26",
    "sections": [
      "1. Component Architecture & Composition (5m): Explain separation of concerns, feature-based folder structure and composition via children props.",
      "2. useEffect, useMemo & useCallback (10m): Explain dependency array rules, effect cleanups and when memoization helps vs adds overhead.",
      "3. Reusable Custom Hook (5m): Implement a typed custom React hook (e.g. useCounter / useDebounce / useLocalStorage) extracting stateful logic.",
      "4. React Router & Dynamic Routes (10m): Configure BrowserRouter, nested <Outlet /> dashboard layout, NavLink active state, useParams(:id) and 404 wildcard routing.",
      "5. Context API & Props Drilling (5m): Contrast props drilling with Context API, implement createContext + typed custom hook with runtime null check.",
      "6. API Fetching, Loading & Error States (10m): Build centralized API helper checking response.ok with AbortController and safe loading/empty/error UI states.",
      "7. Controlled Form & Validation (5m): Create a controlled TypeScript form validating user input cleanly with accessible error messages.",
      "8. React Performance Optimisation (5m): Explain why components re-render, stable list keys, React.memo and route-based React.lazy + Suspense.",
      "9. React Testing Library & Vitest (10m): Write component tests asserting real user interaction, form validation feedback or mocked API states.",
      "10. Production Builds & Env Variables (5m): Explain Vite VITE_* env variables, TypeScript/ESLint build gates and npm run build deployment checks."
    ],
    "pass": "Score >= 50/70 marks (~71%), achieve >= 60% in practical coding, working routes & API resilience, clear single-responsibility components, behavioral RTL tests, and passing npm run build.",
    "review": "Re-run React DevTools Profiler on slow paths, inspect any brittle RTL test assertions (test user behavior, not internals), and verify someone can clone and run your Student Platform before moving into Week 16 Next.js."
  },
  {
    "week": 16,
    "title": "Week 16 Assessment — Next.js App Router, Server Components, Server Actions & Deployment (70 Marks)",
    "test_date": "2027-05-03",
    "sections": [
      "1. React vs Next.js & Rendering Strategies (5m): Contrast CSR, SSR, SSG, ISR and browser hydration trade-offs.",
      "2. App Router & File-Based Routing (5m): Explain page.tsx, layout.tsx, template.tsx, loading.tsx, error.tsx, not-found.tsx, route groups and dynamic segments.",
      "3. Nested Layouts & Dynamic Routes (10m): Implement persistent shared dashboard layout wrapping nested pages plus async params [id] detail route.",
      "4. Server Components vs Client Components (10m): Contrast execution environment, server resource access, hook availability, \"use client\" boundaries and serialization.",
      "5. Server Component Data Fetching (5m): Write an async Server Component fetching external/server data cleanly with response.ok check and loading/error handling.",
      "6. Server Actions & Validation (10m): Implement a \"use server\" Server Action validating FormData on the server (Zod), returning field errors and triggering revalidation.",
      "7. Route Handlers (5m): Build app/api/students/route.ts / [id]/route.ts handling HTTP methods and proper status codes; contrast Route Handler vs Server Action.",
      "8. Caching & Revalidation (5m): Explain request memoization, static vs dynamic caching, revalidatePath() and avoiding stale reads.",
      "9. Metadata & Image Optimisation (5m): Configure static/dynamic SEO & Open Graph metadata alongside next/image and next/font for layout stability.",
      "10. Production Build & Deployment (10m): Configure production environment variables cleanly (zero leaked secrets), resolve build checks and verify live deployed Vercel app."
    ],
    "pass": "Score >= 50/70 marks (~71%), earn >= 60% in practical coding, proper Server/Client component separation, zero exposed secrets, server-validated submissions, working dynamic routes, passing build & live deployment.",
    "review": "Audit Server vs Client bundle boundaries, inspect cached routes vs revalidatePath behavior after mutations, and verify every feature on the deployed production URL before beginning Backend Week 17 (Node.js + Express.js)."
  },
  {
    "week": 17,
    "title": "Week 17 Assessment — Node.js Runtime, Express.js, Middleware, Validation & REST APIs (70 Marks)",
    "test_date": "2027-05-10",
    "sections": [
      "1. Client-Server & HTTP Cycle (5m): Explain DNS/IP/ports, stateless HTTP request-response flow, headers, body, query params and status codes.",
      "2. Node.js Runtime, V8 & Event Loop (10m): Contrast browser JS vs Node.js, Libuv non-blocking I/O, event loop phases and when Node fits vs CPU-bound tasks.",
      "3. Custom Modules (5m): Create and import modular JavaScript/ES modules cleanly with named/default exports and inspect package.json module config.",
      "4. npm & Package Management (5m): Explain dependencies vs devDependencies, semver ranges, package-lock.json and custom npm scripts.",
      "5. Basic Express Server (5m): Create an Express app configured with express.json(), port binding via env vars and a /health JSON endpoint.",
      "6. Express Router CRUD (10m): Implement separated /api/students and /api/students/:id GET/POST/PUT/PATCH/DELETE handlers via Router, controllers & services.",
      "7. Middleware Lifecycle (5m): Explain next() middleware execution order and write custom request logger/timing middleware plus 404 fallback.",
      "8. REST Design & HTTP Methods (5m): Design resource-oriented REST endpoints with idempotency, pagination/filtering params and proper 200/201/400/404 status codes.",
      "9. Validation & Centralised Error Handling (10m): Reject invalid inputs via Zod middleware and route errors cleanly to 4-arg centralised errorHandler.",
      "10. API Testing & Response Verification (10m): Build positive & negative Postman/curl requests verifying status codes, JSON envelopes and failure cases independently."
    ],
    "pass": "Score >= 50/70 marks (~71%), achieve >= 60% in practical coding, all CRUD routes work, invalid payloads are cleanly rejected, meaningful HTTP status codes returned, routes/controllers/services cleanly separated, and API independently testable via Postman.",
    "review": "Refactor any bloated route files into thin routes + controllers + services, fix missed HTTP status/validation branches in Postman, and prepare to swap temporary in-memory arrays for PostgreSQL in Week 18."
  },
  {
    "week": 18,
    "title": "Week 18 Assessment — SQL, PostgreSQL, Relational Design & Node pg Integration (70 Marks)",
    "test_date": "2027-05-18",
    "sections": [
      "1. DBMS, RDBMS & Relational Concepts (5m): Differentiate DBMS vs RDBMS, schemas/rows/columns and when relational vs NoSQL databases are preferred.",
      "2. Table Creation, Types & Constraints (10m): Author CREATE TABLE statements with SERIAL/INTEGER/VARCHAR/TIMESTAMPTZ/UUID and PK/FK/UNIQUE/NOT NULL/CHECK constraints.",
      "3. SQL CRUD & Filtering Queries (10m): Write INSERT/SELECT/UPDATE/DELETE queries using RETURNING, WHERE/ILIKE/IN/BETWEEN, ORDER BY and LIMIT/OFFSET.",
      "4. Keys & Relationships (5m): Explain 1:1, 1:N and M:N cardinality, junction tables and foreign-key referential integrity.",
      "5. Joins & Aggregation (10m): Write multi-table INNER JOIN and LEFT JOIN queries paired with COUNT/AVG, GROUP BY and HAVING clauses.",
      "6. Normalisation 1NF, 2NF & 3NF (5m): Identify update/insert/delete anomalies and normalise a denormalised flat table cleanly to 3NF.",
      "7. Indexes & Query Plans (5m): Explain B-tree indexes, read speedup vs write overhead and interpret basic EXPLAIN / EXPLAIN ANALYZE output.",
      "8. Transactions & ACID (5m): Explain Atomicity, Consistency, Isolation and Durability and demonstrate BEGIN/COMMIT vs ROLLBACK recovery.",
      "9. Connecting Node.js to PostgreSQL (5m): Configure pg.Pool using process.env.DATABASE_URL with clean error handling and connection pooling.",
      "10. Parameterised CRUD in Express (10m): Implement repository CRUD queries using $1/$2 placeholders (zero SQL concatenation) verifying restart persistence."
    ],
    "pass": "Score >= 50/70 marks (~71%), achieve >= 60% in practical SQL/coding, valid SQL execution with enforced constraints, zero string-concatenated SQL, successful Node.js -> pg connection, and records persisting after backend restarts.",
    "review": "Re-run EXPLAIN ANALYZE on slow JOINs, verify every repository query uses $1 parameter arrays, and back up your PostgreSQL schema migrations before comparing document modeling with MongoDB in Week 19."
  },
  {
    "week": 19,
    "title": "Week 19 Assessment — Backend Auth, Hashing, JWT/Sessions, OAuth/RBAC & API Security (70 Marks)",
    "test_date": "2027-05-24",
    "sections": [
      "1. Authentication Fundamentals (5m): Differentiate identification, authentication and authorisation; explain least privilege and defence in depth.",
      "2. Password Hashing & Verification (10m): Contrast hashing vs encryption, explain salting/timing attacks, bcrypt vs Argon2id, and store password_hash safely in PostgreSQL.",
      "3. Sessions & JWT (10m): Compare stateful HttpOnly/SameSite cookie sessions with stateless signed JWT access tokens (sub/iss/aud/exp claims).",
      "4. Refresh-Token Flow (10m): Design DB-backed hashed refresh_tokens with rotation, logout revocation and reuse detection.",
      "5. OAuth 2.0 & OIDC Concepts (5m): Distinguish delegated authorisation (Auth Code + PKCE + state CSRF) from OpenID Connect ID tokens.",
      "6. Role-Based Access Control (10m): Implement deny-by-default authorize(...allowedRoles) + resource ownership checks using trusted server DB roles (401 vs 403).",
      "7. CORS, CSRF, XSS & Injection Defence (10m): Configure strict CORS origin allowlist, SameSite/CSRF defences, output encoding/CSP, parameterised SQL, Helmet & login rate limiting.",
      "8. Practical Implementation & Security Tests (10m): Verify duplicate reg, bad password, 401/403, reused refresh rejection, blocked origin, rate-limit and SQLi data safety."
    ],
    "pass": "Score >= 50/70 marks (~71%), with >= 60% of practical security tests demonstrated (registration, login, logout, rotation, RBAC, Helmet/rate-limit, meaningful commits & zero leaked secrets).",
    "review": "Re-test reused refresh-token revocation and blocked CORS origin responses, audit all logs to confirm passwords/tokens never print, and keep hardening this auth service in Week 20."
  },
  {
    "week": 20,
    "title": "Week 20 Assessment — Layered Architecture, Vitest/Supertest, File Uploads, WebSockets & BullMQ (70 Marks)",
    "test_date": "2027-05-31",
    "sections": [
      "1. Layered Architecture & Separation of Concerns (10m): Separate routes, controllers, services and repositories cleanly with centralised typed error handling and DI.",
      "2. Unit Testing (10m): Write Arrange-Act-Assert Vitest unit tests covering utilities, business edge cases, error throwing and mocked repository dependencies.",
      "3. Integration Testing (10m): Write Supertest API integration tests importing decoupled app.js and testing CRUD, validation, auth/RBAC & isolated test DB cleanup.",
      "4. File Upload & Object Storage (10m): Configure Multer limits/allowlists, prevent path traversal via generated storage keys, persist Postgres metadata and explain S3 signed URLs.",
      "5. WebSockets & Real-Time Communication (10m): Contrast polling vs WebSockets and implement authenticated Socket.IO connections with room authorization & broadcasting.",
      "6. Background Jobs & Redis Queues (10m): Implement BullMQ Queue producer + Worker on Redis with retry/backoff, DLQ concepts and idempotent execution.",
      "7. Practical Integration, Debugging & Docs (10m): Wire complete backend capstone features seamlessly with clean architecture/API/security markdown documentation and PR evidence."
    ],
    "pass": "Score >= 50/70 marks (~71%), with >= 60% of practical work successfully demonstrated (all 19 weekly checklist items including tests, secure uploads, Socket.IO rooms, BullMQ retries & GitHub PR).",
    "review": "Inspect any failing Supertest port leaks or brittle DB state resets, verify Multer upload path-traversal security and BullMQ idempotency on retries, and finalize docs/*.md before moving into Week 21."
  },
  {
    "week": 21,
    "title": "Week 21 Assessment — Relational ERDs, PostgreSQL SQL, Joins/CTEs, Window Functions & Normalisation (70 Marks)",
    "test_date": "2027-06-07",
    "sections": [
      "1. Relational Modelling & ERDs (10m): Design entities, PK/FK/candidate/composite keys and 1:1, 1:M, M:N junction relationships cleanly.",
      "2. SQL CRUD & Filtering (10m): Write safe INSERT/SELECT/UPDATE/DELETE queries with WHERE, ILIKE, CASE, ORDER BY, LIMIT/OFFSET and casting.",
      "3. Joins & Relationships (10m): Construct INNER, LEFT, FULL OUTER and multi-table foreign-key joins handling NULL results accurately.",
      "4. Aggregation, Subqueries & CTEs (10m): Contrast WHERE vs HAVING, use IN/EXISTS/correlated subqueries and write chained/recursive WITH CTEs.",
      "5. Window Functions (10m): Implement OVER (PARTITION BY ... ORDER BY ...), ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD and running totals without collapsing rows.",
      "6. Constraints & Normalisation (10m): Apply CHECK/UNIQUE/ON DELETE CASCADE-SET NULL rules and normalize flat tables cleanly through 1NF, 2NF, 3NF & BCNF.",
      "7. Practical DB Design & Integration (10m): Build an ordered 6-table PostgreSQL schema with idempotent seed data and working Node.js/Express backend integration."
    ],
    "pass": "Score >= 50/70 marks (~71%), with >= 60% of practical work demonstrated (student-management-database repo with ERD, 6 tables, 30+ students/50+ enrollments seeded cleanly, 15 reporting queries & backend CRUD working).",
    "review": "Re-test any ambiguous LEFT JOIN / HAVING edge cases, confirm seed scripts remain idempotent across re-runs, and explain why each relationship exists before diving into Week 22 Postgres indexing, ACID isolation, MongoDB & Redis."
  },
  {
    "week": 22,
    "title": "Week 22 Assessment — PG Indexing, ACID Isolation, MongoDB & Redis Caching (70 Marks)",
    "test_date": "2027-06-14",
    "sections": [
      "1. PostgreSQL Indexes & Query Plans (10m): Interpret EXPLAIN (ANALYZE, BUFFERS) scans (Seq vs Index vs Bitmap), choose B-tree/composite/partial indexes and explain write overhead.",
      "2. Transactions, ACID & Isolation Levels (10m): Compare RC/RR/Serializable isolation anomalies, use SAVEPOINT/ROLLBACK and prevent lost updates with SELECT ... FOR UPDATE.",
      "3. MongoDB CRUD & Document Modelling (10m): Use comparison/array/update operators and justify embedded vs referenced BSON structures based on access patterns.",
      "4. MongoDB Aggregation & Indexes (10m): Build $match, $group, $sort, $unwind and $lookup aggregation pipelines and tune MongoDB indexes.",
      "5. Redis Data Structures & Commands (10m): Choose and operate Strings, Hashes, Lists, Sets, Sorted Sets (ZADD/ZREVRANGE) and TTL commands accurately.",
      "6. Caching, TTL & Invalidation (10m): Implement cache-aside with EX TTL, invalidate on database writes, reduce stampedes and handle Redis downtime via DB fallback.",
      "7. Multi-Database Integration & Debugging (10m): Justify clear Postgres/MongoDB/Redis ownership in one Node.js backend, explain benchmark metrics and debug failure modes."
    ],
    "pass": "Score >= 50/70 marks (~71%), with >= 60% of practical deliverables verified (pg indexing benchmark, transactions lab, mongodb modeling, node-redis caching lab, and cohesive student-platform-multi-database repo with benchmarks & tests).",
    "review": "Re-run EXPLAIN (ANALYZE, BUFFERS) on any Seq Scans, verify Redis outage gracefully falls back to PostgreSQL, and clean all docs/README startup scripts before starting Week 23 Cloud & AWS Core."
  },
  {
    "week": 23,
    "title": "Week 23 Assessment — AWS Global Infra, IAM, VPC, EC2/Linux/Nginx & S3 SDK Integration (70 Marks)",
    "test_date": "2027-06-21",
    "sections": [
      "1. Cloud Computing Fundamentals (10m): Contrast IaaS, PaaS, SaaS; Public/Private/Hybrid/Multi-cloud; VMs (EC2) vs Containers (Docker); and scalability vs elasticity.",
      "2. AWS Global Infrastructure (5m): Differentiate AWS Regions, Availability Zones and CloudFront Edge Locations.",
      "3. IAM & Security (10m): Explain Shared Responsibility (\"of\" vs \"in\" the cloud), Root + MFA, IAM Users/Groups/Roles/JSON Policies and least-privilege access.",
      "4. VPC & Cloud Networking (10m): Calculate CIDR ranges, contrast public vs private subnets (IGW vs NAT) and Security Groups vs Network ACLs.",
      "5. EC2 & Linux Administration (10m): Launch EC2 via SSH key pair securely, run Linux process/permission commands and configure PM2 + Nginx reverse proxy.",
      "6. S3 & Node.js SDK Integration (10m): Implement @aws-sdk/client-s3 PutObject upload and presigned GetObject download while storing metadata in PostgreSQL.",
      "7. Practical Deployment Verification (10m): Demonstrate working deployed Express API behind Nginx on EC2 paired with private S3 file handling.",
      "8. Documentation, DNS/CDN & Cost Cleanup (5m): Explain CloudFront/Route 53 basics, AWS Budget alerts, deployment troubleshooting and cleanup steps."
    ],
    "pass": "Score >= 50/70 marks (~71%), with >= 60% of practical tasks demonstrated (working EC2 + Nginx API, private S3 presigned URL flow, least-privilege IAM policy JSON, and student-platform-aws-deployment repo without leaked secrets).",
    "review": "Audit AWS Billing dashboard and stop/clean unused compute/NAT/EIP test resources, confirm zero .pem keys or access secrets exist in Git history, and prepare for Week 24 AWS Managed Services (RDS, Lambda, SQS) + Azure."
  },
  {
    "week": 24,
    "title": "Week 24 Assessment — RDS, Lambda/API GW, Docker/ECR/ECS, SQS & Azure Cloud Mapping (70 Marks)",
    "test_date": "2027-06-28",
    "sections": [
      "1. Week 23 Cloud & Security Revision (5m): Re-verify IAM least privilege, VPC private/public subnet boundaries, EC2/Nginx and S3 presigned URLs.",
      "2. RDS & Managed Databases (10m): Contrast Postgres on EC2 vs Amazon RDS, Multi-AZ vs read replicas, private DB security groups and TLS pg Pool config.",
      "3. AWS Lambda & API Gateway (15m): Implement an async Lambda handler with validation/error handling connected via API Gateway, and know when NOT to use Lambda.",
      "4. Docker, Amazon ECR & ECS (10m): Author a clean Node.js Dockerfile + .dockerignore, push versioned images to ECR, and contrast ECS Fargate vs ECS on EC2.",
      "5. Amazon SQS & Async Processing (15m): Compare Standard vs FIFO queues, configure DLQs + visibility timeouts and build idempotent producer-worker flows.",
      "6. Microsoft Azure Fundamentals (10m): Map AWS core services to Azure equivalents (Entra ID, VNet/NSG, App Service, Blob Storage, Azure Functions, Service Bus).",
      "7. Architecture Decisions & Documentation (5m): Justify managed service choices (RDS vs EC2, Lambda vs container, SQS vs sync HTTP) in capstone documentation."
    ],
    "pass": "Score >= 50/70 marks (~71%), with >= 60% of practical deliverables verified (working Lambda lookup API, clean Docker image build & run, SQS producer-worker flow, plus documented RDS/ECS/Azure configs in student-platform-cloud-services).",
    "review": "Audit AWS/Azure free-tier usage and stop idle sandboxes, verify .dockerignore & .gitignore exclude secrets, and prep tools for Week 25 DevOps (Docker Compose, GitHub Actions CI/CD, Terraform)."
  },
  {
    "week": 25,
    "title": "Week 25 Assessment — Linux, Bash, Docker, Compose, GitHub Actions & Terraform IaC (70 Marks)",
    "test_date": "2027-07-05",
    "sections": [
      "1. Linux Administration (10m): Navigate Linux FHS, configure users/groups and chmod 755/644 permissions, manage systemd services and diagnose sockets via ss -tulpn/journalctl.",
      "2. Bash Scripting (5m): Write idempotent shell automation using set -e, variables, conditionals, exit codes and pass ShellCheck cleanly.",
      "3. Docker Fundamentals (10m): Write slim multi-stage Node.js Dockerfiles, distinguish EXPOSE vs -p, configure named volumes and bridge container DNS.",
      "4. Docker Compose (10m): Author multi-service compose.yaml with pg_isready healthchecks, service_healthy dependencies, persistent volumes and .env safety.",
      "5. GitHub Actions & CI/CD (15m): Build push/PR CI workflows running tests, lint, build and Docker builds cleanly; explain OIDC temporary credentials for AWS.",
      "6. Terraform & IaC (10m): Structure providers, resources, variables, outputs and run init/fmt/validate/plan/apply/destroy safely without leaking .tfstate.",
      "7. End-to-End Automated Deployment (5m): Explain how git push triggers tests -> Terraform validation -> Docker image push -> target deploy & health check.",
      "8. Pipeline Troubleshooting & Docs (5m): Diagnose failing CI steps or broken Compose DNS/startup issues and document clear rollback runbooks."
    ],
    "pass": "Score >= 50/70 marks (~71%), with >= 60% of practical deliverables verified (student-platform-devops PR with passing CI checks, valid Compose stack, reviewed Terraform plan & clean zero-secret Git hygiene).",
    "review": "Re-run any failing Docker build or Compose healthcheck independently without copying config, confirm all test AWS Terraform buckets are destroyed cleanly, and preview Prometheus/Grafana/OpenTelemetry for Week 26 System Design."
  },
  {
    "week": 26,
    "title": "Week 26 Assessment — System Design, Scaling, Queues, Observability & Threat Modelling (70 Marks)",
    "test_date": "2027-07-12",
    "sections": [
      "1. Requirements & Capacity Estimation (10m): Write measurable NFRs and compute DAU -> daily request volume -> average & peak RPS with clear assumptions.",
      "2. API & Data Design (10m): Design paginated REST endpoints ({ data, pagination }) and ER schemas resolving M:N relationships cleanly.",
      "3. Scaling & Caching (10m): Design load-balanced stateless multi-instance services, explain cross-instance auth, and apply Redis cache-aside + DB indexes truthfully.",
      "4. Queues & Eventual Consistency (10m): Design async producer-consumer workflows (SQS vs Kafka), idempotency keys, exponential backoff + DLQs, and consistency bounds.",
      "5. Observability & Reliability (10m): Define structured JSON logs/Prometheus metrics/OTel traces, SLIs/SLOs, circuit breakers, and RPO/RTO with tested DB restores.",
      "6. Security & Threat Modelling (10m): Identify platform threats (SQLi, BOLA, credential leaks, DoS, unverified backups) and specify concrete mitigations.",
      "7. Architecture Defence & Documentation (10m): Defend every technology choice, failure scenario (e.g. Redis down, 10k concurrent logins) and diagram clearly aloud."
    ],
    "pass": "Score >= 50/70 marks (~71%), finish all 15 weekly checklist items, publish student-platform-system-design with 11 docs/*.md + diagrams, and defend all 10 mock interview trade-off scenarios aloud without hesitation.",
    "review": "Whenever a written answer names a tool without explaining WHY it fits or how it fails (e.g. Redis outage or retry storms), rewrite that failure-recovery section before moving into Week 27."
  },
  {
    "week": 27,
    "title": "Final Capstone Evaluation — Student Management Platform & Technical Interview (100 Marks)",
    "test_date": "2027-07-16",
    "sections": [
      "1. Architecture & Database Design (10m): Three-tier architecture diagram, relational Postgres ERD, constraints, FKs and indexes cleanly documented.",
      "2. Frontend Implementation (10m): Role-based React/Next.js dashboards with clean loading, empty, validation, API failure and 403 UI states.",
      "3. Backend & API Implementation (15m): Express layered REST API covering registration/login, students, courses, enrolments, grading, search and pagination.",
      "4. Authentication & Security (10m): Password hashing, backend RBAC + ownership checks on every protected route, CORS/rate limits and OWASP audit.",
      "5. Testing & Reliability (15m): Layered unit, >=10 Supertest API/RBAC integration and frontend tests passing cleanly in CI.",
      "6. Deployment & CI/CD (10m): Automated GitHub Actions workflow + live HTTPS frontend/backend/database deployment.",
      "7. Performance & Monitoring (10m): Lighthouse + EXPLAIN ANALYZE audit reports, structured logs and DB-aware /health readiness.",
      "8. Documentation & GitHub Quality (5m): Honest v1.0.0 README with real screenshots, setup steps, zero leaked secrets and milestone tags (v0.1.0 -> v1.0.0).",
      "9. Live Demo & 25-Question Technical Interview (15m): Deliver focused 5–7 minute working feature demo and answer all 25 frontend/backend/DB/cloud/system-design questions aloud."
    ],
    "pass": "Score >= 75/100 marks: prioritize a genuinely working, tested, deployed HTTPS application over flashy incomplete add-ons.",
    "review": "Polish weak interview explanations (especially any 5 weak questions identified), keep the live deployment healthy for recruiter reviews, continue consistent DSA + mock interviews, and apply for engineering internships."
  }
];
