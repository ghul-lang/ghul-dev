# optional types

A type followed by `?` is an *optional* type: a value of `T?` can be present or absent, and the same type without the `?` is non-optional. The [language basics](/language-basics.html#optional-types) page introduces the presence test `?` and the assignability rule.

<GhulExample name="optional-types-1" />

`find_first` returns the first element the predicate accepts, or absent if no element matches; `??` supplies a value for the absent case.

Optionals work with reference types, value types, and generic types alike; the [representation](#representation) section below shows each.

## the operators

The `??` operator supplies a fallback: `a ?? b` is `a` when it is present, otherwise `b`, and `b` is evaluated only when needed. It is right-associative, so `a ?? b ?? c` tries each in turn, and the result stays optional until a non-optional value closes the chain:

<GhulExample name="language-basics-28" />

The `?.` operator reads a member only when the receiver is present: `a?.b` is `b` when `a` is present; otherwise the result is absent. The result is always optional, and `?.` chains, so a whole access path folds down to one optional. Method calls compose the same way: `a?.foo(args)` calls `foo` on a present receiver; otherwise the result is absent, with the argument expressions included in the short-circuit, so they are not evaluated when `a` is absent.

The postfix `!` asserts presence and reads the value out; applied to an absent optional it throws. Inside a branch where the compiler has proven the value present, it warns that the `!` is redundant.

<GhulExample name="language-basics-29" />

## keys and indexes that may be missing

`map[key]` throws if the map doesn't have the key. To read a key that may be missing, write `map[?key]`. It gives an optional, which is absent if the map doesn't have the key:

<GhulExample name="optional-types-missing-key" />

`[?` works on `MAP`, `Map`, and any other type with an indexer and a matching `try_get_value`, including the map types in .NET libraries.

`xs[?i]` does the same for a list, an array, a `VECTOR` or a string. It is absent if `i` is negative or past the end:

<GhulExample name="optional-types-missing-index" />

You can only read with `[?`: `map[?key] = value` is an error. If a map's values are optional themselves, a stored `null` is present and a missing key is absent.

`map[key]?` is a different test. It reads the key, throws if the key is missing, and then tests whether the value is present.

## the warnings

Reading a member through an optional that is not known to be present is an error; to read it, use `x?.y`, `x.has_value`, `x!`, or `if let`. If you apply `!`, `?`, or `?.` to a value already known to be present, the compiler warns that the operator is redundant, and `!` on a value that was never optional is an error. Each warning has a slug you can silence with `@suppress("<slug>")` per declaration, per file, or across the project.

## optional-shaped types

You can make a named type of your own support `?` and `!` without making it a `T?`. It keeps its own name and doesn't interconvert with `T?`: it gets the operators, not the spelling. There are two ways to do this.

A union is option-shaped if exactly one variant has fields or one variant is marked `default`: `?` tests whether the union holds that variant, and `!` unwraps its payload (or the whole variant, if it has more than one field). Use this when a value has more shape than present-or-absent - success-with-a-value versus failure-with-a-reason, for instance - since a `case` over the union matches every outcome exhaustively. The [unions and pattern matching](/unions-and-pattern-matching.html) page shows how to build an `Option[T]` from scratch. The runtime library's `Result[T, E]` has this shape too: `OK` is marked `default`, and `ERROR` holds the failure. For the details, see [handling errors](/error-handling). Here it is in use:

<GhulExample name="optional-types-4" />

And a type that exposes `has_value: bool` and `value: T` properties is optional-shaped structurally, and you don't need to declare anything: `?` tests `has_value`, and on a struct `!` reads out `value`:

<GhulExample name="optional-types-3" />

## representation

How a `T?` value is stored depends on `T`. The compiler chooses whichever of three representations fits; all three behave alike, and the choice matters only when you interoperate with other .NET languages or read the IL the compiler produces.

### reference types

The common case: `T?` over a class or other reference type is a plain nullable reference, and absence is `null`.

<GhulExample name="language-basics-15" />
<GhulExample name="language-basics-16" />

### value types

`T?` over a value type - a scalar such as `int`, or a struct - is backed by .NET's `Nullable<T>` at the IL level. You don't need to use `Nullable<T>` directly: write `T?`, the same way you would for a reference type. A ghūl `int?` is a `Nullable<int>` as far as the runtime is concerned, so you can pass it to and from non-ghūl .NET code unchanged:

<GhulExample name="language-basics-17" />

### unconstrained generic types

A generic function or type can use `T?` even though `T` can stand for a reference type or a value type:

<GhulExample name="optional-types-2" />

An unconstrained `T?` is stored as `Ghul.MAYBE[T]`, a struct that can hold present or absent for any `T`. Like the other two representations it is an implementation detail: you don't need to name `MAYBE[T]` in your own code. `MAYBE[T]` exposes `has_value: bool` and `value: T` properties, so it is [optional-shaped](/optional-types#optional-shaped-types) by construction. See [generics](/generics) for how the type parameters themselves work.

### they interconvert

Because all three are the same feature, they behave alike: `??` chains across them, `if x?` and `if let` narrow them the same way, and a non-optional `T` widens to any of them implicitly. Which one backs a given `T?` is an implementation detail you don't need to track.

<GhulExample name="language-basics-19" />
