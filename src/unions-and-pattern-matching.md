# unions and pattern matching

::: tip editable examples
You can edit and run every example on this page here: click the pencil to open it in an editor, change it, and run it in your browser. Errors, hovers and completions come from the ghūl compiler as you type.

The [unions](/examples/unions) and [pattern-matching](/examples/pattern-matching) examples are whole programs you can run here, or build from the [ghul-examples repository](https://github.com/ghul-lang/ghul-examples).
:::

A `case` takes a value apart and tests its shape in one step: which variant it holds, what its fields contain, and how it compares with other values. These functions show and simplify arithmetic expressions:

<GhulExample name="unions-and-pattern-matching-3" />

`(l, r): Expr.ADD` matches an `ADD` and defines `l` and `r` from its fields. `(0 = value): Expr.NUM` matches a `NUM` whose `value` is 0. `case (l, r)` matches two values at once.

## unions

A union is a type whose values each hold one of a fixed set of variants. Each variant has a name and its own fields, or doesn't have any fields. You can read a variant's own fields only from a value that the compiler knows holds that variant: `case`, `if let` and `isa` each test which variant a value holds, and narrow it to the variant they find. The [definitions page](/definitions.html#unions) covers declaring unions: unit variants, the `default` variant, primary-constructor headers, and traits.

## matching with case

A `case` tests one value, the scrutinee, against a series of `when` arms, and runs the first arm that matches. If the scrutinee's type is a [closed domain](/control-flow.html#exhaustiveness), such as a union, an enum or `bool`, the compiler checks that the arms cover every value. The arms of `show` above cover all four variants of `Expr`, so `show` doesn't need an `else`.

### a missing arm

If a `case` statement leaves out a variant, the compiler reports a `non-exhaustive-case` warning that lists the variants left out. In a `case` expression, leaving out a variant is an error, because the expression wouldn't have a value to produce:

<GhulExample name="unions-and-pattern-matching-4" />

`when Payment.CASH` matches a unit variant by its value. A unit variant has one shared instance, so the arm covers that variant, as a type test would.

### guards

An arm can end in a `/\` guard, which runs with the arm's variables in scope. When the guard fails, the next arm is tried. An arm with a guard doesn't count towards exhaustiveness, so here the last arm for each variant doesn't have a guard:

<GhulExample name="unions-and-pattern-matching-5" />

### matching values

A `when` arm can list values instead of a pattern. The compiler compares the scrutinee with each value as `=~` does, so a string matches by its characters, and `when null` matches an absent value:

<GhulExample name="unions-and-pattern-matching-6" />

### tuples

A `case` over a tuple matches several values together. `_` matches any value at its position, and an enum member or a literal matches by equality. Arms that list every combination of enum members or of booleans cover the tuple, so neither function needs an `else`:

<GhulExample name="unions-and-pattern-matching-7" />

Arms are tried in order, so `(_, Signal.EMERGENCY)` takes priority over the arms after it.

### sequences

A pattern in square brackets matches a list by its length. `[x]` matches exactly one element, and `[x, ..rest]` matches one or more elements. `rest` is a view of the elements after the first. `[]` and `[x, ..rest]` together cover every list, so you can define a recursive function by its cases:

<GhulExample name="unions-and-pattern-matching-8" />

`merge` matches a tuple of two lists, so each arm tests the front of both lists. See [sequence patterns](/control-flow.html#sequence-patterns) for matching lazy sequences and strings.

## matching with if let

`if let` tests one pattern, and runs its branch with the pattern's variables in scope when the pattern matches. It takes the same patterns as a `when` arm, and several clauses separated by commas, each of which must match:

<GhulExample name="unions-and-pattern-matching-9" />

A type on the variable, as in `if let c: Cat = animal`, makes the clause a type test. See [if let](/control-flow.html#if-let) for every form, including destructuring by name.

## loops and narrowing

`case`, `if` and every loop are expressions. A loop's value is the value given to `break`, or null when the loop finishes. `while let` runs a loop for as long as its pattern matches.

A match narrows more than its own variables. `isa Payment.CARD(p)` tests `p` and narrows `p` itself, without defining a new variable. On a union with two variants, if the test fails, the compiler narrows the value to the other variant. If a test's branch leaves the function, the compiler narrows the value in the code after the test. ghūl doesn't have `let ... else`; use a test like this instead:

<GhulExample name="unions-and-pattern-matching-10" />

`isa` can test a member path such as `shape.outline`, or `self`, as well as a local variable. See [type narrowing](/type-narrowing.html) for more details.

## variant tests with type arguments

If you write a variant without type arguments in an `isa`, an `if let` or a `when` arm, the compiler takes its type arguments from the value tested. A variant written with type arguments tests the value at those arguments, as any type test does. A generic union value keeps the type arguments it was built with after it is widened, so a `Tree.LEAF[Animal]` held as a `Tree[Animal]` fails `isa Tree.LEAF[Cat]`:

<GhulExample name="unions-and-pattern-matching-2" />

If the type arguments you write are those of the value tested, or wider, the test matches every value of that variant, so an arm written with them counts towards a `case`'s exhaustiveness. An arm written with narrower type arguments doesn't count, and the `case` needs an `else`. See [variance of unions](/generics#variance-of-unions) for more details.

## option-shaped unions

In a union with exactly one variant that has fields of its own, or with one variant marked `default`, the postfix `?` tests whether a value holds that variant, and `!` reads the variant's value, throwing if the value holds another variant. For a variant with one field, `!` gives that field; for a variant with several fields, it gives the variant:

<GhulExample name="functional-programming-16" />

The `Option` union here is declared only to show the shape. For a value that could be present or absent, use ghūl's optional types, `T?`, which work over reference types, value types and unconstrained type parameters. See [optional types](/optional-types) for more details, including how a union like this one compares with `T?`.

The library's `Ghul.Result` marks `OK` as its `default` variant, so `?` and `!` work on a `Result` in the same way. See [handling errors](/error-handling) for more details.
