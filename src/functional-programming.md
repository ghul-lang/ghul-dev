# functional programming

::: tip editable examples
You can edit and run every example on this page here: click the pencil to open it in an editor, change it, and run it in your browser. Errors, hovers and completions come from the ghūl compiler as you type.

The [functional programming examples](/examples/functional) are whole programs you can run here, or build from the [ghul-examples repository](https://github.com/ghul-lang/ghul-examples).
:::

ghūl supports a functional style of programming. Functions are values, and
they capture the variables around them. Local variables are immutable unless you declare them `mut`, you can't change arrays and tuples, and `List`, `Map`
and `Set` are read-only views. Unions with an exhaustive `case` model data
by cases. Pipelines, generators and list comprehensions process sequences
without changing them. The compiler can work out that most functions don't store anything on the heap. For the rest, it relies on a `pure` declaration without checking it.

When you need mutable state, you can use a `let mut` variable, a
`LIST` or a `public` property. A few things work differently from ML-family
languages: functions are not curried, function literals are not generic, and
a function is not defined clause by clause. Each has a substitute: `curry`,
a generic named function, and a function whose body is a `case`.

## functions as values

A function literal, a named function and an operator are all values. You can hold each one in a variable, pass it to another function, or return it from one:

<GhulExample name="functional-programming-1" />

To write a function named with an operator, use a backtick, since an operator is not an identifier. You name a static member operator through its type, as in ``V.`+``, and you do the same for a built-in operator on a scalar type, as in ``int.`+``.

A bare operator, such as `` `+ ``, refers to the `+` that overload resolution
chooses for `a + b` when `a` and `b` have the parameter types of the function
type the context expects. A bare operator can also head a call with `*` in
place of an operand, so `` `-(10, *) `` is `x => 10 - x`:

<GhulExample name="functional-programming-37" />

## closures

A function literal captures the variables of the scope it is written in. An
immutable `let` variable is captured by value, as it stood when the literal
was constructed. A `let mut` variable is captured by reference: the function
and the enclosing scope share one variable, and either can read or assign it:

<GhulExample name="functional-programming-25" />

## higher-order functions

A higher-order function takes a function as an argument, or returns one.
Global functions and methods can do both, and can be generic:

<GhulExample name="functional-programming-11" />

A function literal has one type, taken from its context, so it can't be
generic. If you want the same code to work for several types, write it as a
generic global function or method.

## data by cases

A union holds one of several variants, and `case` and `if let` take a union
value apart. The compiler checks a `case` over a union for exhaustiveness, so
a `case` that covers every variant doesn't need an `else` arm:

<GhulExample name="functional-programming-23" />

Guards, destructuring and nested patterns are covered in
[unions and pattern matching](/unions-and-pattern-matching.html).

An optional type `T?` holds a value that may be absent. It does the job an
`Option` or `Maybe` type does in other languages. `??` supplies a fallback,
`?.` reads a member only when the value is present, and `if let` tests and
unwraps in one step:

<GhulExample name="optional-types-1" />

Optional types have [their own page](/optional-types.html). For a computation that can fail with a reason, return the runtime library's `Result[T, E]` instead: see [handling errors](/error-handling).

## thread-first operators

Three operators pass the value on their left to the call on their right, as its first argument. `x |> f(a)` is `f(x, a)`, and always makes the call. `&|>` and `||>` first take the value out of the optional or union on their left, and skip the call when there isn't one:

| operator | the call takes | the call is skipped when the value is |
|---|---|---|
| `x \|> f()` | `x` | never skipped |
| `x &\|> f()` | the value of an optional, or the field of a union's default variant | absent, or another variant |
| `r \|\|> f()` | the field of the union's other variant, such as the error in a `Result` | the default variant |

A skipped call's arguments are not evaluated, and the value on the left is passed on unchanged. When the call is made, the result of `&|>` and `||>` depends on what `f` returns:

| operator | `f` returns another type | `f` returns the same kind of value |
|---|---|---|
| `&\|>` | map: the result wrapped as an optional, or in the default variant | and-then: `f`'s result, so the next stage sees only a success |
| `\|\|>` | map-error: the result wrapped in the other variant, at the new type | or-else: `f`'s result, so `f` can recover |

On an optional, the result of `&|>` is always optional, so a chain of `&|>` stages usually ends with `??`. `|>` and `&|>` can be mixed in one chain: a `|>` stage always runs, and a `&|>` stage runs only when the value before it is present:

<GhulExample name="functional-programming-28" />

`||>` works only on a union with a default variant and one other variant holding one field, as `Result` is. Followed by `!`, it converts the error and returns it from the function: `parse(text) ||> to_app_error()!`. Worked examples with `Result` are in [handling errors](/error-handling).

## defining functions by cases

You can't define a function clause by clause in ghūl. Two other features do
that job. Overload resolution chooses between functions by the types of the
arguments. A `case`
as the body of a function chooses between arms by the values of the
arguments; over several arguments, the `case` is over a tuple of them. The
compiler checks the arms for exhaustiveness as it does any other `case`:

<GhulExample name="functional-programming-35" />

A named function can call itself by name. A function literal doesn't have a name, so it uses `rec` to call itself:

<GhulExample name="functional-programming-3" />

A function literal can't refer to a variable that is defined after it. For
two function literals that call each other, declare one as a `let mut`
variable and assign the literal to it afterwards. Global functions and
methods can refer to each other in either order, so mutually recursive
functions are simpler to write as those:

<GhulExample name="functional-programming-5" />

## immutability by default

A value that no code can change is safe to share. The compiler reports an
error for each of these assignments:

<GhulExample name="functional-programming-6" />

- You can't reassign a `let` variable. Declare it `let mut` to allow
  reassignment.
- You can read an array's elements but not replace them, and an array literal constructs a plain array.
- You can't assign to a tuple's elements. A tuple is a value type, so code you
  pass a tuple to gets a copy.
- You can assign a property only inside the type that declares it, unless it is declared `public`. The members a primary constructor synthesizes are
  properties too, so the same applies to them.
- `List[T]`, `Map[K, V]` and `Set[T]` don't have any members that change the collection. The mutable `LIST`, `MAP` and `SET` implement them, so a
  function that takes a `List[T]` can read the list it is given but not
  change it.
- A union value is fixed when it is constructed: its variant and its fields
  can't be changed. A method added to a union with [`partial` and `impl`
  blocks](/definitions.html#partial-and-impl-blocks) can store to the heap,
  but the compiler reports an `impure-union-method` warning for it.

These guarantees are shallow: a read-only structure can hold references to
objects that are themselves mutable. They also apply only to ghūl code, so
code written in another .NET language can change a value ghūl treats as
read-only.

## pure functions

A postfix `pure` modifier declares that a function doesn't store anything on the heap, and doesn't call anything that does. The compiler can work out that most functions are store-free without it. If it can't, write `pure`, and the compiler relies on the declaration without checking it. The compiler does check that every
override or implementation of a pure member is pure too.

A function type can be pure, so a function can require that the function it
is given is pure:

<GhulExample name="functional-programming-27" />

Declaring a class, struct or trait `pure` applies the same rule to every
instance member. What purity means for [type narrowing](/type-narrowing.html)
is covered under [methods](/definitions.html#methods).

Expression bodies, and the values an `if`, a `case` or a parenthesised block
produces, make functions without assignments easier to write; see
[expression-oriented programming](/expression-oriented-programming).

## sequences

### filter, map, reduce

The sequence functions are declared in `Ghul.Pipes`. Each takes the
sequence as its first argument, so the
[thread-first operator](/expressions#thread-first-calls) `|>` chains them into a
pipeline. Most produce lazy sequences, which don't compute an element until code reads it, and all leave their source as it was:

<GhulExample name="functional-programming-2" />

To keep a sequence's elements, construct a collection from it. `ARRAY(p)`, `LIST(p)` and `SET(p)` take any sequence, and `MAP(p)` takes a sequence of key and value pairs, throwing on a repeated key. `string(p)` puts the elements' text together with nothing between them, and `string(p, separator)` puts `separator` between each pair. The element types come from the sequence, so a constructor can end a `|>` chain, and `_(p)` constructs whichever of these the context expects:

<GhulExample name="pipes-constructors" />

To build a map from a key function and a value function, give both to [`collect_map`](/runtime-library.html#collect) or `collect_mutable_map`.

### list comprehensions

A list comprehension makes an array from one or more sequences. Write it in square brackets: the element first, then a `for` clause for each sequence, and optionally `if` clauses to keep only the elements you want:

<GhulExample name="functional-programming-33" />

Each `for` clause iterates over its sequence the way a `for` loop does, so it accepts any sequence a loop accepts, and its variable can destructure each element: `for (key, value) in counts`. A clause can use the variables of the clauses before it, and the element can use all of them. The clauses nest in the order you write them, so in the second example `b` runs through `1::3` once for each value of `a`, and the `if` removes the pairs where the two are equal.

An `if` clause narrows what it tests, as an `if` statement does: in `[name.length for name in names if name?]`, `name` has type `string` in the element.

The result is an array. Its element type is the type of the element expression, or the element type of the list or array the context expects. The closing bracket ends the comprehension, so you can use one on either side of `|>`.

You can't `break` or `continue` out of a comprehension's loops, and a comprehension can't contain a `yield`, an `await` or a `try`. A function literal inside a comprehension is a separate function body, so these restrictions don't apply inside it.

The same clauses written in braces make a lazy comprehension. Its result is a `Pipe[T]` rather than an array, and it produces its elements one at a time as the sequence is read, so its source can be a sequence that never ends, and it doesn't compute elements that are never read:

<GhulExample name="functional-programming-34" />

A lazy comprehension is a [generator](#generators) literal. It captures the variables it reads as any function literal does, and reading the sequence again runs its clauses again.

Don't write an array comprehension over a sequence that never ends: it makes its whole array before you can use any of it, so it would never finish. Use the lazy form instead. The compiler warns with `unbounded-comprehension-source` when an array comprehension's source is one of the runtime's sequences that never ends, such as `from(1)`.

### generators

A function that returns `T{}`, an iterable of `T`, and contains `yield`
is a generator. It
produces its elements one at a time, as the consumer asks for them, so it can
describe a sequence that never ends. `yield in` produces every element of
another sequence, which suits a recursive generator:

<GhulExample name="functional-programming-36" />

A generator's result is an ordinary sequence, so the sequence functions chain
onto it, and each read of it runs the body from the start. A function literal that contains `yield` is a generator too, and captures
the variables around it as any function literal does. [Generators](/async-and-generators.html) describes them in more detail.

### streams

`stream(initial, advance)` in `Ghul.Pipes` builds a sequence from a state and
a step function. The state type `S` and the element type `T` are separate
type parameters, and the result is a `T{}`, so the state is hidden from
whatever reads the sequence:

```ghul
stream[T, S..](
    initial: S,
    advance: S.. -> (T, S)?
) -> T{}
```

`S..` makes `S` an [argument pack](#argument-packs), so when the state is a
tuple, the step function can take its elements as separate parameters.

`advance` takes the current state and returns either `null`, which ends the
sequence, or a tuple `(value, next_state)`, which produces an element and the
state for the next step:

<GhulExample name="functional-programming-22" />

The type arguments to `stream` are inferred from the initial state and from
what the step function yields.

When each element is also the state for the next step, `iterate(seed, next)`
is simpler: it produces `seed`, then `next(seed)`, and so on, without end. A tuple
seed is spread over `next`'s parameters, so `iterate((0, 1), (a, b) => (b, a + b))`
produces `(0, 1)`, `(1, 1)`, `(1, 2)`, `(2, 3)` and onwards.

### seeds and caching

`from(start)` counts upwards from `start` without end, and
`from(start, step)` counts in steps of `step`. `repeat(value)` produces the
same value without end, and `repeat(value, count)` produces it `count` times.
To use a sequence that never ends, add a stage that stops reading it, such as
`take`:

<GhulExample name="functional-programming-29" />

A lazy sequence computes its elements again each time it is read. `memo` reads its
source once, keeps the elements, and replays them on every later read. Its
result is a list that reads from the source only as far as it is indexed, so
it can stand for an unbounded sequence:

<GhulExample name="functional-programming-30" />

## memoized functions

A function declared `memo` caches its results by its arguments. Every call goes through the cache, including the function's calls to itself, so writing `memo` on the plain recursive definition also memoizes its recursive calls. A function literal is memoized the same way: write `memo` with its `rec` and `pure` markers, in any order, before `=>` or `is`:

<GhulExample name="functional-programming-38" />

The key is the argument, or the tuple of the arguments when there are several. Keys are compared with `=~`. A global function's cache lasts for the life of the program, an instance method's cache belongs to its instance, and each function value made from a function literal has its own cache. `memo` doesn't change the function's signature, so callers use it like an ordinary function.

## combining functions

### composition

The runtime library provides function composition in both reading orders, as
`>>` and `<<` in namespace `Ghul.Functional`, so to compose functions, add
`use Ghul.Functional` to the file. `f >> g` applies `f` and then `g`, in the same direction as `|>`.
`f << g` applies `g` and then `f`, the order used in mathematics:

<GhulExample name="functional-programming-26" />

### combinators

Namespace `Ghul.Functional` has the common function combinators. `curry` turns a
two-argument function into one that takes its arguments one at a time, and
`uncurry` turns it back. `apply` calls a function with the rest of its own
arguments. `memo` returns a function that computes its result once for
each distinct set of arguments and returns the stored result for repeated
calls. `retry` returns a function that calls the original again when it
throws, up to a given number of attempts:

<GhulExample name="functional-programming-31" />

### partial application

Partial application fixes some of a function's arguments and leaves the rest
open. A call with `*` in place of an argument is a function of that argument:
the compiler evaluates the other arguments once, where the call is written, and
each call to the resulting function fills the `*` positions with its arguments. A `*` can stand for
any argument of a function, a method, a constructor or an operator, and a call
can have more than one:

<GhulExample name="functional-programming-20" />

Each `*` takes the type of the parameter it stands in, so `add(5, *)` is an
`int -> int` without an annotation.

### argument packs

A type parameter written with a trailing `..`, as in `[T..]`, is an argument
pack: it stands for however many arguments a call supplies, held as a tuple.
A formal typed `T.. -> U` takes a function of that many parameters, and a
formal typed `T..` takes the rest of the call's arguments. Together they let
one function take a function of any number of parameters, and the arguments
to call it with:

<GhulExample name="functional-programming-32" />

A pack holds at most seven arguments, the size of the largest tuple. Declare
the `T..` formal last, since it takes every argument after it. A caller that
already holds the tuple can pass it in place of the separate arguments. The
runtime's `apply`, `memo` and `retry` take their functions this way, and
so do the stages in `Ghul.Pipes` that take a function.
