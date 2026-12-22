# language basics

## syntax

ghūl syntax is inspired by a number of non-brace languages, including ALGOL 68 and Pascal

### identifiers and keywords

Identifiers in ghūl follow the convention of `snake_case` for variables, functions, methods, and properties, `PascalCase` for namespaces, traits, abstract classes, exception classes, unions, and enums, and `UPPER_SNAKE_CASE` for union variants and enum members. A concrete class or struct can be either `PascalCase` or `UPPER_SNAKE_CASE`: the standard library uses `UPPER_SNAKE_CASE` for a type that has an abstract alternative you would normally program against (`LIST`, `MAP`, `SET`), and `PascalCase` for one that doesn't (`StringBuilder`, `Regex`). The examples on this site use `PascalCase` (`Order`, `Point`). ghūl keywords are lowercase.

You can write an identifier in any script. An identifier starts with a letter, and each character after that is a letter, a digit, a combining mark or a connecting punctuation mark. The compiler reports a format character inside an identifier - a zero-width joiner, a bidirectional control - as an error, because such a character renders as nothing, and a name that contains one looks like a different name. The compiler accepts characters from the basic multilingual plane only: a character above that plane is written as a surrogate pair, and the compiler reads a surrogate pair as two characters.

A letter is never a symbol, so a character can't be both an identifier character and an [operator](/definitions.html#operators) character. `×` is an operator and `naïve` is a name.

The compiler checks the conventions above with Unicode case. The compiler checks any character that has an upper-case and a lower-case form, whatever script it is in, so `ТИП` is a concrete class and `μέγεθος` is a property. The compiler doesn't check the case of a character that doesn't have either form, so a name written entirely in a script that doesn't have case - Chinese, Japanese, Arabic, Hebrew - is correct for any kind.

<GhulExample name="language-basics-identifiers" />

ghūl relies on keywords for block structure where other languages use braces or indentation. Keywords are context specific and generally come in pairs where the closing keyword is the reverse or mirror image of the opening keyword. In the examples below `is` introduces a method or class body and its block is closed by the reverse keyword `si`

<GhulExample name="language-basics-1" />

### expressions and statements
Expressions in ghūl are constructs that return a value, while statements perform actions. You can use any expression where a statement is allowed, and you can use most statements as expressions. In a function or method body, the value of the last statement is the value the body returns, if the type of that statement is assignable to the declared return type. See [expression oriented programming](/expression-oriented-programming.html) for examples of these forms used together.

<GhulExample name="language-basics-2" />

### function declarations
In ghūl, you declare a function with a name, a list of parameters in parentheses, an optional return type after `->`, and a body enclosed in `is` and `si` keywords.

<GhulExample name="language-basics-3" />

Functions can also have an expression body using `=>` instead of `is` / `si`:
<GhulExample name="language-basics-4" />

### control flow
ghūl supports various [control flow constructs](/control-flow.html) like `if`, `else`, `while`, `for`, and `case` expressions.

<GhulExample name="language-basics-5" />

### types

ghūl is statically typed, with [type inference](/type-inference.html). You can specify a type explicitly with a colon `:` plus a type expression

<GhulExample name="language-basics-6" />
You define [user types](/definitions.html#types) with the `class`, `struct`, `trait`, `enum`, and `union` keywords.

## built-in data types

ghūl's built-in data types are primitive types, arrays, tuples, and optionals.

### primitive types

ghūl provides the following primitive data types:

* integer types: `byte`, `ubyte`, `short`, `ushort`, `int`, `uint`, `long`, `ulong`, `word`, `uword`
* arbitrary-precision integer type: `bigint`
* floating-point types: `single`, `double`
* complex number type: `complex`
* decimal floating-point type: `decimal`
* boolean type: `bool`
* character type: `char`
* void type: `void`

<GhulExample name="language-basics-7" />
These types are used to represent basic values in ghūl programs.

`bigint` is an integer without a fixed width, so it never overflows. It is .NET's `System.Numerics.BigInteger` under a built-in name. A literal with an `n` suffix is a `bigint`, and you can convert a value of another integer type to one with `bigint(...)`:

<GhulExample name="language-basics-31" />

An `int` or `long` operand widens to `bigint` in arithmetic and ordering, so `total * 2` is a `bigint` if `total` is one. `==` doesn't widen: compare with `2n`, not `2`.

`complex` is a complex number with `double` parts. It is .NET's `System.Numerics.Complex` under a built-in name. A literal with an `r` suffix is a real number and one with a `j` suffix an imaginary one, so `3r + 4j` is a `complex`. An `int`, `long`, `single` or `double` operand widens to `complex`, and `complex(x)` makes one from a real number:

<GhulExample name="language-basics-complex" />

### lists and arrays

A list of `E` is written `E[]`: anything with a `count` and a read-only indexer. An array is a list with a fixed size, and its type is written `ARRAY[E]`. Write `E[]` wherever a value is only read, such as a parameter, a field or a return type, and `ARRAY[E]` where you need an array, such as for a .NET method that takes or returns one:

<GhulExample name="language-basics-8" />

An iterable of `E` is written `E{}`: anything a `for` loop can step through, producing its elements as a sequence. Lists, arrays, sets and maps are iterables, and so is the lazy sequence that `map` or `filter` returns, which doesn't compute anything until something reads it. Write `E{}` where a value is only looped over or passed through a [pipeline](/runtime-library#how-a-pipeline-runs).

An [array literal](/expressions.html#array) builds an array:

<GhulExample name="language-basics-9" />

You can read list and array elements with indexer syntax:
<GhulExample name="language-basics-10" />

An index out of range throws. To get an optional instead, write [`xs[?i]`](/optional-types.html#keys-and-indexes-that-may-be-missing).

Indexing with a range takes a slice rather than a single element. `..` excludes its end and `::` includes it, as they do everywhere else. `..<` counts its end back from the end of the source, and `..<<` counts both ends back, so `..<0` runs to the end:

<GhulExample name="language-basics-34" />

A slice is a view onto the source, not a copy. You can slice arrays, strings and lists; slicing a string gives back a string.

You can't assign to an array. For a table of fixed length that you assign by index, use `VECTOR`. Build one from a sequence to copy, or put `VECTOR` at the end of a pipeline with the length as its argument, and it reads only that many elements. A `VECTOR[E]` is an `E[]`, so you can pass it where a list is expected. Use it only for a table of fixed length assigned by index, and a `LIST` otherwise:

<GhulExample name="language-basics-vector" />

### multidimensional arrays

A two-dimensional array of `E` is written `E[,]`, and a three-dimensional one `E[,,]`. You can write an `E[,]` directly as a matrix literal: inside one pair of brackets, `;` ends a row. Every row must have the same length, and the element type comes from the elements, as it does for a list literal. Over several lines, write one row on each line:

<GhulExample name="language-basics-matrix-literal" />

An array literal of rows also builds an `E[,]` when the context expects one, such as from a type annotation, a parameter or a return type. Again, every row must have the same length. Read an element with one index per dimension:

<GhulExample name="language-basics-38" />

Without an `E[,]` in the context, the same literal builds an array of arrays.

An `E[,]` is a list of its rows. Iterating it gives each row, and indexing it with a single index gives one row as an `E[]`. `elements` walks every element, row by row:

<GhulExample name="language-basics-39" />

`E[,]` and `E[,,]` are read-only. `MATRIX` builds a mutable one, which you can assign to with `m[i, j] = v`. Pass `MATRIX` the rows (or planes) to copy, or put it at the end of a pipeline with the extents as its arguments. It fills the array row by row, reading only as many elements as it needs:

<GhulExample name="language-basics-40" />

Write `E[,]` for a value that is only read, and `MATRIX_2[E]` (or `MATRIX_3[E]`) for one you assign to. You can pass a `MATRIX_2[E]` where an `E[,]` is expected. `ARRAY_2` and `ARRAY_3` build read-only arrays and take the same arguments as `MATRIX`:

<GhulExample name="language-basics-41" />

`columns` is the list of an `E[,]`'s columns, and `transpose` is the `E[,]` with its rows and columns swapped, so `m.transpose[j, i]` is `m[i, j]`. Both read the array where it is rather than copying it, so they show later changes to a `MATRIX`. `ARRAY_2(m.transpose)` makes a copy.

<GhulExample name="language-basics-columns" />

A .NET multidimensional array is a different type. You can't use a .NET member whose signature includes one, such as a method taking a C# `int[,]`, from ghūl.

### queues, stacks and linked lists

`Collections` has three more mutable collections for keeping elements in order, and you can use them on every target. A `QUEUE[T]` gives its elements back in the order you add them: `enqueue` adds one at the back, `dequeue` removes and returns the one at the front, and `peek` returns the front one without removing it. A `STACK[T]` gives them back in the opposite order, with `push`, `pop` and `peek`. `dequeue`, `pop` and `peek` throw an `InvalidOperationException` if the collection is empty, so check `count` first if the collection can be empty:

<GhulExample name="language-basics-queue" />

A `PriorityQueue[E, P]` gives back its elements in order of priority, lowest first. `enqueue` takes the element and its priority. Elements with equal priorities come out in no particular order. A `PriorityQueue` isn't a sequence, so you can't loop over it with `for` or pass it to a pipeline: read it one element at a time with `dequeue` until `count` is zero:

<GhulExample name="language-basics-priority-queue" />

A `LINKED_LIST[T]` adds and removes elements at either end without moving the others, with `add_first`, `add_last`, `remove_first` and `remove_last`. `remove(value)` removes the first element that is `=~` to `value` and returns whether it found one. Like a queue or a stack, a linked list is a sequence, so you can loop over it and pass it to a pipeline, but it doesn't have an indexer:

<GhulExample name="language-basics-linked-list" />

On .NET, these are the .NET types `Queue<T>`, `Stack<T>`, `PriorityQueue<TElement, TPriority>` and `LinkedList<T>`, so they also have the .NET members, such as a linked list's nodes. On WebAssembly and native targets, the runtime library implements them, with the members shown here.

### tuples
Tuples in ghūl are lightweight, immutable data structures that can hold a fixed number of elements of different types. Tuple types use parentheses `(` `)`, with elements separated by commas. You construct tuple literals the same way, with `(` `)` and comma delimited elements. Tuples compare by structural equality: two tuples are equal when their corresponding elements are.

<GhulExample name="language-basics-11" />

Compare tuples with `=~`. The compiler rejects `==` on a tuple, as it does on any struct, because it would compare the value's bytes rather than its elements:

<GhulExample name="language-basics-35" />

You can access a tuple element with the dot `.` notation followed by the element name:

<GhulExample name="language-basics-12" />

You can give tuple elements more descriptive names, either in the type or in the tuple literal:
<GhulExample name="language-basics-13" />

ghūl also supports tuple destructuring:
<GhulExample name="language-basics-14" />

Destructuring also has a by-name form, `(local = field, ...)`, that pulls each element from a named field rather than by position; the positional and by-name forms are covered with [pattern matching](/control-flow.html#if-let).

### optional types

A type followed by `?` is an **optional** type: a value of `T?` can be present or absent. The same type written without the `?` is non-optional, and a non-optional value is always there.

<GhulExample name="language-basics-15" />

The postfix `?` operator tests whether an optional has a value. A plain `if x?` narrows `x` to its non-optional form inside the branch, so you can use the value directly:

<GhulExample name="language-basics-16" />

A non-optional value can't be absent, so you can't assign a `T?` to a `T`. The compiler reports this as an error, not a warning:

<GhulExample name="language-basics-18" />

To pass a `T?` where a `T` is expected, make the value present first: narrow it with `if x?` or `if let` (see [control flow](/control-flow.html#if-let)), assert it with `x!` (which throws when absent), or supply a fallback with `x ?? other`. Optional types work for reference types, value types, and type parameters that could be either, and a type with `has_value` and `value` properties is treated as optional too. The [optional types](/optional-types) page covers all of these, the `??` and `?.` operators, and the warnings the compiler reports on optional handling.

### type conversions

A scalar converts implicitly to a wider one: `int` widens to `long`, `single` and `double`, `long` to `single` and `double`, `single` to `double`, `int` and `long` to `bigint`, and each of them to `complex`. It widens at an arithmetic or ordering operator, which works in the wider of its operand types; at a call argument; in a typed slot, such as `let x: double = 1`, an assignment or a `return`; and where the arms of an `if` or a `case`, or the elements of an array literal, meet. `decimal`, the unsigned types and the small integer types never widen. When the operands could widen to either of two types, the compiler picks the narrower one, so `long * single` is a `single`. `%` widens between `int` and `long`, and shifts and the bitwise operators never widen:

<GhulExample name="language-basics-widening" />

Equality doesn't widen. Ordering compares magnitudes, so it widens; `==` compares representation, so its operand types must already match. To compare an `int` with a `double` by value, convert one of them first, as in `double(n) == d`. The compiler rejects any other mixed operands, such as a `decimal` and an `int`; convert one of them with an explicit cast.

Upcasting is implicit: an instance of a class or trait converts to any of its ancestor types.

<GhulExample name="language-basics-20" />

A scalar type is also a constructor from any other scalar, converting exactly as a cast to it does: `double(n)` is `cast double(n)`, and `int(x)` truncates as `cast int(x)` does. If the context already fixes the type, `_(n)` converts to it. These constructors accept only a scalar, so `int("42")` doesn't parse the string:

<GhulExample name="language-basics-scalar-constructors" />

## variables

ghūl has three kinds of variables: locals declared within the body of a function or method, function or method arguments and variables captured by a function literal.

### locals

Declare a local variable with `let` followed by the variable name, an optional explicit type, and an initializer:

<GhulExample name="language-basics-21" />

### arguments

The section on functions and methods describes arguments in detail, but the basic form is the argument name followed by its type.

<GhulExample name="language-basics-22" />

### captured variables
The section on [function literals](/expressions.html#capturing-and-closure) covers the variables a function literal captures. You don't declare them: a function literal captures the variables its body uses.

### scope

The scope of all variable definitions is from the point of declaration to the end of the innermost block that contains the declaration. Generally, a block is a control flow statement or a function or method body.

### type inference and explicit types
ghūl infers the type of a local variable from its initializer. You can also give an explicit type. If the initializer isn't assignment compatible with it, the compiler reports an error.

## literals
Literal expressions represent fixed values of a specific type.

<GhulExample name="language-basics-23" />

You can write an integer literal in hexadecimal with a `0x` prefix, and you can end it with a suffix that sets its type: `123L` is a `long`, `0ub` is a `ubyte`, `65c` is a `char`. The compiler reads the digits first, as far as they go, so in a hex literal `b` and `c` are digits rather than suffixes. A backtick separates a suffix that would otherwise be read as a digit:

<GhulExample name="language-basics-33" />

In a string or character literal, you can write a character by its code with `\u` followed by exactly four hex digits. Write a character above `U+FFFF` as its two surrogate halves:

<GhulExample name="language-basics-32" />

A run of octal digits after a `\` is the older way to write a character code. It still works, but the compiler reports a `deprecated-octal-escape` warning. Write `\u` instead.

## string interpolation
A string literal can interpolate expressions: `{` starts an expression and `}` ends it, and the value of the expression is written into the string in its place. `string` doesn't have a `+` operator, so you also use interpolation to join strings.

How a value is written depends on its type. A string, a number or an enum member is written as .NET writes it, and so is any value whose type declares its own `to_string`. A `bool` is written `true` or `false`. An optional value is written as the value it holds, or as `null` when it doesn't hold a value. Any other value, such as an array, a list, a tuple, or a struct or class that doesn't declare `to_string`, is written by the runtime's `$` function: a sequence as its elements in brackets, a tuple as its parts, and a record as its type and members:

<GhulExample name="language-basics-37" />

A format or an alignment after the expression, as in `{value:F2}` or `{value,6}`, formats the value the way .NET does. To change how the values of a type are written, give the type a `to_string`.

## operators and expressions
### arithmetic operators
<GhulExample name="language-basics-24" />

### comparison and logical operators
<GhulExample name="language-basics-25" />

<GhulExample name="language-basics-26" />

On .NET, strings compare by the rules of the machine's current culture, as `String.CompareTo` does. The WebAssembly and native targets behave as a .NET program configured for invariant globalization, which compares strings by their UTF-16 code units: upper case sorts before lower case and punctuation by its code, so `"Zebra" < "apple"` is true. To get the same order in a .NET program on any machine, set `<InvariantGlobalization>true</InvariantGlobalization>` in its project. To compare by code unit in any program, call `string.compare_ordinal(a, b)`.

### bitwise and shift operators

The integer types have the usual bitwise operators - `&`, `|`, `^` - and the shift operators `<<` and `>>`. A shift count is an `int`, and the result keeps the left operand's type. The count is taken modulo the operand's width, following .NET: shifting an `int` by 32 is the same as shifting it by 0. `>>>` is the unsigned right shift: it shifts zeros into the leftmost bits where `>>` keeps the sign:

<GhulExample name="language-basics-30" />

The unary `\` operator is the bitwise complement, which flips every bit of its operand:

<GhulExample name="language-basics-36" />

## assignment

You can update variables and properties with assignment statements:

<GhulExample name="language-basics-27" />
