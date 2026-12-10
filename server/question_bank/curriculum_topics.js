// Course Syllabus and Topic Hierarchies for all 52 Courses
export const COURSE_TOPICS = {
  // --- PROGRAMMING ---
  "java-full": [
    { id: "java-fund", name: "Java Fundamentals & JVM Architecture", subtopics: ["JDK vs JRE vs JVM", "Bytecode & JIT Compiler", "Classpath & Compilation"] },
    { id: "java-vars", name: "Variables, Primitive Types & Type Casting", subtopics: ["Primitive Types", "Widening & Narrowing Casts", "Wrapper Classes & Autoboxing"] },
    { id: "java-operators", name: "Operators, Expressions & Precedence", subtopics: ["Arithmetic & Relational", "Logical & Bitwise", "Ternary Operator"] },
    { id: "java-control", name: "Conditional Statements & Switch Expressions", subtopics: ["If-Else Branching", "Switch Statements", "Enhanced Switch Expressions"] },
    { id: "java-loops", name: "Loops & Iteration Constructs", subtopics: ["For & Enhanced For", "While & Do-While", "Break & Continue Labels"] },
    { id: "java-arrays", name: "Arrays & String Manipulation", subtopics: ["1D & 2D Arrays", "String Immutability", "StringBuilder & StringBuffer"] },
    { id: "java-methods", name: "Methods, Parameters & Return Types", subtopics: ["Method Signatures", "Pass-by-Value Semantics", "Varargs & Recursion"] },
    { id: "java-oop-core", name: "Object-Oriented Programming (Classes & Objects)", subtopics: ["Class Definitions", "Constructors & This Keyword", "Static Members & Scope"] },
    { id: "java-inherit", name: "Inheritance, Interfaces & Polymorphism", subtopics: ["Super Keyword & Method Overriding", "Abstract Classes", "Default Methods in Interfaces"] },
    { id: "java-exceptions", name: "Exception Handling & Logging", subtopics: ["Checked vs Unchecked Exceptions", "Try-With-Resources", "Custom Exceptions"] },
    { id: "java-collections", name: "Collections Framework & Generics", subtopics: ["List, Set & Map Implementations", "Generics & Type Erasure", "Comparable vs Comparator"] },
    { id: "java-concurrency", name: "Multithreading, Streams & Modern Java", subtopics: ["Thread Lifecycle & Synchronization", "Stream API & Lambdas", "CompletableFuture & Virtual Threads"] }
  ],

  "python-full": [
    { id: "py-fund", name: "Python Fundamentals & Memory Model", subtopics: ["CPython & Interpreter", "Variables & Dynamic Typing", "Id & Reference Counting"] },
    { id: "py-types", name: "Built-in Data Types & Operators", subtopics: ["Integers, Floats & Booleans", "String Slicing & Formatting", "Arithmetic & Bitwise Ops"] },
    { id: "py-control", name: "Conditionals, Loops & Comprehensions", subtopics: ["If-Elif-Else", "For & While Loops", "List, Dict & Set Comprehensions"] },
    { id: "py-functions", name: "Functions, Scope & Decorators", subtopics: ["*args and **kwargs", "LEGB Scope Rule", "Closures & Function Decorators"] },
    { id: "py-structures", name: "Data Structures (Lists, Tuples, Dictionaries, Sets)", subtopics: ["Mutability vs Immutability", "Dictionary Hashing & Methods", "Set Operations"] },
    { id: "py-oop", name: "Object-Oriented Programming in Python", subtopics: ["Classes, Self & __init__", "Inheritance & MRO", "Dunder Methods & Properties"] },
    { id: "py-exceptions", name: "Exception Handling & Context Managers", subtopics: ["Try-Except-Finally", "Raising Exceptions", "With Statement & __enter__/__exit__"] },
    { id: "py-files", name: "File I/O, Serialization & Working with Data", subtopics: ["File Reading & Writing", "JSON Parsing", "CSV & Pickle Modules"] },
    { id: "py-modules", name: "Modules, Packages & Virtual Environments", subtopics: ["Import Mechanism & sys.path", "__name__ == '__main__'", "Pip & Venv Management"] },
    { id: "py-iterators", name: "Iterators, Generators & Functional Programming", subtopics: ["Iter and Next Protocols", "Yield & Generator Expressions", "Map, Filter & Lambda"] },
    { id: "py-async", name: "Asynchronous Programming & Concurrency", subtopics: ["Asyncio, Async & Await", "GIL (Global Interpreter Lock)", "Threading vs Multiprocessing"] },
    { id: "py-advanced", name: "Metaclasses, Type Hints & Optimization", subtopics: ["Type Hints & Mypy", "Metaclasses & __new__", "Memory Profiling & Slots"] }
  ],

  "python-intermediate": [
    { id: "py-int-comprehensions", name: "Advanced Comprehensions & Generator Expressions", subtopics: ["Nested Comprehensions", "Memory Efficiency of Generators", "Itertools Library"] },
    { id: "py-int-decorators", name: "Decorators, Functools & Metaprogramming", subtopics: ["Parametric Decorators", "functools.wraps & lru_cache", "Class Decorators"] },
    { id: "py-int-oop", name: "Advanced OOP, Descriptors & Abstract Base Classes", subtopics: ["Descriptors Protocol", "abc.ABC and abstractmethod", "Multiple Inheritance & Super()"] },
    { id: "py-int-magic", name: "Special Dunder Methods & Operator Overloading", subtopics: ["__call__, __getitem__, __setitem__", "__repr__ vs __str__", "Context Manager Protocols"] },
    { id: "py-int-async", name: "Concurrency: Asyncio, Tasks & Event Loops", subtopics: ["Event Loop Mechanics", "asyncio.gather & TaskGroup", "Semaphores & Async Queues"] },
    { id: "py-int-threads", name: "Multithreading vs Multiprocessing", subtopics: ["Concurrent.futures ThreadPool", "ProcessPoolExecutor", "Inter-Process Communication"] },
    { id: "py-int-typing", name: "Static Typing, Protocols & Generics", subtopics: ["TypeVar & Generic Classes", "typing.Protocol (Structural Subtyping)", "Callable & Literal Types"] },
    { id: "py-int-internals", name: "Python Internals, CPython Bytecode & Memory", subtopics: ["Dis Module & OpCodes", "Garbage Collection & Generations", "__slots__ Optimization"] },
    { id: "py-int-testing", name: "Unit Testing, Mocking & Pytest", subtopics: ["Pytest Fixtures & Parametrization", "Unittest.mock & Patching", "Coverage & Test Driven Development"] },
    { id: "py-int-packaging", name: "Package Distribution & Best Practices", subtopics: ["pyproject.toml & Setuptools", "Clean Architecture in Python", "Production Logging & Performance"] }
  ],

  "cpp-full": [
    { id: "cpp-fund", name: "C++ Fundamentals & Compilation Model", subtopics: ["Preprocessor, Compiler, Linker", "Namespaces & Scopes", "Header Files vs Source Files"] },
    { id: "cpp-pointers", name: "Pointers, References & Memory Layout", subtopics: ["Pointer Arithmetic", "Lvalue vs Rvalue References", "Const Pointers & Const References"] },
    { id: "cpp-mem", name: "Dynamic Memory Management & RAII", subtopics: ["Stack vs Heap Allocation", "New and Delete Operators", "Resource Acquisition Is Initialization"] },
    { id: "cpp-oop", name: "Classes, Encapsulation & Operator Overloading", subtopics: ["Constructors & Destructors", "Copy & Move Constructors", "Operator Overloading Syntax"] },
    { id: "cpp-inherit", name: "Inheritance, Virtual Functions & Polymorphism", subtopics: ["Virtual Methods & Vtables", "Pure Virtual & Abstract Classes", "Virtual Destructors"] },
    { id: "cpp-templates", name: "Templates & Generic Programming", subtopics: ["Function & Class Templates", "Template Specialization", "Variadic Templates & SFINAE"] },
    { id: "cpp-stl-containers", name: "STL Containers & Iterators", subtopics: ["Vector, Deque, List", "Unordered Map & Set", "Iterators & Invalidation Rules"] },
    { id: "cpp-stl-algorithms", name: "STL Algorithms & Lambdas", subtopics: ["Std::sort, find, transform", "Lambda Capture Clauses", "Std::function & Function Pointers"] },
    { id: "cpp-smart-pointers", name: "Modern C++ Smart Pointers", subtopics: ["Std::unique_ptr", "Std::shared_ptr & Reference Counting", "Std::weak_ptr & Circular References"] },
    { id: "cpp-concurrency", name: "Multithreading & Memory Model", subtopics: ["Std::thread & Jthread", "Std::mutex, lock_guard, unique_lock", "Std::atomic & Condition Variables"] },
    { id: "cpp-modern", name: "Modern C++ (C++11/14/17/20 Features)", subtopics: ["Auto & Decltype", "Move Semantics & Rvalue References", "Concepts, Ranges & Coroutines"] },
    { id: "cpp-debugging", name: "Performance Tuning, Profiling & Debugging", subtopics: ["Valgrind & AddressSanitizer", "Cache Locality & Optimization", "Common UB (Undefined Behavior)"] }
  ],

  "csharp-full": [
    { id: "cs-fund", name: "C# Fundamentals & .NET Runtime Architecture", subtopics: ["CLR, CTS & JIT", "Value Types vs Reference Types", "Memory Allocation & Stack/Heap"] },
    { id: "cs-control", name: "Control Flow, Pattern Matching & Operators", subtopics: ["Switch Expressions & Pattern Matching", "Null-Coalescing & Null-Conditional", "Loops & Jump Statements"] },
    { id: "cs-oop", name: "Object-Oriented Programming in C#", subtopics: ["Classes, Structs & Records", "Properties, Init-Only & Fields", "Constructors & Deconstructors"] },
    { id: "cs-inherit", name: "Inheritance, Interfaces & Polymorphism", subtopics: ["Virtual, Override & Sealed", "Interface Implementations", "Abstract Classes vs Interfaces"] },
    { id: "cs-generics", name: "Generics & Collections", subtopics: ["Generic Constraints (where T : class)", "List<T>, Dictionary<TKey, TValue>", "Concurrent Collections & Spans"] },
    { id: "cs-delegates", name: "Delegates, Events & Lambda Expressions", subtopics: ["Func<T>, Action<T>, Predicate<T>", "Event Handling Architecture", "Expression Lambdas & Closures"] },
    { id: "cs-linq", name: "LINQ (Language Integrated Query)", subtopics: ["Query Syntax vs Method Syntax", "Deferred Execution vs Immediate", "Select, Where, GroupBy, Join"] },
    { id: "cs-async", name: "Asynchronous Programming (Async/Await)", subtopics: ["Task & Task<T>", "Async/Await State Machine", "ConfigureAwait & Task.WhenAll"] },
    { id: "cs-exceptions", name: "Exception Handling & Resource Management", subtopics: ["Try-Catch-Finally", "Using Statement & IDisposable", "Custom Exception Hierarchies"] },
    { id: "cs-advanced", name: "Reflection, Dependency Injection & Modern .NET", subtopics: ["Reflection & Attributes", "Dependency Injection in ASP.NET", "Record Structs & Top-Level Statements"] }
  ],

  "js-full": [
    { id: "js-fund", name: "JavaScript Engine, Event Loop & Execution Context", subtopics: ["Call Stack & Task Queue", "Microtasks vs Macrotasks", "Hoisting & Temporal Dead Zone"] },
    { id: "js-vars", name: "Variables, Scopes & Data Types", subtopics: ["Var vs Let vs Const", "Primitive vs Reference Types", "Type Coercion & Truthy/Falsy"] },
    { id: "js-functions", name: "Functions, Closures & This Keyword", subtopics: ["Function Declarations vs Arrow Functions", "Lexical Scoping & Closures", "Call, Apply & Bind"] },
    { id: "js-objects", name: "Objects, Prototypes & Prototypal Inheritance", subtopics: ["Prototype Chain & __proto__", "Object.create & Object.assign", "Object Destructuring & Spread"] },
    { id: "js-es6", name: "Modern ES6+ Features", subtopics: ["Destructuring & Rest/Spread", "Template Literals & Tagged Templates", "Optional Chaining & Nullish Coalescing"] },
    { id: "js-arrays", name: "Array Methods & Higher-Order Functions", subtopics: ["Map, Filter, Reduce", "Find, Some, Every, FlatMap", "Mutation vs Immutability"] },
    { id: "js-async", name: "Asynchronous JS: Callbacks, Promises & Async/Await", subtopics: ["Promise States & Chaining", "Promise.all, allSettled, race", "Async/Await Error Handling"] },
    { id: "js-dom", name: "DOM Manipulation & Event Architecture", subtopics: ["QuerySelector & Element APIs", "Event Bubbling & Capturing", "Event Delegation & PreventDefault"] },
    { id: "js-modules", name: "Modules, Tooling & Storage", subtopics: ["ES Modules (Import/Export) vs CommonJS", "LocalStorage, SessionStorage, IndexedDB", "Web Workers & Fetch API"] },
    { id: "js-debugging", name: "Error Handling, Debugging & Performance", subtopics: ["Custom Error Classes", "Memory Leaks & Garbage Collection", "Debounce & Throttle Patterns"] }
  ],

  "typescript-full": [
    { id: "ts-fund", name: "TypeScript Basics & Type System Foundations", subtopics: ["Static vs Dynamic Typing", "Basic Types (string, number, boolean)", "Type Inference & Type Annotations"] },
    { id: "ts-interfaces", name: "Interfaces vs Type Aliases", subtopics: ["Interface Declaration Merging", "Union & Intersection Types", "Extending Interfaces & Types"] },
    { id: "ts-functions", name: "Functions, Signatures & Overloads", subtopics: ["Optional & Default Parameters", "Function Overloading", "This Parameter Typing"] },
    { id: "ts-generics", name: "Generics & Reusable Type Architecture", subtopics: ["Generic Functions & Interfaces", "Generic Constraints (extends)", "Default Generic Arguments"] },
    { id: "ts-utility", name: "Built-in Utility Types", subtopics: ["Partial, Required, Readonly", "Pick, Omit, Record", "ReturnType, Parameters, Exclude"] },
    { id: "ts-advanced", name: "Advanced Types: Conditional, Mapped & Keyof", subtopics: ["Keyof & Typeof Operators", "Indexed Access Types", "Conditional Types & Infer Keyword"] },
    { id: "ts-classes", name: "Classes, Visibility & Abstract Classes", subtopics: ["Public, Private, Protected", "Readonly & Parameter Properties", "Implements & Abstract Classes"] },
    { id: "ts-narrowing", name: "Type Narrowing & Type Guards", subtopics: ["Typeof & Instanceof Guards", "User-Defined Type Predicates (is)", "Discriminated Unions"] },
    { id: "ts-modules", name: "Modules, Namespaces & Tsconfig Settings", subtopics: ["Tsconfig Strict Flags", "Path Aliasing & Module Resolution", "Ambient Declarations (.d.ts)"] },
    { id: "ts-best-practices", name: "Enterprise Design Patterns & React with TS", subtopics: ["Typing React Props & Hooks", "Error Handling & Zod Validation", "Strict Null Checks & Avoid Any"] }
  ],

  "go-full": [
    { id: "go-fund", name: "Go Fundamentals, Runtime & Toolchain", subtopics: ["Go Compiler & Modules", "Variables, Zero Values & Constants", "Packages & Exported Identifiers"] },
    { id: "go-control", name: "Control Flow, Loops & Functions", subtopics: ["For Loops (Single, Condition, Range)", "Switch & Type Switches", "Multiple Return Values & Named Returns"] },
    { id: "go-arrays-slices", name: "Arrays, Slices & Maps", subtopics: ["Array vs Slice Mechanics", "Slice Header (Ptr, Len, Cap)", "Map Implementation & Delete"] },
    { id: "go-structs", name: "Structs, Pointers & Methods", subtopics: ["Pointers & Memory Allocation (new/make)", "Value Receivers vs Pointer Receivers", "Struct Embedding & Composition"] },
    { id: "go-interfaces", name: "Interfaces & Structural Typing", subtopics: ["Implicit Interface Implementation", "Empty Interface (any)", "Type Assertions & Type Switches"] },
    { id: "go-concurrency-goroutines", name: "Goroutines, Channels & Select", subtopics: ["Goroutine Scheduling (GMP Model)", "Buffered vs Unbuffered Channels", "Select Statement & Timeouts"] },
    { id: "go-sync", name: "Sync Package & Memory Synchronization", subtopics: ["Sync.WaitGroup & Mutex", "Sync.Once & Atomic Operations", "Data Race Detector"] },
    { id: "go-errors", name: "Error Handling & Defer Mechanism", subtopics: ["Explicit Error Values", "Errors.Is & Errors.As", "Defer, Panic & Recover"] },
    { id: "go-std", name: "Standard Library (Context, HTTP, JSON)", subtopics: ["Context Cancellation & Deadlines", "Net/HTTP Server & Client", "Encoding/JSON Marshaling"] },
    { id: "go-testing", name: "Testing, Benchmarking & Best Practices", subtopics: ["Table-Driven Tests", "Benchmark Functions & Pprof", "Effective Go Clean Code"] }
  ],

  "rust-full": [
    { id: "rust-fund", name: "Rust Fundamentals, Cargo & Syntax", subtopics: ["Cargo & Crates", "Variables & Mutability", "Primitive Types & Shadowing"] },
    { id: "rust-ownership", name: "Ownership, Move Semantics & Copy Trait", subtopics: ["The Ownership Rules", "Move vs Copy", "Drop Trait & Stack vs Heap"] },
    { id: "rust-borrowing", name: "Borrowing, References & Lifetimes", subtopics: ["Shared References (&T)", "Mutable References (&mut T)", "Lifetime Annotations ('a)"] },
    { id: "rust-structs-enums", name: "Structs, Enums & Pattern Matching", subtopics: ["Struct Definitions & Impl Blocks", "Enums with Associated Data", "Match & If Let Expressions"] },
    { id: "rust-error-handling", name: "Error Handling: Option & Result", subtopics: ["Option (Some/None)", "Result (Ok/Err)", "The ? Question Mark Operator"] },
    { id: "rust-collections", name: "Collections & String Types", subtopics: ["Vec<T> & Capacity", "String vs &str", "HashMap & Entry API"] },
    { id: "rust-traits", name: "Traits, Generics & Trait Objects", subtopics: ["Trait Implementation", "Generic Functions & Trait Bounds", "Static vs Dynamic Dispatch (dyn Trait)"] },
    { id: "rust-closures", name: "Iterators, Closures & Functional Rust", subtopics: ["Fn, FnMut, FnOnce Closures", "Iterator Adaptors (map, filter)", "Collect and Consumers"] },
    { id: "rust-smart-pointers", name: "Smart Pointers & Interior Mutability", subtopics: ["Box<T> for Heap Allocation", "Rc<T> & Arc<T>", "RefCell<T> & Mutex<T>"] },
    { id: "rust-concurrency", name: "Safe Concurrency & Async Rust", subtopics: ["Send and Sync Traits", "Threads & Channels (mpsc)", "Async/Await with Tokio Runtime"] }
  ]
};
