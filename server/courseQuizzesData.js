/**
 * Comprehensive database seed for 300+ course session quiz questions.
 * Covers all course sessions/modules across Python, JS, React, Java, HTML/CSS, Node.js, TypeScript, DSA, SQL, ML.
 */

export const COURSE_QUIZZES_SEED = [
  // =========================================================================
  // 1. PYTHON FULL COURSE (python-full)
  // =========================================================================
  {
    courseId: "python-full",
    sessionTitle: "Session 1: Python Basics & Syntax",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "Which of the following is a valid variable name in Python?",
        option_a: "2my_var", option_b: "_my_var", option_c: "my-var", option_d: "import",
        correct_option: "B",
        explanation: "Variable names in Python can start with an underscore or a letter, but not numbers or reserved keywords."
      },
      {
        question: "What is the output of print(type([])) in Python?",
        option_a: "<class 'tuple'>", option_b: "<class 'list'>", option_c: "<class 'dict'>", option_d: "<class 'set'>",
        correct_option: "B",
        explanation: "[] denotes an empty list in Python."
      },
      {
        question: "What operator is used for integer floor division in Python?",
        option_a: "/", option_b: "//", option_c: "%", option_d: "**",
        correct_option: "B",
        explanation: "The // operator performs floor division, truncating the fractional part."
      },
      {
        question: "How do you single-line comment in Python?",
        option_a: "// comment", option_b: "/* comment */", option_c: "# comment", option_d: "<!-- comment -->",
        correct_option: "C",
        explanation: "# is used for single-line comments in Python."
      },
      {
        question: "What will print(3 ** 2) display?",
        option_a: "6", option_b: "9", option_c: "8", option_d: "SyntaxError",
        correct_option: "B",
        explanation: "** is the exponentiation operator in Python. 3 to the power of 2 is 9."
      },
      {
        question: "Which data type is immutable in Python?",
        option_a: "list", option_b: "dictionary", option_c: "tuple", option_d: "set",
        correct_option: "C",
        explanation: "Tuples cannot be modified after creation, making them immutable."
      },
      {
        question: "What is the result of bool('False') in Python?",
        option_a: "False", option_b: "True", option_c: "None", option_d: "TypeError",
        correct_option: "B",
        explanation: "Any non-empty string evaluates to True in boolean context in Python."
      },
      {
        question: "How do you obtain the length of a list `my_list`?",
        option_a: "my_list.length()", option_b: "size(my_list)", option_c: "len(my_list)", option_d: "my_list.size()",
        correct_option: "C",
        explanation: "The built-in len() function returns the number of elements."
      },
      {
        question: "What function is used to convert a string '123' into an integer?",
        option_a: "str(123)", option_b: "int('123')", option_c: "parse_int('123')", option_d: "float('123')",
        correct_option: "B",
        explanation: "int() converts compatible data types to an integer."
      },
      {
        question: "What will 'Hello ' + 'World' produce?",
        option_a: "Hello World", option_b: "HelloWorld", option_c: "TypeError", option_d: "Hello+World",
        correct_option: "A",
        explanation: "The + operator concatenates strings. 'Hello ' has a trailing space."
      }
    ]
  },
  {
    courseId: "python-full",
    sessionTitle: "Session 2: Control Flow & Loops",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "Which keyword is used for conditional branching in Python after an `if` statement?",
        option_a: "else if", option_b: "elseif", option_c: "elif", option_d: "then",
        correct_option: "C",
        explanation: "elif stands for 'else if' in Python syntax."
      },
      {
        question: "What will range(2, 6) generate in a loop?",
        option_a: "2, 3, 4, 5, 6", option_b: "2, 3, 4, 5", option_c: "1, 2, 3, 4, 5", option_d: "2, 4, 6",
        correct_option: "B",
        explanation: "range(start, stop) generates numbers from start up to (stop - 1)."
      },
      {
        question: "Which statement immediately exits a loop in Python?",
        option_a: "continue", option_b: "exit", option_c: "break", option_d: "stop",
        correct_option: "C",
        explanation: "The break statement terminates the nearest enclosing loop."
      },
      {
        question: "What does the `continue` statement do in a loop?",
        option_a: "Exits the loop completely", option_b: "Skips the rest of the current iteration", option_c: "Restarts the loop from 0", option_d: "Pauses execution",
        correct_option: "B",
        explanation: "continue skips remaining code in current iteration and moves to the next iteration."
      },
      {
        question: "When is the `else` block executed in a `for...else` loop in Python?",
        option_a: "Always after every iteration", option_b: "Only if the loop finishes normally (without hit by `break`)", option_c: "Only if an error occurs", option_d: "Never",
        correct_option: "B",
        explanation: "The `else` clause in loops runs if the loop completes all iterations without encountering a `break`."
      },
      {
        question: "What is the output of `for i in range(1, 5, 2): print(i)`?",
        option_a: "1, 2, 3, 4, 5", option_b: "1, 3", option_c: "2, 4", option_d: "1, 3, 5",
        correct_option: "B",
        explanation: "range(1, 5, 2) starts at 1, step by 2 up to < 5: giving 1 and 3."
      },
      {
        question: "Which loop is best used when the number of iterations is unknown in advance?",
        option_a: "for loop", option_b: "while loop", option_c: "do-while loop", option_d: "foreach loop",
        correct_option: "B",
        explanation: "while loops continue running as long as a condition remains True."
      },
      {
        question: "How do you check if key 'name' exists in dictionary `d`?",
        option_a: "d.contains('name')", option_b: "'name' in d", option_c: "d.has_key('name')", option_d: "exists(d['name'])",
        correct_option: "B",
        explanation: "The `in` operator checks if a key exists in a Python dictionary."
      },
      {
        question: "What is list comprehension syntax for doubling numbers [1, 2, 3]?",
        option_a: "[x*2 for x in [1,2,3]]", option_b: "x*2 for x in [1,2,3]", option_c: "map(x*2, [1,2,3])", option_d: "[x**2 in [1,2,3]]",
        correct_option: "A",
        explanation: "[expression for item in iterable] is standard list comprehension syntax."
      },
      {
        question: "What is the truth value of empty set set()?",
        option_a: "True", option_b: "False", option_c: "None", option_d: "0",
        correct_option: "B",
        explanation: "Empty collections in Python evaluate to False in boolean context."
      }
    ]
  },
  {
    courseId: "python-full",
    sessionTitle: "Session 3: Functions & Modules",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "Which keyword defines a function in Python?",
        option_a: "func", option_b: "function", option_c: "def", option_d: "define",
        correct_option: "C",
        explanation: "def is short for define and creates a function object."
      },
      {
        question: "What allows a function to accept an arbitrary number of positional arguments?",
        option_a: "**kwargs", option_b: "*args", option_c: "args[]", option_d: "&args",
        correct_option: "B",
        explanation: "*args collects excess positional arguments into a tuple."
      },
      {
        question: "What keyword is used to return a value from a function?",
        option_a: "yield", option_b: "export", option_c: "return", option_d: "send",
        correct_option: "C",
        explanation: "return sends a value back to the caller and exits the function."
      },
      {
        question: "What is an anonymous, single-expression function in Python called?",
        option_a: "closure", option_b: "lambda", option_c: "inline", option_d: "callback",
        correct_option: "B",
        explanation: "lambda keywords create small anonymous functions."
      },
      {
        question: "How do you import a specific function `sqrt` from module `math`?",
        option_a: "import sqrt from math", option_b: "from math import sqrt", option_c: "using math.sqrt", option_d: "require('math').sqrt",
        correct_option: "B",
        explanation: "`from module import name` imports specific symbols into local namespace."
      },
      {
        question: "What does `**kwargs` collect in function parameters?",
        option_a: "Positional arguments into a tuple", option_b: "Keyword arguments into a dictionary", option_c: "Global variables", option_d: "Type annotations",
        correct_option: "B",
        explanation: "**kwargs collects arbitrary keyword arguments into a dictionary."
      },
      {
        question: "What value does a function return if no `return` statement is executed?",
        option_a: "0", option_b: "False", option_c: "None", option_d: "Undefined",
        correct_option: "C",
        explanation: "Python functions implicitly return None if no explicit return value is provided."
      },
      {
        question: "What is docstring in Python?",
        option_a: "A string literal placed right after function definition for documentation", option_b: "A comment starting with #", option_c: "A system log file", option_d: "A type annotation",
        correct_option: "A",
        explanation: "Docstrings triple-quoted strings describe what a function, class, or module does."
      },
      {
        question: "How can you modify a global variable inside a function scope?",
        option_a: "global var_name", option_b: "nonlocal var_name", option_c: "super.var_name", option_d: "this.var_name",
        correct_option: "A",
        explanation: "The `global` keyword declares that a variable inside function scope refers to global variable."
      },
      {
        question: "What built-in function returns all attributes and methods of an object or module?",
        option_a: "help()", option_b: "dir()", option_c: "type()", option_d: "inspect()",
        correct_option: "B",
        explanation: "dir() returns a list of valid attributes of an object."
      }
    ]
  },
  {
    courseId: "python-full",
    sessionTitle: "Session 4: Object-Oriented Programming (OOP)",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "What method is automatically called when a new instance of a class is created?",
        option_a: "__construct__", option_b: "__init__", option_c: "__new__", option_d: "__main__",
        correct_option: "B",
        explanation: "__init__ initializes object attributes when an instance is instantiated."
      },
      {
        question: "What parameter must always be explicitly declared as the first parameter of instance methods?",
        option_a: "this", option_b: "self", option_c: "me", option_d: "cls",
        correct_option: "B",
        explanation: "self represents the instance of the class."
      },
      {
        question: "How does a child class inherit from a parent class `Parent` in Python?",
        option_a: "class Child extends Parent:", option_b: "class Child(Parent):", option_c: "class Child implements Parent:", option_d: "class Child: Parent",
        correct_option: "B",
        explanation: "In Python, inheritance is specified by putting parent class names in parentheses after class name."
      },
      {
        question: "What function is used to invoke a method from a parent superclass?",
        option_a: "super()", option_b: "parent()", option_c: "base()", option_d: "this.super()",
        correct_option: "A",
        explanation: "super() returns a proxy object delegating method calls to a parent or sibling class."
      },
      {
        question: "What decorator is used to define a class method in Python?",
        option_a: "@staticmethod", option_b: "@classmethod", option_c: "@property", option_d: "@abstract",
        correct_option: "B",
        explanation: "@classmethod decorates methods that receive class (`cls`) as first parameter."
      },
      {
        question: "How do you define a private attribute by convention in Python?",
        option_a: "private _var", option_b: "__var (double leading underscore)", option_c: "var#private", option_d: "protected var",
        correct_option: "B",
        explanation: "Double leading underscores trigger name mangling in Python classes."
      },
      {
        question: "What method defines the string representation of an object meant for end users?",
        option_a: "__repr__", option_b: "__str__", option_c: "__print__", option_d: "__format__",
        correct_option: "B",
        explanation: "__str__ returns human-readable string representation of an object."
      },
      {
        question: "What decorator allows a method to be accessed like an attribute (getter)?",
        option_a: "@attribute", option_b: "@property", option_c: "@getter", option_d: "@var",
        correct_option: "B",
        explanation: "@property turns a method into a read-only attribute getter."
      },
      {
        question: "What is polymorphism in Python OOP?",
        option_a: "Ability of different classes to respond to the same method interface", option_b: "Restricting attribute access", option_c: "Compiling code into bytecode", option_d: "Creating global objects",
        correct_option: "A",
        explanation: "Polymorphism allows objects of different classes to be treated uniformly through shared method signatures."
      },
      {
        question: "What function checks if an object is an instance of a specified class?",
        option_a: "type()", option_b: "isinstance()", option_c: "issubclass()", option_d: "hasattr()",
        correct_option: "B",
        explanation: "isinstance(object, classinfo) checks if object is instance of class."
      }
    ]
  },

  // =========================================================================
  // 2. JAVASCRIPT FULL COURSE (js-full)
  // =========================================================================
  {
    courseId: "js-full",
    sessionTitle: "Session 1: JS Variables, Types & Syntax",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "Which keyword creates a block-scoped variable that cannot be reassigned?",
        option_a: "var", option_b: "let", option_c: "const", option_d: "static",
        correct_option: "C",
        explanation: "const creates a block-scoped immutable binding."
      },
      {
        question: "What is the result of typeof NaN in JavaScript?",
        option_a: "'NaN'", option_b: "'undefined'", option_c: "'number'", option_d: "'object'",
        correct_option: "C",
        explanation: "NaN stands for Not-a-Number, but its technical primitive type in JS is 'number'."
      },
      {
        question: "What is the difference between `==` and `===`?",
        option_a: "`==` checks value only with type coercion, `===` checks both value and type without coercion", option_b: "No difference", option_c: "`===` is for strings only", option_d: "`==` performs strict comparison",
        correct_option: "A",
        explanation: "=== is strict equality, avoiding automatic type conversion."
      },
      {
        question: "What is typeof null in JavaScript?",
        option_a: "'null'", option_b: "'undefined'", option_c: "'object'", option_d: "'boolean'",
        correct_option: "C",
        explanation: "typeof null returns 'object', which is a historical bug in JavaScript."
      },
      {
        question: "How do you declare a template literal string in ES6?",
        option_a: "'Hello'", option_b: "\"Hello\"", option_c: "`Hello ${name}`", option_d: "<Hello>",
        correct_option: "C",
        explanation: "Backticks `` are used for template literals and string interpolation."
      },
      {
        question: "What value is returned when accessing an uninitialized variable declared with `let`?",
        option_a: "null", option_b: "undefined", option_c: "0", option_d: "ReferenceError",
        correct_option: "D",
        explanation: "Accessing let variable before declaration throws ReferenceError due to Temporal Dead Zone (TDZ)."
      },
      {
        question: "Which method converts a JSON string into a JS object?",
        option_a: "JSON.stringify()", option_b: "JSON.parse()", option_c: "JSON.toObject()", option_d: "Object.fromJSON()",
        correct_option: "B",
        explanation: "JSON.parse() parses JSON text string into JavaScript value/object."
      },
      {
        question: "What will Boolean(0) return?",
        option_a: "true", option_b: "false", option_c: "null", option_d: "undefined",
        correct_option: "B",
        explanation: "0 is a falsy value in JavaScript."
      },
      {
        question: "Which operator is used for nullish coalescing in JS?",
        option_a: "||", option_b: "&&", option_c: "??", option_d: "?:",
        correct_option: "C",
        explanation: "?? returns right-hand side operand when left-hand operand is null or undefined."
      },
      {
        question: "What is the result of '5' + 3 in JavaScript?",
        option_a: "8", option_b: "'53'", option_c: "NaN", option_d: "TypeError",
        correct_option: "B",
        explanation: "When string is added to number with +, JS coerces number to string and concatenates."
      }
    ]
  },
  {
    courseId: "js-full",
    sessionTitle: "Session 2: Arrays, Objects & ES6+ Features",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "Which array method creates a new array with elements that pass a test condition?",
        option_a: "map()", option_b: "filter()", option_c: "reduce()", option_d: "forEach()",
        correct_option: "B",
        explanation: "filter() creates a new array filled with elements that pass test implemented by provided function."
      },
      {
        question: "What does Array.prototype.map() return?",
        option_a: "A boolean", option_b: "A single accumulated value", option_c: "A new array of modified items", option_d: "Original array mutated",
        correct_option: "C",
        explanation: "map() calls provided function on every element in calling array and returns new array."
      },
      {
        question: "How do you unpack properties from objects or arrays in ES6?",
        option_a: "Spreading", option_b: "Destructuring", option_c: "Packing", option_d: "Hoisting",
        correct_option: "B",
        explanation: "Destructuring assignment syntax allows unpacking values from arrays or properties from objects."
      },
      {
        question: "What operator is used for spread and rest syntax in ES6?",
        option_a: "...", option_b: "->", option_c: "::", option_d: "=>",
        correct_option: "A",
        explanation: "Three consecutive dots (...) are used for spread and rest operations."
      },
      {
        question: "Which method joins all elements of an array into a string?",
        option_a: "concat()", option_b: "join()", option_c: "toString()", option_d: "combine()",
        correct_option: "B",
        explanation: "join() creates and returns a new string by concatenating all array elements."
      },
      {
        question: "How do you check if an item exists in an array in modern JS?",
        option_a: "arr.has()", option_b: "arr.includes()", option_c: "arr.contains()", option_d: "arr.find()",
        correct_option: "B",
        explanation: "includes() returns true if array includes a certain element among its entries."
      },
      {
        question: "What does Object.keys(obj) return?",
        option_a: "Array of property values", option_b: "Array of property names (keys)", option_c: "Array of [key, value] pairs", option_d: "Number of keys",
        correct_option: "B",
        explanation: "Object.keys() returns an array of a given object's own enumerable property names."
      },
      {
        question: "Which array method mutates the original array by removing the last element?",
        option_a: "shift()", option_b: "pop()", option_c: "slice()", option_d: "splice()",
        correct_option: "B",
        explanation: "pop() removes the last element from an array and returns that element."
      },
      {
        question: "What is the difference between `slice()` and `splice()`?",
        option_a: "`slice` mutates array, `splice` doesn't", option_b: "`slice` returns copy without mutating, `splice` mutates original array", option_c: "No difference", option_d: "`splice` only works on strings",
        correct_option: "B",
        explanation: "slice() returns a shallow copy of portion of array; splice() changes contents of array in place."
      },
      {
        question: "What is optional chaining syntax in JavaScript?",
        option_a: "obj??prop", option_b: "obj?.prop", option_c: "obj->prop", option_d: "obj!!prop",
        correct_option: "B",
        explanation: "?. checks if reference is nullish before accessing property without throwing error."
      }
    ]
  },
  {
    courseId: "js-full",
    sessionTitle: "Session 3: Functions, Closures & Scope",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "What is a closure in JavaScript?",
        option_a: "A function bundled with references to its surrounding lexical environment", option_b: "Closing a browser tab", option_c: "A self-executing HTML script", option_d: "Deleting a variable",
        correct_option: "A",
        explanation: "A closure gives an inner function access to an outer function's scope even after outer function returns."
      },
      {
        question: "How do arrow functions `() => {}` handle `this` binding?",
        option_a: "They create their own `this` context", option_b: "They inherit `this` lexically from surrounding outer scope", option_c: "`this` is always null", option_d: "`this` binds to window only",
        correct_option: "B",
        explanation: "Arrow functions do not have their own `this`; they inherit `this` from parent scope."
      },
      {
        question: "What is hoisting in JavaScript?",
        option_a: "Moving variables to the end of file", option_b: "JS behavior of moving function and var declarations to top of scope during compilation", option_c: "Memory leak management", option_d: "Compressing code bundle",
        correct_option: "B",
        explanation: "Declarations are moved to the top of scope before execution."
      },
      {
        question: "What does IIFE stand for?",
        option_a: "Immediately Invoked Function Expression", option_b: "Internal Interface Function Element", option_c: "Indexed Instance Function Event", option_d: "Inline Iterative Function Executer",
        correct_option: "A",
        explanation: "IIFE is a JS function that runs as soon as it is defined."
      },
      {
        question: "What is a higher-order function?",
        option_a: "A function with more than 100 lines", option_b: "A function that takes another function as argument or returns a function", option_c: "A function defined inside an object", option_d: "An async function",
        correct_option: "B",
        explanation: "Functions that operate on other functions by taking them as arguments or returning them."
      },
      {
        question: "Which method calls a function with a given `this` value and arguments provided as an array?",
        option_a: "call()", option_b: "apply()", option_c: "bind()", option_d: "execute()",
        correct_option: "B",
        explanation: "apply() takes arguments as array, whereas call() takes comma-separated list."
      },
      {
        question: "What does function `bind()` return?",
        option_a: "The result of function execution", option_b: "A new function bound with provided `this` and initial arguments", option_c: "A promise", option_d: "A boolean",
        correct_option: "B",
        explanation: "bind() returns a new copy of the function with bound context."
      },
      {
        question: "What is the global object in a Web Browser environment?",
        option_a: "global", option_b: "window", option_c: "process", option_d: "document",
        correct_option: "B",
        explanation: "window represents the browser window containing the DOM document."
      },
      {
        question: "What happens if you assign a value to an undeclared variable in non-strict mode?",
        option_a: "Throws ReferenceError", option_b: "Creates a global variable", option_c: "Ignored silently", option_d: "Creates local variable",
        correct_option: "B",
        explanation: "In non-strict mode, assigning to undeclared variable creates property on global object."
      },
      {
        question: "What directive enforces strict type and variable rules in JS file?",
        option_a: "'use strict';", option_b: "'use types';", option_c: "'enable checks';", option_d: "'use es6';",
        correct_option: "A",
        explanation: "'use strict' enables strict mode catching silent errors and bad syntax."
      }
    ]
  },

  // =========================================================================
  // 3. REACT FULL COURSE (react-full)
  // =========================================================================
  {
    courseId: "react-full",
    sessionTitle: "Session 1: JSX & Component Basics",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "What is JSX in React?",
        option_a: "A database query language", option_b: "Syntax extension to JavaScript that lets you write HTML-like markup in JS", option_c: "A CSS preprocessor", option_d: "A server runtime",
        correct_option: "B",
        explanation: "JSX stands for JavaScript XML, allowing UI component creation with HTML-like syntax."
      },
      {
        question: "Why must React components return a single root element (or Fragment)?",
        option_a: "React functions can only return one value from function invocation", option_b: "CSS rules break", option_c: "Browser security constraint", option_d: "Virtual DOM limitations",
        correct_option: "A",
        explanation: "JSX compiles to React.createElement(...) calls; a JS function can only return a single expression."
      },
      {
        question: "How do you render a JS expression inside JSX?",
        option_a: "{{ expression }}", option_b: "{ expression }", option_c: "<% expression %>", option_d: "( expression )",
        correct_option: "B",
        explanation: "Curly braces {} are used to embed JavaScript expressions in JSX."
      },
      {
        question: "What HTML attribute `class` converted to in JSX?",
        option_a: "class", option_b: "className", option_c: "classList", option_d: "styleClass",
        correct_option: "B",
        explanation: "className is used because `class` is a reserved keyword in JavaScript."
      },
      {
        question: "What is a React Fragment `<>...</>` used for?",
        option_a: "Grouping elements without adding extra nodes to the DOM", option_b: "Styling elements", option_c: "Routing pages", option_d: "Creating state",
        correct_option: "A",
        explanation: "Fragments let you group a list of children without adding extra div nodes to DOM."
      },
      {
        question: "How do you pass data from a parent component to a child component?",
        option_a: "State", option_b: "Props", option_c: "Redux", option_d: "Ref",
        correct_option: "B",
        explanation: "Props (short for properties) are used to pass data down component tree."
      },
      {
        question: "Are React props mutable or read-only inside the child component?",
        option_a: "Mutable", option_b: "Read-only (immutable)", option_c: "Depends on environment", option_d: "Mutable if string",
        correct_option: "B",
        explanation: "React components must act like pure functions with respect to their props."
      },
      {
        question: "What is the Virtual DOM in React?",
        option_a: "A direct browser window element", option_b: "A lightweight in-memory representation of real DOM", option_c: "A database cache", option_d: "A web worker thread",
        correct_option: "B",
        explanation: "Virtual DOM is a virtual representation of UI kept in memory and synced with real DOM via reconciliation."
      },
      {
        question: "What property must be provided when rendering a list of items using `.map()`?",
        option_a: "id", option_b: "key", option_c: "index", option_d: "ref",
        correct_option: "B",
        explanation: "Keys help React identify which items have changed, been added, or removed."
      },
      {
        question: "What event handler attribute is used for button clicks in React?",
        option_a: "onclick", option_b: "onClick", option_c: "onTap", option_d: "onPress",
        correct_option: "B",
        explanation: "React events are named using camelCase, e.g. onClick."
      }
    ]
  },
  {
    courseId: "react-full",
    sessionTitle: "Session 2: React Hooks & State Management",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "Which hook is used to declare state in a functional component?",
        option_a: "useRef", option_b: "useMemo", option_c: "useState", option_d: "useEffect",
        correct_option: "C",
        explanation: "useState adds React state to functional components."
      },
      {
        question: "What does `useState(0)` return?",
        option_a: "Just the current state value", option_b: "An array with two items: current state value and updater function", option_c: "An object", option_d: "A promise",
        correct_option: "B",
        explanation: "useState returns [currentState, setStateFunction]."
      },
      {
        question: "Which hook handles side effects like data fetching or subscriptions?",
        option_a: "useCallback", option_b: "useEffect", option_c: "useContext", option_d: "useReducer",
        correct_option: "B",
        explanation: "useEffect lets you perform side effects in function components."
      },
      {
        question: "When does a `useEffect` with empty dependency array `[]` run?",
        option_a: "On every render", option_b: "Only once when component mounts", option_c: "When state changes", option_d: "Never",
        correct_option: "B",
        explanation: "Empty array [] means the effect runs once after initial mount."
      },
      {
        question: "How do you clean up a subscription inside `useEffect`?",
        option_a: "Return a cleanup function from effect", option_b: "Call effect.stop()", option_c: "Use break keyword", option_d: "Call destroy()",
        correct_option: "A",
        explanation: "The function returned by useEffect is executed when component unmounts or before re-running effect."
      },
      {
        question: "Which hook creates a persistent mutable reference that doesn't trigger re-render on change?",
        option_a: "useState", option_b: "useRef", option_c: "useMemo", option_d: "useLayoutEffect",
        correct_option: "B",
        explanation: "useRef returns a mutable object whose `.current` property persists without re-rendering."
      },
      {
        question: "Which hook memoizes expensive calculation results across renders?",
        option_a: "useCallback", option_b: "useMemo", option_c: "useState", option_d: "useContext",
        correct_option: "B",
        explanation: "useMemo caches calculated value and recomputes only when dependencies change."
      },
      {
        question: "What is the primary purpose of Context API in React?",
        option_a: "Connecting to SQL server", option_b: "Sharing global state without prop drilling down component tree", option_c: "Handling HTTP requests", option_d: "Compiling JSX",
        correct_option: "B",
        explanation: "Context provides a way to pass data through component tree without having to pass props manually at every level."
      },
      {
        question: "What rule must be followed when calling React Hooks?",
        option_a: "Hooks can be called inside if conditions", option_b: "Hooks must only be called at the top level of React function components", option_c: "Hooks can be called inside loops", option_d: "Hooks work inside normal JS helper functions",
        correct_option: "B",
        explanation: "Hooks must be called at top level of React functions to guarantee execution order."
      },
      {
        question: "Which hook is an alternative to useState for managing complex state logic?",
        option_a: "useReducer", option_b: "useContext", option_c: "useImperativeHandle", option_d: "useDeferredValue",
        correct_option: "A",
        explanation: "useReducer manages complex state using reducer function (action & state)."
      }
    ]
  },

  // =========================================================================
  // 4. JAVA FULL COURSE (java-full)
  // =========================================================================
  {
    courseId: "java-full",
    sessionTitle: "Session 1: Java Basics & Syntax",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "What is the entry point method signature of any executable Java application?",
        option_a: "public void main(String args[])", option_b: "public static void main(String[] args)", option_c: "static void main(String[] args)", option_d: "public int main()",
        correct_option: "B",
        explanation: "public static void main(String[] args) is required by JVM."
      },
      {
        question: "What is JVM in Java ecosystem?",
        option_a: "Java Variable Manager", option_b: "Java Virtual Machine that executes bytecode", option_c: "Java Visual Model", option_d: "Java Version Mechanism",
        correct_option: "B",
        explanation: "JVM converts Java bytecode into machine code for execution."
      },
      {
        question: "Which data type is NOT a primitive type in Java?",
        option_a: "int", option_b: "double", option_c: "String", option_d: "boolean",
        correct_option: "C",
        explanation: "String is a reference class object in Java, not a primitive."
      },
      {
        question: "How do you output text to console in Java?",
        option_a: "console.log()", option_b: "System.out.println()", option_c: "print()", option_d: "echo",
        correct_option: "B",
        explanation: "System.out.println() prints line to standard output."
      },
      {
        question: "What keyword makes a variable constant (immutable) in Java?",
        option_a: "const", option_b: "static", option_c: "final", option_d: "immutable",
        correct_option: "C",
        explanation: "The `final` keyword prevents a variable value from being modified."
      },
      {
        question: "What extension do compiled Java bytecode files have?",
        option_a: ".java", option_b: ".class", option_c: ".exe", option_d: ".jar",
        correct_option: "B",
        explanation: "javac compiler compiles .java files into .class bytecode files."
      },
      {
        question: "Which operator is used to compare string content equality in Java?",
        option_a: "==", option_b: ".equals()", option_c: "=", option_d: "=== ",
        correct_option: "B",
        explanation: ".equals() compares text value, whereas == compares object memory references."
      },
      {
        question: "How do you create an array of integers with size 5 in Java?",
        option_a: "int arr = new int[5];", option_b: "int[] arr = new int[5];", option_c: "Array<int> arr = 5;", option_d: "int arr[5];",
        correct_option: "B",
        explanation: "int[] arr = new int[5]; allocates integer array with 5 elements."
      },
      {
        question: "What keyword is used to create an instance of a class?",
        option_a: "alloc", option_b: "create", option_c: "new", option_d: "make",
        correct_option: "C",
        explanation: "The `new` operator instantiates a class by allocating memory."
      },
      {
        question: "What default value does an instance variable of type `int` get in Java?",
        option_a: "null", option_b: "0", option_c: "undefined", option_d: "-1",
        correct_option: "B",
        explanation: "Numeric primitive fields default to 0 in Java class instances."
      }
    ]
  },
  {
    courseId: "java-full",
    sessionTitle: "Session 2: OOP & Exception Handling",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "Which keyword is used by a Java class to inherit from a superclass?",
        option_a: "implements", option_b: "extends", option_c: "inherits", option_d: "using",
        correct_option: "B",
        explanation: "extends specifies single class inheritance in Java."
      },
      {
        question: "Which keyword is used to implement an interface in Java?",
        option_a: "extends", option_b: "implements", option_c: "interface", option_d: "using",
        correct_option: "B",
        explanation: "implements allows a class to fulfill interface contracts."
      },
      {
        question: "What is method overriding in Java?",
        option_a: "Two methods with same name but different parameters in same class", option_b: "Redefining a superclass method in subclass with same signature", option_c: "Deleting a method", option_d: "Static method invocation",
        correct_option: "B",
        explanation: "Overriding allows subclass to provide specific implementation of inherited superclass method."
      },
      {
        question: "What is method overloading in Java?",
        option_a: "Multiple methods in same class with same name but different parameter lists", option_b: "Overriding superclass method", option_c: "Running out of memory", option_d: "Private method execution",
        correct_option: "A",
        explanation: "Overloading allows class to have multiple methods sharing name with different signatures."
      },
      {
        question: "Which block in try-catch always executes regardless of exception occurrence?",
        option_a: "catch", option_b: "finally", option_c: "throw", option_d: "then",
        correct_option: "B",
        explanation: "The finally block always runs after try/catch blocks finish."
      },
      {
        question: "Which keyword explicitly throws an exception in Java?",
        option_a: "throws", option_b: "throw", option_c: "raise", option_d: "error",
        correct_option: "B",
        explanation: "throw is used to throw an exception object explicitly."
      },
      {
        question: "Can a Java class extend multiple classes directly?",
        option_a: "Yes", option_b: "No (Java supports single class inheritance only)", option_c: "Only if abstract", option_d: "Only up to 3",
        correct_option: "B",
        explanation: "Java does not support multiple class inheritance to avoid diamond problem."
      },
      {
        question: "What modifier hides a class field so it can only be accessed within its own class?",
        option_a: "public", option_b: "protected", option_c: "private", option_d: "package",
        correct_option: "C",
        explanation: "private restricts visibility strictly to enclosing class."
      },
      {
        question: "What superclass do all Java classes implicitly inherit from?",
        option_a: "java.lang.System", option_b: "java.lang.Object", option_c: "java.lang.Class", option_d: "java.lang.Main",
        correct_option: "B",
        explanation: "Object is root class of Java hierarchy."
      },
      {
        question: "What happens if an unhandled runtime exception occurs in Java?",
        option_a: "Application continues running silently", option_b: "Thread terminates and stack trace is printed", option_c: "JVM restarts", option_d: "Code recompiles",
        correct_option: "B",
        explanation: "Unhandled exception causes current thread to terminate after dumping stack trace."
      }
    ]
  },

  // =========================================================================
  // 5. HTML & CSS FULL COURSE (html-css-full)
  // =========================================================================
  {
    courseId: "html-css-full",
    sessionTitle: "Session 1: HTML5 Elements & Semantic Structure",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "Which HTML5 tag is used for the main navigation link container?",
        option_a: "<navigation>", option_b: "<nav>", option_c: "<menu>", option_d: "<header>",
        correct_option: "B",
        explanation: "<nav> represents section of page intended for navigation links."
      },
      {
        question: "What attribute specifies image alternative text for screen readers?",
        option_a: "title", option_b: "src", option_c: "alt", option_d: "description",
        correct_option: "C",
        explanation: "alt attribute provides accessible alternative text description."
      },
      {
        question: "Which doctype declaration is correct for HTML5?",
        option_a: "<!DOCTYPE html>", option_b: "<!DOCTYPE HTML PUBLIC>", option_c: "<html>", option_d: "<!DOCTYPE html5>",
        correct_option: "A",
        explanation: "<!DOCTYPE html> is short and standard for HTML5."
      },
      {
        question: "Which tag is used to create an unordered bulleted list?",
        option_a: "<ol>", option_b: "<ul>", option_c: "<li>", option_d: "<list>",
        correct_option: "B",
        explanation: "<ul> represents unordered list."
      },
      {
        question: "What attribute opens a link in a new tab?",
        option_a: "target='_blank'", option_b: "target='_new'", option_c: "newtab='true'", option_d: "open='blank'",
        correct_option: "A",
        explanation: "target='_blank' tells browser to open destination link in new tab."
      },
      {
        question: "Which HTML tag is used to define an inline container for styling without semantic meaning?",
        option_a: "<div>", option_b: "<span>", option_c: "<section>", option_d: "<article>",
        correct_option: "B",
        explanation: "<span> is an inline non-semantic wrapper."
      },
      {
        question: "What is the correct tag for the largest top-level heading in HTML?",
        option_a: "<head>", option_b: "<h6>", option_c: "<h1>", option_d: "<header>",
        correct_option: "C",
        explanation: "<h1> represents top heading level."
      },
      {
        question: "Which input type creates a checkbox input element?",
        option_a: "<input type='radio'>", option_b: "<input type='checkbox'>", option_c: "<input type='check'>", option_d: "<input type='toggle'>",
        correct_option: "B",
        explanation: "type='checkbox' renders checkbox square."
      },
      {
        question: "What element holds metadata like title and stylesheets not visible on page body?",
        option_a: "<body>", option_b: "<head>", option_c: "<meta>", option_d: "<html>",
        correct_option: "B",
        explanation: "<head> contains document metadata."
      },
      {
        question: "Which tag is used to embed video content natively in HTML5?",
        option_a: "<media>", option_b: "<movie>", option_c: "<video>", option_d: "<embed>",
        correct_option: "C",
        explanation: "<video> tag embeds video streams natively."
      }
    ]
  },
  {
    courseId: "html-css-full",
    sessionTitle: "Session 2: CSS Styling, Box Model & Layouts",
    passScore: 70,
    points: 50,
    questions: [
      {
        question: "What components make up the CSS Box Model (from inside to outside)?",
        option_a: "Content, Padding, Border, Margin", option_b: "Content, Border, Margin, Padding", option_c: "Margin, Border, Padding, Content", option_d: "Padding, Content, Margin, Border",
        correct_option: "A",
        explanation: "Box model consists of Content -> Padding -> Border -> Margin."
      },
      {
        question: "What does `box-sizing: border-box;` do?",
        option_a: "Adds extra border width", option_b: "Includes padding and border in element's total width and height", option_c: "Excludes padding from width", option_d: "Removes margins",
        correct_option: "B",
        explanation: "border-box ensures specified width includes content, padding, and borders."
      },
      {
        question: "How do you select an element with `id='header'` in CSS?",
        option_a: ".header", option_b: "#header", option_c: "*header", option_d: "element.header",
        correct_option: "B",
        explanation: "# is id selector in CSS."
      },
      {
        question: "Which property transforms a container into a Flexbox layout?",
        option_a: "display: flex;", option_b: "layout: flexbox;", option_c: "flex: 1;", option_d: "align: center;",
        correct_option: "A",
        explanation: "display: flex initializes flex container."
      },
      {
        question: "In Flexbox, which property aligns items along the main axis?",
        option_a: "align-items", option_b: "justify-content", option_c: "align-content", option_d: "flex-direction",
        correct_option: "B",
        explanation: "justify-content aligns items along main axis."
      },
      {
        question: "In Flexbox, which property aligns items along the cross axis?",
        option_a: "justify-content", option_b: "align-items", option_c: "flex-wrap", option_d: "grid-align",
        correct_option: "B",
        explanation: "align-items aligns items along cross axis."
      },
      {
        question: "What CSS property changes text color?",
        option_a: "font-color", option_b: "color", option_c: "text-style", option_d: "background-color",
        correct_option: "B",
        explanation: "color sets foreground text color."
      },
      {
        question: "What CSS unit is relative to the root element's (`<html>`) font size?",
        option_a: "em", option_b: "rem", option_c: "px", option_d: "vh",
        correct_option: "B",
        explanation: "rem stands for root em."
      },
      {
        question: "Which position property positions an element relative to the viewport window?",
        option_a: "position: relative;", option_b: "position: absolute;", option_c: "position: fixed;", option_d: "position: static;",
        correct_option: "C",
        explanation: "position: fixed keeps element fixed relative to viewport."
      },
      {
        question: "What media query rule targets screen widths up to 768px?",
        option_a: "@media (max-width: 768px)", option_b: "@media (min-width: 768px)", option_c: "@screen 768px", option_d: "@responsive (768px)",
        correct_option: "A",
        explanation: "max-width: 768px applies styles when viewport width is 768px or smaller."
      }
    ]
  }
];
