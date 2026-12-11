# expression oriented programming

ghūl supports expression-oriented programming: most control-flow constructs produce a value, so you can assign them to a local variable, return them, or pass them as an argument. With expression bodies on functions and methods, you can write a computation as one value-producing expression rather than a sequence of assignments.

The [if](/expressions#conditional) and [case](/expressions#case-expression) expression forms are on the expressions page, and the [if](/control-flow#if-statement) and [case](/control-flow#case-statement) statement forms are on the control flow page. The examples below show them working together.

## if as an expression

An `if` yields the value of the chosen branch. Each branch is itself an expression, and the branches agree on a type:

<GhulExample name="expression-oriented-programming-1" />

An `if` without an `else` yields an optional, which is absent when no branch runs. See [conditional](/expressions#conditional).

## case as an expression

A `case` yields the value of the matched arm. When you use a `case` as an expression, the compiler requires an `else` arm unless its arms cover a [closed domain](/control-flow.html#exhaustiveness): a union's variants, an enum's members, `bool`, or a class hierarchy closed to the assembly:

<GhulExample name="expression-oriented-programming-2" />

## loops as expressions

Every loop form yields too, at type `T?`: a `break` with a value produces it, and falling off the end - a false condition, an exhausted iterator - produces the absent value. A search over a sequence can then be one expression, and a `break` with a value can carry its result out of nested loops. The result goes to the innermost enclosing loop whose value is consumed:

<GhulExample name="control-flow-61" />

See [loops as expressions](/control-flow.html#loops-as-expressions) for the full rules.

## blocks

A parenthesised block `(statement; ...; value)` runs a sequence of statements and yields a value: its tail expression, or any `return` that targets the block. With a block, you can use intermediate local variables, loops, and early exits inside an expression:

<GhulExample name="expression-oriented-programming-3" />

A `return` inside the block yields from the block, not from the enclosing function.

## let in

A `let ... in ...` expression introduces one or more local variables scoped to a single trailing expression. It is lighter than a block when you need only one or two local variables to compute a value:

<GhulExample name="expression-oriented-programming-6" />

## every arm is a statement block

Whether a construct is being used as a statement or as an expression changes what happens to the value it produces. It does not change what you can write inside it. A loop body, each arm of an `if` / `elif` / `else`, and each arm of a `case` are statement blocks in both uses: they hold a statement list, so an arm can define local variables and run several statements before arriving at its value.

An arm produces the value of its last statement, following the same rule as a parenthesised block:

<GhulExample name="expression-oriented-programming-9" />

The two uses differ in what happens to that value. An `if` used as an expression produces the value of the arm that runs; the same `if` used as a statement discards it. A loop body's value is always discarded, since a loop yields through `break` rather than through its body's last statement.

## block bodies return their tail

A function or method body takes its last statement's value the way an arm does. If that value's type is assignable to the declared return type, it is the return value on the fall-through path, and the compiler checks it exactly as it checks an explicit `return`:

<GhulExample name="expression-oriented-programming-7" />

A tail of some other non-void type is an error, reported at the tail: the compiler requires the body to end in its return value, or in an explicit `return`. A statement before the end is evaluated and its value dropped.

Because the tail is an ordinary statement position, an `if` or a `case` there is the return value too, and you don't need a `return` in each branch:

<GhulExample name="expression-oriented-programming-8" />

Only a statement that produces a value can be a tail. An expression statement, an `if`, a `case` and a parenthesised block all do. A `let`, an assignment, an `assert` and a loop do not, so a body whose last statement is one of those doesn't have a value on the fall-through path and returns [the default for its return type](/control-flow.html#default-return) instead. A loop yields only to a context that consumes a value, as in [loops as expressions](#loops-as-expressions), and a function tail does not consume one, so a `break` with a value in a loop there is an error.

Some bodies don't have a tail value at all. In a void body, the compiler discards the value of the last statement, so a method ending in a bare `if` or loop is unaffected. In a generator, falling off the end means the end of the stream rather than a value, and a bare `return` ends it early. A `try` block is not an expression, so a `try` block at the end of a body is not a tail either.

## expression bodies

You can replace the block body of a function, method, property, or anonymous function with `=>` and a single expression. That expression can be an `if`, a `case`, or a parenthesised block:

<GhulExample name="expression-oriented-programming-4" />

## composing them

These forms nest, so a block can hold a `case` and an `if`:

<GhulExample name="expression-oriented-programming-5" />
