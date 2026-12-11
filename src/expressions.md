# expressions

Expressions in ghūl are constructs that evaluate to a value. You can use them to perform calculations, make comparisons, and combine values in various ways.

## literals

### integers

Integer literals consist of an optional radix (base), followed by a sequence of digits with optional underscores for readability, followed by a dot and a decimal fraction and/or exponent (for floating point numbers) and finally a type suffix.

<GhulExample name="expressions-1" />

### char
<GhulExample name="expressions-2" />

### floating point
<GhulExample name="expressions-3" />

### string
<GhulExample name="expressions-4" />

### array
An array literal is a comma separated list of element values enclosed in `[` and `]`. The compiler infers the element type as the most specific type compatible with all elements, which is `object` if the elements don't share a more specific ancestor type. The resulting type is `ARRAY[E]`, where `E` is the inferred element type. An array is a read-only list, so you can use it wherever an `E[]` is expected: `E[]` is `Collections.List[E]`, the type of anything with a `count` and a read-only indexer. 

<GhulExample name="expressions-5" />

### tuple

Tuple literals are constructed from a comma separated list of elements enclosed in `(` and `)`. Each element can be a bare value or a named value, and each element can optionally specify a type. If you omit the types, the compiler infers them.

<GhulExample name="expressions-6" />

If you don't name the tuple elements, the compiler assigns each one a name starting with a back-tick followed by its index.

<GhulExample name="expressions-7" />

### function

Function literals are constructed from a parenthesized argument list, a return type, and a return expression or a function body. If there is only one argument, you can leave out the parentheses.

#### expression body function literal

<GhulExample name="expressions-8" />

#### block body function literal

<GhulExample name="expressions-9" />

#### type inference

You can usually omit the return type, if the compiler can infer it from the type of the expression body or from the values returned from the block body

<GhulExample name="expressions-10" />

The compiler can usually infer the argument types if you pass the function literal to a function.

<GhulExample name="expressions-11" />

#### capturing and closure

A function literal can refer to identifiers from its surrounding lexical scope; those references form its closure:

<GhulExample name="expressions-13" />

An immutable `let` is captured by value, a snapshot taken when the function literal is constructed. A `let mut` is captured by reference instead, so the function literal and the surrounding scope share one live variable that either can read or reassign:

<GhulExample name="expressions-26" />

## arithmetic

Arithmetic expressions perform calculations with operators such as `+`, `-`, `*`, `/`, and `%`.

<GhulExample name="expressions-15" />

## comparison

Comparison expressions compare values with operators such as `==`, `!=`, `<`, `>`, `<=`, and `>=`.

<GhulExample name="expressions-16" />

## short circuit logical

Logical expressions combine or negate boolean values with the `/\` (logical AND), `\/` (logical OR), and `!` (logical NOT) operators.

<GhulExample name="expressions-17" />

Evaluation stops as soon as the result is known

## conditional

A conditional expression uses `if`-`then`-`else` to choose which expression to evaluate, depending on a condition.

<GhulExample name="expressions-18" />

Without an `else`, an `if` expression yields an optional: the branch's value when a branch runs, and the absent value when no branch runs:

<GhulExample name="expressions-31" />

If the context expects the non-optional type, you still need the `else`.

## case expression

A `case` expression yields the value of the matched arm. It must have an `else` arm unless its arms already cover every possible value, as arms for each variant of a union do; the arm values and the `else` agree on a type:

<GhulExample name="expressions-29" />

## function call

A function call expression calls a function or method with the arguments you pass it.

<GhulExample name="expressions-19" />

## thread-first calls

The `|>` operator threads its left side into the call on its right as that call's first argument, so `x |> f(a)` means `f(x, a)`. Chaining is left-to-right, which turns a nest of calls inside-out into a readable pipeline:

<GhulExample name="thread-first-1" />

The right side must be call-shaped: a free function, a constructor, or a method call on a receiver. The left side always becomes the first argument; the call is otherwise resolved exactly as if it had been written without the `|>`. `|>` performs an ordinary call, and you use it to chain the sequence functions in `Ghul.Pipes` into a pipeline.

`&|>` and `||>` are thread-first operators that take the value out of an optional or a union first, and skip the call when there isn't a value to pass to it. [Functional programming](/functional-programming#thread-first-operators) compares them with `|>`.

## property access

A property access expression uses dot notation to access a property of an object.

<GhulExample name="expressions-20" />

## indexer

An indexer expression uses square brackets to access an element of an array or collection.

<GhulExample name="expressions-21" />

## constructor

A constructor expression creates a new instance of a class or struct by calling one of its constructors.

<GhulExample name="expressions-22" />

## type cast

A type cast converts a value from one type to another explicitly, using the `cast` keyword. Use it for scalar conversions, casts between unrelated reference types, and .NET user-defined conversion operators:

<GhulExample name="expressions-23" />

You can leave out the target type when the surrounding expression already determines it. `cast(v)` converts `v` to the type expected where it is written - a typed `let` initializer, an assignment, a `return` or `=>` body, a parameter of the function or operator being called, an index:

<GhulExample name="expressions-30" />

The compiler rejects `cast(v)` if its position doesn't determine a type, or if more than one overload or operator would accept it.

A cast to an optional target doesn't throw: `cast T?(x)` is the absent value when `x` is not a `T`, and [`if let`](/control-flow.html#if-let) is built on this form. Without the `?` the cast is checked: a failed one raises `Ghul.InvalidCastException` at the point of the cast, and the compiler reports a `cast-may-throw` warning there.

## default value (`_`)

The `_` expression evaluates to the default value of a type: `null` for reference types, the zero value for numeric and other value types.

`_[T]` pins the type explicitly. A bare `_` takes its type from the surrounding context: a typed `let`, an assignment, a return, or a call argument:

<GhulExample name="expressions-24" />

`let a = _` initializes a local to its type's default value, where the type is inferred from how the local is later used.

## let in

A `let ... in ...` expression introduces one or more local variables that are in scope only within the trailing expression.

<GhulExample name="expressions-27" />

## block

A parenthesised block is a sequence of statements in `(` and `)` that produces a value. The value is the block's tail expression, or any `return E` whose target is the block. Use a block when an expression needs intermediate local variables, loops, or early exits:

<GhulExample name="expressions-28" />

A `return E` inside a block yields from the block, not from the enclosing function.

`val` ... `lav` is the historical spelling of the same construct, and will be removed. Write the parenthesised form.

These are the main types of expressions in ghūl. You can combine and nest them to form more complex expressions and statements:


<GhulExample name="expressions-25" />
