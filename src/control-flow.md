# control flow in ghūl

::: tip editable examples
You can edit and run every example on this page here: click the pencil to open it in an editor, change it, and run it in your browser. Errors, hovers and completions come from the ghūl compiler as you type.

The [control-flow examples](/examples/control-flow) are whole programs you can run here, or build from the [ghul-examples repository](https://github.com/ghul-lang/ghul-examples).
:::

## block scope

In ghūl, most control flow statements incorporate one or more blocks. A block is a list of one or more statements that forms a scope for local variable definitions. The scope of a variable is the region of code where that variable is visible and can be accessed.
Blocks are delimited by keywords that are specific to their control flow statement. For example, if-then statements use `then` and `else`, `elif` or `fi` to delimit their blocks, while loops use `do` and `od`, and so on.
Variables defined within a block are only accessible within that block and any nested blocks. Once execution exits the block, those variables go out of scope and cannot be accessed anymore.

## assert statement

In ghūl the `assert` statement checks that an expected condition holds and throws an exception if it doesn't. An assert statement starts with `assert`, followed by an expression that must evaluate to a bool, and optionally by `else` and a value to throw. If the value to throw is a string, it will be wrapped in a `Ghul.AssertFailedException`. Otherwise it must be of a throwable type.

<GhulExample name="control-flow-1" />

`assert` is also an expression. `assert cond else "msg" in expr` guards a value and chains like `let x in expr`: a failing assert throws, a passing one yields the trailing expression. Any narrowing from the condition applies in that expression, so if the condition checks that a value is present, the expression can use it directly:

<GhulExample name="control-flow-51" />

## if statement

An `if` statement runs different blocks of code depending on conditions. An `if` is also an expression that yields the value of its chosen branch; see [if as an expression](/expressions#conditional).

### if-then-fi

This is the simplest form of a conditional statement. It checks a condition and executes the subsequent block of code if the condition is true.

<GhulExample name="control-flow-2" />

<GhulExample name="control-flow-3" />

### if-then-else-fi

This form adds an alternative block of code, which runs if the condition is false.

<GhulExample name="control-flow-4" />

<GhulExample name="control-flow-5" />

### if-then-elif-fi

Use this form for multiple conditions. If the initial condition is false, the `elif` conditions are checked in order. The corresponding block for the first true condition is executed.

<GhulExample name="control-flow-6" />

<GhulExample name="control-flow-7" />

### type narrowing

When an `if` condition tests a value's type - an `isa` test on a class or union variant, a `?` presence test on an optional - the compiler narrows the value to the more specific type inside the branch. When the branch of a guard leaves the block, the compiler also narrows the value in the code after the `if`. [Type narrowing](/type-narrowing.html) covers this in full: locals, parameters, fields and properties, narrowing on assignment, and what happens to a narrowing across calls.

### if let

`cast T?(x)` gives `x` as type `T`, or the absent value (rather than throwing) when `x` is not a `T`. A cast followed by a presence test is therefore a safe, explicit type test. Written without the `?`, the cast is checked instead: the cast raises `Ghul.InvalidCastException` there if the value is not a `T`, and the compiler reports a `cast-may-throw` warning at the cast. See [type cast](/expressions.html#type-cast) for the other forms of cast.

<GhulExample name="control-flow-12" />

`if let` combines the cast and the test in the `if` itself: you write a `let` definition in the condition of an `if` or `elif`. The then-branch runs only when the value is present, with the variable in scope (and narrowed) just within that branch:

<GhulExample name="control-flow-13" />

Give the variable a type (`c: Cat`) to make it a type test. Use `elif let` to chain these, so a sequence of type tests reads as one construct:

<GhulExample name="control-flow-14" />

If you don't give the local variable a type, `if let` tests that the value is present. Use `if let` to consume an [optional type](/optional-types): the local variable has the non-optional type within the then-branch, so you don't need an explicit `!`.

<GhulExample name="control-flow-15" />

An `if let` can also destructure, exactly like a plain `let`, including `_` to discard a field you don't need:

<GhulExample name="control-flow-16" />

Destructuring comes in two forms. The positional form above, `(a, b)`, matches elements by position. The by-name form, `(local = field, ...)`, pulls each element from the named field instead: the left of each `=` is the local variable being introduced, the right is the member it is read from, so `(x = x, y = y) = point` introduces `x` and `y` from the fields of the same name, and `(new_x = x, new_y = y) = point` renames them. Each group of parentheses is either entirely positional or entirely by-name, and each nested group can use either form, independently of the others.

A trailing `/\` guard gates the branch on a further condition, evaluated with the new variable already in scope:

<GhulExample name="control-flow-55" />

Several comma-separated clauses can appear in one `if let`; every clause's test and any guard must pass, and later clauses can use the variables the earlier ones introduced, as in `if let outer = holder, inner = outer.value then`. A destructure leaf can also be a literal - an integer, string, character, boolean, `null`, or a qualified enum member - which adds an equality test at that position rather than introducing a variable, so `if let (1, name) = pair then` matches only when the first element is 1. Literal leaves are allowed only in refutable positions like `if let` and `case`.

A leaf can instead match against a value that already exists: prefixing a name with `~` tests the source position for equality with that value rather than declaring a new variable. The marked value is read where the pattern is, so it can be anything equality can compare - a parameter, a local variable, a field:

<GhulExample name="control-flow-59" />

As with literal leaves, the comparison is the one `=~` would make, so strings match by content. The compiler rejects a leading `~` where a leaf can only define a new variable: in a formal argument or an anonymous function's parameter list.

When the tested value is a member path and you want the local variable to take the path's last name, you can leave out the `name =`: `if let order.customer` introduces `customer` holding `order.customer` and enters the branch when it is present, and `if let zoo.pet: Cat` does the same with a type test. You can add a trailing `?` to the presence form (`if let order.customer?`), but it isn't required.

<GhulExample name="control-flow-58" />

### scope
Each branch of an if statement constitutes a separate scope

<GhulExample name="control-flow-17" />

## while statement

### while-do-od
The while loop in ghūl executes a block of code repeatedly as long as a specified condition remains true. The condition is evaluated before each iteration of the loop's body.

<GhulExample name="control-flow-18" />

<GhulExample name="control-flow-19" />

This loop prints numbers from 0 to 4. It terminates when counter becomes 5, as the condition counter < 5 then evaluates to false.

### break and continue in while loops
The `break` statement immediately exits the loop, while `continue` skips the remaining code in the current iteration and proceeds to the next iteration immediately before the condition is reevaluated.

<GhulExample name="control-flow-20" />

This loop exits when counter reaches 5 without proceeding to execute `write_line(counter)`


<GhulExample name="control-flow-21" />

This loop skips the call to `write_line` when counter is 3.

`break` and `continue` behave the same way in `for` and `do` loops, so they are not shown again below.

### while let

`while let` is the loop form of `if let`: the loop runs while the refutable pattern matches, and the variables it defines are new on each iteration. It accepts the same forms as `if let` - bare presence, type ascription, destructure, `/\` guards, and comma-separated clauses:

<GhulExample name="control-flow-52" />

A `while` condition also narrows its body the same way an `if` condition narrows its then-branch, so in `while isa Cat(a) do a.purr() od` the body can call a `Cat`-only member without a cast.

## for statement

### for-in-do-od
The for loop in ghūl steps through an iterable object executing the loop body once for every value the iterator produces. An iterable object is something that implements either `Collections.Iterable[T]`, written `T{}`, or `Collections.Iterator[T]`, and the loop variable's type is inferred to be `T`.

<GhulExample name="control-flow-22" />

The variable is defined by the for loop and its scope is the for loop body from the `do` up to the `od`


<GhulExample name="control-flow-23" />

### range operators

The `..` and `::` operators construct integer ranges that can be iterated over by for statements. `..` constructs ranges that are inclusive of its left operand and exclusive of its right operand:

<GhulExample name="control-flow-24" />

`::` constructs a range that is inclusive of its left and right operands:

<GhulExample name="control-flow-25" />

These operators aren't specific to for loops, and you can use them in any expression context

<GhulExample name="control-flow-26" />

### scope

The loop variable is in scope within the loop body but not within the expression that provides the iterable object. `continue` in a `for` loop proceeds to the next iteration immediately before attempting to read the next element from the iterator.


## do statement

### do-od

The do / od loop in ghūl is an indefinite loop: it keeps running until a break statement exits it.

<GhulExample name="control-flow-29" />

<GhulExample name="control-flow-30" />

This loop will run indefinitely until counter reaches 5, at which point the break statement terminates the loop.


## loops as expressions

Every loop form is also an expression of optional type `T?`: a `break` with a value exits the loop producing that value, and falling off the end - a false condition, an exhausted iterator - produces the absent value. The loop's type is the least upper bound of its valued breaks, wrapped in `?`; a bare `break` and `break null` yield absence exactly as falling off the end does:

<GhulExample name="control-flow-60" />

When the context already expects an optional - a typed `let`, a call argument, a return - the compiler takes the loop's element type from it.

A valued break delivers to the nearest enclosing loop *that consumes a value*, so it can carry a result out of several nested loops at once: the inner loop below is an ordinary statement, and the break crosses it on the way out:

<GhulExample name="control-flow-61" />

A valued break without a consuming loop anywhere around it is a compile error, the same as returning a value from a void function.

## case statement

`case` branches on a scrutinee value. Each `when` arm is introduced by `then`, an optional `else` catches the rest, and the construct closes with `esac`. Control doesn't fall through from one arm to the next, and a `when` can list several values matched by equality. See [unions and pattern matching](/unions-and-pattern-matching) for examples of matching unions, tuples and lists:

<GhulExample name="control-flow-32" />

Equality labels match by value, the way `=~` compares: a string scrutinee matches its labels by content rather than by identity, as does any type that defines the operator:

<GhulExample name="functional-programming-24" />

A `when null` label matches absence - for reference types, value types, and unconstrained generics alike.

`case` is also an expression: each arm's last expression is the arm's value, and the `case` evaluates to whichever arm matched:

<GhulExample name="control-flow-53" />

### pattern arms

A `when` arm can take a pattern instead of an equality list, mirroring [`if let`](#if-let): `when v: T then` type-tests and introduces the variable, `when (a, b) then` destructures, and `when _: T then` type-tests without introducing one. A bare identifier stays an equality test - `when v then` compares against the value of `v` in scope and doesn't introduce a new local variable. A pattern arm can take a trailing `/\` guard; the names the pattern introduces are in scope in the guard and the arm body, and a failing guard falls through to the next arm as though the pattern hadn't matched:

<GhulExample name="control-flow-54" />

Narrowing works like `if let`'s: an arm's type test narrows the scrutinee within its body, and so does a test made by the arm's guard.

### sequence patterns

A pattern in square brackets matches a list or an array by its length, and defines its elements by position. `[a, b]` matches exactly two elements. `..name` as the last element defines `name` as the rest, so `[x, ..rest]` matches one or more. The rest is a view onto the source, not a copy. You can use a sequence pattern anywhere you can use a destructure: in a `case` arm, an `if let`, a `while let`, a `let`, a `for` loop variable, a parameter, or the left side of an assignment:

<GhulExample name="control-flow-62" />

`[]` and `[x, ..rest]` together cover every list, so the `case` doesn't need an `else`. In a `let`, and anywhere else the pattern must match, a list of the wrong length throws `Ghul.AssertFailedException`.

A sequence pattern also matches a lazy sequence, such as a pipeline's result, a generator's result or a string. The match reads only the elements the pattern needs, so you can match a sequence that never ends, and the rest is a lazy sequence of the elements that follow:

<GhulExample name="control-flow-63" />

### exhaustiveness

A `case` over a closed domain - a union's variants, `bool`, an enum, or a class hierarchy closed to the assembly - is checked for exhaustiveness. If a `case` statement omits a case, the compiler reports a warning (`non-exhaustive-case`); in a `case` expression, it reports an error. The compiler also warns about an arm that doesn't match anything the earlier arms left (`redundant-case-arm`), and about an `else` that can never run (`dead-case-else`). An expression-position `case` over an open domain must have an `else`, unless the expected type has a default value the compiler can fall back on.

### scope

Each arm of the case statement, delimited by either a `when` clause or `else`, forms a separate scope for local variable definitions.


## throw statement

The `throw` statement raises an exception. Control leaves the current block immediately and passes to the nearest enclosing `catch` that handles the exception's type. If no enclosing `catch` handles it, the exception propagates out through the calling functions, and out of the program if it is never caught.

<GhulExample name="control-flow-33" />

The thrown value must be an exception: `Ghul.Exception`, or a type derived from it.

### exception types

An exception is any class that derives from `Ghul.Exception`, or from a more specific exception type:

<GhulExample name="control-flow-34" />

<GhulExample name="control-flow-35" />


## try statement

### try-catch-finally-yrt

The try-catch-finally-yrt block in ghūl consists of four parts:

* try block: the block where you place code that might throw an exception.
* exception to catch: exceptions that are assignment compatible with this class will be caught and control will enter the catch block
* catch block: this code block catches and handles exceptions. It declares an exception variable and a type.
* finally block: this code block is executed after the try and catch blocks, regardless of whether an exception was thrown or not. You typically use it for clean-up code.

<GhulExample name="control-flow-36" />

To catch different types of exception, use multiple exception clauses and catch blocks

<GhulExample name="control-flow-37" />

### try-catch-yrt

You can omit the finally clause if you don't need clean-up

<GhulExample name="control-flow-38" />

<GhulExample name="control-flow-39" />

### try-finally-yrt

You can omit the catch clause if you don't need to catch any exceptions but still need clean-up

<GhulExample name="control-flow-40" />

<GhulExample name="control-flow-41" />

### finally and return

A `finally` block runs whenever control leaves the `try` block, including when the `try` block, or a `catch` block, executes a `return`. The `finally` block runs first, then control returns to the caller:

<GhulExample name="control-flow-42" />

## return statement

### return without value

In functions of void return type, a bare `return` statement without a value returns control flow directly to the caller  

<GhulExample name="control-flow-43" />

### return value

In functions of non-void return type, `return` statements must return a value of a type that's assignment compatible with the function's return type

<GhulExample name="control-flow-44" />

### default return

If execution reaches the end of a non-void function without encountering a return statement, and the body doesn't have a [tail](/expression-oriented-programming.html#block-bodies-return-their-tail) to take a value from, then the default value of the function's return type is returned to the caller.

<GhulExample name="control-flow-45" />

## asynchronous code and generators

`await` suspends a function until a task completes, and `yield` suspends a generator until the caller asks for the next element. Both are covered on [async and generators](/async-and-generators.html).
