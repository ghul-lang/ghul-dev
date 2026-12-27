# generics

::: tip editable examples
You can edit and run every example on this page here: click the pencil to open it in an editor, change it, and run it in your browser. Errors, hovers and completions come from the ghūl compiler as you type.

The [generics examples](/examples/generics) are whole programs you can run here, or build from the [ghul-examples repository](https://github.com/ghul-lang/ghul-examples).
:::

ghūl supports type parameters on
- classes
- structs
- traits
- methods
- unions
- global functions

A type parameter declares a named type. You can use it in type expressions anywhere within its scope.

In this global function, `T` is a type parameter, and you can use it within the function's definition and body.
When `print_something` is called, `T` is whatever type argument was supplied:

<GhulExample name="generics-1" />

<GhulExample name="generics-2" />

<GhulExample name="generics-3" />

<GhulExample name="generics-4" />

<GhulExample name="generics-5" />

The compiler can infer type arguments for constructor calls as well as for function and method calls:

<GhulExample name="generics-6" />

When you use a generic type as a type, you must supply its type arguments.
Naming it without them is an error:

<GhulExample name="generics-14" />

## open generics

An open generic is a generic type before any type argument is supplied.
Only reflection can hold one, so you can name it only as the operand of a `typeof`. `Box[_]` refers to the open generic, with one `_` for each type
argument the type takes, and it is the type `get_generic_type_definition()`
returns for any `Box[T]`:

<GhulExample name="generics-13" />

The same name can stand for more than one generic arity, `Box` and `Box[T]`,
in which case a bare `Box` in a `typeof` refers to the one without type
arguments. `Box[_]` refers to the generic one whatever other declarations
there are.

## type-parameter constraints

A type parameter can have one or more constraints, listed inside its declaration. Constraints restrict the types that callers can supply, and let the generic body use the operations those types are guaranteed to have. The compiler enforces all constraints, both for ghūl types that declare them and for types imported from .NET assemblies.

### type bound

A type bound `[T: SomeType]` requires the type argument to derive from `SomeType`. Within the generic body, the members of `SomeType` become available on values of type `T`.

<GhulExample name="generics-7" />

You can also narrow and destructure a value whose static type is a bounded type parameter through its bound. `isa`, `if let` and destructuring can test for the bound's subtypes and variants directly, without first converting the value to the bound:

<GhulExample name="generics-10" />

You can join several bounds with `/\`. A value of the type parameter then has the members of every bound, and the type argument must satisfy all of them. A comma declares separate type parameters, so you can't use it to write two bounds:

<GhulExample name="generics-11" />

### members of the bound itself

Through a type parameter, you can use the *static* members of the type parameter's bound, written `T.member(...)`. This is how you use .NET's generic-math interfaces. These interfaces declare operators as static virtual members. Once you import one of those operators by name with `use`, the compiler resolves it as an ordinary operator:

<GhulExample name="generics-12" />

Without that `use` the operator is not in scope, and importing one doesn't change the built-in operators. You import each operator from the interface that declares it, so the addition operator comes from `IAdditionOperators` and the unsigned right shift from `IShiftOperators`. You can't import comparison and equality this way: to say how a type orders and compares, define `<>` and `=~` on it.

### kind constraint

A kind constraint requires the type argument to be a particular kind of type. Four keywords are recognized:

- `class`: a reference type
- `struct`: a value type
- `optional`: an optional (nullable) type
- `init`: a type that you can construct without arguments

```ghul
class CELL[T: struct] is
    value: T
    init(value: T) is self.value = value si
si
```

You can combine kinds with each other and with type bounds by separating them with spaces: `[T: Named /\ Sized class init]`.

### constructor constraint

The `init` constraint requires a type argument that you can construct without arguments:

<GhulExample name="generics-9" />

These types satisfy it:

- a class that declares an accessible `init()`{:ghul}, unless the class is abstract. A class doesn't inherit `init()`{:ghul}, so it has to declare its own
- any value type, such as `int`{:ghul} or a struct

The compiler reports an error for any other type argument, such as an array, a function type, a trait or a union.

### constructing a type parameter

If a type parameter has the `init` or `struct` constraint, the generic body can construct a value of it, with `T()`{:ghul}. If the context expects a `T`, you can also write `_()`{:ghul}:

<GhulExample name="generics-17" />

`T()`{:ghul} calls the `init()`{:ghul} that the type argument declares. If the type argument is a value type that doesn't declare one, `T()`{:ghul} gives its default value, such as `0`{:ghul} for `int`{:ghul}. You can't pass arguments: `T(1)`{:ghul} is an error.

## variance

A *trait*'s type parameters can declare their variance (the CLR permits variance only on interfaces, which is what a ghūl trait compiles to). A `class` or `struct` cannot declare variant type parameters.

- `[T: out]`: covariant. `Producer[Cat]` is assignable to `Producer[Animal]` when `Cat` derives from `Animal`. Only legal when `T` appears in *output* positions (return types).
- `[T: in]`: contravariant. `Consumer[Animal]` is assignable to `Consumer[Cat]`. Only legal when `T` appears in *input* positions (parameter types).

<GhulExample name="generics-8" />

Variance is also automatic in two places: a function type is contravariant in its parameter types and covariant in its return type; an array of a reference type is covariant.

### variance of unions

A union's type parameters vary as its fields use them. A parameter used only as an output of the variants' fields, the union's shared fields and the traits it implements is covariant. One used only as an input, such as a parameter of a function-typed field, is contravariant. One used both ways, or inside an invariant type such as `LIST[T]`, is invariant. The union's methods don't count, so a method that takes a `T` leaves `T` covariant.

[`Ghul.Result[T, E]`](/error-handling#result) is covariant in both parameters, so a `Result[Cat, Failure]` is a `Result[Animal, Failure]`. If you write a variant without type arguments, the compiler infers them from where it is used:

<GhulExample name="generics-15" />

A union can declare `[T: out]` or `[T: in]`, as a trait does. The compiler checks the declaration against the fields and reports any field that breaks it. The hover on a union shows each parameter that varies.

When the compiler infers a function's return type, it also uses variance to decide where the types of the function's returns join. Instantiations of one union join at that union, with their type arguments joined, and two unrelated error unions join at the trait they share. A function-typed field makes a union contravariant:

<GhulExample name="generics-16" />

`Concurrency.Future[T]` is a class, so it doesn't vary: a `Future[Cat]` is not a `Future[Animal]`. Await it, and the result widens as any other value does.
