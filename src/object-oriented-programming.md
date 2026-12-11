# object oriented programming

::: tip editable examples
You can edit and run every example on this page here: click the pencil to open it in an editor, change it, and run it in your browser. Errors, hovers and completions come from the ghūl compiler as you type.

The [object-oriented examples](/examples/object-oriented) are whole programs you can run here, or build from the [ghul-examples repository](https://github.com/ghul-lang/ghul-examples).
:::

ghūl is a class-based object-oriented language. Classes and structs hold state and behavior, traits describe shared behavior, and you can use a value at the type of any ancestor class or trait it satisfies. The [definitions](/definitions.html#types) page shows the syntax for each in isolation.

## classes and objects

A [class](/definitions.html#classes) defines a reference type: fields and properties for its state, methods for its behavior, and one or more `init` constructors. An object is an instance of a class, created by calling the class like a function, as in `Point(3, 4)`. `self` refers to the current instance inside a method. A class without a declared superclass extends `object`, and `==` compares objects by reference identity. `=~` compares objects of a class by value only when the class defines `=~` or you mark it with `@equality()`.

## encapsulation

ghūl doesn't have `public` or `private` keywords. A leading underscore on a name marks it non-public, and the compiler enforces it: Only code within the class that declares `_balance` can use it, while any code can read `balance`. A property is public to read but assignable only within its defining type, so state stays behind the methods that maintain it.

## inheritance

A class extends at most one superclass, named after a colon in the header, and inherits its members. A constructor calls the superclass constructor with `super.init(...)`. To override an inherited method, declare it again. A call to that method dispatches on the object's runtime type, so a method inherited from the superclass calls the override:

<GhulExample name="object-oriented-programming-2" />

Calling `describe` through the `Animal[]` is polymorphism: the static type is `Animal`, but each call runs the subclass's overriding `speak`.

## abstract and closed classes

`speak` above doesn't have a body. A class with a body-less instance method is implicitly abstract: the class declares a method without implementing it, so the compiler rejects any attempt to construct the class directly, and you can construct only subclasses that implement the method. Marking a class `abstract` has the same effect without a body-less method.

By default, you can't subclass a class outside the assembly that declares it; mark it with the postfix `open` modifier to allow subclasses in other assemblies. Closing the hierarchy lets the compiler narrow the value in the `else` branch of an `isa` test, and the compiler can narrow a value of an `abstract` root type to a single remaining subclass (see [type narrowing](/type-narrowing.html)).

## traits

A [trait](/definitions.html#traits) is ghūl's interface: a set of members a type promises to provide. A class, struct, or union implements a trait by listing it in the header, and you can then use the value at the trait's type wherever the trait is expected. A class extends one superclass but implements any number of traits. A type can also implement a trait from a separate [`impl … for` block](/definitions.html#partial-and-impl-blocks) instead of listing it in the header, which is how you add trait methods to a union.

A trait member can provide a default body. An implementing type inherits the default, and can override it with different behavior, reaching the default with `super`. Traits combine with generics: a generic trait like `Operation[T]` gives a whole family of implementations one shared shape.

## narrowing

`isa` and `if let` test an object's runtime type and narrow the value to it inside the matching branch, and the compiler checks a `case` over a closed hierarchy for exhaustiveness. The [type narrowing](/type-narrowing.html) page covers it in full.

## a generic calculator

<GhulExample name="object-oriented-programming-1" />
