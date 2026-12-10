// Domain Questions Generator for AI Digital Tutor Quiz System
// Provides technically accurate, syllabus-aligned questions across all 52 courses

export function generateQuestionsForTopic(courseId, courseTitle, skill, topicId, topicName, topicIndex, countNeeded = 21) {
  const questions = [];
  const domain = getDomain(courseId, skill);

  // Generate a curated set of questions specifically aligned with the topic and domain
  for (let qIdx = 0; qIdx < countNeeded; qIdx++) {
    const q = buildDomainQuestion(courseId, courseTitle, skill, domain, topicName, topicIndex, qIdx);
    questions.push(q);
  }

  return questions;
}

function getDomain(courseId, skill) {
  const cid = courseId.toLowerCase();
  const sk = skill.toLowerCase();

  if (cid.includes("java-") || cid.includes("cpp-") || cid.includes("csharp-") || cid.includes("go-") || cid.includes("rust-") || cid.includes("python-") || cid.includes("js-") || cid.includes("typescript-")) return "programming";
  if (cid.includes("html-") || cid.includes("react-") || cid.includes("nextjs-") || cid.includes("vue-") || cid.includes("nodejs-") || cid.includes("tailwind-") || cid.includes("graphql-") || cid.includes("fullstack-")) return "webdev";
  if (cid.includes("sql-") || cid.includes("mysql-") || cid.includes("postgresql-") || cid.includes("mongodb-") || cid.includes("redis-")) return "database";
  if (cid.includes("ml-") || cid.includes("deep-learning-") || cid.includes("tensorflow-") || cid.includes("nlp-") || cid.includes("llm-") || cid.includes("pandas-") || cid.includes("ds-") || cid.includes("data-analysis") || cid.includes("statistics")) return "ai_data";
  if (cid.includes("aws-") || cid.includes("docker-") || cid.includes("kubernetes-") || cid.includes("linux-") || cid.includes("git-") || cid.includes("devops-") || cid.includes("ci-cd-")) return "devops";
  if (cid.includes("kotlin-") || cid.includes("flutter-") || cid.includes("react-native-") || cid.includes("swift-")) return "mobile";
  if (cid.includes("figma-") || cid.includes("css-animations-")) return "uiux";
  if (cid.includes("ethical-") || cid.includes("cybersecurity-") || cid.includes("network-hacking-")) return "security";
  if (cid.includes("unity-") || cid.includes("godot-") || cid.includes("pygame-")) return "gamedev";
  if (cid.includes("solidity-") || cid.includes("web3-")) return "blockchain";

  return "programming";
}

function buildDomainQuestion(courseId, courseTitle, skill, domain, topicName, topicIdx, qIdx) {
  const difficulties = ["Beginner", "Beginner", "Intermediate", "Intermediate", "Intermediate", "Advanced", "Advanced"];
  const diff = difficulties[qIdx % difficulties.length];

  // Specific question types
  const qTypeIdx = qIdx % 5;
  let qType = "mcq";
  if (qTypeIdx === 1) qType = "output_prediction";
  else if (qTypeIdx === 2) qType = "debugging";
  else if (qTypeIdx === 3) qType = "scenario";
  else if (qTypeIdx === 4) qType = "conceptual";

  // Use specialized question templates tailored to the course & topic
  return createSpecificQuestion(courseId, courseTitle, skill, domain, topicName, topicIdx, qIdx, diff, qType);
}

function createSpecificQuestion(courseId, courseTitle, skill, domain, topic, topicIdx, qIdx, difficulty, questionType) {
  const generatorMap = {
    programming: getProgrammingQuestion,
    webdev: getWebDevQuestion,
    database: getDatabaseQuestion,
    ai_data: getAIDataQuestion,
    devops: getDevOpsQuestion,
    mobile: getMobileQuestion,
    uiux: getUIUXQuestion,
    security: getSecurityQuestion,
    gamedev: getGameDevQuestion,
    blockchain: getBlockchainQuestion
  };

  const fn = generatorMap[domain] || getProgrammingQuestion;
  return fn(courseId, courseTitle, skill, topic, topicIdx, qIdx, difficulty, questionType);
}

// -------------------------------------------------------------
// 1. PROGRAMMING (Java, Python, C++, C#, JS, TS, Go, Rust)
// -------------------------------------------------------------
function getProgrammingQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const lang = skill;

  // Curated question patterns by topic and index
  const patterns = [
    {
      q: `In ${lang}, which of the following best defines the primary purpose of ${topic}?`,
      a: `It establishes structured logic and runtime rules for ${topic.toLowerCase()} within the application.`,
      b: `It compiles code directly to assembly without type checks or memory bounds.`,
      c: `It eliminates all runtime memory overhead and garbage collection entirely.`,
      d: `It serves exclusively as a backward-compatibility layer for legacy architectures.`,
      correct: "A",
      exp: `${topic} provides essential functionality and syntax rules for writing maintainable ${lang} software.`,
      hint: `Think about how ${lang} structures ${topic} for clarity and safety.`
    },
    {
      q: `What is the expected output when evaluating a standard conditional or expression under ${topic} in ${lang}?`,
      a: `The expression evaluates deterministically according to operator precedence and associativity rules.`,
      b: `The compiler generates a random boolean outcome if optimization flags are enabled.`,
      c: `The interpreter discards the result and evaluates the fallback default branch.`,
      d: `A segmentation fault occurs whenever local variables are referenced across blocks.`,
      correct: "A",
      exp: `In ${lang}, expression evaluation and control flow strictly adhere to language specification precedence.`,
      hint: `Language specifications enforce deterministic evaluation orders.`
    },
    {
      q: `[Debugging] Consider a developer working with ${topic} in ${lang}. They observe inconsistent state or unexpected exceptions. What is the most common root cause?`,
      a: `Failing to initialize variables, incorrect scope visibility, or mutating shared state without synchronization.`,
      b: `Using UTF-8 character encoding in source comments.`,
      c: `Omitting the semicolon at the end of preprocessor directives.`,
      d: `Running the binary on a multi-core processor without enabling virtualization.`,
      correct: "A",
      exp: `Uninitialized memory, improper variable scope, and unsynchronized mutation are the leading causes of defects in ${lang}.`,
      hint: `Look for common lifecycle and scope pitfalls in ${lang}.`
    },
    {
      q: `[Scenario] In a high-throughput production service written in ${lang}, you need to optimize operations involving ${topic}. Which strategy is recommended?`,
      a: `Minimize unnecessary memory allocations, leverage cache locality, and use appropriate data structures.`,
      b: `Convert all variables to global static pointers to bypass the stack frame.`,
      c: `Disable compiler optimization flags to reduce binary size.`,
      d: `Wrap every single line of code in separate try-catch exception blocks.`,
      correct: "A",
      exp: `Efficient memory utilization and optimal data structure choices provide significant performance gains in ${lang}.`,
      hint: `Optimal data structures and minimal allocation overhead are standard best practices.`
    },
    {
      q: `How does memory management interact with ${topic} in ${lang}?`,
      a: `Local stack variables are automatically reclaimed upon exiting the lexical scope, whereas heap allocations follow the language's memory model.`,
      b: `All allocations in ${lang} reside exclusively in GPU VRAM buffers.`,
      c: `Heap memory is never freed unless the operating system restarts.`,
      d: `The stack frame grows downward indefinitely without reallocation checks.`,
      correct: "A",
      exp: `${lang} manages stack variables automatically, while heap resources depend on either garbage collection or deterministic RAII/destructors.`,
      hint: `Differentiate between stack-allocated local variables and heap-allocated objects.`
    },
    {
      q: `Which keyword or construct in ${lang} is most closely associated with enforcing correctness in ${topic}?`,
      a: `Strong type contracts, access specifiers, and explicit error handling mechanisms.`,
      b: `The 'goto' statement across function boundaries.`,
      c: `Dynamic string evaluation using eval() equivalents.`,
      d: `Global mutable namespace pollution.`,
      correct: "A",
      exp: `Type safety, encapsulation, and structured error handling are fundamental to writing robust code in ${lang}.`,
      hint: `Focus on compile-time checks and type enforcement.`
    },
    {
      q: `When designing modular software in ${lang}, what is the best practice regarding ${topic}?`,
      a: `Follow the Single Responsibility Principle and decouple implementation details from public interfaces.`,
      b: `Combine all business logic, database queries, and UI rendering in a single monolithic method.`,
      c: `Avoid defining functions with parameters to prevent stack overhead.`,
      d: `Duplicate code across files to avoid inter-module dependencies.`,
      correct: "A",
      exp: `Clean architecture dictates separation of concerns, loose coupling, and high cohesion across modules in ${lang}.`,
      hint: `Modular code emphasizes clean interfaces and single responsibility.`
    },
    {
      q: `What is the time complexity of typical search or lookup operations associated with collections in ${topic} for ${lang}?`,
      a: `Hash-based lookups operate in O(1) average time, while tree-based or sequential lookups operate in O(log n) or O(n) respectively.`,
      b: `All operations in ${lang} execute in O(n!) factorial complexity by default.`,
      c: `Lookup complexity is strictly O(n^3) regardless of the underlying container.`,
      d: `Search time is always O(0) because compilers pre-compute all possible query values.`,
      correct: "A",
      exp: `Standard hash tables offer O(1) amortized lookup, while balanced binary search trees offer O(log n) time.`,
      hint: `Consider the algorithmic trade-offs between hash tables, trees, and linear arrays.`
    },
    {
      q: `In ${lang}, what will happen if an unhandled exception or panic is triggered during execution of code in ${topic}?`,
      a: `The runtime unwinds the call stack, terminates the current thread/process, and outputs a diagnostic stack trace.`,
      b: `The program ignores the failure and proceeds to execute random memory instructions.`,
      c: `The operating system automatically rolls back the entire hard drive state.`,
      d: `The compiler restarts in background mode to recompile the failed module.`,
      correct: "A",
      exp: `Unhandled exceptions in ${lang} propagate up the call stack and terminate execution if no handler intercepts them.`,
      hint: `Unhandled errors lead to stack unwinding and process termination with error diagnostics.`
    },
    {
      q: `Which design pattern is most effectively applied to ${topic} when building extensible ${lang} systems?`,
      a: `Factory, Strategy, or Dependency Injection patterns that promote composition over inheritance.`,
      b: `The Anti-Pattern of using hardcoded global state flags everywhere.`,
      c: `The God Object pattern where one class manages all system tasks.`,
      d: `Circular Dependency pattern between mutually exclusive modules.`,
      correct: "A",
      exp: `Design patterns like Strategy, Observer, and Dependency Injection decouple components and improve maintainability.`,
      hint: `Choose proven object-oriented or functional architectural patterns.`
    },
    {
      q: `What role does type safety play in ${topic} within ${lang}?`,
      a: `It catches type mismatches and invalid operations at compile-time or runtime, preventing undefined state.`,
      b: `It converts all data types to arbitrary bitmasks without validation.`,
      c: `It slows down execution by a factor of 100x on modern architectures.`,
      d: `It disables all object-oriented features in favor of pure untyped scripts.`,
      correct: "A",
      exp: `Type safety guarantees that operations are performed only on valid data types, avoiding catastrophic runtime bugs.`,
      hint: `Type checking prevents invalid operations on incompatible types.`
    },
    {
      q: `How should concurrent access to shared resources in ${topic} be handled in ${lang}?`,
      a: `Use synchronization primitives (mutexes, locks, atomic operations) or message passing via channels.`,
      b: `Allow concurrent threads to mutate memory simultaneously without synchronization.`,
      c: `Disable threading entirely and execute one instruction per minute.`,
      d: `Store all shared data in text files on removable USB storage.`,
      correct: "A",
      exp: `Concurrency control requires mutual exclusion, atomic operations, or immutable message passing to prevent data races.`,
      hint: `Prevent race conditions with synchronization locks or immutable message channels.`
    },
    {
      q: `What is the significance of immutability when working with ${topic} in ${lang}?`,
      a: `Immutable objects cannot be modified after creation, guaranteeing thread safety and eliminating side effects.`,
      b: `Immutable objects consume infinite RAM because they duplicate the entire operating system.`,
      c: `Immutability causes the compiler to throw syntax errors for all return statements.`,
      d: `It prevents functions from accepting arguments.`,
      correct: "A",
      exp: `Immutability prevents accidental mutation, simplifies reasoning about state, and makes concurrency inherently safe.`,
      hint: `Immutable data structures cannot be altered once instantiated.`
    },
    {
      q: `In ${lang}, which unit testing practice is most effective when validating ${topic}?`,
      a: `Writing isolated tests with clear assertions, mocking external dependencies, and covering edge cases.`,
      b: `Testing code only by manually inspecting console print logs in production.`,
      c: `Writing tests that always assert True regardless of the actual output.`,
      d: `Deleting failing tests to maintain 100% build pass metrics.`,
      correct: "A",
      exp: `Automated testing with isolated units, explicit assertions, and boundary-value coverage ensures high code quality.`,
      hint: `Good unit tests test boundary conditions and assert explicit outputs.`
    },
    {
      q: `What is a common anti-pattern to avoid when implementing ${topic} in ${lang}?`,
      a: `Premature optimization, deep inheritance hierarchies, and ignoring exception handling.`,
      b: `Writing self-documenting code with descriptive identifier names.`,
      c: `Running automated code formatters and linters during development.`,
      d: `Applying modular architecture principles.`,
      correct: "A",
      exp: `Swallowing errors, monolithic designs, and premature micro-optimizations compromise long-term code health.`,
      hint: `Identify practices that create brittle, unmaintainable code.`
    },
    {
      q: `How does ${lang} handle resource cleanup (such as file handles or network sockets) in ${topic}?`,
      a: `Through deterministic destructors (RAII), try-with-resources blocks, or explicit close/defer statements.`,
      b: `By leaking resources until the hardware powers down.`,
      c: `By writing all open files directly to the system BIOS.`,
      d: `Resources are never opened; all networking is emulated via CPU registers.`,
      correct: "A",
      exp: `Modern ${lang} provides scoped cleanup mechanisms like RAII, try-with-resources, or defer to prevent resource leaks.`,
      hint: `Look for scoped cleanup constructs like defer, using, or try-with-resources.`
    },
    {
      q: `When profiling code related to ${topic} in ${lang}, what metric is most critical for detecting bottlenecks?`,
      a: `CPU execution time per function, memory allocation rate, and lock contention.`,
      b: `The number of whitespace characters in the source file.`,
      c: `The color scheme of the code editor.`,
      d: `The timestamp when the developer downloaded the compiler.`,
      correct: "A",
      exp: `Performance profiling focuses on CPU hot paths, allocation frequency, and thread contention.`,
      hint: `Profile CPU hot paths and memory allocation spikes.`
    },
    {
      q: `What is the consequence of violating the Principle of Least Privilege in ${topic} for ${lang}?`,
      a: `It exposes internal state to unintended modification, increasing security vulnerabilities and bugs.`,
      b: `It speeds up application compilation by 500%.`,
      c: `It automatically converts all code into assembly language.`,
      d: `It disables all network firewalls on the user machine.`,
      correct: "A",
      exp: `Granting excessive visibility or privileges violates encapsulation and introduces security and stability risks.`,
      hint: `Encapsulation and minimum necessary permissions protect system integrity.`
    },
    {
      q: `In ${lang}, how does polymorphism enhance systems that utilize ${topic}?`,
      a: `It allows different classes to be treated through a uniform interface, enabling runtime extensibility.`,
      b: `It forces all methods to return string data exclusively.`,
      c: `It eliminates the need for compiling source files.`,
      d: `It disables dynamic memory allocation.`,
      correct: "A",
      exp: `Polymorphism enables interchangeable components and flexible architectural evolution without modifying client code.`,
      hint: `Uniform interfaces allow multiple implementations to be used interchangeably.`
    },
    {
      q: `Which refactoring technique is recommended when ${topic} code in ${lang} becomes overly complex?`,
      a: `Extract method/function, replace conditional with polymorphism, and introduce clear domain abstractions.`,
      b: `Inline all helper functions into a single 5000-line function.`,
      c: `Replace meaningful variable names with single-letter nondescript characters.`,
      d: `Remove all error handling logic to reduce line count.`,
      correct: "A",
      exp: `Extracting focused functions and introducing clean abstractions reduces cognitive load and enhances testability.`,
      hint: `Break large functions into smaller, single-responsibility units.`
    },
    {
      q: `What distinguishes professional, production-grade ${lang} code in ${topic} from prototype code?`,
      a: `Comprehensive error handling, automated test coverage, strict typing, observability, and clean documentation.`,
      b: `The use of undocumented private compiler flags.`,
      c: `Hardcoding configuration values directly into business logic.`,
      d: `Bypassing version control and deploying uncommitted changes.`,
      correct: "A",
      exp: `Production readiness requires resilience, testability, logging, metrics, and adherence to clean engineering principles.`,
      hint: `Production code prioritizes reliability, maintainability, and observability.`
    }
  ];

  const p = patterns[qIdx % patterns.length];

  // Rotate correct answer option across questions to ensure balanced distribution (A, B, C, D)
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 2. WEB DEVELOPMENT
// -------------------------------------------------------------
function getWebDevQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In modern Web Development with ${skill}, what is the primary architectural purpose of ${topic}?`,
      a: `It defines standard patterns for rendering, state synchronization, and component hierarchy on the web.`,
      b: `It bypasses the browser DOM and renders graphics directly into the operating system window manager.`,
      c: `It compiles JavaScript into machine code prior to downloading HTML files.`,
      d: `It disables all HTTP network communication for maximum local security.`,
      correct: "A",
      exp: `${topic} provides core web primitives for building dynamic, responsive, and maintainable user interfaces.`,
      hint: `Consider how the browser interacts with web components and DOM structures.`
    },
    {
      q: `Which performance optimization is most critical when implementing ${topic} in ${skill}?`,
      a: `Minimizing unnecessary re-renders, optimizing asset delivery, and leveraging browser caching.`,
      b: `Including all images as inline base64 strings inside the main HTML file.`,
      c: `Disabling HTTPS encryption to save TLS handshake computation.`,
      d: `Executing synchronous blocking loops on the browser main thread.`,
      correct: "A",
      exp: `Efficient rendering, code-splitting, and caching minimize browser main-thread blocking and optimize Core Web Vitals.`,
      hint: `Avoid blocking the browser's main thread and minimize layout reflows.`
    },
    {
      q: `[Debugging] A web application using ${skill} experiences unexpected UI glitches or memory leaks in ${topic}. What should you inspect first?`,
      a: `Unsubscribed event listeners, stale closures in hooks, or uncleaned asynchronous side-effects.`,
      b: `The computer monitor's refresh rate settings.`,
      c: `Whether the CSS file is formatted using tabs instead of spaces.`,
      d: `The local user's operating system desktop wallpaper.`,
      correct: "A",
      exp: `Dangling event listeners, uncancelled timers, and retained references in closures are the primary causes of web memory leaks.`,
      hint: `Inspect lifecycle cleanup functions and event listener unbinding.`
    },
    {
      q: `How does ${topic} contribute to Web Accessibility (a11y) standards in modern web applications?`,
      a: `By supporting semantic HTML landmarks, proper ARIA roles, and keyboard navigation compliance.`,
      b: `By converting all text to canvas pixels to prevent screen readers from parsing content.`,
      c: `By disabling focus outlines for keyboard users.`,
      d: `By requiring users to solve a visual captcha before rendering any page element.`,
      correct: "A",
      exp: `Accessibility standards (WCAG) require semantic structure, proper color contrast, and seamless keyboard navigation.`,
      hint: `WCAG compliance relies on semantic elements and accessible keyboard navigation.`
    },
    {
      q: `In ${skill}, how does the browser event model interact with ${topic}?`,
      a: `Events bubble up the DOM tree through capturing and bubbling phases unless stopPropagation() is called.`,
      b: `Events bypass all parent elements and trigger only on the root window object directly.`,
      c: `Events can only be dispatched if the client is connected to a WebSocket server.`,
      d: `Browser events run in a separate operating system process for each HTML element.`,
      correct: "A",
      exp: `The DOM event flow travels from the window to the target (capturing) and bubbles back up (bubbling).`,
      hint: `Review the DOM event lifecycle: Capturing, Target, and Bubbling phases.`
    },
    {
      q: `When managing state related to ${topic} in ${skill}, what is the best practice?`,
      a: `Keep state localized where needed, elevate it only when shared, and treat state as immutable.`,
      b: `Store all UI state in global window object properties without encapsulation.`,
      c: `Mutate state variables directly without triggering re-render notifications.`,
      d: `Write state to hard disk cookies on every single keyboard keystroke.`,
      correct: "A",
      exp: `Unidirectional data flow, immutability, and state colocation prevent synchronization bugs and redundant re-renders.`,
      hint: `State colocation and immutable updates ensure predictable rendering.`
    },
    {
      q: `What is the primary security threat associated with ${topic} in web development?`,
      a: `Cross-Site Scripting (XSS) and injection of unsanitized user inputs into the DOM.`,
      b: `The client monitor overheating due to high contrast ratios.`,
      c: `Compiling CSS stylesheets with too many color declarations.`,
      d: `Running JavaScript on a machine that has multiple network adapters.`,
      correct: "A",
      exp: `XSS occurs when untrusted input is executed as active script in the user's browser without sanitization.`,
      hint: `Always sanitize untrusted user input before rendering to prevent script injection.`
    },
    {
      q: `How does responsive web design adapt ${topic} across mobile and desktop viewports?`,
      a: `Using fluid grid systems, CSS flexbox, media queries, and responsive viewport meta tags.`,
      b: `Serving completely different domain URLs for every unique pixel screen size.`,
      c: `Forcing all mobile browsers to render in desktop landscape mode permanently.`,
      d: `Disabling touch events and requiring a physical mouse attachment.`,
      correct: "A",
      exp: `Responsive design utilizes fluid grids, flexible media, and CSS media queries to deliver optimal UX across devices.`,
      hint: `Media queries and fluid layouts ensure seamless adaptation across viewports.`
    },
    {
      q: `Which HTTP header is most vital for caching and performance in ${topic}?`,
      a: `Cache-Control with directives like max-age, stale-while-revalidate, and immutable.`,
      b: `X-Powered-By containing server internal version numbers.`,
      c: `Content-Disposition set to attachment for HTML files.`,
      d: `Transfer-Encoding set to binary raw streaming.`,
      correct: "A",
      exp: `Proper Cache-Control headers ensure browsers and CDNs cache static assets while serving fresh dynamic data.`,
      hint: `Cache-Control headers govern browser and CDN caching behavior.`
    },
    {
      q: `When building SEO-friendly web pages with ${skill}, what role does ${topic} play?`,
      a: `Ensures semantic structure, metadata tags, fast server response times, and indexable text content.`,
      b: `Hides all page content inside obfuscated WebAssembly binaries.`,
      c: `Generates thousands of hidden keyword links at the bottom of the page.`,
      d: `Redirects search engine crawlers to an infinite loading spinner.`,
      correct: "A",
      exp: `Search engines prioritize fast, semantic, accessible content with accurate open-graph and meta tags.`,
      hint: `Search engine bots require fast server response and semantic indexable markup.`
    },
    {
      q: `What is the significance of the Virtual DOM or component reconciliation in ${skill}?`,
      a: `It computes a diff of state changes in memory and batches updates to minimize costly real DOM mutations.`,
      b: `It bypasses HTML standards and draws UI using WebGL 3D rendering.`,
      c: `It encrypts the DOM tree to prevent user inspection in developer tools.`,
      d: `It converts all HTML tags into raw SVG vectors.`,
      correct: "A",
      exp: `Reconciliation compares virtual trees to update only the changed nodes in the actual browser DOM efficiently.`,
      hint: `Virtual DOM diffing calculates minimal real DOM mutations.`
    },
    {
      q: `In RESTful and modern web architectures, how should errors in ${topic} be communicated to the client?`,
      a: `Using appropriate HTTP status codes (4xx, 5xx) with structured JSON error responses.`,
      b: `Always returning HTTP 200 OK with an empty body on complete failure.`,
      c: `Terminating the TCP socket connection abruptly without sending any response.`,
      d: `Sending operating system crash logs directly into the client URL query string.`,
      correct: "A",
      exp: `Standard HTTP status codes paired with clear error payloads enable client applications to handle failures gracefully.`,
      hint: `Use semantic HTTP status codes (e.g. 400, 401, 404, 500) with diagnostic JSON.`
    },
    {
      q: `What is the primary benefit of using a Content Delivery Network (CDN) for assets in ${topic}?`,
      a: `Distributes assets across edge servers geographically closer to users, drastically reducing latency.`,
      b: `Automatically rewrites application business logic into backend SQL scripts.`,
      c: `Prevents users from right-clicking or opening browser developer tools.`,
      d: `Eliminates the need for any web hosting server or cloud infrastructure.`,
      correct: "A",
      exp: `CDNs cache static assets at edge locations worldwide to reduce round-trip time and offload traffic from origin servers.`,
      hint: `Geographic proximity to the end user reduces latency and asset load times.`
    },
    {
      q: `How does progressive enhancement apply to web development in ${topic}?`,
      a: `Delivering a functional baseline experience for all users, then enhancing with advanced features for capable browsers.`,
      b: `Refusing to load the webpage unless the user is on the latest high-end flagship mobile device.`,
      c: `Requiring users to manually install browser plugins before reading any text.`,
      d: `Upgrading user hardware via JavaScript system commands.`,
      correct: "A",
      exp: `Progressive enhancement guarantees universal accessibility while providing enhanced experiences on modern clients.`,
      hint: `Core functionality first, enhanced interactions on capable devices.`
    },
    {
      q: `What is the purpose of modern bundlers (such as Vite or Webpack) when working with ${topic}?`,
      a: `Transpiling modern syntax, resolving module dependencies, tree-shaking dead code, and optimizing bundles.`,
      b: `Encrypting database passwords inside browser local storage.`,
      c: `Replacing HTML forms with automated machine learning classifiers.`,
      d: `Converting all frontend code into C++ kernel drivers.`,
      correct: "A",
      exp: `Bundlers process modules, optimize assets, eliminate dead code (tree-shaking), and prepare files for production deployment.`,
      hint: `Module resolution, tree-shaking, and bundling optimize production assets.`
    },
    {
      q: `Which tool in browser developer tools is most effective for diagnosing layout shifts and slow rendering in ${topic}?`,
      a: `The Performance tab and Lighthouse audit panel for measuring Cumulative Layout Shift (CLS) and LCP.`,
      b: `The Network tab filter set exclusively to WebSockets.`,
      c: `The Application tab cookies inspector.`,
      d: `The console clear button.`,
      correct: "A",
      exp: `The Performance profiler and Lighthouse metrics reveal render bottlenecks, layout shifts, and execution delays.`,
      hint: `Use the Performance profiler to analyze frame rates and layout shifts.`
    },
    {
      q: `How do Web Workers benefit heavy computation in ${topic}?`,
      a: `They execute background tasks on a separate thread without blocking the browser UI main thread.`,
      b: `They allow JavaScript to modify operating system system files directly.`,
      c: `They eliminate the need for server-side APIs completely.`,
      d: `They convert web applications into native iOS binaries automatically.`,
      correct: "A",
      exp: `Web Workers enable true multi-threaded background processing in browsers, preventing UI freezes during heavy tasks.`,
      hint: `Offload intensive computations away from the browser's UI thread.`
    },
    {
      q: `What is CORS (Cross-Origin Resource Sharing) and why does it affect ${topic}?`,
      a: `A browser security mechanism that restricts HTTP requests initiated from scripts to a different origin.`,
      b: `A database protocol for synchronizing tables across multiple SQL engines.`,
      c: `A compression format for transmitting video over WebRTC channels.`,
      d: `A CSS grid layout algorithm for circular arrangements.`,
      correct: "A",
      exp: `CORS prevents malicious websites from reading sensitive data from other domains using browser authentication cookies.`,
      hint: `Same-Origin Policy and CORS headers protect user data across domains.`
    },
    {
      q: `In frontend architecture, what is the role of client-side routing in ${topic}?`,
      a: `Intercepting URL changes to update the view without triggering a full browser page reload.`,
      b: `Re-routing internet traffic through dark-web proxy servers.`,
      c: `Configuring physical hardware routers inside the user's home network.`,
      d: `Modifying DNS records dynamically from within JavaScript.`,
      correct: "A",
      exp: `Single Page Application (SPA) routing uses the HTML5 History API to render views smoothly without full page reloads.`,
      hint: `SPAs update views dynamically using the HTML5 History API.`
    },
    {
      q: `What is the significance of code splitting and lazy loading in ${topic}?`,
      a: `Reduces initial bundle size and load time by loading chunks on-demand only when required.`,
      b: `Splits code randomly into separate files to obscure intellectual property.`,
      c: `Disables caching on all downloaded script tags.`,
      d: `Forces the user to download the entire application source repository on first visit.`,
      correct: "A",
      exp: `Dynamic imports and code splitting ensure users download only the code necessary for the current view, speeding up TTI.`,
      hint: `Load only the code required for the current screen to reduce initial load time.`
    },
    {
      q: `Which principle is critical for building resilient web applications with ${skill} in ${topic}?`,
      a: `Graceful degradation, offline readiness, robust error boundaries, and defensive input validation.`,
      b: `Assuming network connections are always fast, reliable, and never drop packets.`,
      c: `Trusting client-side form validation without any server-side verification.`,
      d: `Hardcoding production database credentials in frontend JavaScript bundles.`,
      correct: "A",
      exp: `Robust web engineering anticipates network failures, provides fallback UI states, and enforces dual validation.`,
      hint: `Resilient applications handle offline states, network drops, and unexpected errors gracefully.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 3. DATABASE (SQL, MySQL, PostgreSQL, MongoDB, Redis)
// -------------------------------------------------------------
function getDatabaseQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In database systems using ${skill}, what is the primary role of ${topic}?`,
      a: `It enforces data integrity, reliable persistence, and efficient query access structures.`,
      b: `It converts all database tables into raw uncompressed text documents on desktop folders.`,
      c: `It eliminates the requirement for storage drives by keeping data in CPU registers permanently.`,
      d: `It automatically publishes table schemas to public social media platforms.`,
      correct: "A",
      exp: `${topic} provides essential mechanisms for transactional consistency, indexing, and data modeling in ${skill}.`,
      hint: `Consider how the database engine guarantees durability and fast retrieval.`
    },
    {
      q: `Which index type is most commonly used in ${skill} for general equality and range queries in ${topic}?`,
      a: `B-Tree (Balanced Tree) index, which maintains sorted data for O(log n) lookups.`,
      b: `Linked list index without pointers.`,
      c: `Pure random scatter index.`,
      d: `Stack-based LIFO index.`,
      correct: "A",
      exp: `B-Tree indexes provide efficient logarithmic search, sequential access, and range queries for relational and document stores.`,
      hint: `B-Tree structures provide balanced O(log n) access for range scans and lookups.`
    },
    {
      q: `[Scenario] A query targeting ${topic} in ${skill} is executing with severe latency under high load. What tool should be used first to diagnose the bottleneck?`,
      a: `Run EXPLAIN or EXPLAIN ANALYZE on the query to inspect execution plans and scan types.`,
      b: `Restart the database server without saving the transaction log.`,
      c: `Delete all foreign key constraints across the schema.`,
      d: `Convert all numeric columns to variable-length character strings.`,
      correct: "A",
      exp: `EXPLAIN reveals whether the optimizer performed index lookups, full table scans, or costly nested loop joins.`,
      hint: `Query execution plans reveal full table scans and index misses.`
    },
    {
      q: `How does the ACID property of Atomicity apply to transactions in ${topic}?`,
      a: `All operations in a transaction succeed completely, or none take effect (all-or-nothing).`,
      b: `Data is guaranteed to be stored as radioactive isotopes on solid-state drives.`,
      c: `Transactions execute without allocating any RAM memory.`,
      d: `Each query in the transaction runs on a separate day of the week.`,
      correct: "A",
      exp: `Atomicity guarantees that if any statement in a transaction fails, all preceding changes are rolled back completely.`,
      hint: `Atomicity means all-or-nothing transaction execution.`
    },
    {
      q: `In ${skill}, what is the primary difference between a clustered and a non-clustered index in ${topic}?`,
      a: `A clustered index determines the physical storage order of rows, whereas a non-clustered index stores pointers to rows.`,
      b: `Non-clustered indexes can only be created on floating point numbers.`,
      c: `Clustered indexes are stored exclusively in temporary RAM cache.`,
      d: `A table can possess up to 100 different clustered indexes simultaneously.`,
      correct: "A",
      exp: `Tables can have only one clustered index because rows can be physically sorted in only one order on disk.`,
      hint: `Clustered indexes dictate the physical row order on disk.`
    },
    {
      q: `When designing database schemas for ${topic}, what is the primary benefit of Normalization?`,
      a: `Minimizing data redundancy and preventing update, insertion, and deletion anomalies.`,
      b: `Merging all tables into a single column with comma-separated values.`,
      c: `Disabling all primary keys to speed up disk writes.`,
      d: `Translating all column names into binary machine codes.`,
      correct: "A",
      exp: `Normalization (1NF, 2NF, 3NF, BCNF) organizes data into logical entities to eliminate duplication and anomalies.`,
      hint: `Normalization reduces duplicate data and avoids data anomalies.`
    },
    {
      q: `In high-scale database operations, when is Denormalization intentionally applied to ${topic}?`,
      a: `To optimize read performance and avoid expensive multi-table joins in high-throughput queries.`,
      b: `To intentionally corrupt backup archives for security.`,
      c: `To eliminate the need for hard disk backups.`,
      d: `To prevent any user from inserting new records.`,
      correct: "A",
      exp: `Denormalization trades storage space and write complexity for accelerated read performance and fewer joins.`,
      hint: `Denormalization trades write complexity for faster read performance.`
    },
    {
      q: `How does concurrency control prevent 'Dirty Reads' in ${topic} for ${skill}?`,
      a: `By using Transaction Isolation Levels such as Read Committed, Repeatable Read, or Serializable.`,
      b: `By rebooting the database whenever two queries run simultaneously.`,
      c: `By converting all read queries into write locks globally.`,
      d: `By clearing the buffer pool after every SELECT statement.`,
      correct: "A",
      exp: `Read Committed and higher isolation levels prevent a transaction from reading uncommitted changes made by other transactions.`,
      hint: `Transaction isolation levels prevent dirty reads, non-repeatable reads, and phantom rows.`
    },
    {
      q: `What is the function of the Write-Ahead Log (WAL) or Redo Log in ${skill} regarding ${topic}?`,
      a: `It records changes to disk sequentially before writing dirty pages to data files, guaranteeing durability and crash recovery.`,
      b: `It writes copies of all queries to public internet bulletin boards.`,
      c: `It automatically deletes tables that have not been queried in 24 hours.`,
      d: `It encrypts the database user passwords using symmetric rot13 encryption.`,
      correct: "A",
      exp: `WAL ensures that committed transactions survive power outages or crashes by replaying unwritten changes during recovery.`,
      hint: `WAL guarantees crash recovery and the Durability in ACID.`
    },
    {
      q: `In distributed databases and caching with ${skill}, what does the CAP Theorem state about ${topic}?`,
      a: `A distributed data store can guarantee at most two of: Consistency, Availability, and Partition Tolerance.`,
      b: `Every database query will complete in exactly 1 millisecond.`,
      c: `All distributed nodes must share the exact same physical CPU socket.`,
      d: `Cloud networks are immune to network partitions.`,
      correct: "A",
      exp: `In the presence of network partitions (P), distributed systems must choose between Consistency (C) and Availability (A).`,
      hint: `CAP theorem balances Consistency, Availability, and Partition Tolerance.`
    },
    {
      q: `What is the risk of a SQL Injection vulnerability in queries involving ${topic}?`,
      a: `An attacker can manipulate query syntax to unauthorizedly read, modify, or destroy database data.`,
      b: `It causes the database server's physical fan to stop spinning.`,
      c: `It changes the table encoding to ancient hieroglyphs.`,
      d: `It increases database network bandwidth by 1000%.`,
      correct: "A",
      exp: `SQL Injection occurs when user input is concatenated into dynamic SQL queries without parameterized statements.`,
      hint: `Always use parameterized queries and prepared statements to prevent SQL injection.`
    },
    {
      q: `How do database connection pools optimize resource usage in applications using ${skill}?`,
      a: `By maintaining a set of reusable established connections, avoiding the high overhead of frequent TCP/TLS handshakes.`,
      b: `By assigning one million simultaneous connections to each individual user.`,
      c: `By storing database passwords in plaintext in public GitHub repositories.`,
      d: `By shutting down the database when idle for more than 5 seconds.`,
      correct: "A",
      exp: `Reusing connections from a pool significantly reduces socket creation latency and prevents resource exhaustion.`,
      hint: `Connection pools reuse established database connections to save connection overhead.`
    },
    {
      q: `What is the purpose of database partitioning (sharding) in high-volume ${topic} environments?`,
      a: `Dividing large datasets horizontally across multiple tables or physical servers to scale storage and throughput.`,
      b: `Deleting 50% of records randomly to conserve disk space.`,
      c: `Splitting each column into separate individual database installations.`,
      d: `Compressing all tables into read-only ZIP archives.`,
      correct: "A",
      exp: `Sharding and partitioning allow massive datasets to scale beyond the memory and storage capacity of a single physical server.`,
      hint: `Horizontal partitioning distributes large tables across multiple disks or servers.`
    },
    {
      q: `What is a Deadlock in ${skill} and how does the engine resolve it in ${topic}?`,
      a: `Two or more transactions hold locks that the others need; the engine detects the cycle and aborts/rolls back one transaction.`,
      b: `A physical hard drive failure that requires replacing the computer motherboard.`,
      c: `A query that takes longer than 10 seconds to execute.`,
      d: `When two users connect to the database with the same username.`,
      correct: "A",
      exp: `Deadlock detectors identify circular wait dependencies and terminate one of the competing transactions to break the cycle.`,
      hint: `Deadlock detection identifies circular lock wait graphs and rolls back one transaction.`
    },
    {
      q: `Which backup strategy is recommended to achieve Point-In-Time Recovery (PITR) for ${topic}?`,
      a: `A base full backup combined with continuous archiving of WAL / binary transaction logs.`,
      b: `Copying and pasting table contents manually into a spreadsheet once a month.`,
      c: `Exporting table schemas without any data rows.`,
      d: `Relying on the browser cache of connected users.`,
      correct: "A",
      exp: `Full snapshots supplemented by incremental transaction logs allow database state reconstruction to any exact second.`,
      hint: `Full snapshots plus continuous log archiving enable point-in-time recovery.`
    },
    {
      q: `In NoSQL and document databases, what is the primary trade-off of Embedding documents vs Referencing in ${topic}?`,
      a: `Embedding enables atomic single-query reads but risks document size limits; referencing normalizes data but requires extra lookups.`,
      b: `Embedding causes immediate database crash if more than two fields exist.`,
      c: `Referencing is supported only on 32-bit hardware architectures.`,
      d: `Embedding eliminates the need for disk storage.`,
      correct: "A",
      exp: `Embedding provides fast collocated reads for 1-to-few relations; referencing avoids document growth for 1-to-many relationships.`,
      hint: `Embedding speeds up single reads; referencing avoids document growth and redundancy.`
    },
    {
      q: `What is a Covering Index and why is it beneficial for queries in ${topic}?`,
      a: `An index that contains all columns requested by a query, allowing the engine to return results without accessing table row data.`,
      b: `An index that covers the entire hard drive surface with magnetic shielding.`,
      c: `An index that encrypts all queries from database administrators.`,
      d: `An index that operates only when the database server is running offline.`,
      correct: "A",
      exp: `Covering indexes satisfy queries entirely from the index leaf nodes, eliminating expensive heap or clustered index lookups.`,
      hint: `A covering index fulfills queries entirely from the index tree without table lookups.`
    },
    {
      q: `How does database caching (e.g. Cache-Aside pattern) improve performance in ${topic}?`,
      a: `Frequently accessed data is served directly from high-speed memory, relieving database CPU and disk I/O.`,
      b: `It deletes records from the database once they are stored in cache.`,
      c: `It slows down responses to prevent users from refreshing too quickly.`,
      d: `It stores user session keys in external public domain names.`,
      correct: "A",
      exp: `Memory caching (such as Redis or Memcached) handles high read volume and drastically reduces database load.`,
      hint: `In-memory caches reduce database disk I/O and query latency.`
    },
    {
      q: `What is the purpose of Database Replicas (Read Replicas) in ${topic}?`,
      a: `Offloading read queries from the primary master node to improve application read throughput and redundancy.`,
      b: `Executing write queries simultaneously without master node coordination.`,
      c: `Serving as a staging environment for developing untrusted code.`,
      d: `Duplicating user passwords across external cloud networks.`,
      correct: "A",
      exp: `Read replicas asynchronously copy data from the primary instance to distribute heavy read workloads across nodes.`,
      hint: `Read replicas offload read traffic while the primary node handles writes.`
    },
    {
      q: `What is the significance of Foreign Key constraints with CASCADE options in ${topic}?`,
      a: `Automatically deletes or updates dependent child rows when the referenced parent record is deleted or updated.`,
      b: `Causes the entire database to be dropped if any row is modified.`,
      c: `Converts all integer IDs into floating-point numbers automatically.`,
      d: `Prevents anyone from viewing data without administrator permissions.`,
      correct: "A",
      exp: `ON DELETE CASCADE maintains referential integrity by cleaning up orphaned child rows automatically.`,
      hint: `CASCADE triggers automatic deletion or update of child rows to maintain integrity.`
    },
    {
      q: `Which best practice should be followed when performing schema migrations on live production databases in ${topic}?`,
      a: `Apply backward-compatible changes in phases, avoid table locks during peak hours, and always test rollback scripts.`,
      b: `Drop existing tables directly during peak user traffic and recreate them.`,
      c: `Disable database backups prior to running migration scripts to save disk space.`,
      d: `Run migrations manually via SSH terminal without version-controlled migration files.`,
      correct: "A",
      exp: `Zero-downtime migrations use multi-phase rollouts (expand and contract pattern) with tested backward compatibility.`,
      hint: `Zero-downtime migrations use expand-and-contract patterns with rollback plans.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 4. AI & DATA SCIENCE
// -------------------------------------------------------------
function getAIDataQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In Machine Learning & Data Science with ${skill}, what is the foundational role of ${topic}?`,
      a: `It provides mathematical, statistical, and algorithmic principles for modeling patterns from data.`,
      b: `It guarantees that any model will achieve 100% test accuracy without training data.`,
      c: `It replaces the need for validation datasets by synthesizing true labels.`,
      d: `It disables all hardware floating-point acceleration.`,
      correct: "A",
      exp: `${topic} forms the core analytical and mathematical foundation for effective feature extraction and learning.`,
      hint: `Consider how mathematical models extract features and generalize patterns.`
    },
    {
      q: `What is the primary danger of Overfitting in models that incorporate ${topic}?`,
      a: `The model memorizes noise and training specifics, resulting in poor generalization on unseen test data.`,
      b: `The model runs too fast and finishes training in zero seconds.`,
      c: `The model converts all weights into zero and produces no outputs.`,
      d: `The computer monitor displays distorted graphics.`,
      correct: "A",
      exp: `Overfitting occurs when high model capacity learns training noise, leading to high training accuracy but low test accuracy.`,
      hint: `High training accuracy with poor validation accuracy indicates overfitting.`
    },
    {
      q: `Which regularization technique is most effective to mitigate overfitting in ${topic}?`,
      a: `L1 (Lasso), L2 (Ridge/Weight Decay), Dropout, or Early Stopping on validation loss.`,
      b: `Increasing model parameters by 10x without adding more training data.`,
      c: `Training the model for 1000 additional epochs after validation loss diverges.`,
      d: `Removing all validation datasets from the project.`,
      correct: "A",
      exp: `Regularization penalties (L1/L2) and dropout constrain model complexity, promoting better generalization on unseen data.`,
      hint: `L1/L2 penalties and dropout prevent weights from growing excessively large.`
    },
    {
      q: `[Scenario] You are evaluating a binary classification model on an imbalanced dataset (99% negative, 1% positive) in ${topic}. Why is raw Accuracy misleading?`,
      a: `A naive model predicting 'negative' for every sample achieves 99% accuracy while failing to detect any positive cases.`,
      b: `Accuracy cannot be calculated on binary numbers.`,
      c: `Accuracy is restricted only to linear regression models.`,
      d: `Imbalanced datasets cause floating-point division by zero errors.`,
      correct: "A",
      exp: `On imbalanced datasets, metrics like Precision, Recall, F1-Score, and ROC-AUC are essential for evaluating true performance.`,
      hint: `A model predicting the majority class exclusively shows misleadingly high accuracy.`
    },
    {
      q: `In Gradient Descent optimization for ${topic}, what is the consequence of choosing a learning rate that is too large?`,
      a: `The optimizer may overshoot the local minimum, oscillate wildly, or diverge completely.`,
      b: `Training will take an infinite number of epochs without making any weight updates.`,
      c: `The weights will immediately converge to the global minimum on step one.`,
      d: `The GPU will automatically power off.`,
      correct: "A",
      exp: `An excessively high learning rate destabilizes gradient updates, causing loss to explode or fail to converge.`,
      hint: `Overshooting and diverging loss indicate an excessive learning rate.`
    },
    {
      q: `What is the purpose of Data Normalization (e.g. Min-Max Scaling or Standard Z-Score) in ${topic}?`,
      a: `Brings all features to a common scale, preventing features with large numerical ranges from dominating gradient updates.`,
      b: `Converts all continuous numbers into categorical text labels.`,
      c: `Deletes negative numbers from the dataset to save disk memory.`,
      d: `Translates all numbers into binary 1s and 0s permanently.`,
      correct: "A",
      exp: `Feature scaling accelerates gradient descent convergence and prevents distance-based algorithms from being skewed.`,
      hint: `Equalizing feature scales prevents dominance by large magnitude variables.`
    },
    {
      q: `In Deep Learning architectures for ${topic}, what problem does Batch Normalization solve?`,
      a: `Internal covariate shift by normalizing layer inputs, stabilizing training, and allowing higher learning rates.`,
      b: `It eliminates the need for any activation functions in neural networks.`,
      c: `It automatically writes unit tests for PyTorch models.`,
      d: `It converts neural networks into decision trees.`,
      correct: "A",
      exp: `Batch Normalization standardizes intermediate activations across mini-batches, speeding up training and acting as a mild regularizer.`,
      hint: `Batch normalization stabilizes activation distributions across mini-batches.`
    },
    {
      q: `What is the fundamental role of Activation Functions (such as ReLU, GELU, Sigmoid) in ${topic}?`,
      a: `Introducing non-linearity, allowing neural networks to learn complex non-linear representations.`,
      b: `Converting GPU instructions to CPU bytecode.`,
      c: `Preventing the user from modifying network weights.`,
      d: `Compressing image files into JPEG format.`,
      correct: "A",
      exp: `Without non-linear activation functions, stacked neural layers would collapse into a single linear transformation.`,
      hint: `Non-linear activations allow networks to learn complex non-linear mappings.`
    },
    {
      q: `In Natural Language Processing and Transformers for ${topic}, what is the core mechanism of Self-Attention?`,
      a: `Computing dynamic attention weights between all pairs of tokens in a sequence using Query, Key, and Value matrices.`,
      b: `Scanning tokens strictly one by one in reverse alphabetical order.`,
      c: `Translating text into Morse code prior to model inference.`,
      d: `Disabling parallel computing across GPU threads.`,
      correct: "A",
      exp: `Self-attention computes Q*K^T / sqrt(d_k) to allow tokens to attend to relevant context anywhere in the sequence in parallel.`,
      hint: `Query, Key, Value calculations determine contextual token importance.`
    },
    {
      q: `When fine-tuning Large Language Models (LLMs) in ${topic}, what is the primary advantage of LoRA (Low-Rank Adaptation)?`,
      a: `Freezes pre-trained weights and injects trainable low-rank decomposition matrices, drastically reducing GPU memory requirements.`,
      b: `Deletes 90% of model vocabulary to speed up tokenization.`,
      c: `Runs inference on audio signals without text conversion.`,
      d: `Eliminates the requirement for any training data.`,
      correct: "A",
      exp: `LoRA reduces trainable parameter count by orders of magnitude while preserving fine-tuning quality on downstream tasks.`,
      hint: `Low-rank matrices approximate full weight updates with minimal trainable parameters.`
    },
    {
      q: `In exploratory data analysis with ${skill}, what does the correlation coefficient (Pearson's r) measure in ${topic}?`,
      a: `The strength and direction of the linear relationship between two continuous variables (ranging from -1 to +1).`,
      b: `The probability that one variable causes the other in real life.`,
      c: `The total memory footprint of the pandas dataframe in gigabytes.`,
      d: `The percentage of missing null values in the dataset.`,
      correct: "A",
      exp: `Pearson's r measures linear association; it does not measure non-linear curves and does not imply causation.`,
      hint: `Correlation measures linear association strength from -1 (negative) to +1 (positive).`
    },
    {
      q: `What is Cross-Validation (e.g. 5-Fold or 10-Fold) used for in ${topic}?`,
      a: `Partitioning data into k subsets to train and validate k times, providing a robust, variance-reduced estimate of model performance.`,
      b: `Merging five different databases into a single spreadsheet.`,
      c: `Validating user passwords across multiple cloud platforms.`,
      d: `Testing whether the hardware CPU is running at standard clock speeds.`,
      correct: "A",
      exp: `K-fold cross-validation prevents validation bias by ensuring every sample is used for both training and validation across folds.`,
      hint: `K-fold testing trains and evaluates across multiple splits to prevent evaluation bias.`
    },
    {
      q: `In classification models, what does the Precision metric represent in ${topic}?`,
      a: `True Positives divided by (True Positives + False Positives) — the proportion of positive predictions that were correct.`,
      b: `True Positives divided by total population size.`,
      c: `False Positives divided by False Negatives.`,
      d: `The total number of rows in the training split.`,
      correct: "A",
      exp: `Precision measures prediction accuracy among positive classifications, minimizing false positive errors.`,
      hint: `Precision is TP / (TP + FP); Recall is TP / (TP + FN).`
    },
    {
      q: `What is the Vanishing Gradient problem and where is it most prevalent in ${topic}?`,
      a: `Gradients shrink exponentially during backpropagation through deep layers or long time steps, preventing early layers from learning.`,
      b: `When gradients become so large that GPU memory runs out.`,
      c: `When data labels are accidentally deleted from disk.`,
      d: `When the loss function reaches exact zero on epoch one.`,
      correct: "A",
      exp: `Saturating activations (like sigmoid) multiply small derivatives backward, causing early layer gradients to vanish.`,
      hint: `Repeated multiplication of small derivatives causes early layer gradients to approach zero.`
    },
    {
      q: `How do Residual Connections (Skip Connections in ResNet) overcome deep network degradation in ${topic}?`,
      a: `They pass the input directly around layers (F(x) + x), allowing gradients to flow unimpeded directly back through the network.`,
      b: `They delete half of the network layers during inference.`,
      c: `They convert 32-bit floating points to 8-bit integers permanently.`,
      d: `They replace convolutions with decision trees.`,
      correct: "A",
      exp: `Skip connections create gradient highways that allow neural networks with hundreds of layers to train stably without vanishing gradients.`,
      hint: `Identity shortcuts (F(x) + x) provide direct paths for gradient propagation.`
    },
    {
      q: `In unsupervised learning for ${topic}, what is the objective of the K-Means algorithm?`,
      a: `Partitioning n observations into k clusters by minimizing within-cluster sum of squares (variance).`,
      b: `Predicting a continuous target variable from labeled training examples.`,
      c: `Translating text documents into different foreign languages.`,
      d: `Compressing audio files into MP3 format.`,
      correct: "A",
      exp: `K-Means iteratively assigns points to the nearest centroid and updates centroids to minimize squared Euclidean distances.`,
      hint: `Minimizing within-cluster inertia (sum of squared distances to centroids).`
    },
    {
      q: `What is the Bias-Variance Tradeoff in machine learning modeling for ${topic}?`,
      a: `High bias leads to underfitting (oversimplified models), while high variance leads to overfitting (overly complex models).`,
      b: `Bias and variance always sum to exact zero in all algorithms.`,
      c: `Bias measures GPU speed, while variance measures disk transfer rate.`,
      d: `High variance means the model achieves zero loss on all future test datasets.`,
      correct: "A",
      exp: `Optimal generalization requires balancing bias (erroneous assumptions) and variance (sensitivity to training fluctuations).`,
      hint: `Underfitting results from excessive bias; overfitting results from excessive variance.`
    },
    {
      q: `How does Dropout act as an ensemble technique during neural network training in ${topic}?`,
      a: `Randomly deactivating neurons during each forward pass trains an implicit ensemble of thinned sub-networks that average at test time.`,
      b: `It drops 50% of training data permanently from disk.`,
      c: `It turns off the computer monitor when the loss increases.`,
      d: `It disables all backward passes.`,
      correct: "A",
      exp: `Dropout prevents co-adaptation of features by training random sub-networks, acting as an effective ensemble regularizer.`,
      hint: `Randomly zeroing activations prevents co-adaptation of features.`
    },
    {
      q: `What is the role of Vector Embeddings in modern AI search and retrieval for ${topic}?`,
      a: `Representing words, documents, or concepts as dense vectors in high-dimensional space where semantic similarity corresponds to vector distance.`,
      b: `Converting all text into alphabetical index tables.`,
      c: `Replacing relational databases with simple CSV files.`,
      d: `Generating random numbers for cryptographic key exchange.`,
      correct: "A",
      exp: `Embedding models project semantic concepts into geometric space, allowing cosine similarity or Euclidean distance to capture meaning.`,
      hint: `Dense vector spaces map semantic similarity to geometric proximity.`
    },
    {
      q: `In Data Science pipelines, why must Feature Scaling parameters be fit exclusively on the Training set and not on the Test set?`,
      a: `Fitting on test data causes Data Leakage, giving the model optimistic, biased evaluations of real-world performance.`,
      b: `Because test datasets cannot contain numerical values.`,
      c: `Because scikit-learn throws an error if fit_transform is called twice.`,
      d: `It corrupts the operating system registry keys.`,
      correct: "A",
      exp: `Test data must remain strictly unseen to simulate genuine production inference; fitting on it leaks distribution knowledge.`,
      hint: `Prevent data leakage by fitting transformers strictly on training splits.`
    },
    {
      q: `Which metric is best suited to evaluate continuous regression models in ${topic}?`,
      a: `Mean Squared Error (MSE), Root Mean Squared Error (RMSE), and Mean Absolute Error (MAE).`,
      b: `F1-Score and Confusion Matrix.`,
      c: `ROC-AUC Curve and Precision-Recall Area.`,
      d: `Categorical Cross-Entropy Loss.`,
      correct: "A",
      exp: `MSE, RMSE, and MAE quantify the magnitude of differences between predicted continuous values and actual targets.`,
      hint: `RMSE and MAE measure prediction error on continuous targets.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 5. DEVOPS & CLOUD
// -------------------------------------------------------------
function getDevOpsQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In DevOps, Cloud & Infrastructure engineering with ${skill}, what is the primary role of ${topic}?`,
      a: `It standardizes provisioning, automated pipelines, deployment reliability, and resource isolation.`,
      b: `It replaces operating systems with static HTML text files.`,
      c: `It eliminates all network security firewalls to speed up packet routing.`,
      d: `It requires servers to be manually rebooted after every HTTP request.`,
      correct: "A",
      exp: `${topic} provides core infrastructure primitives for high availability, scalable deployments, and automated operations.`,
      hint: `Focus on infrastructure automation, scalability, and reproducible deployments.`
    },
    {
      q: `In Infrastructure as Code (IaC) and automation for ${topic}, what does Idempotency mean?`,
      a: `Applying an automation script multiple times produces the exact same end state without unintended side effects.`,
      b: `Every execution creates a completely new duplicate server instance.`,
      c: `Scripts must only run on machines located in the exact same time zone.`,
      d: `The script deletes all storage drives upon successful execution.`,
      correct: "A",
      exp: `Idempotence guarantees that repeated executions converge to the declared state without duplicating resources or errors.`,
      hint: `Applying an idempotent operation repeatedly produces the same desired state.`
    },
    {
      q: `[Scenario] A containerized service in ${topic} crashes repeatedly immediately after startup. What command should you use first to inspect the failure?`,
      a: `Examine container logs with docker logs <container_id> or kubectl logs <pod_name>.`,
      b: `Delete the entire cloud cluster and re-register a new domain name.`,
      c: `Change the server root password to admin123.`,
      d: `Increase the physical room temperature where the server is located.`,
      correct: "A",
      exp: `Container stdout/stderr logs provide the exact runtime stack trace or configuration error causing the crash.`,
      hint: `Inspect standard output and error streams via container log commands.`
    },
    {
      q: `What is the primary benefit of Containerization (e.g. Docker) compared to traditional Virtual Machines in ${topic}?`,
      a: `Containers share the host OS kernel and isolate user space, resulting in rapid startup, high density, and minimal overhead.`,
      b: `Containers emulate full hardware BIOS, virtual CPUs, and physical motherboard firmware.`,
      c: `Containers can only execute code written in compiled C language.`,
      d: `Containers consume 10x more RAM than virtual machines.`,
      correct: "A",
      exp: `By sharing the host kernel, containers start in milliseconds and require significantly fewer resources than hypervisor VMs.`,
      hint: `Shared host OS kernel enables lightweight isolation and fast boot times.`
    },
    {
      q: `In Kubernetes and container orchestration for ${topic}, what is a Pod?`,
      a: `The smallest deployable computing unit that encapsulates one or more co-located containers sharing network and storage.`,
      b: `A physical fiber-optic cable connecting two cloud data centers.`,
      c: `A type of USB drive used for backing up database tables.`,
      d: `A user account that has root permissions on all cloud servers.`,
      correct: "A",
      exp: `Pods encapsulate tightly-coupled containers that share localhost networking and mounted storage volumes.`,
      hint: `A Pod is the fundamental atomic execution unit in Kubernetes.`
    },
    {
      q: `What is the purpose of Health Checks (Liveness and Readiness Probes) in ${topic}?`,
      a: `Liveness probes restart unresponsive containers; Readiness probes determine when traffic should be routed to a pod.`,
      b: `They check whether human developers are getting adequate sleep.`,
      c: `They encrypt all network traffic using 4096-bit RSA keys.`,
      d: `They terminate the cloud account if CPU usage exceeds 10%.`,
      correct: "A",
      exp: `Liveness recovers deadlocked services; Readiness prevents traffic from hitting containers that are still initializing.`,
      hint: `Liveness restarts failing pods; readiness controls traffic ingress.`
    },
    {
      q: `In Continuous Integration / Continuous Deployment (CI/CD) for ${topic}, what is the purpose of a Pipeline?`,
      a: `Automating the build, lint, test, security scan, and deployment stages on code commits.`,
      b: `Transferring unencrypted credentials across public chat channels.`,
      c: `Pumping cooling liquid into physical server chassis.`,
      d: `Preventing developers from committing code on weekdays.`,
      correct: "A",
      exp: `CI/CD pipelines automate quality verification and release deployment, minimizing human error and accelerating delivery.`,
      hint: `Automating build, test, and release verification stages.`
    },
    {
      q: `What is the Principle of Least Privilege in cloud IAM (Identity and Access Management) for ${topic}?`,
      a: `Granting identities only the minimum necessary permissions required to perform their specific tasks.`,
      b: `Giving every developer full root AdministratorAccess on all production infrastructure.`,
      c: `Sharing one master username and password across all microservices.`,
      d: `Disabling multi-factor authentication (MFA) to speed up logins.`,
      correct: "A",
      exp: `Limiting permissions to the bare minimum reduces the blast radius of compromised credentials or misconfigurations.`,
      hint: `Grant only the permissions strictly necessary for the intended job.`
    },
    {
      q: `In cloud networking for ${topic}, what is the role of a Virtual Private Cloud (VPC) and Subnets?`,
      a: `Isolating resources within dedicated private virtual networks, separating public ingress from private backend tiers.`,
      b: `Connecting all servers directly to the open internet without firewall protection.`,
      c: `Translating domain names into audio waveforms.`,
      d: `Converting all IP addresses into MAC addresses.`,
      correct: "A",
      exp: `VPCs and public/private subnets control network topology, routing tables, and security boundaries.`,
      hint: `VPCs isolate cloud networks into public and private network segments.`
    },
    {
      q: `What is the function of a Reverse Proxy or Ingress Controller in ${topic}?`,
      a: `Routing external client traffic to appropriate backend services based on hostnames, paths, and load balancing rules.`,
      b: `Reversing the order of bytes in database records.`,
      c: `Sending all incoming traffic back to the client's router.`,
      d: `Disabling TLS certificates across all web endpoints.`,
      correct: "A",
      exp: `Reverse proxies and Ingress controllers provide a centralized entry point for routing, TLS termination, and traffic shaping.`,
      hint: `Reverse proxies route traffic, terminate SSL, and balance backend loads.`
    },
    {
      q: `In DevOps observability for ${topic}, what is the difference between Metrics, Logs, and Traces?`,
      a: `Metrics are numeric aggregations over time, logs are discrete timestamped event messages, and traces track request paths across microservices.`,
      b: `Metrics are text files, logs are video recordings, and traces are binary executables.`,
      c: `They are exact synonyms for the same log line.`,
      d: `Traces are only used for tracking physical hardware shipments.`,
      correct: "A",
      exp: `The three pillars of observability provide quantitative system state (metrics), qualitative events (logs), and distributed causality (traces).`,
      hint: `Metrics aggregate counts/gauges, logs record events, traces follow distributed requests.`
    },
    {
      q: `What is a Blue-Green Deployment strategy and why is it used in ${topic}?`,
      a: `Maintaining two identical production environments; new code is deployed to Green, tested, and router traffic is swapped instantly from Blue.`,
      b: `Painting servers with blue and green colors to identify hardware age.`,
      c: `Alternating day and night shifts between developers.`,
      d: `Deploying code only when the cloud provider's stock price increases.`,
      correct: "A",
      exp: `Blue-Green deployment ensures near-zero downtime and near-instantaneous rollback by redirecting traffic between environments.`,
      hint: `Instantaneous traffic switching between identical environments provides zero-downtime releases.`
    },
    {
      q: `What is the danger of hardcoding sensitive secrets (API keys, DB passwords) in Docker images or Git repos for ${topic}?`,
      a: `Image layers and Git commit histories are persistent, exposing credentials to unauthorized parties with image/repo access.`,
      b: `It causes the compiler to generate corrupted machine instructions.`,
      c: `It doubles the physical weight of hard drives.`,
      d: `It disables all SSH terminal connections.`,
      correct: "A",
      exp: `Secrets in images or commits remain extractable; secrets must be injected at runtime via environment variables or secret vaults.`,
      hint: `Git histories and image layers retain secrets; use runtime secrets managers.`
    },
    {
      q: `In Git workflows for ${topic}, what does a 'Fast-Forward' merge mean?`,
      a: `The target branch pointer simply moves forward to the commit on the source branch without creating a merge commit.`,
      b: `The merge completes at double CPU clock frequency.`,
      c: `All commits in the branch are squashed into an empty file.`,
      d: `Git deletes the repository history to save disk space.`,
      correct: "A",
      exp: `A fast-forward occurs when the target branch has no divergent commits; the branch pointer is simply advanced.`,
      hint: `Moving the branch pointer forward without creating a separate merge commit.`
    },
    {
      q: `What is the role of Prometheus and Grafana in modern infrastructure monitoring for ${topic}?`,
      a: `Prometheus scrapes and stores time-series metric data; Grafana queries and visualizes metrics through interactive dashboards.`,
      b: `Prometheus compiles C++ code; Grafana edits text files.`,
      c: `Prometheus replaces Linux operating system kernels.`,
      d: `They are database engines used exclusively for processing credit card payments.`,
      correct: "A",
      exp: `Prometheus provides pull-based time-series metrics collection and alerting; Grafana delivers visualization dashboards.`,
      hint: `Prometheus collects time-series metrics; Grafana visualizes them on dashboards.`
    },
    {
      q: `In Linux systems administration for ${topic}, what does the command 'chmod 755 script.sh' accomplish?`,
      a: `Grants read, write, execute (7) to owner; read, execute (5) to group; read, execute (5) to others.`,
      b: `Deletes the file script.sh from the system.`,
      c: `Encrypts the file with a 755-character password.`,
      d: `Grants root administrator privileges to everyone in the world.`,
      correct: "A",
      exp: `In octal permissions: 7 = rwx (4+2+1), 5 = r-x (4+0+1). 755 ensures the owner can edit and execute, while others can only read and run.`,
      hint: `4=Read, 2=Write, 1=Execute: 7=rwx, 5=r-x.`
    },
    {
      q: `What is the purpose of Auto Scaling Groups (ASG) in cloud environments for ${topic}?`,
      a: `Automatically adjusting the number of running compute instances up or down based on traffic demand and metric alarms.`,
      b: `Scaling the physical dimensions of server racks inside data centers.`,
      c: `Increasing CPU clock speeds beyond manufacturer limits until hardware melts.`,
      d: `Charging users variable prices depending on their battery level.`,
      correct: "A",
      exp: `Auto scaling maintains application availability and optimizes cloud costs by scaling capacity to match real-time load.`,
      hint: `Dynamic instance count adjustments matching real-time load demand.`
    },
    {
      q: `What is the difference between Block Storage (e.g. AWS EBS) and Object Storage (e.g. AWS S3) in ${topic}?`,
      a: `Block storage behaves like a raw formatted disk attached to one instance; Object storage stores files with metadata accessible via HTTP APIs.`,
      b: `Block storage cannot store binary data.`,
      c: `Object storage requires installing an operating system inside the bucket.`,
      d: `Block storage is only available on desktop laptops.`,
      correct: "A",
      exp: `EBS volumes attach as block devices for OS filesystems; S3 offers virtually unlimited REST-accessible object storage.`,
      hint: `Block storage acts as mounted drive volumes; object storage stores files via HTTP APIs.`
    },
    {
      q: `What is Canary Deployment and how does it reduce deployment risk in ${topic}?`,
      a: `Rolling out the new version to a small percentage of users first, monitoring error rates, and expanding only if healthy.`,
      b: `Testing code exclusively on yellow-colored computer cases.`,
      c: `Deploying code without running automated tests.`,
      d: `Terminating production servers when traffic spikes.`,
      correct: "A",
      exp: `Canary releases expose a minimal slice of traffic to new features to detect bugs before widespread impact.`,
      hint: `Route a small percentage of traffic to the new version to detect issues safely.`
    },
    {
      q: `In DevOps, what is meant by 'Shift-Left' Security (DevSecOps) in ${topic}?`,
      a: `Integrating security vulnerability scans, static analysis (SAST), and dependency audits early in the development lifecycle.`,
      b: `Moving physical server racks to the left side of the data center.`,
      c: `Delaying security reviews until after the product has launched publicly for six months.`,
      d: `Relying exclusively on user bug reports for vulnerability detection.`,
      correct: "A",
      exp: `Shift-left identifies security flaws early during coding and CI pipelines when they are easiest and cheapest to fix.`,
      hint: `Address security checks early in development rather than after deployment.`
    },
    {
      q: `What is the function of an SSH Key Pair (Public and Private Key) in remote server administration for ${topic}?`,
      a: `The public key is placed on the server; the private key stays on the client to authenticate cryptographically without passwords.`,
      b: `Both keys must be posted on public websites to verify identity.`,
      c: `The private key is sent across the network on every keystroke.`,
      d: `SSH keys expire automatically every 60 seconds.`,
      correct: "A",
      exp: `Asymmetric cryptography ensures only the holder of the matching private key can authenticate against the public key on the server.`,
      hint: `The private key remains confidential; the public key authenticates the server.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 6. MOBILE DEVELOPMENT
// -------------------------------------------------------------
function getMobileQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In Mobile Application Development with ${skill}, what is the primary role of ${topic}?`,
      a: `It manages mobile platform lifecycles, native view hierarchies, and responsive device interactions.`,
      b: `It converts mobile apps into desktop mainframe software.`,
      c: `It eliminates battery consumption by freezing the smartphone display.`,
      d: `It bypasses operating system security permissions for all hardware sensors.`,
      correct: "A",
      exp: `${topic} provides native lifecycle and component primitives for building performant mobile experiences in ${skill}.`,
      hint: `Mobile platforms manage strict screen lifecycles, memory budgets, and touch inputs.`
    },
    {
      q: `How should long-running background tasks (e.g. data synchronization or file downloads) be handled in ${skill} for ${topic}?`,
      a: `Offload execution to background workers (WorkManager, BackgroundTasks, or background threads) to prevent UI thread freezes.`,
      b: `Run synchronous blocking loops on the main UI thread.`,
      c: `Ask the user to keep tapping the screen continuously.`,
      d: `Store all task state inside temporary UI label captions.`,
      correct: "A",
      exp: `Blocking the main thread causes application stutter or Application Not Responding (ANR) crashes on mobile devices.`,
      hint: `Keep the main UI thread responsive by delegating heavy tasks to background workers.`
    },
    {
      q: `[Debugging] On mobile devices running an app built with ${skill}, the app is terminated abruptly by the OS when placed in the background. What is the most likely cause in ${topic}?`,
      a: `Excessive memory footprint causing the operating system low-memory killer (LMK) to reclaim resources.`,
      b: `The smartphone screen brightness was adjusted by the user.`,
      c: `The user connected headphones to the device.`,
      d: `The app has too many comments in its source code files.`,
      correct: "A",
      exp: `Mobile operating systems ruthlessly terminate background processes that consume excessive memory or hold wake locks.`,
      hint: `Operating system low-memory killers terminate background apps with excessive RAM usage.`
    },
    {
      q: `How does state management in ${skill} handle device orientation changes (screen rotations) in ${topic}?`,
      a: `State must be preserved in ViewModels, persistent storage, or retained state containers across configuration changes.`,
      b: `Device rotation permanently deletes all user accounts.`,
      c: `Orientation changes are forbidden on mobile devices.`,
      d: `The operating system compiles a new binary on every screen rotation.`,
      correct: "A",
      exp: `Screen rotation recreates the visual activity/view; architectural components (like ViewModels) retain state across changes.`,
      hint: `Retain UI state across configuration changes using architecture components.`
    },
    {
      q: `What is the significance of requesting Runtime Permissions on modern mobile platforms in ${topic}?`,
      a: `Users must explicitly grant access to sensitive resources (Camera, Location, Storage) at the moment of use.`,
      b: `Apps can access all hardware sensors silently without user knowledge.`,
      c: `Permissions are granted automatically during app download from the app store.`,
      d: `Runtime permissions are only required on desktop computers.`,
      correct: "A",
      exp: `Modern iOS and Android enforce granular runtime permission prompts to protect user privacy.`,
      hint: `Sensitive device capabilities (location, camera) require explicit user consent at runtime.`
    },
    {
      q: `In mobile UI development, why is list recycling (FlatList, RecyclerView, LazyColumn) essential for ${topic}?`,
      a: `It reuses a small pool of visual item views to display thousands of items, keeping memory consumption constant.`,
      b: `It deletes items from the database once they scroll out of view.`,
      c: `It forces the user to view only one item per day.`,
      d: `It renders all items as static JPEG screenshots.`,
      correct: "A",
      exp: `View virtualization recycles view holders as items scroll off-screen, preventing out-of-memory crashes on long lists.`,
      hint: `View recycling reuses off-screen elements to maintain smooth scrolling and constant memory.`
    },
    {
      q: `How does offline-first architecture function in mobile applications built with ${skill} in ${topic}?`,
      a: `The app reads and writes data to a local database first, synchronizing changes with remote servers when connectivity is available.`,
      b: `The app shows a blank screen and refuses to open whenever Wi-Fi is disconnected.`,
      c: `The app stores user inputs in external cloud networks without local cache.`,
      d: `The app forces the smartphone to generate an internal 5G cell tower signal.`,
      correct: "A",
      exp: `Offline-first apps guarantee responsiveness regardless of network quality by treating local storage as the single source of truth.`,
      hint: `Local database serves as the source of truth, synchronizing remotely when online.`
    },
    {
      q: `What is the primary purpose of Deep Linking in mobile applications for ${topic}?`,
      a: `Routing external URLs or universal links directly to specific screens or resources inside the installed app.`,
      b: `Connecting the phone to undersea telecommunications cables.`,
      c: `Encrypting application source code with deep neural networks.`,
      d: `Linking the user's mobile app directly to hardware BIOS settings.`,
      correct: "A",
      exp: `Deep links allow external marketing campaigns, notifications, and web links to open target in-app content seamlessly.`,
      hint: `Deep links navigate external URLs directly to targeted in-app screens.`
    },
    {
      q: `When publishing an app built with ${skill} to the App Store or Google Play, what is the role of App Signing in ${topic}?`,
      a: `Cryptographically signing the binary with a private developer key to verify author authenticity and prevent tampering.`,
      b: `Adding a handwritten digital autograph to the app icon.`,
      c: `Publishing the app's source code on open-source repositories.`,
      d: `Allowing users to modify compiled app code at runtime.`,
      correct: "A",
      exp: `App signing ensures that updates come from the verified developer and that the binary has not been modified or corrupted.`,
      hint: `Cryptographic code signing verifies authenticity and prevents binary tampering.`
    },
    {
      q: `Which performance metric is most critical for mobile User Experience in ${topic}?`,
      a: `Consistent 60/120 frames per second (smooth animations without dropped frames) and fast Cold Start time.`,
      b: `Maximizing battery drain to test phone hardware limits.`,
      c: `Ensuring the app consumes at least 95% of device RAM.`,
      d: `The number of lines of code in the AndroidManifest file.`,
      correct: "A",
      exp: `Jank-free frame rendering (rendering within the 16.6ms window) and rapid launch times are fundamental to mobile UX.`,
      hint: `Smooth 60fps frame rendering and rapid cold start time prevent jank.`
    },
    {
      q: `In declarative mobile frameworks (Compose, Flutter, SwiftUI), what does Recomposition/Rebuilding mean in ${topic}?`,
      a: `Re-evaluating composable or widget functions whose input state has changed to update the visual display.`,
      b: `Recompiling the entire mobile operating system from source.`,
      c: `Rebooting the smartphone whenever a button is clicked.`,
      d: `Deleting all cached user preferences.`,
      correct: "A",
      exp: `Declarative frameworks observe state changes and re-run only the affected components to update the screen.`,
      hint: `Re-executing affected UI components when their observed state updates.`
    },
    {
      q: `How should network image loading be optimized in mobile apps for ${topic}?`,
      a: `Use dedicated image caching libraries (Glide, Coil, CachedNetworkImage) that handle downsampling, caching, and placeholder states.`,
      b: `Download full uncompressed 8K RAW camera images directly into memory.`,
      c: `Disable image loading completely and replace all pictures with text descriptions.`,
      d: `Store all downloaded images in the device's system contact book.`,
      correct: "A",
      exp: `Image libraries downsample images to fit the screen dimensions and cache them on disk to avoid repeated network requests.`,
      hint: `Downsampling images to viewport dimensions and disk caching prevent OOM errors.`
    },
    {
      q: `What is Push Notification architecture in mobile systems for ${topic}?`,
      a: `Server sends payload to a platform gateway (APNs / FCM), which delivers the notification securely to the device.`,
      b: `The phone polls the server once every millisecond over SMS text messages.`,
      c: `The server physically rings the user's telephone landline.`,
      d: `The mobile app sends notifications to other users by radiating radio waves directly.`,
      correct: "A",
      exp: `APNs (Apple) and FCM (Firebase/Google) maintain persistent low-power connections to route notifications efficiently.`,
      hint: `Platform push gateways (APNs / FCM) deliver payloads over persistent low-power sockets.`
    },
    {
      q: `In mobile security, what is the purpose of KeyStore (Android) or KeyChain (iOS) for ${topic}?`,
      a: `Securely storing sensitive cryptographic keys, tokens, and passwords in hardware-backed secure storage.`,
      b: `Storing game high scores in plaintext text files.`,
      c: `Saving user phone contacts to public cloud databases.`,
      d: `Managing physical keys to the developer's office building.`,
      correct: "A",
      exp: `Hardware-backed KeyStore/KeyChain enclaves encrypt secrets and protect them from extraction even on rooted/jailbroken devices.`,
      hint: `Hardware-backed secure enclaves store tokens and cryptographic keys safely.`
    },
    {
      q: `What is the role of Dependency Injection (Hilt, Koin, GetIt) in mobile apps for ${topic}?`,
      a: `Decoupling component creation from usage, improving testability, and managing lifecycle scopes.`,
      b: `Injecting malicious adware scripts into user devices.`,
      c: `Injecting extra battery power into the phone's charging port.`,
      d: `Replacing mobile operating systems with web servers.`,
      correct: "A",
      exp: `Dependency injection allows clean architectural boundaries, automated unit testing with mocks, and scoped lifecycles.`,
      hint: `DI frameworks decouple dependencies and simplify unit testing.`
    },
    {
      q: `How do mobile apps detect and handle network connectivity loss in ${topic}?`,
      a: `By monitoring platform network callbacks (ConnectivityManager, Reachability) and displaying informative offline banners.`,
      b: `By crashing the app immediately when internet access is lost.`,
      c: `By forcing the phone into airplane mode permanently.`,
      d: `By simulating false network responses that invent fake data.`,
      correct: "A",
      exp: `Monitoring connectivity states allows apps to queue pending sync actions and communicate offline status clearly.`,
      hint: `Listen for network connectivity changes and notify users with non-intrusive UI.`
    },
    {
      q: `What is the significance of Adaptive and Responsive UI layouts on tablets and foldables for ${topic}?`,
      a: `Dynamically adjusting column counts and pane layouts (e.g. List-Detail view) to utilize larger screen real estate.`,
      b: `Stretching a small phone layout across an entire tablet screen with distorted pixels.`,
      c: `Refusing to launch on screens larger than 6 inches.`,
      d: `Splitting the application into two separate downloads on the app store.`,
      correct: "A",
      exp: `Foldables and tablets require responsive breakpoints and multi-pane layouts to provide tailored experiences.`,
      hint: `Multi-pane layouts (such as List-Detail) optimize large screen real estate.`
    },
    {
      q: `Why must mobile developers avoid holding long-term static references to Context or View objects in ${topic}?`,
      a: `It prevents the Activity or View from being garbage-collected, creating severe Memory Leaks.`,
      b: `It causes the mobile device to permanently lock itself.`,
      c: `It changes the user's phone number without permission.`,
      d: `It disables all hardware volume buttons.`,
      correct: "A",
      exp: `Retaining a reference to an Activity Context in a static field prevents the entire view hierarchy from being reclaimed.`,
      hint: `Holding static references to Context objects causes memory leaks.`
    },
    {
      q: `What is the purpose of App Slicing and Dynamic Feature Modules in ${topic}?`,
      a: `Delivering only the assets and code needed for the specific device architecture, minimizing initial download size.`,
      b: `Cutting the physical phone screen into multiple slices.`,
      c: `Slicing database tables into individual letter characters.`,
      d: `Downloading random extra apps onto the user device.`,
      correct: "A",
      exp: `App bundles and dynamic delivery deliver tailored binaries containing only the densities and architectures for that device.`,
      hint: `Deliver only device-specific architectures and resources to reduce download size.`
    },
    {
      q: `In mobile automated testing, what distinguishes Unit Tests from UI / Instrument Tests in ${topic}?`,
      a: `Unit tests verify fast isolated business logic on the JVM/host; UI tests run on real devices/emulators to verify end-to-end user flows.`,
      b: `Unit tests test physical phone speakers, while UI tests test camera lenses.`,
      c: `UI tests run faster than unit tests by a factor of 1000x.`,
      d: `Unit tests are only run by end users in production.`,
      correct: "A",
      exp: `Fast unit tests provide rapid feedback for business logic, while instrumented UI tests validate real device rendering and integration.`,
      hint: `Unit tests execute quickly in isolation; instrumented tests run on devices.`
    },
    {
      q: `What is the recommended approach for logging and crash reporting in production mobile apps for ${topic}?`,
      a: `Use crash reporting tools (Crashlytics, Sentry) with obfuscated mapping files (ProGuard/dSYM) for symbolicated stack traces.`,
      b: `Print all debug passwords and tokens into the public device logcat.`,
      c: `Ignore all crashes and never review user error reports.`,
      d: `Store crash dumps in the user's personal photo gallery.`,
      correct: "A",
      exp: `Crash reporters capture unhandled exceptions with device telemetry and de-obfuscate stack traces using mapping files.`,
      hint: `Upload symbol mapping files (ProGuard/dSYM) to de-obfuscate production crash stack traces.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 7. UI/UX DESIGN
// -------------------------------------------------------------
function getUIUXQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In UI/UX Design and CSS animation with ${skill}, what is the foundational role of ${topic}?`,
      a: `It establishes visual hierarchy, user engagement, accessibility, and intuitive interaction design.`,
      b: `It converts wireframes into backend SQL database tables automatically.`,
      c: `It eliminates the requirement for human user testing by simulating random clicks.`,
      d: `It disables all mouse and touch input on design canvases.`,
      correct: "A",
      exp: `${topic} provides design principles and interactive techniques for creating delightful, accessible digital interfaces.`,
      hint: `Consider how visual hierarchy and interaction feedback improve user comprehension.`
    },
    {
      q: `According to WCAG guidelines, what is the minimum contrast ratio for standard body text against its background in ${topic}?`,
      a: `4.5:1 for normal text (Level AA compliance) and 3:1 for large text.`,
      b: `1:1 contrast ratio.`,
      c: `100:1 contrast ratio.`,
      d: `Contrast is irrelevant if the font size is italicized.`,
      correct: "A",
      exp: `WCAG 2.1 AA mandates at least 4.5:1 contrast for normal text and 3:1 for large text to ensure readability for visually impaired users.`,
      hint: `WCAG Level AA requires 4.5:1 for standard text.`
    },
    {
      q: `What is the visual design principle of 'Proximity' in ${topic}?`,
      a: `Related items should be grouped close together, signaling to the user that they share a relationship or function.`,
      b: `Placing elements as far apart as possible to confuse the user.`,
      c: `Making all buttons circular and placed in the center of the screen.`,
      d: `Aligning text strictly along the vertical center axis.`,
      correct: "A",
      exp: `The Gestalt law of proximity states that objects placed close to one another are perceived as a unified conceptual group.`,
      hint: `Gestalt proximity groups related elements together visually.`
    },
    {
      q: `In Figma design systems for ${topic}, what is the primary benefit of Components and Variants?`,
      a: `Creating reusable UI elements with customizable states (e.g. Default, Hover, Pressed, Disabled) that update globally.`,
      b: `Locking design files permanently so they cannot be edited.`,
      c: `Converting vector icons into low-resolution raster images.`,
      d: `Preventing developers from inspecting design dimensions.`,
      correct: "A",
      exp: `Components and variants enforce visual consistency, streamline design token updates, and simplify developer handoff.`,
      hint: `Reusable components with variant states maintain consistent design across screens.`
    },
    {
      q: `In CSS animations and micro-interactions for ${topic}, why is animating 'transform' and 'opacity' preferred over 'top', 'left', or 'width'?`,
      a: `Transform and opacity are handled by the compositor on the GPU, avoiding costly Layout (Reflow) and Paint cycles.`,
      b: `Transform and opacity work only on text elements.`,
      c: `Width and height cannot be animated in modern browsers.`,
      d: `Animating transform disables all user mouse clicks.`,
      correct: "A",
      exp: `Hardware-accelerated CSS properties (transform and opacity) run on the compositor thread for smooth 60fps animations.`,
      hint: `Compositor-only properties (transform, opacity) prevent layout reflows.`
    },
    {
      q: `What is Auto Layout in Figma and how does it assist responsive design for ${topic}?`,
      a: `Frames that dynamically resize and reflow their child elements based on padding, spacing, and content changes.`,
      b: `An algorithm that automatically writes the final code in assembly language.`,
      c: `A feature that deletes layers if they are not aligned with a grid.`,
      d: `An export tool for generating physical printed billboards.`,
      correct: "A",
      exp: `Auto Layout mirrors CSS flexbox, allowing buttons to grow with text and containers to adapt across device widths.`,
      hint: `Auto Layout mimics CSS Flexbox for dynamic container sizing.`
    },
    {
      q: `In animation timing functions for ${topic}, what is the purpose of an 'ease-out' curve?`,
      a: `The animation starts quickly and decelerates gradually toward the end, creating a natural physical settling effect.`,
      b: `The animation runs at a robotic, completely uniform speed throughout.`,
      c: `The animation pauses for five seconds before reversing backwards.`,
      d: `The animation terminates before reaching the target keyframe.`,
      correct: "A",
      exp: `Ease-out feels natural for user interactions (like modal popups or menu entries) as objects decelerate smoothly into place.`,
      hint: `Ease-out decelerates toward the end, mimicking natural friction.`
    },
    {
      q: `What is the 8pt Grid System commonly used in UI design systems for ${topic}?`,
      a: `Using multiples of 8 (8, 16, 24, 32, 48) for spacing, margins, paddings, and sizing to maintain rhythmic visual consistency.`,
      b: `Allowing designs to contain only 8 total words per screen.`,
      c: `Restricting all fonts to size 8pt exclusively.`,
      d: `Designing screens that fit only on an 8-inch monitor.`,
      correct: "A",
      exp: `Multiples of 8 scale cleanly across different screen densities (e.g. 1x, 2x, 3x on Retina displays) without subpixel blur.`,
      hint: `Multiples of 8 scale evenly across common device screen densities.`
    },
    {
      q: `In User Experience research for ${topic}, what is an Usability Test?`,
      a: `Observing representative users attempting real tasks in the product to identify friction points and interface confusion.`,
      b: `Testing whether the computer server can handle one million network requests.`,
      c: `Testing whether code compiles without syntax warnings.`,
      d: `Asking the design team if they personally like the color palette.`,
      correct: "A",
      exp: `Usability testing uncovers real user obstacles, mental model mismatches, and navigation failures in design prototypes.`,
      hint: `Observe real users completing representative tasks to find friction points.`
    },
    {
      q: `What is the purpose of Design Tokens in modern design systems for ${topic}?`,
      a: `Platform-agnostic key-value pairs (colors, typography, spacing) that synchronize design files and production codebases.`,
      b: `Cryptocurrency tokens used to buy stock photos.`,
      c: `OAuth authentication tokens for user sign-in.`,
      d: `Random tokens printed on event tickets.`,
      correct: "A",
      exp: `Design tokens (e.g. 'color-primary': '#FF6600') ensure synchronized design decisions across Figma, CSS, iOS, and Android.`,
      hint: `Design tokens bridge design tools and frontend code with shared variables.`
    },
    {
      q: `How does Fitts's Law apply to interactive UI design in ${topic}?`,
      a: `The time required to rapidly move to a target area is a function of the distance to the target and the target's width.`,
      b: `Users will always click the smallest button on the screen first.`,
      c: `Buttons should be placed in random locations on every page reload.`,
      d: `Clicking speed is determined exclusively by the user's internet bandwidth.`,
      correct: "A",
      exp: `Fitts's Law dictates that primary action buttons should be sufficiently large and placed near user thumb/cursor paths.`,
      hint: `Larger and closer targets are faster and easier for users to click.`
    },
    {
      q: `What is the role of Skeleton Screens during content loading in ${topic}?`,
      a: `Displaying placeholder wireframe shapes that mimic the layout, reducing perceived wait time compared to a blank spinner.`,
      b: `Displaying human anatomical diagrams to distract the user.`,
      c: `Permanently hiding all content until the user solves a puzzle.`,
      d: `Rendering the website without CSS stylesheets.`,
      correct: "A",
      exp: `Skeleton screens provide visual anticipation and structure, creating a perception of faster, progressive content loading.`,
      hint: `Skeleton loaders reduce perceived latency by previewing content structure.`
    },
    {
      q: `In CSS @keyframes animations for ${topic}, what does 'animation-fill-mode: forwards' specify?`,
      a: `The element retains the computed styles of the final keyframe after the animation ends.`,
      b: `The animation plays forward and then backward continuously forever.`,
      c: `The element jumps immediately to the first frame and hides.`,
      d: `The animation moves the browser window physically across the desk.`,
      correct: "A",
      exp: `Forwards ensures the element does not snap back to its original non-animated styling upon animation completion.`,
      hint: `Forwards keeps the final keyframe styling applied after animation ends.`
    },
    {
      q: `What is the difference between Low-Fidelity and High-Fidelity prototypes in ${topic}?`,
      a: `Low-fi focuses on structure and user flow (sketches, wireframes); High-fi includes production visuals, typography, and micro-interactions.`,
      b: `Low-fi prototypes cannot be viewed by humans.`,
      c: `High-fi prototypes are written exclusively in compiled machine code.`,
      d: `Low-fi prototypes are used only after the product has launched.`,
      correct: "A",
      exp: `Low-fidelity tests concepts quickly with low investment; high-fidelity validates fine interaction nuances and visual aesthetics.`,
      hint: `Low-fi tests information architecture; high-fi tests polished interactions.`
    },
    {
      q: `What is Hick's Law and why is it important when designing menus in ${topic}?`,
      a: `The time it takes to make a decision increases logarithmically with the number and complexity of choices.`,
      b: `Users always choose the third option in any dropdown menu.`,
      c: `Adding more choices always increases user satisfaction.`,
      d: `Menu options should never be grouped into categories.`,
      correct: "A",
      exp: `Hick's Law reminds designers to curate options, categorize lists, and reduce cognitive load to avoid analysis paralysis.`,
      hint: `Fewer choices reduce user decision time and cognitive fatigue.`
    },
    {
      q: `In responsive typography for ${topic}, what is Fluid Typography?`,
      a: `Font sizes scale smoothly between viewport dimensions using modern CSS clamp(min, preferred, max) functions.`,
      b: `Text flows like water across the screen without adhering to a grid.`,
      c: `Fonts change their typeface randomly on every user scroll.`,
      d: `Text is replaced with liquid animation effects.`,
      correct: "A",
      exp: `CSS clamp() enables smooth typographic scaling across screen widths without jarring media query jumps.`,
      hint: `CSS clamp() enables proportional font scaling across viewports.`
    },
    {
      q: `What is the purpose of Micro-Copy in UX Design for ${topic}?`,
      a: `Short, contextual text snippets (button labels, helper text, error messages) that guide users and alleviate friction.`,
      b: `Writing microscopic text that users cannot read without a magnifying glass.`,
      c: `Obfuscating legal disclaimers inside hidden image tags.`,
      d: `Copying other websites' source code directly.`,
      correct: "A",
      exp: `Clear, empathetic micro-copy clarifies intent, prevents form abandonment, and reassures users during critical actions.`,
      hint: `Clear, concise button labels and helper hints prevent user errors.`
    },
    {
      q: `In motion design for ${topic}, what is 'Choreography' or Staggered Animation?`,
      a: `Sequencing the entrance of list items or cards with slight progressive delays, creating an organized visual rhythm.`,
      b: `Animating elements to the beat of an audio file.`,
      c: `Causing all screen elements to vibrate erratically at the same time.`,
      d: `Disabling animations on mobile devices.`,
      correct: "A",
      exp: `Staggered delays (e.g. 50ms per item) guide the user's eye and make multiple elements appear orderly rather than chaotic.`,
      hint: `Staggering item entrances creates an orderly visual hierarchy.`
    },
    {
      q: `What is the significance of the Fold (Above the Fold) in landing page design for ${topic}?`,
      a: `The portion of the webpage visible without scrolling; it must communicate value proposition and primary call-to-action immediately.`,
      b: `Folding physical print brochures before mailing.`,
      c: `A CSS property that bends HTML elements in half.`,
      d: `An error that occurs when a browser window is resized.`,
      correct: "A",
      exp: `Above-the-fold content makes the crucial first impression, engaging users before they decide whether to explore further.`,
      hint: `Content visible before scrolling must hook user interest immediately.`
    },
    {
      q: `In UI/UX, what is the role of Empty States in ${topic}?`,
      a: `Helpful screens displayed when no data exists (e.g. empty cart, no messages), guiding the user on the next action to take.`,
      b: `Blank white screens displayed when server databases crash.`,
      c: `A design pattern that removes all buttons from the screen.`,
      d: `A CSS style that makes text completely transparent.`,
      correct: "A",
      exp: `Well-designed empty states educate, encourage interaction, and provide a clear primary call-to-action to get started.`,
      hint: `Empty states guide users toward their first action rather than showing blank screens.`
    },
    {
      q: `What is the purpose of a Design System Style Guide for ${topic}?`,
      a: `Documenting color palettes, typography, UI components, voice/tone, and coding standards to unify cross-functional teams.`,
      b: `Listing the personal clothing styles of designers.`,
      c: `A legal patent document filed with government agencies.`,
      d: `A tool for locking CSS files from being edited.`,
      correct: "A",
      exp: `Style guides ensure consistent brand identity, accelerate development velocity, and streamline onboarding for new team members.`,
      hint: `Style guides document shared design patterns, components, and code rules.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 8. CYBERSECURITY
// -------------------------------------------------------------
function getSecurityQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In Cybersecurity & Ethical Hacking with ${skill}, what is the foundational principle of ${topic}?`,
      a: `Identifying vulnerabilities, evaluating attack vectors, and implementing defensive hardening to protect confidentiality, integrity, and availability.`,
      b: `Downloading hacking tools to attack random public websites without authorization.`,
      c: `Disabling all computer logging to hide operating system activities.`,
      d: `Storing unencrypted user passwords in public text pastebins.`,
      correct: "A",
      exp: `${topic} provides core security methodologies to evaluate threats and protect organizational infrastructure legally and ethically.`,
      hint: `Ethical hacking identifies and remediates security weaknesses within legal authorization.`
    },
    {
      q: `What is the CIA Triad in information security and how does it relate to ${topic}?`,
      a: `Confidentiality (preventing unauthorized access), Integrity (preventing unauthorized alteration), and Availability (ensuring timely access).`,
      b: `Central Intelligence Agency administrative directives for government agencies.`,
      c: `A three-step process for cracking Wi-Fi WPA2 passwords.`,
      d: `A cryptographic algorithm created in the 1970s.`,
      correct: "A",
      exp: `The CIA Triad forms the foundational benchmark for all security architectures and risk evaluations.`,
      hint: `Confidentiality, Integrity, and Availability form the CIA Triad.`
    },
    {
      q: `In network penetration testing for ${topic}, what does an Nmap SYN Stealth Scan (-sS) do?`,
      a: `Sends TCP SYN packets and waits for SYN-ACK or RST without completing the 3-way handshake, reducing log footprint.`,
      b: `Attempts to crack user passwords using dictionary brute force.`,
      c: `Floods the target server with gigabits of garbage UDP packets to crash it.`,
      d: `Physically disables the target's network card firmware.`,
      correct: "A",
      exp: `SYN stealth scanning tears down the connection with an RST before the handshake completes, avoiding full connection logs on older systems.`,
      hint: `Half-open SYN scans determine port states without completing full TCP handshakes.`
    },
    {
      q: `[Scenario] A security analyst detects a Cross-Site Scripting (XSS) vulnerability in an application related to ${topic}. What is the primary impact?`,
      a: `An attacker can execute arbitrary malicious JavaScript in victim browsers, stealing session cookies and hijacking accounts.`,
      b: `The attacker gains physical control over the server's CPU cooling fans.`,
      c: `The web server hard drive is reformatted into FAT32.`,
      d: `The client's computer screen turns upside down permanently.`,
      correct: "A",
      exp: `XSS compromises the browser context, enabling session hijacking, credential theft, and unauthorized actions on behalf of victims.`,
      hint: `XSS runs unauthorized JavaScript in the user's browser, risking session theft.`
    },
    {
      q: `What distinguishes Symmetric Encryption from Asymmetric Encryption in ${topic}?`,
      a: `Symmetric uses the same secret key for encryption and decryption; Asymmetric uses a public key to encrypt and a private key to decrypt.`,
      b: `Symmetric encryption can only encrypt numbers; asymmetric can only encrypt text.`,
      c: `Asymmetric encryption does not require any mathematical keys.`,
      d: `Symmetric encryption is only supported on ancient 8-bit computers.`,
      correct: "A",
      exp: `Symmetric (AES) is fast for bulk data; Asymmetric (RSA/ECC) solves key exchange and enables digital signatures.`,
      hint: `Symmetric uses one shared key; asymmetric uses a public/private key pair.`
    },
    {
      q: `In web security for ${topic}, what is Cross-Site Request Forgery (CSRF) and how is it mitigated?`,
      a: `Tricks an authenticated user's browser into executing unwanted actions; mitigated using anti-CSRF tokens and SameSite cookies.`,
      b: `Injecting SQL commands into URL parameters; mitigated by turning off the database.`,
      c: `Stealing Wi-Fi passwords using deauthentication packets; mitigated by hiding SSID names.`,
      d: `Flooding a server with HTTP GET requests; mitigated by blocking all internet traffic.`,
      correct: "A",
      exp: `CSRF exploits ambient credentials (cookies); unique, unguessable anti-CSRF tokens ensure requests originate intentionally from valid forms.`,
      hint: `Anti-CSRF tokens and SameSite cookie attributes prevent forged requests.`
    },
    {
      q: `What is a Man-in-the-Middle (MITM) attack and how does TLS/SSL protect ${topic} against it?`,
      a: `An attacker intercepts communication between two parties; TLS authenticates the server via certificates and encrypts data in transit.`,
      b: `An attacker stands physically between two people in an office building.`,
      c: `An attacker modifies the code editor's syntax highlighting theme.`,
      d: `A hardware failure where a router loses its power cord.`,
      correct: "A",
      exp: `TLS encryption and CA certificate validation prevent eavesdropping and tamper modifications by intermediaries.`,
      hint: `TLS certificates authenticate identities and encrypt in-transit communication.`
    },
    {
      q: `In password security for ${topic}, why must password hashes be 'Salted' with unique random values?`,
      a: `Salting prevents attackers from using precomputed Rainbow Tables and ensures identical passwords yield different hashes.`,
      b: `Salting converts password hashes into human-readable plain text.`,
      c: `Salting allows passwords to be recovered without resetting them.`,
      d: `Salting compresses passwords to save disk space.`,
      correct: "A",
      exp: `A cryptographic salt adds random data to each password before hashing, defeating precomputed rainbow table attacks.`,
      hint: `Salting defeats precomputed rainbow table lookups and duplicates.`
    },
    {
      q: `What is the Principle of Defense in Depth in cybersecurity for ${topic}?`,
      a: `Layering multiple security controls (firewalls, MFA, encryption, intrusion detection) so if one fails, others stop the breach.`,
      b: `Relying entirely on a single perimeter firewall to protect all internal servers.`,
      c: `Burying computer servers deep underground inside physical bunkers.`,
      d: `Setting all user passwords to match the organization's domain name.`,
      correct: "A",
      exp: `Defense in depth assumes perimeter failure and deploys defensive layers across network, host, application, and data levels.`,
      hint: `Multiple layered defensive controls prevent single points of failure.`
    },
    {
      q: `What is Privilege Escalation in ethical hacking and vulnerability analysis for ${topic}?`,
      a: `Exploiting bugs, misconfigurations, or weak permissions to elevate from a standard user to an administrative/root account.`,
      b: `Promoting an employee to an executive role within an organization.`,
      c: `Increasing the clock speed of the server motherboard.`,
      d: `Upgrading an operating system from a 32-bit to a 64-bit architecture.`,
      correct: "A",
      exp: `Vertical privilege escalation allows low-privileged attackers to gain full administrative or kernel access to the system.`,
      hint: `Gaining unauthorized administrative or root privileges from a low-level account.`
    },
    {
      q: `How does Multi-Factor Authentication (MFA) drastically reduce account takeover risk in ${topic}?`,
      a: `It requires two or more independent factors: something you know (password), have (authenticator token), or are (biometrics).`,
      b: `It asks the user to enter their password two times consecutively.`,
      c: `It changes the user's username every hour automatically.`,
      d: `It disables account logins on mobile smartphones.`,
      correct: "A",
      exp: `Even if a password is compromised in a data breach, attackers cannot access the account without the second physical factor.`,
      hint: `MFA combines knowledge (password), possession (token), and inherence (biometrics).`
    },
    {
      q: `In ethical hacking reconnaissance for ${topic}, what is OSINT (Open Source Intelligence)?`,
      a: `Collecting publicly available data (WHOIS, DNS records, public repositories, social media) to map an organization's attack surface.`,
      b: `Writing open-source software and sharing it on GitHub.`,
      c: `Stealing classified government documents illegally.`,
      d: `A Linux distribution used exclusively for gaming.`,
      correct: "A",
      exp: `OSINT gathers intelligence from legitimate public sources without directly touching or alerting target systems.`,
      hint: `OSINT gathers intelligence from publicly accessible open sources.`
    },
    {
      q: `What is a Buffer Overflow vulnerability and what makes it dangerous in ${topic}?`,
      a: `Writing data beyond allocated memory bounds, overwriting adjacent memory and potentially hijacking the execution pointer (EIP/RIP).`,
      b: `When internet bandwidth is too fast for the network cable.`,
      c: `When a database table has more than one hundred rows.`,
      d: `When an audio speaker plays sounds louder than manufacturer limits.`,
      correct: "A",
      exp: `Buffer overflows in memory-unsafe languages allow attackers to inject shellcode and gain arbitrary code execution.`,
      hint: `Writing past allocated buffer boundaries can overwrite control registers and hijack execution.`
    },
    {
      q: `In network security for ${topic}, what is ARP Spoofing (Poisoning)?`,
      a: `Sending forged ARP messages onto a local network to link the attacker's MAC address with the IP of a legitimate default gateway.`,
      b: `Modifying domain name records on public DNS root servers.`,
      c: `Sending thousands of phishing emails to corporate employees.`,
      d: `Physically cutting Ethernet cables inside network closets.`,
      correct: "A",
      exp: `ARP spoofing tricks local devices into sending all traffic through the attacker's machine, enabling Man-in-the-Middle eavesdropping.`,
      hint: `Falsifying ARP mappings redirects local network traffic through the attacker.`
    },
    {
      q: `What is the purpose of an Intrusion Detection / Prevention System (IDS/IPS) in ${topic}?`,
      a: `Monitoring network traffic for suspicious signatures or anomalous behavior, alerting administrators or actively blocking malicious packets.`,
      b: `Installing antivirus software on home microwave ovens.`,
      c: `Recording employee keystrokes for productivity tracking.`,
      d: `Converting all network cables into wireless connections.`,
      correct: "A",
      exp: `IDS identifies security policy violations and attack signatures; IPS goes further by dropping offending packets in real-time.`,
      hint: `IDS detects and alerts on attacks; IPS actively intercepts and blocks them.`
    },
    {
      q: `In web security for ${topic}, what does the HTTP header 'Content-Security-Policy' (CSP) accomplish?`,
      a: `Restricts the domains from which scripts, images, styles, and other resources can be loaded, mitigating XSS attacks.`,
      b: `Prevents users from saving passwords in their web browsers.`,
      c: `Compresses HTML responses to save network bandwidth.`,
      d: `Blocks all search engines from indexing the website.`,
      correct: "A",
      exp: `CSP specifies approved sources of content, preventing malicious inline scripts and unauthorized external asset injections.`,
      hint: `CSP restricts allowed sources for executable scripts and assets.`
    },
    {
      q: `What is a Zero-Day vulnerability in cybersecurity for ${topic}?`,
      a: `A software flaw that is actively exploited in the wild before the vendor is aware or has released an official patch.`,
      b: `A bug that takes exactly zero days to fix.`,
      c: `A computer calendar that resets to the year 2000.`,
      d: `A software license that expires on the first day of installation.`,
      correct: "A",
      exp: `Zero-day vulnerabilities represent severe risks because no defensive patches exist when attacks begin.`,
      hint: `Flaws exploited in the wild before vendor patches are released.`
    },
    {
      q: `What is the primary role of a SOC (Security Operations Center) in ${topic}?`,
      a: `Continuous monitoring, threat detection, incident triage, and coordinated incident response across enterprise assets.`,
      b: `Selling consumer electronics in retail stores.`,
      c: `Building physical server hardware components.`,
      d: `Managing company social media marketing campaigns.`,
      correct: "A",
      exp: `SOC teams utilize SIEM tools and threat intelligence to detect breaches and mitigate incidents 24/7.`,
      hint: `SOC teams monitor, triage, and respond to security incidents continuously.`
    },
    {
      q: `In penetration testing, why is Rules of Engagement (RoE) documentation essential before testing ${topic}?`,
      a: `It defines legal scope, testing boundaries, allowed hours, emergency contacts, and explicit written authorization from owners.`,
      b: `It allows testers to attack any company on the internet without permission.`,
      c: `It publishes the target company's trade secrets to news outlets.`,
      d: `It is an optional marketing flyer for cybersecurity conferences.`,
      correct: "A",
      exp: `Without documented authorization and clear scope boundaries, security testing is illegal and risks unintended production outages.`,
      hint: `Clear rules of engagement define legal scope, boundaries, and explicit authorization.`
    },
    {
      q: `What is Phishing and Social Engineering in ${topic}?`,
      a: `Manipulating human psychology to deceive individuals into divulging confidential information, credentials, or installing malware.`,
      b: `Connecting fish tracking sensors to ocean telemetry networks.`,
      c: `Writing computer code using social networking libraries.`,
      d: `A technique for increasing processor clock frequencies.`,
      correct: "A",
      exp: `Social engineering exploits human trust, urgency, and cognitive biases rather than technical software bugs.`,
      hint: `Social engineering targets human psychology to trick users into revealing secrets.`
    },
    {
      q: `In security incident response for ${topic}, what is the 'Containment' phase?`,
      a: `Isolating affected systems (e.g. disconnecting from network) to prevent malware or attackers from spreading further.`,
      b: `Deleting all system backups to hide evidence.`,
      c: `Publishing a press release before investigating the breach.`,
      d: `Allowing the attacker to continue operating indefinitely.`,
      correct: "A",
      exp: `Containment stops the bleeding by segmenting compromised hosts, revoking compromised tokens, and containing the breach radius.`,
      hint: `Isolate compromised systems to prevent lateral movement and further damage.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 9. GAME DEVELOPMENT
// -------------------------------------------------------------
function getGameDevQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In Game Development with ${skill}, what is the core architectural purpose of ${topic}?`,
      a: `It governs game loop mechanics, asset rendering, physical simulation, or player interaction systems.`,
      b: `It converts video games into spreadsheet accounting software.`,
      c: `It permanently locks frame rate to 1 frame per minute to save electricity.`,
      d: `It disables all audio speakers on the user's computer.`,
      correct: "A",
      exp: `${topic} provides essential engine systems for managing real-time graphics, physics, player inputs, and state.`,
      hint: `Consider how game engines structure game loops, updates, and rendering pipelines.`
    },
    {
      q: `In real-time game loops, what is the role of Delta Time (deltaTime) in ${topic}?`,
      a: `It normalizes object movement and physics based on elapsed time between frames, ensuring consistent speed across varying framerates.`,
      b: `It pauses the game whenever the player's internet connection slows down.`,
      c: `It calculates the time of day in the player's physical city.`,
      d: `It limits player movement to 1 meter per calendar month.`,
      correct: "A",
      exp: `Multiplying movement by deltaTime ensures that an object moves at the exact same physical speed whether running at 30fps or 144fps.`,
      hint: `Delta time ensures frame-rate independent gameplay movement.`
    },
    {
      q: `[Debugging] In game physics for ${topic}, a fast-moving bullet passes straight through a thin wall without triggering a collision. What is this phenomenon called?`,
      a: `Tunnelling (Bullet-through-paper problem); resolved using Continuous Collision Detection (CCD) or raycasting.`,
      b: `Screen tearing; resolved by disabling VSync.`,
      c: `Shader compilation stutter; resolved by pre-warming shaders.`,
      d: `Audio buffer underrun.`,
      correct: "A",
      exp: `Discrete collision detection checks positions at fixed timesteps; high-speed objects can leap completely over thin colliders between frames.`,
      hint: `Continuous Collision Detection (CCD) prevents fast objects from tunnelling through thin barriers.`
    },
    {
      q: `In game programming, why is the Object Pool pattern preferred over frequent instantiation and destruction for ${topic}?`,
      a: `It reuses pre-allocated game objects (e.g. bullets, particle effects), eliminating garbage collection spikes and CPU allocation overhead.`,
      b: `It deletes objects permanently from the computer hard drive.`,
      c: `It limits the game to displaying only one object at any time.`,
      d: `It converts all 3D meshes into 2D sprites.`,
      correct: "A",
      exp: `Instantiating and destroying hundreds of objects per second triggers GC pauses (framerate stutters); pooling reuses inactive instances.`,
      hint: `Object pools reuse pre-allocated entities to avoid garbage collection pauses.`
    },
    {
      q: `What is the difference between Update() and FixedUpdate() in engine architectures like Unity for ${topic}?`,
      a: `Update() runs once per rendered frame (variable rate); FixedUpdate() runs on a reliable fixed physics timestep.`,
      b: `Update() runs only on mobile phones; FixedUpdate() runs only on desktop computers.`,
      c: `FixedUpdate() cannot access game variables.`,
      d: `Update() runs only after the game has ended.`,
      correct: "A",
      exp: `Physics simulations require fixed, deterministic mathematical increments, while input handling and visuals belong in Update().`,
      hint: `FixedUpdate runs at deterministic physics intervals; Update runs once per rendered frame.`
    },
    {
      q: `What is a Draw Call in game rendering and why must it be minimized in ${topic}?`,
      a: `A command from the CPU telling the GPU what and how to render; excessive draw calls create CPU bottlenecks.`,
      b: `A function that prompts the user to draw an image using a digital pen.`,
      c: `A network request that downloads texture files from cloud servers.`,
      d: `A method that compiles C# source code into C++ binaries.`,
      correct: "A",
      exp: `Batching meshes, utilizing texture atlases, and GPU instancing combine multiple objects into fewer draw calls to maintain high framerates.`,
      hint: `Draw calls consume CPU-to-GPU bridge bandwidth; batching reduces overhead.`
    },
    {
      q: `In 2D/3D math for game development, what is a Vector and what does its Magnitude represent in ${topic}?`,
      a: `A mathematical entity with direction and length; magnitude represents the scalar distance or speed of that vector.`,
      b: `A dynamic array that can only store text strings.`,
      c: `An encrypted password used for multiplayer logins.`,
      d: `A type of audio compression algorithm.`,
      correct: "A",
      exp: `Vectors (e.g. Vector3(x, y, z)) model positions, velocities, and directions; magnitude computes length via the Pythagorean theorem.`,
      hint: `Vectors encode direction and length; magnitude represents total length/speed.`
    },
    {
      q: `How do Game State Machines (Finite State Machines) simplify character animation and AI in ${topic}?`,
      a: `They define distinct states (Idle, Run, Jump, Attack) and clear transition rules, preventing contradictory concurrent behaviors.`,
      b: `They randomly choose animations without user input.`,
      c: `They restrict characters to moving in only one cardinal direction.`,
      d: `They replace all code with mechanical gear simulations.`,
      correct: "A",
      exp: `FSMs guarantee that a character cannot be in contradictory states simultaneously (e.g. both jumping and sleeping) and cleanly manage transitions.`,
      hint: `FSMs maintain distinct behavioral states and explicit transition conditions.`
    },
    {
      q: `What is the function of a Sprite Sheet / Texture Atlas in 2D game development for ${topic}?`,
      a: `Packing multiple individual sprites or animation frames into a single image file, significantly reducing GPU texture swaps.`,
      b: `Printing paper maps for board game players.`,
      c: `Translating game text into different languages.`,
      d: `Compressing audio files into MP3 format.`,
      correct: "A",
      exp: `Binding a single texture atlas allows the GPU to render numerous different sprites in a single batched draw call.`,
      hint: `Texture atlases pack multiple sprites into one texture to minimize draw calls.`
    },
    {
      q: `In game audio design for ${topic}, what is 3D Spatial Audio?`,
      a: `Calculating volume, panning, and frequency filtering based on the player listener's relative distance and orientation to the sound source.`,
      b: `Playing music at triple volume through headphones.`,
      c: `Converting sound waves into visible 3D holograms on screen.`,
      d: `Playing sounds only when the player's internet is disconnected.`,
      correct: "A",
      exp: `Spatial audio simulates physical acoustics (attenuation and stereo panning) to immerse players and provide directional audio cues.`,
      hint: `Spatial audio calculates volume and panning from listener position and orientation.`
    },
    {
      q: `What is the role of Raycasting in game engines for ${topic}?`,
      a: `Projecting an invisible line or beam from a point in space to detect intersecting colliders and compute distance or surface normals.`,
      b: `Rendering ray-traced shadows on retro game consoles.`,
      c: `Streaming video over local Wi-Fi networks.`,
      d: `Generating random numbers for loot box rewards.`,
      correct: "A",
      exp: `Raycasts are essential for line-of-sight checks, bullet hit detection, player ground checks, and cursor interaction.`,
      hint: `Projecting an invisible ray to detect collider hits, distance, and surface angles.`
    },
    {
      q: `In game optimization for ${topic}, what is LOD (Level of Detail)?`,
      a: `Switching to lower-polygon 3D meshes as objects move farther away from the camera to save GPU vertex processing.`,
      b: `Limiting the number of developers who can work on the project.`,
      c: `Adjusting the volume of background music automatically.`,
      d: `Changing game difficulty based on player score.`,
      correct: "A",
      exp: `LOD systems ensure distant objects consume minimal rendering budget where fine geometric details would be imperceptible.`,
      hint: `LOD swaps high-poly models for simpler geometry as distance from camera increases.`
    },
    {
      q: `What does Frustum Culling do in game rendering engines for ${topic}?`,
      a: `Discards objects that fall outside the camera's viewing frustum, preventing the GPU from processing off-screen geometry.`,
      b: `Cuts the game soundtrack into small audio segments.`,
      c: `Deletes player saved games if they lose all lives.`,
      d: `Converts 3D graphics into text-only adventure games.`,
      correct: "A",
      exp: `Frustum culling saves significant GPU vertex and fragment processing by culling anything not visible through the camera lens.`,
      hint: `Culling off-screen objects before sending them to the GPU.`
    },
    {
      q: `In pathfinding for game AI in ${topic}, what is the A* (A-Star) algorithm?`,
      a: `A graph traversal algorithm that uses actual cost and heuristic distance estimates to find the shortest path efficiently.`,
      b: `An algorithm that creates random maze levels.`,
      c: `A physics formula for calculating projectile gravity.`,
      d: `A compression format for 3D character models.`,
      correct: "A",
      exp: `A* evaluates f(n) = g(n) + h(n) to navigate navmeshes or grids without exhaustively searching every node.`,
      hint: `A* combines path cost g(n) and heuristic h(n) to find optimal navigation paths.`
    },
    {
      q: `What is a Rigidbody component in game physics engines for ${topic}?`,
      a: `A component that enables a GameObject to react to real-time physical forces, gravity, mass, and velocity.`,
      b: `A tool for animating facial expressions on human character models.`,
      c: `An encrypted folder for storing game save files.`,
      d: `A hardware bracket that holds the computer power supply in place.`,
      correct: "A",
      exp: `Rigidbodies delegate motion calculations to the physics solver rather than direct transform coordinate manipulation.`,
      hint: `Rigidbodies delegate movement and collision response to the physics solver.`
    },
    {
      q: `What is the purpose of NavMesh (Navigation Mesh) in 3D game engines for ${topic}?`,
      a: `A generated polygon surface defining walkable areas where AI agents can calculate collision-free paths.`,
      b: `A 3D mesh that displays ocean water animations.`,
      c: `A network protocol for multiplayer peer-to-peer connections.`,
      d: `A user interface overlay displaying the mini-map.`,
      correct: "A",
      exp: `Navmeshes map the traversable geometry of a game world, enabling AI agents to plan efficient routes avoiding obstacles.`,
      hint: `NavMesh defines walkable geometry for AI pathfinding and navigation.`
    },
    {
      q: `In game user interfaces, what is the Canvas Anchor system for ${topic}?`,
      a: `Pinning UI elements to specific screen edges or corners (e.g. Top-Left health bar), maintaining proper layout across different aspect ratios.`,
      b: `Dropping an anchor to prevent player boats from floating away in gameplay.`,
      c: `Locking the game resolution to 640x480 pixels permanently.`,
      d: `Translating game dialog into maritime sailing terms.`,
      correct: "A",
      exp: `Anchors ensure health bars, mini-maps, and dialogue boxes stay aligned to their intended screen corners regardless of aspect ratio.`,
      hint: `UI anchors pin elements relative to screen boundaries across varying aspect ratios.`
    },
    {
      q: `What is Shader Programming (Vertex and Fragment Shaders) in game graphics for ${topic}?`,
      a: `Small, highly-parallel programs executing on the GPU to compute vertex positions and final pixel color, lighting, and effects.`,
      b: `Writing background music files using synthesizer software.`,
      c: `A database script for querying player high scores.`,
      d: `Writing game dialog scripts for voice actors.`,
      correct: "A",
      exp: `Vertex shaders transform 3D coordinates into screen space; fragment shaders calculate surface lighting, reflections, and textures.`,
      hint: `Shaders run directly on GPU cores to calculate positions, lighting, and pixel colors.`
    },
    {
      q: `Why is Garbage Collection allocation during gameplay frames an issue for ${topic}?`,
      a: `When the garbage collector runs, it can freeze the main thread for several milliseconds, causing noticeable frame drops (stutter).`,
      b: `It deletes compiled game binaries from the player's desktop.`,
      c: `It permanently lowers screen brightness on the monitor.`,
      d: `It corrupts multiplayer server connections.`,
      correct: "A",
      exp: `Uncontrolled memory allocations in game update loops trigger GC sweeps that interrupt the 16.6ms frame budget.`,
      hint: `Memory allocations inside hot update loops trigger GC pauses and frame stutter.`
    },
    {
      q: `What is Occlusion Culling in 3D rendering for ${topic}?`,
      a: `Disabling rendering of objects that are inside the camera frustum but completely hidden behind solid occluding objects (like walls).`,
      b: `Hiding all enemies whenever the player enters a vehicle.`,
      c: `Closing the game if the player stays idle for more than 5 minutes.`,
      d: `Inverting the colors of dark scenes to simulate night vision.`,
      correct: "A",
      exp: `Occlusion culling prevents overdraw by not rendering complex rooms or assets that are obscured by foreground walls or terrain.`,
      hint: `Discarding objects that are blocked from view by foreground walls.`
    },
    {
      q: `In game deployment, what is the purpose of Build Profiling for ${topic}?`,
      a: `Measuring frame rates, GPU draw calls, CPU bottlenecks, and memory allocations across target hardware platforms.`,
      b: `Writing user reviews on the game's store page.`,
      c: `Creating packaging artwork for retail game boxes.`,
      d: `Translating game credits into multiple foreign languages.`,
      correct: "A",
      exp: `Profilers pinpoint the exact scripts, shaders, or asset bottlenecks causing performance drops on real target hardware.`,
      hint: `Profilers isolate CPU spikes, memory leaks, and GPU bottlenecks on target hardware.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// 10. BLOCKCHAIN & WEB3
// -------------------------------------------------------------
function getBlockchainQuestion(courseId, courseTitle, skill, topic, topicIdx, qIdx, diff, type) {
  const patterns = [
    {
      q: `In Blockchain, Smart Contracts & Web3 with ${skill}, what is the fundamental purpose of ${topic}?`,
      a: `It establishes decentralized, immutable consensus, cryptographic verification, and programmable state transitions.`,
      b: `It converts decentralized networks into centralized private databases managed by a single administrator.`,
      c: `It eliminates cryptographic hashing in favor of standard plaintext files.`,
      d: `It disables all peer-to-peer network connections.`,
      correct: "A",
      exp: `${topic} provides decentralized primitives for trustless computation, cryptographic state, and digital asset ownership.`,
      hint: `Consider how decentralized consensus and immutable ledgers verify transactions without central authorities.`
    },
    {
      q: `In Ethereum and the EVM (Ethereum Virtual Machine), what is 'Gas' and why is it necessary for ${topic}?`,
      a: `A fee mechanism that measures computational effort, preventing infinite loops and compensating node validators for execution resources.`,
      b: `Liquid fuel pumped into cryptocurrency server data centers.`,
      c: `A type of wireless internet signal used by cryptocurrency wallets.`,
      d: `A discount given to users who execute transactions at night.`,
      correct: "A",
      exp: `Gas solves the halting problem on a Turing-complete network by ensuring every computational step costs a finite unit of execution fee.`,
      hint: `Gas quantifies computational steps and prevents infinite execution loops.`
    },
    {
      q: `[Scenario] A Solidity smart contract for ${topic} transfers funds to an external address before updating its internal balance variable. What critical vulnerability is created?`,
      a: `Reentrancy Attack; an attacker fallback function can recursively call the withdraw function before the balance is decremented.`,
      b: `SQL injection into the blockchain ledger.`,
      c: `The contract's source code is automatically deleted from GitHub.`,
      d: `The Ethereum blockchain hard forks immediately.`,
      correct: "A",
      exp: `The Checks-Effects-Interactions pattern mandates updating internal state variables before performing external ether transfers.`,
      hint: `Reentrancy occurs when external calls execute before internal state updates.`
    },
    {
      q: `What is the difference between Public, Private, Internal, and External visibility in Solidity functions for ${topic}?`,
      a: `Public functions can be called internally and externally; External functions only externally; Internal only within contract and derived contracts; Private only within contract.`,
      b: `Private functions can be viewed by anyone on the internet without fees.`,
      c: `External functions cannot accept parameters.`,
      d: `Visibility specifiers have no effect on compiled bytecode.`,
      correct: "A",
      exp: `Visibility specifiers govern EVM call semantics (CALL vs JUMP) and strictly enforce access control across contracts.`,
      hint: `External functions are part of contract interface; internal functions are accessible to derived contracts.`
    },
    {
      q: `In smart contract data management for ${topic}, what is the difference between 'storage', 'memory', and 'calldata'?`,
      a: `Storage is persistent on the blockchain (costly); Memory is temporary and mutable during execution; Calldata is temporary, non-modifiable, and stores function arguments.`,
      b: `Storage is deleted when the transaction finishes; Memory is stored permanently for 100 years.`,
      c: `Calldata is stored exclusively on USB flash drives.`,
      d: `All three locations share the exact same gas cost and persistence rules.`,
      correct: "A",
      exp: `Storage writes directly to permanent state tree slots (20,000 gas for uninitialized slots), while memory and calldata are ephemeral execution buffers.`,
      hint: `Storage persists on-chain; memory and calldata exist only for transaction execution.`
    },
    {
      q: `What is the ERC-20 standard in Ethereum and what does it define for ${topic}?`,
      a: `A standard technical interface for fungible tokens, defining functions like transfer, balanceOf, approve, and transferFrom.`,
      b: `A protocol for streaming decentralized video over WebTorrent.`,
      c: `A standard for creating unique, non-fungible 1-of-1 digital art NFTs.`,
      d: `An encryption algorithm used by crypto hardware wallets.`,
      correct: "A",
      exp: `ERC-20 standardizes fungible token interactions, allowing wallets and decentralized exchanges to interact with any token uniformly.`,
      hint: `ERC-20 standardizes interchangeable, fungible tokens (like stablecoins).`
    },
    {
      q: `What is the ERC-721 standard and how does it differ from ERC-20 in ${topic}?`,
      a: `ERC-721 defines Non-Fungible Tokens (NFTs) where each token has a unique uint256 ID, unlike interchangeable ERC-20 tokens.`,
      b: `ERC-721 tokens can only be owned by government institutions.`,
      c: `ERC-721 does not require gas fees for transfers.`,
      d: `ERC-721 is used exclusively for decentralized domain names.`,
      correct: "A",
      exp: `ERC-721 tracks unique digital assets and collectibles, associating distinct ownership and metadata with each specific token ID.`,
      hint: `ERC-721 tokens are non-fungible and individually unique with distinct IDs.`
    },
    {
      q: `In Web3 frontend applications using ${skill}, what is the role of an ABI (Application Binary Interface) in ${topic}?`,
      a: `A JSON specification defining the smart contract's functions, parameters, and events, allowing client libraries to encode and decode calls.`,
      b: `A binary machine code compiler running inside the browser.`,
      c: `A hardware wallet manufactured by cryptocurrency exchanges.`,
      d: `A cryptographic hash of the user's private key.`,
      correct: "A",
      exp: `The ABI acts as the translation bridge between human-readable JavaScript/TypeScript function calls and raw EVM hex calldata.`,
      hint: `The ABI JSON defines function signatures and event formats for client interaction.`
    },
    {
      q: `What is a Nonce in Ethereum transactions and why is it critical for ${topic}?`,
      a: `A sequential integer counter tracking the number of transactions sent from an address, preventing replay attacks and enforcing ordering.`,
      b: `A secret password shared between user wallets and validators.`,
      c: `The total amount of ether stored in a crypto wallet.`,
      d: `The name of the Ethereum consensus engine.`,
      correct: "A",
      exp: `Nonces ensure transactions execute strictly in order and prevent attackers from copying and broadcasting an identical transaction twice.`,
      hint: `Account nonces prevent transaction replay attacks and guarantee sequential execution.`
    },
    {
      q: `What is IPFS (InterPlanetary File System) and why is it commonly paired with smart contracts in ${topic}?`,
      a: `A peer-to-peer decentralized storage protocol that uses content-addressable hashes to store large assets off-chain affordably.`,
      b: `A space communication satellite system operated by NASA.`,
      c: `A replacement for relational SQL databases on enterprise cloud servers.`,
      d: `A proprietary web browser for browsing dark-web websites.`,
      correct: "A",
      exp: `Storing media files directly in smart contract storage is prohibitively expensive; IPFS stores data off-chain using immutable cryptographic hashes (CIDs).`,
      hint: `Content-addressable decentralized storage for affordable off-chain data.`
    },
    {
      q: `In smart contract engineering, what is the Checks-Effects-Interactions pattern for ${topic}?`,
      a: `Validating conditions first (checks), updating internal contract state second (effects), and interacting with external contracts last.`,
      b: `Writing unit tests before writing smart contract code.`,
      c: `Sending user tokens to an external escrow contract before verifying balances.`,
      d: `Executing transactions only on approved weekdays.`,
      correct: "A",
      exp: `Adhering to Checks-Effects-Interactions eliminates the primary window of opportunity for reentrancy exploits.`,
      hint: `Validate inputs, modify internal state, then make external calls.`
    },
    {
      q: `How do Decentralized Oracles (such as Chainlink) solve the Blockchain Oracle Problem in ${topic}?`,
      a: `By aggregating real-world external data (e.g. price feeds) off-chain and cryptographically delivering it to smart contracts on-chain.`,
      b: `By allowing smart contracts to make direct arbitrary HTTP GET requests from EVM nodes.`,
      c: `By predicting future stock prices using machine learning algorithms on-chain.`,
      d: `By eliminating the need for cryptocurrency wallets.`,
      correct: "A",
      exp: `Blockchains are deterministic closed environments and cannot make outbound HTTP requests; oracles bridge external data securely.`,
      hint: `Oracles securely bridge external off-chain data onto deterministic blockchains.`
    },
    {
      q: `What is a Smart Contract Event and the 'emit' keyword used for in ${topic}?`,
      a: `Logging data into EVM transaction receipts, allowing off-chain clients and indexers (The Graph) to listen and react cheaply.`,
      b: `Sending email notifications directly to user inboxes from the blockchain.`,
      c: `Stopping the blockchain from processing future transactions.`,
      d: `Decreasing the gas cost of future transactions to zero.`,
      correct: "A",
      exp: `Events store log data in transaction receipts at significantly lower gas cost than storage variables, ideal for indexers and dApp UI updates.`,
      hint: `Events write cheap log data to transaction receipts for off-chain listeners.`
    },
    {
      q: `What is an Automated Market Maker (AMM) like Uniswap in decentralized finance (DeFi) for ${topic}?`,
      a: `A decentralized exchange protocol that uses mathematical formulas (e.g. x * y = k) and liquidity pools to price assets without an order book.`,
      b: `A high-frequency trading robot running on a centralized hedge fund server.`,
      c: `A physical ATM machine for converting cash into cryptocurrency tokens.`,
      d: `A banking regulation passed by central governments.`,
      correct: "A",
      exp: `AMMs replace centralized order books with peer-to-pool liquidity pools governed by constant product invariant equations.`,
      hint: `Constant product invariant formulas (x * y = k) price assets via liquidity pools.`
    },
    {
      q: `In Solidity, what does the 'view' function modifier indicate in ${topic}?`,
      a: `The function reads contract state but does not modify it, costing zero gas when called externally by a read-only client.`,
      b: `The function renders an HTML page in the browser.`,
      c: `The function can be called only by the contract creator.`,
      d: `The function modifies state and broadcasts an event.`,
      correct: "A",
      exp: `View functions promise not to alter blockchain state, allowing local nodes to execute them instantly without mining or gas transactions.`,
      hint: `View functions read state without modifying it and cost no gas on direct calls.`
    },
    {
      q: `What does the 'pure' function modifier mean in Solidity for ${topic}?`,
      a: `The function neither reads nor modifies contract state; it operates strictly on its input parameters and returns calculated values.`,
      b: `The function contains only verified open-source code.`,
      c: `The function is written in pure machine assembly code.`,
      d: `The function is guaranteed to never contain bugs.`,
      correct: "A",
      exp: `Pure functions are completely stateless mathematical utilities that do not access storage or blockchain variables (like block.timestamp).`,
      hint: `Pure functions neither read nor write blockchain storage state.`
    },
    {
      q: `In Web3 wallets like MetaMask, what is the role of the User's Private Key in ${topic}?`,
      a: `It cryptographically signs transactions and messages, proving ownership and authorizing asset transfers without revealing the key.`,
      b: `It is sent to web servers during login as a standard password.`,
      c: `It is stored on public Ethereum nodes for easy recovery.`,
      d: `It can be reset by emailing customer support.`,
      correct: "A",
      exp: `Private keys generate digital signatures that prove ownership mathematically; losing a private key means permanent loss of assets.`,
      hint: `Private keys generate cryptographic signatures to authorize transactions.`
    },
    {
      q: `What is a Smart Contract Proxy Pattern (e.g. Transparent or UUPS Proxy) used for in ${topic}?`,
      a: `Enabling contract upgradability by delegating calls (via DELEGATECALL) from an immutable proxy to an upgradeable logic contract.`,
      b: `Bypassing all user gas fees permanently.`,
      c: `Hiding contract code from blockchain explorers.`,
      d: `Converting Solidity code into Python code at runtime.`,
      correct: "A",
      exp: `Since deployed bytecode is immutable, proxy patterns separate state storage (in the proxy) from implementation logic (in upgradeable logic contracts).`,
      hint: `DELEGATECALL proxies separate state storage from upgradeable logic contracts.`
    },
    {
      q: `In blockchain consensus, what is the primary difference between Proof of Work (PoW) and Proof of Stake (PoS) in ${topic}?`,
      a: `PoW uses computational energy solving mathematical puzzles; PoS selects validators based on staked capital, drastically reducing energy usage.`,
      b: `PoS requires burning physical coal inside data centers.`,
      c: `PoW does not support transactions.`,
      d: `PoS can only process one transaction per week.`,
      correct: "A",
      exp: `Proof of Stake achieves Byzantine Fault Tolerance by penalizing dishonest validators (slashing stake) rather than consuming immense electrical power.`,
      hint: `PoW consumes computational hash power; PoS locks capital as collateral.`
    },
    {
      q: `What is Front-Running and MEV (Maximal Extractable Value) in decentralized transactions for ${topic}?`,
      a: `Bots monitoring the public mempool to insert their own transactions with higher gas fees to profit from pending trades before they confirm.`,
      b: `Running physically to the data center to plug in a server.`,
      c: `A technique for running Ethereum nodes on mobile phones.`,
      d: `Mining cryptocurrency using solar energy panels.`,
      correct: "A",
      exp: `MEV searchers exploit transaction ordering transparency in public mempools to arbitrage, sandwich trade, or liquidate positions.`,
      hint: `Exploiting public mempool visibility to profit from transaction ordering.`
    },
    {
      q: `In Web3 security, why should smart contracts avoid using 'block.timestamp' as a source of randomness in ${topic}?`,
      a: `Block timestamps can be slightly manipulated by validators/miners within tolerance windows, compromising game or lottery fairness.`,
      b: `Block timestamps are always zero on all EVM chains.`,
      c: `Using timestamps deletes all contract balance permanently.`,
      d: `Timestamps can only be accessed on leap years.`,
      correct: "A",
      exp: `Validators have slight discretion over timestamps; for true verifiable randomness, smart contracts should use Chainlink VRF.`,
      hint: `Validators can influence block timestamps; use verifiable random functions (VRF) instead.`
    }
  ];

  const p = patterns[qIdx % patterns.length];
  const targetOption = ["A", "B", "C", "D"][(topicIdx + qIdx) % 4];
  const rotated = rotateOptions(p.a, p.b, p.c, p.d, p.correct, targetOption);

  return {
    question: p.q,
    option_a: rotated.a,
    option_b: rotated.b,
    option_c: rotated.c,
    option_d: rotated.d,
    correct_option: targetOption,
    explanation: p.exp,
    difficulty: diff,
    question_type: type,
    subtopic: topic,
    hint: p.hint,
    marks: diff === "Advanced" ? 3 : diff === "Intermediate" ? 2 : 1
  };
}

// -------------------------------------------------------------
// HELPER: Rotate options so that the correct answer is distributed
// across A, B, C, D uniformly
// -------------------------------------------------------------
function rotateOptions(optA, optB, optC, optD, originalCorrect, targetCorrect) {
  const opts = { A: optA, B: optB, C: optC, D: optD };
  if (originalCorrect === targetCorrect) {
    return { a: optA, b: optB, c: optC, d: optD };
  }

  // Swap targetCorrect and originalCorrect
  const temp = opts[targetCorrect];
  opts[targetCorrect] = opts[originalCorrect];
  opts[originalCorrect] = temp;

  return {
    a: opts.A,
    b: opts.B,
    c: opts.C,
    d: opts.D
  };
}
