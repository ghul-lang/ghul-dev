# type inference

::: tip editable examples
You can edit and run every example on this page here: click the pencil to open it in an editor, change it, and run it in your browser. Errors, hovers and completions come from the ghūl compiler as you type.

The [type inference examples](/examples/type-inference) are whole programs you can run here, or build from the [ghul-examples repository](https://github.com/ghul-lang/ghul-examples).
:::

Inside a function body, you rarely need to write a type. The compiler infers the types of local variables, loop variables, destructured variables and anonymous function parameters, and generic type arguments - from initializers, from the context an expression sits in, and from how a value is used later in the same body. You get the checking of static types without typing most of them: in the compiler's own source, over 90% of local variables don't have a type annotation, and most of the annotations that remain are deliberate - declaring a variable at a wider type than its initializer, or as reassignable before it has a value - rather than annotations added where inference needed help.

You write out a function's parameter and return types, and the types of fields, properties and global variables declared at namespace scope. The exception is a function written without types in a file with [top-level statements](/syntax.html#top-level-statements): it's a nested function of those statements, and its signature is inferred. Keeping them explicit is what keeps inference **function-local** - types inferred within one function are not visible outside it, and a type error always points into the body being edited rather than into another function entirely.

Mechanically it is bidirectional, constraint-based inference: types flow up from expressions and down from the contexts that use them, and the compiler re-walks each function body until every inferred type is known. The [implementation page](/implementation#type-inference) describes how.

Within a function, types are inferred for:

- local variables
- loop variables
- destructured variables
- anonymous function parameters
- anonymous function return types
- generic type arguments on calls to constructors, methods, static methods and global functions

In each case the inferred type is concrete. The compiler does not introduce new type parameters during inference, so an anonymous function literal takes a single concrete function type from its context - it cannot itself be generic. For polymorphic behavior, declare a generic global function or method and pass it where the function value is needed.

ghūl also performs [type narrowing](/type-narrowing.html) - in parts of a function, the compiler can give a value a more specific type than the one it was declared with. Inference and narrowing work together: the inferred type is the widest type a variable has, and narrowing gives it a more specific type wherever the compiler can work one out from the control flow.

The examples below leave inferred types unannotated; hover over any variable to see the type the compiler worked out for it.

## what stays explicit

Type inference is local to a function body. You always write out the signature of a method in full. You also write out the signature of a global function in full, anywhere except in a file with top-level statements:

<GhulExample name="type-inference-1" />

Fields and properties belong to a type rather than to a function body, so you write out their types too, for private members as well as public ones.

<GhulExample name="type-inference-2" />

## what gets inferred

### let statements and expressions

If you don't give an explicit type for a variable in a `let` statement or expression, the compiler infers its type from the initializer, if one is present.

<GhulExample name="type-inference-7" />

A `mut` variable that has an initializer but doesn't have a written type takes the narrowest type that covers the types of its initializer and of every value assigned to it later. So you can assign a sibling subclass to a variable initialized to one subclass, and you can assign an array to one initialized to a `LIST`:

<GhulExample name="type-inference-24" />

If the join would be `object` or `System.ValueType`, or if the initializer or an assigned value is a value type, the variable keeps the type of its initializer, and assigning a value that type doesn't accept is an error. So `let i mut = 0; i = 1L` is an error. A written type, such as `let pet: Animal mut = Cat("tom")`, fixes the type either way.

### destructuring variables

A destructuring `let` declares several variables at once from a tuple. Each variable takes its type from the corresponding element of the right-hand side, and the pattern can nest.

<GhulExample name="type-inference-8" />

### for loop variables

A `for` loop variable takes its type from the element type of the iterable being looped over. A loop variable can be destructured: when the element type is a tuple, each destructured name takes the type of its element.

<GhulExample name="type-inference-9" />

### array literal element types

The element type of an array literal is inferred from the types of the elements: the compiler finds a type compatible with all of them.

<GhulExample name="type-inference-10" />

If an array literal contains tuple literals, the compiler finds a compatible common type for each tuple element across all elements of the array.

<GhulExample name="type-inference-11" />

### if expression result types

The result type of an if expression is inferred from the types of all the branch results: the compiler finds a type compatible with all of them.

<GhulExample name="type-inference-12" />

### generic class, struct and variant constructors

When you construct a generic class, struct or variant, the compiler infers the generic type arguments from the constructor method arguments when it can.

<GhulExample name="type-inference-13" />

Inference from the constructor arguments works when every type argument appears among those arguments and the constructor overload is unambiguous. If the constructor arguments don't determine a type argument - with a no-argument constructor, say - the compiler can still resolve it from later use of the value (see [inference from later use sites](#inference-from-later-use-sites)).

### generic function and method calls

When you call a generic global function, a generic method, or a static method on a generic class or struct, the compiler infers the generic type arguments from the types of the actual arguments passed.

<GhulExample name="type-inference-14" />

### anonymous function return types

The return type of an anonymous function literal is inferred from the type of its expression body, or from the types of the return expressions and the final expression in its block body.

<GhulExample name="type-inference-15" />

### anonymous function argument types

When an anonymous function literal is passed as an argument and an unambiguous overload match can be made without knowing the exact function type, the compiler infers the argument types from the matching overload.

<GhulExample name="type-inference-16" />

Here the array is already known to hold `int`, so `filter` must be given a predicate of type `int -> bool`, and the type of `i` must be `int`.

## inference from later use sites

So far, the compiler has inferred a type from a declaration's initializer or from a call argument. Because inference spans the whole function body, the compiler can also work the other way: when a declaration doesn't give a type on its own, the compiler can take one from a later use of the variable in the same body.

<GhulExample name="type-inference-17" />

The same applies to anonymous functions whose argument types are not explicit: if a later call supplies a concrete type, the compiler applies that type to the function literal.

<GhulExample name="type-inference-18" />

### recursive anonymous functions

In a recursive anonymous function, the argument type can be inferred from how the function is called, including from its own recursive calls.

<GhulExample name="type-inference-19" />

### operations on a not-yet-inferred value

When an anonymous function's parameter doesn't have an annotation, the compiler records every operation the body performs on it - a member access, a method call, an index, an iteration, a destructuring - as a constraint on the parameter's type. Whatever type is eventually inferred for the parameter must satisfy all of them.

<GhulExample name="type-inference-20" />

The call passes a `string`, and `string` has a `length` member, so `x` resolves to `string`. When a call site leaves room for more than one type, a candidate that does not support every recorded operation is discarded.

### generic argument inference from sibling actuals

When a generic function or method is called with two arguments that share only a common ancestor, the type argument is inferred as their nearest shared type.

<GhulExample name="type-inference-21" />