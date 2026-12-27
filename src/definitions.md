# definitions

## variables

In ghūl, you define local variables with the `let` keyword. A variable defined with a bare `let` cannot be reassigned: an initializer is required, and the compiler reports an error if the variable is assigned again. The type is inferred from the initializer:

<GhulExample name="definitions-1" />

A bare `let` fixes the variable, not the value: after `let xs = LIST[int]();`, `xs` always refers to the same list, but the list itself can still be mutated. Whether the value can change is a property of its type: a tuple or an array cannot be modified, a `LIST` can.

You can give an explicit type alongside the initializer. The initializer must be assignment compatible with the type:

<GhulExample name="definitions-2" />

The explicit type can be wider than the initializer expression:

<GhulExample name="definitions-3" />

A trailing `mut` makes the variable reassignable: `let total mut = 0;` defines `total` with initial value 0, and `total` can be assigned again later. You can also define a `mut` variable without an initializer, as in `let result: int mut;`. It then starts at the default value of its type: zero, `false`, or `null`.

Either form can take its value from `_`, the default-value expression: `let x = _;` initializes `x` to the default value of whatever type the context expects, and `_[T]` gives the type explicitly.

You can define multiple variables in the same `let` statement. Each variable either takes its type from its initializer or has an explicit type:

<GhulExample name="definitions-4" />

The name `_` is a discard placeholder. It can stand in for any variable name, but the value that would be assigned to it is discarded. `_` is accepted in tuple destructuring, anonymous function parameters, `for` loop variables and `let` definitions. The compiler discards a statement's value anyway, so you need `let _ = expr` only to ignore a `Result` or a task on purpose. Written as a plain statement, `expr` would make the compiler warn that the value is discarded:

<GhulExample name="definitions-5" />

You can use `let` only in a function, method or property body, or as a top-level statement in a file. Variable names should be in `snake_case`.

## functions

In ghūl functions consist of a name and a parenthesized formal arguments list, followed by an optional return type after `->` (omitting it makes the function `void`), and then either a return expression or a function body:

<GhulExample name="definitions-6" />

`=>` introduces a single-expression body, while the `is` and `si` keywords delimit block bodies.

To return a value from a block body, you can end the body on it instead of writing `return`. Any statement that produces a value works: an expression, an `if`, a `case`, a parenthesised block. See [block bodies return their tail](/expression-oriented-programming.html#block-bodies-return-their-tail) for the rule in full.

<GhulExample name="definitions-53" />

You can also write a named function among the statements of a body. It's a local of that body: the compiler infers its argument and return types the same way as for a function literal, and it can call itself by its own name:

<GhulExample name="definitions-54" />

You can write nested functions in any order: a body can call a nested function written below the call, and nested functions can call each other:

<GhulExample name="definitions-61" />

If a nested function uses a local variable defined further down the body, the nested function is available only after that variable's definition.

A function declared at namespace scope can be overloaded on its argument types, and the compiler resolves each call to the overload whose parameters fit its arguments best. When a generic and a non-generic overload fit equally well, the compiler chooses the non-generic one if each of its parameters is at least as specific as the generic's, once the generic's type arguments are known: `f(items: List[string])` is chosen over `f[T](items: T{})` for a `string[]`, and `f(items: object)` is not.

Functions can be generic: see [generics](/generics.html). Function names should be in `snake_case`.

### the entry point

A program starts at a function named `entry`, or at the statements written at the top level of a file without a namespace. `entry` can take the command-line arguments as a `string[]`, the process environment as a `Ghul.Environment`, or both, and you can also leave out both parameters. It either doesn't return a value or returns an `int` exit status:

<GhulExample name="definitions-55" />

An `entry` that awaits returns `Concurrency.Future`, or `Concurrency.Future[int]` to give an exit status. The program keeps running until the entry's task completes:

<GhulExample name="definitions-63" />

Top-level statements can use the same two values as `args` and `env`.

If a function would be the program's entry point but has any other shape, the compiler reports it, and says what rules it out:

<GhulExample name="definitions-56" />

## arguments

Arguments consist of a name followed by a type. The type is mandatory as the compiler cannot infer types here.

<GhulExample name="definitions-7" />

A formal argument can also be a tuple-destructure pattern, written in its own parentheses. It is still one argument, with the written tuple type; when the function is called, the value is unpacked into the names in the pattern. Named functions, anonymous functions, asynchronous functions and generators all accept them, and the type can be any type that destructures positionally:

<GhulExample name="definitions-51" />

## types

### classes

Classes consist of a name optionally followed by a superclass name and the types of any traits implemented, and then the class body. The class body is delimited by keywords `is` and `si`:
<GhulExample name="definitions-8" />

A class defines a new reference type, instances of which are assignment compatible with its superclass type and any traits it implements.

You create instances of classes with a constructor expression, which consists of a type expression followed by a parenthesis delimited list of actual constructor arguments. For a class, the type expression is the class name, qualified with any namespaces if needed:
<GhulExample name="definitions-9" />

A class can also declare its constructor parameters directly in the header. Each parameter becomes a parameter of the synthesized constructor, and the compiler synthesizes a field or property with the same name to hold the supplied value:
<GhulExample name="definitions-8a" />

The two forms are equivalent. The primary form is shorter when every field is initialized from a constructor argument; the classic form fits better when the class has fields or properties that aren't initialized from constructor arguments. See [constructors](#constructors) for more on primary constructors.

Two postfix modifiers control the class hierarchy. Without `open`, you can subclass a class only within the assembly that declares it; with `open`, other assemblies can subclass it. `abstract` means the class itself cannot be constructed: only its subclasses can. A class is also implicitly abstract when it declares an instance method without a body, because that method is a contract for subclasses to satisfy.

Because the compiler knows every subclass of a closed class, it can narrow the type in the else branch of an `isa` test too: ruling out the tested subclass leaves the others, and when an `abstract` root has exactly two subclasses, ruling out one leaves the other. See [type narrowing](/type-narrowing.html).

A class doesn't have `=~` unless you define one. Write `@equality()` before a class to have the compiler synthesize `=~` and a matching `get_hash_code`, comparing the members that hold the class's state, so .NET collections find an equal value as well as the same object:

<GhulExample name="definitions-57" />

Two values are equal only when they are the same class. If a class uses `@equality()`, each of its subclasses needs its own `@equality()`, or its own `=~` and `get_hash_code`. You can't use `@equality()` on an `open` class, or on one that already defines any of `=~`, `<>`, `get_hash_code` or `equals`.

You can define classes only at global scope. Classes can be generic: see [generics](/generics.html). A concrete class name can be in `PascalCase` or `UPPER_SNAKE_CASE`. Abstract class and exception class names should be in `PascalCase`.

### structs

Structs consist of a name, then the types of any traits implemented, and then the struct body again enclosed in `is` / `si`. A struct can also use the primary-constructor header form:
<GhulExample name="definitions-10" />

You construct structs the same way as classes, with a constructor expression:
<GhulExample name="definitions-11" />

A struct defines a new value type. Assigning a struct copies all of its fields, so the copy and the original are independent afterwards:
<GhulExample name="definitions-12" />

`==` is not defined for structs: it would compare the bytes of the value rather than its members. Use `=~` to compare structs. For a struct whose members are all public and that doesn't declare its own equality, the compiler synthesizes `=~` and a matching `get_hash_code`, comparing its members one by one:

<GhulExample name="definitions-58" />

The compiler doesn't synthesize these for a struct with a non-public member, or for one that declares any of `=~`, `<>`, `get_hash_code` or `equals`. Define that struct's equality as described under [defining operators](#operators) and, for the .NET side, under [making your own types work with .NET](/dotnet-integration.html#equality).

You can define structs only at global scope. Structs can be generic: see [generics](/generics.html). A struct name can be in `PascalCase` or `UPPER_SNAKE_CASE`.

### traits

A trait consists of a name, the types of any parent traits that must also be implemented, and then the trait body:

<GhulExample name="definitions-13" />

Traits are similar to interfaces in other languages. Trait methods and properties without a default implementation must be implemented by any class, struct, or union that declares the trait:
<GhulExample name="definitions-14" />

A trait method or property can provide a default body. Implementing classes inherit the default and only need to override it to change the behavior:

<GhulExample name="definitions-15" />

A class override can call the trait's default with `super.method()`.

You can define traits only at global scope. Trait methods and properties can be abstract or have a default implementation. Trait names should be in `PascalCase`.

Like a class, a trait is closed to other assemblies unless it has the postfix `open` modifier. You can implement and derive from a closed trait only within the assembly that declares it; with `open`, other assemblies can implement and derive from it.

### unions

A union consists of a name and then a union body, which contains one or more variants. Each variant has a name, and then an optional list of fields:
<GhulExample name="definitions-16" />
Unions are a reference type. A reference of union type can point to only one variant at a time. To discover which variant a union currently holds, test it with `isa Variant(value)`:

<GhulExample name="definitions-17" />

`isa Variant(value)` does two things at once: it tests the variant, and within the then-branch it narrows the value to that variant, so you can access the variant's fields directly:

<GhulExample name="definitions-18" />

Unions support structural equality through the `=~` operator. Two union references compare equal when they hold the same variant with member-wise equal fields:

<GhulExample name="definitions-19" />

A variant without fields is a *unit variant*. You refer to it by name, without parentheses, and all uses of a unit variant share one value. When exactly one variant of a union has fields, the union behaves as an option type: `u?` tests whether `u` holds that variant, and `u!` unwraps its value. If several variants have fields, mark one of them `default` to get the same behavior:

<GhulExample name="definitions-41" />

A union can declare a primary-constructor header for state shared across every variant. Each variant splices the shared parameters into its field list with `..`, and for a variant without extra fields, you leave out the list entirely. A union can also implement traits after its header, with each trait member satisfied by a default or by a property the union supplies:

<GhulExample name="definitions-42" />

You can define unions only at global scope. Union names should be in `PascalCase` and variant names should be in `UPPER_SNAKE_CASE`.

### enums

An enum consists of a name and then an enum body, which contains one or more elements. Each element has a name and an optional constant integer value.

<GhulExample name="definitions-20" />

You can define enums only at global scope. An enum type name should be in `PascalCase`, and its members in `UPPER_SNAKE_CASE`.

Enum values compare for equality and order: `=~` and `==` compare by the underlying integer, and `<`, `<=`, `>` and `>=` order by it. `=~` works over an optional enum as it does over any other optional. You can import an individual member by name, as in `use Some.Namespace.Suit.HEARTS`, as well as reach it through the type.

An enum marked `@Ghul.Flags()` also supports the bitwise operators `&`, `|`, `^` and the unary `\`, each taking and returning the enum's own type, and its values print as the names they combine:

<GhulExample name="definitions-59" />

The compiler rejects these operators on an enum without the attribute, since its members are not meant to combine.

### partial and impl blocks

A `partial` block adds members to a class, struct, or union declared elsewhere in the same assembly, even in another file. The added members are ordinary members of the target, exactly as if they were written in the type's own body: public or private according to their names, virtual as usual, and with access to the type's private members. A union's body can contain only variants, so to give a union methods you must use a `partial` block:

<GhulExample name="definitions-43" />

An `impl Trait for Type` block also makes the target implement a trait, so a type can satisfy a trait without listing it in its header. You write the trait's type arguments on the target after `for`, and inside the body `self` has the concrete target type, so you can match a union's variants directly:

<GhulExample name="definitions-44" />

The target can be a qualified name, including a single union variant (`impl Printer for List.NIL`). The interface must be a trait, and the target a type declared in the same assembly; you can't reopen an imported type.

Every method or property accessor that a `partial` or `impl` block adds to a union must be pure. Either the compiler must be able to prove from the body that the member does not write to the heap, or the member must be declared `pure`. The compiler reports an `impure-union-method` warning for a member that writes and is not declared `pure`. You can't declare an assign accessor `pure`: on a property, `pure` applies only to the getter.

## properties

A property consists of the property name followed by the property's type and, optionally, bodies for getter and setter methods.

<GhulExample name="definitions-21" />

Public properties without a getter or setter are automatically backed by a hidden field. Private properties without a getter or setter are implemented as a plain field.

A property can take a postfix `stable` modifier. It addresses a problem specific to narrowing through a property: every read of the property calls the getter, so a narrowing like `if p.value? then ... p.value ...` is only sound if the second read agrees with the first. The compiler works that out from the getter's body when it can. When it can't, for example for a getter that fills a cache, you can declare the property `stable` to make the promise yourself. The promise is narrow: two consecutive reads agree on whether the value is present, and on its runtime type. It does not say the value never changes - other code can still write to what the getter reads, and the compiler treats a call between two reads the same way as for any other narrowing:

<GhulExample name="definitions-48" />

`stable` is a contract like `pure`: every override must itself be stable, declared or proven from its body.

You can define properties globally and within classes, structs and traits. Property names should be in `snake_case`.

## methods

Methods are syntactically the same as functions, except they are defined within classes, structs or traits.

<GhulExample name="definitions-22" />

A method or function can take a postfix `pure` modifier. It declares that the function does not write to the heap: it doesn't assign any field, property, or array element of any object. The compiler works this out from the body for most functions without the modifier. The declaration matters to [type narrowing](/type-narrowing.html#calls-purity-and-stable): a call can invalidate a narrowing, because the callee might assign the member the narrowing depends on, but a call to a pure function cannot, so the compiler keeps narrowings across it. Use the modifier for functions whose purity the compiler can't work out from the body. The compiler relies on the declaration without checking it, and every override of a pure member must itself be pure:

<GhulExample name="definitions-45" />

You can also declare a property or an indexer `pure`. The modifier applies only to its getter, not to its assign accessor.

The compiler relies on a `pure` declaration and doesn't check it. You can declare a function `pure` if its writes are not observable to callers, such as a function that fills a cache or interns a value. The compiler does not track what a declared-pure function writes. If a write does turn out to be observable, narrowings are unsound across calls to the function: code can rely on a value being present, or having a type, after the write has changed it, and the compiler doesn't report an error or warning. A property getter that fills a cache is a different case, because it writes to the state its result comes from, so declare it `stable`, described under [properties](#properties), rather than `pure`.

`pure` can also be written on a class, struct, or trait header. Every instance member of the type must then be pure: either the compiler must be able to prove from the member's own body that it doesn't assign any field, property, or array element of any object - its own included - or the member must be declared `pure`. The compiler reports an error for a member that writes and is not declared pure. Writes that are part of a type's normal operation are exempt: constructors assign fields, and static members can keep their own state.

A pure type also cannot expose a write to its callers. Declaring a property `public` would make its assign accessor callable from outside, so the compiler rejects it. It also rejects a getter that writes through an assign accessor, because a caller treats a getter as a read. A member declared without a body in a pure type is implicitly `pure`, so every type that implements a pure trait is held to the same rule.

`pure` on a union is an error. The compiler already requires the members that `partial` and `impl` blocks add to a union to be pure:

<GhulExample name="definitions-52" />

As with functions, name methods in `snake_case`.

## operators

An operator is a function or method whose name is an operator symbol rather than a word; ghūl doesn't have an `operator` keyword. When you define an operator as an instance method, the receiver is the left operand, so a binary operator takes a single parameter for the right operand:

<GhulExample name="definitions-46" />

Written as a global function or a `static` member instead, an operator takes both operands as parameters: `+(a: Vector, b: Vector) -> Vector`. A prefix operator is always a one-parameter function, defined globally or in the operand's type.

Every operator takes its precedence from its first character, so without any declaration an operator starting with `*` binds tighter than one starting with `+`. Unicode symbols count as operator characters and take the precedence of the ASCII operator they resemble, so `⊗` binds like `*` and `⊕` like `+`:

<GhulExample name="definitions-60" />

Use the `@precedence` pragma to place an operator in a specific band if the default doesn't suit it: before a definition it covers that definition, and written as `@@precedence` at the start of a file it covers the rest of the file.

The comparison operators come from two backing operators. Define `<>`, a three-way ordering that returns a negative, zero, or positive `int`, and `<`, `<=`, `>`, and `>=` follow from it; define `=~`, an equality returning `bool`, and `!~` follows as its negation:

<GhulExample name="definitions-47" />

You can define operators globally, or as members of classes, structs and traits. An operator name is any run of symbol characters, such as `+`, `**`, `##`, or `∩`.

## constructors

In ghūl methods named `init` are constructors. When you construct an object with a constructor expression, the compiler calls the `init` method overload that matches the actual argument types:

<GhulExample name="definitions-23" />

You can define constructors in classes and structs.

A constructor must assign every member whose type is not optional before it finishes. The compiler tracks which members each constructor definitely assigns, and reports a `field-definite-assignment` warning on a constructor that can finish with one or more of them unassigned, listing each one: the object it produces would hold null in a member whose type does not allow it:

<GhulExample name="definitions-49" />

An assignment counts if it happens on every path through the constructor: either the constructor assigns the member itself, or it calls a method on `self` that does, and that call itself happens on every path. A method call that might not happen, or that a subclass could override, does not count, and neither does an assignment to another object's members. Optional members are allowed to be absent, and value-type members can't hold null, so the compiler doesn't check either kind. Suppress with `@suppress("field-definite-assignment")` on the constructor or the file, or project-wide.

### primary constructors

When the constructor only assigns its arguments to same-named fields, you can declare those parameters directly in the class or struct header. The compiler synthesizes the matching `init` and a same-named field or property for each parameter:

<GhulExample name="definitions-37" />

A trailing modifier on a primary parameter overrides the default visibility:

- `x: int public` - public read and write.
- `x: int protected` - readable from the declaring class and its subclasses.
- `x: int field` - plain field rather than the default auto-property.
- `_x: int` - private field, named `_x`.
- `x: int init` - no field is generated; `x` is in scope only inside `init`.

An explicit field or property declaration whose name matches a primary parameter, either exactly or as `_x` matching parameter `x`, replaces the synthesized member; the constructor assigns the parameter's value to it. You can also declare `_x;` for a parameter `x` to give the underlying storage a different name without a modifier suffix:

<GhulExample name="definitions-38" />

A class with a primary header can also include a `super(...)` body declaration that forwards expressions to its superclass `init`, and secondary `init(.., extras)` overloads. The `..` expands to the primary parameters, and a secondary constructor calls the primary `init` before running its own body:

<GhulExample name="definitions-39" />

The compiler also synthesizes a `deconstruct` for a primary-constructor class or struct, built from its public-readable parameters, so `let (x, y) = Point(3, 4)` works without you writing a `deconstruct`.

A class or struct that has a primary header but doesn't have any body declarations can end with a terminating `;` instead of `is ... si`:

<GhulExample name="definitions-40" />

The classic form fits better when the class has fields or properties that aren't initialized from the primary parameters.

## namespaces

Declare a namespace with the `namespace` keyword, followed by the namespace name and then the namespace body.

<GhulExample name="definitions-24" />

You can nest namespaces inside other namespaces:
<GhulExample name="definitions-25" />

A dotted namespace name is shorthand for nesting namespaces:

<GhulExample name="definitions-26" />

A `namespace` declaration without an `is` after the name covers the rest of the file. It must be the first declaration in the file, and it can't be nested inside another namespace:

<GhulExample name="definitions-62" />

### namespace aggregation

A namespace definition is an instance of that namespace. Namespace instances are aggregated across all source files to form a single namespace scope. This means that all definitions within a namespace instance are visible unqualified within all other instances of that namespace in all source files:

`source-file-1.ghul`{:text}:
<GhulExample name="definitions-27" />

`source-file-2.ghul`{:text}:
<GhulExample name="definitions-28" />

### definitions outside any namespace

If a source file doesn't contain any namespaces, the compiler places all definitions in the file in a namespace that it synthesizes, private to that source file, and the file can have [top-level statements](/syntax.html#top-level-statements) that run as the program's entry point. This is useful for examples and tests:

<GhulExample name="definitions-29" />
To make definitions visible from other files, place them in an explicitly declared namespace.

### namespace usage consistency

If a source file contains any explicitly declared namespaces, then all definitions in that file must be within a namespace. Bare definitions outside of namespaces are not allowed in files with namespace declarations:

<GhulExample name="definitions-30" />

## importing symbols with `use`
You can bring symbols into the current namespace instance's scope with the use keyword. You can then use imported symbols without qualification:

<GhulExample name="definitions-31" />

`use` applied to a namespace imports all symbols from that namespace:
<GhulExample name="definitions-32" />

A function you declare and an imported function of the same name form one overload group, and the compiler resolves each call between them as it does [any overloads](#functions).

The other forms of `use` - `use default`, wildcard imports and type aliases - are covered under [imports](/syntax.html#imports).

Note that `use` only applies within the current `namespace` definition. It does not import a symbol into all instances of the current namespace:

<GhulExample name="definitions-33" />

## visibility of symbols

In ghūl, the visibility of symbols outside their defining scope is controlled by a naming convention, which the compiler partially enforces. The compiler also warns when a declaration's name doesn't match the convention for its kind: `non-snake-case-name`, `non-pascal-case-name`, or `non-upper-snake-case-name`. You can suppress each warning per declaration, per file, or project-wide. `non-upper-snake-case-name` also covers a concrete class or struct whose name isn't `PascalCase` or `UPPER_SNAKE_CASE`. A name of more than one letter is `PascalCase` only if it has a lower-case letter, so the compiler reports `non-pascal-case-name` for an all-caps trait such as `TREE`.

### global symbols

Classes, structs, traits, unions, global functions and global properties are accessible from any namespace. Prefixing their names with `_` makes them private to the assembly they are declared in: code in any namespace of the same assembly can still use them, but code in another assembly can't, and a reference from another assembly is a compile error:
<GhulExample name="definitions-34" />

### methods

Methods are public unless their name starts with `_`, which makes the method private: it is visible only within its declaring class, and the compiler enforces that:
<GhulExample name="definitions-35" />

### properties
Properties are public to read but private to assign - a property is assignable only within its defining type. A property whose name starts with `_` is private to read as well:
<GhulExample name="definitions-36" />

### protected access

The rules above describe the default, `--underscore-access private`{:sh}. Compiling with `--underscore-access protected`{:sh} instead widens an underscore member's reach to the declaring class and its subclasses within the same assembly, for a codebase that relies on subclasses reading `_` members. Underscore types, global functions and global variables are unaffected - they are private to their assembly under either setting.
