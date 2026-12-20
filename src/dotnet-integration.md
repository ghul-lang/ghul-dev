# .NET integration

ghūl is hosted on and targets .NET 10 and can consume most types in .NET assemblies built with C#.

## available on .NET only

Programs built for the WebAssembly and native targets use ghūl's own library, [ghul-runtime](https://github.com/ghul-lang/ghul-runtime), in place of the .NET base class library. These are available on .NET only:

- any .NET API outside the ones ghul-runtime declares, such as HTTP, XML, Unicode normalization and culture-aware formatting
- NuGet packages, and `PackageReference`{:text} and `ProjectReference`{:text} in a project file
- `decimal`{:text}, which the compiler doesn't yet support on the other targets
- in an interpolated number, any format other than the standard formats `D`, `E`, `F`, `G`, `N`, `R` and `X` and a custom pattern of `0`, `#`, `.` and `,`, and any format for an interpolated enum
- the whole of reflection: the other targets support a subset if you build with `--rtti`{:sh}
- the `IL.`{:text} pragmas and pointer types, which the compiler rejects on the other targets
- `DllImport`{:text}: on the other targets, use `@extern`{:text}. You can pass a pointer through `@extern`{:text} only on .NET, and a `ref` argument only on .NET and native
- the REPL's .NET session and the Jupyter kernel, which load each submission into the running process. `ghul repl --target llvm`{:sh} is the [native REPL](/native#the-repl)

The [WebAssembly](/webassembly#differences-from-net) and [native](/native#differences-from-net) pages describe how each target differs from .NET.

## projects

MSBuild builds a `.ghulproj`{:text} project, and the .NET SDK targets do most of the work. If the project references the ghūl runtime library package, MSBuild builds it the same way as any other .NET SDK project. You can add package references, build assemblies, pack NuGet packages and so on, all with the normal `dotnet`{:text} command line tools.

### embedded resources

To build a file into the assembly, add an `EmbeddedResource` item, as you
would in a C# project:

```xml
<PropertyGroup>
    <RootNamespace>Greeter</RootNamespace>
</PropertyGroup>

<ItemGroup>
    <EmbeddedResource Include="data/greeting.txt" />
</ItemGroup>
```

The resource gets the same name it would have in C#: the project's `RootNamespace`,
then the file's folder path with each separator turned into a dot, then the
file name. A `LogicalName` on the item replaces that name. Read the resource
back through reflection:

```ghul
let assembly = Ghul.Reflection.Assembly.get_executing_assembly()

let use stream = assembly.get_manifest_resource_stream("Greeter.data.greeting.txt")!
let use reader = IO.StreamReader(stream)

write_line(reader.read_to_end())
```

## name mangling
When consuming C# code the ghūl compiler transforms symbol names to better match ghūl conventions:

- Class, struct and trait (=interface) names keep their .NET names, except a short list of core types whose ghūl names are in `UPPER_SNAKE_CASE` (`LIST`, `MAP`, `SET`, `QUEUE`, `STACK`, ...)
- .NET's generic arity suffix is removed, so `KeyValuePair<K, V>` is `Collections.KeyValuePair[K, V]`
- Enum member names are transformed to `UPPER_SNAKE_CASE`; enum type names are left unchanged, so `Text.StringSplitOptions.RemoveEmptyEntries` is `StringSplitOptions.REMOVE_EMPTY_ENTRIES`
- Method, property and field names are transformed to `snake_case`
- A name that collides with a ghūl keyword is left unchanged too. If the compiler would otherwise read such a name as the keyword, write a backtick in front of it, as in ``` `class ```. The backtick is not part of the name, and you don't need one after a `.`

## namespace and type name re-mapping
Some commonly used namespace and type names are re-mapped in line with ghūl conventions

### namespaces
- `System.Collections.Generic` is mapped to `Collections`
- `System.IO` is mapped to `IO`

### framework and collection types

| Original Type                                        | Mapped Type                         |
|------------------------------------------------------|-------------------------------------|
| `System.IDisposable`                                 | `Ghul.Disposable`                   |
| `System.Console`                                     | `IO.Std`                            |
| `System.Collections.IEnumerable`                     | `Collections.NonGenericIterable`    |
| `System.Collections.Generic.IReadOnlyCollection`     | `Collections.Bag`                   |
| `System.Collections.Generic.ICollection`             | `Collections.MutableBag`            |
| `System.Collections.IEnumerator`                     | `Collections.MoveNext`              |
| `System.Collections.Generic.IEnumerable`             | `Collections.Iterable`              |
| `System.Collections.Generic.IEnumerator`             | `Collections.Iterator`              |
| `System.Collections.Generic.IReadOnlyList`           | `Collections.List`                  |
| `System.Collections.Generic.IList`                   | `Collections.MutableList`           |
| `System.Collections.Generic.List`                    | `Collections.LIST`                  |
| `System.Collections.Generic.IReadOnlyDictionary`     | `Collections.Map`                   |
| `System.Collections.Generic.IDictionary`             | `Collections.MutableMap`            |
| `System.Collections.Generic.Dictionary`              | `Collections.MAP`                   |
| `System.Collections.Generic.IReadOnlySet`            | `Collections.Set`                   |
| `System.Collections.Generic.ISet`                    | `Collections.MutableSet`            |
| `System.Collections.Generic.HashSet`                 | `Collections.SET`                   |
| `System.Collections.Generic.IComparer`               | `Collections.Comparer`              |
| `System.Collections.Generic.IEqualityComparer`       | `Collections.EqualityComparer`      |
| `System.Collections.Generic.Comparer`                | `Collections.ComparerBase`          |
| `System.Collections.Generic.EqualityComparer`        | `Collections.EqualityComparerBase`  |
| `System.Collections.Generic.Stack`                   | `Collections.STACK`                 |
| `System.Collections.Generic.Queue`                   | `Collections.QUEUE`                 |
| `System.Collections.Generic.PriorityQueue`           | `Collections.PriorityQueue`         |
| `System.Collections.Generic.LinkedList`              | `Collections.LINKED_LIST`           |
| `System.Threading.Tasks.Task`                        | `Concurrency.Future`                      |
| `System.Threading.Tasks.Task<T>`                     | `Concurrency.Future[T]`                   |

### primitive types

The primitive types are declared in `Ghul.Intrinsics`, which every file can use without a `use`:

| Original Type     | Mapped Type          |
|-------------------|----------------------|
| `System.Void`     | `void`               |
| `System.Boolean`  | `bool`               |
| `System.Char`     | `char`               |
| `System.Byte`     | `ubyte`              |
| `System.SByte`    | `byte`               |
| `System.UInt16`   | `ushort`             |
| `System.Int16`    | `short`              |
| `System.UInt32`   | `uint`               |
| `System.Int32`    | `int`                |
| `System.UInt64`   | `ulong`              |
| `System.Int64`    | `long`               |
| `System.UIntPtr`  | `uword`              |
| `System.IntPtr`   | `word`               |
| `System.Single`   | `single`             |
| `System.Double`   | `double`             |
| `System.Decimal`  | `decimal`            |
| `System.Object`   | `object`             |
| `System.String`   | `string`             |
| `System.Numerics.BigInteger` | `bigint` |

## making your own types work with .NET

The mappings above apply when you use .NET types from ghūl. In the other direction, define the members below on a ghūl type so that .NET libraries treat it as a first-class value rather than as an opaque object. In each case ghūl already has the operator or member; what matters is which one .NET uses.

### equality

.NET collections compare values with `Equals` and `GetHashCode`. A `MAP` or a `SET` finds a key by its hash and then checks it with `Equals`; `contains` on a list checks each element with `Equals`. In ghūl, you define a type's equality with `=~` and its hash with `get_hash_code`. When a type defines both, the compiler synthesizes an `Equals` override that calls `=~`, so .NET collections compare the type the way ghūl code does:

<GhulExample name="dotnet-integration-4" />

Build the hash from the members `=~` compares. You can use `System.HashCode.combine` to do this.

When a type defines `=~` but not `get_hash_code`, the compiler reports an `equality-without-hash` warning and doesn't synthesize an `Equals` override. .NET collections then compare a class by reference and a struct member by member, regardless of its `=~`. The compiler does not synthesize the hash itself, because `=~` can ignore some members, and a hash of all of them would then disagree with it. The exception is a class marked [`@equality()`](/definitions.html) or a struct whose members are all public: there the compiler synthesizes both `=~` and a matching `get_hash_code`.

### ordering

Sorting, `Ghul.Comparable[T]`, and the relational operators all come from `<>`, a three-way ordering returning a negative, zero, or positive `int`. Define `<>` on a type, and you can use `<`, `<=`, `>` and `>=` on it, and .NET can sort it:

<GhulExample name="dotnet-integration-5" />

### conversions

You can call a .NET user-defined conversion operator (`op_Implicit` / `op_Explicit`) declared on either the source or the target type with `cast`:

<GhulExample name="dotnet-integration-8" />

`cast T(v)` calls the operator and lets it throw on failure. `cast T?(v)` never throws: a failed conversion becomes the absent value, and any other exception still propagates.

### disposal

If a type holds something that needs releasing, make it implement `Ghul.Disposable`, which is .NET's `IDisposable`, by defining `dispose`. Write `use` in front of an expression that creates one, and the value is disposed when the enclosing block ends, however the block is left:

<GhulExample name="dotnet-integration-6" />

If you write `use` in the header of a control construct, the value is disposed at a point that construct sets: in a `for` source, when the loop ends; in a `while` condition, at the end of each iteration; and in an `if`, `elif` or `case` header, after the whole `if` or `case`.

`use` returns the value it disposes, so you can write it wherever you could write the expression: an initializer, an argument, an operand. `let use x = E` is the older spelling of `let x = use E`.

`let use x = E in` disposes its local sooner: once the statement holding it has run, rather than when the block ends:

<GhulExample name="dotnet-integration-use-operator" />

### iteration

A type implementing `Collections.Iterable[T]` is a .NET `IEnumerable<T>`, so it works with `for`, with the sequence functions, and with any .NET API taking a sequence. To implement it, define an `iterator` property; a [generator](/async-and-generators.html#generators) is usually the shortest way to write one:

<GhulExample name="dotnet-integration-7" />

### a gotcha when reflecting over your types

An auto-property's backing field is named `$` followed by the property name, and reflection returns it alongside the property itself. If you tell a reflection-based serializer to include fields, it emits everything twice. With `System.Text.Json`, leave `include_fields` alone unless the type genuinely has fields to serialize.

## attributes

If a pragma's name isn't one of the compiler's own pragmas, it refers to a .NET attribute, and the compiler emits that attribute on the definition that follows the pragma: a type, a function or method, a field or property, or a single parameter. If a plain `Foo` doesn't exist, the compiler looks up `FooAttribute` for `@Foo(...)`, as C# does. The arguments can be positional, named (`name = value`), arrays, or `typeof`.

### deprecation

`Ghul.Obsolete` marks a declaration as deprecated. The compiler reports every use of the declaration as a `deprecated` warning, with the attribute's message when it has one:

<GhulExample name="dotnet-integration-deprecated" />

With `true` as its second argument, `@Ghul.Obsolete("removed", true)`, the compiler reports each use as an error instead. The compiler reads the attribute on a declaration from another assembly too, whichever language it was written in, and a call to a class's constructor counts as a use of the class. A use written inside a declaration that is itself deprecated is not reported, so one deprecated member can still call another. If a use is deliberate, silence the warning with `@suppress("deprecated")`, as with any other warning. In the editor, hover shows the message under the signature and completion marks the item as deprecated.

### method implementation flags

`Ghul.MethodImpl` tells the runtime how to treat the method it is written on. The compiler emits its options as the method's implementation flags rather than as an attribute, because the runtime reads the flags: `NO_INLINING` keeps the method out of the inliner, and `SYNCHRONIZED` takes a lock around it. You can read the flags back through reflection with `get_method_implementation_flags`:

<GhulExample name="dotnet-integration-method-impl" />

### struct layout

`System.Runtime.InteropServices.StructLayout` on a class or struct sets how its fields are laid out in memory, so that the type can match a native structure it represents. A struct is laid out sequentially, in the order its members are declared, unless you give it a different layout. With `EXPLICIT`, each field goes at the offset its `FieldOffset` gives, so two fields can share the same bytes. Every instance field of such a type needs a `FieldOffset`, so declare each one as a `field` rather than an auto-property. On a little-endian machine the low byte of a `ushort` comes first:

<GhulExample name="dotnet-integration-struct-layout" />

## ASP.NET Core

ASP.NET Core minimal APIs work from ghūl. ghūl doesn't expose extension methods as members, so write the fluent builder calls with the `|>` thread-first operator, which passes the left-hand side as the called method's first argument:

<GhulExample name="dotnet-integration-1" />

`app |> map_get(...)` calls the `MapGet` extension on `app`; the route handler is an anonymous function returning an `IResult`.

Controller-style APIs rely on attributes, which apply to classes and methods: `[ApiController]`, `[Route(...)]`, `[HttpGet(...)]` and so on. Write a parameter-binding attribute such as `[FromBody]` as a pragma on the parameter, as in `@Microsoft.AspNetCore.Mvc.FromBody() body: T`.

## Entity Framework Core

Entity Framework Core works from ghūl. A context extends `DbContext` and exposes each table as a `DbSet`; EF Core's conventions expect PascalCase names, so use `@IL.name` to map the ghūl members onto them:

<GhulExample name="dotnet-integration-2" />

The `Products` set and the entity's `Id` and `Name` are the names EF Core's model builder and SQL generation look for. For reads and writes, call the async methods directly with `await` - `save_changes_async` here.

`@IL.name("Name")` renames a function, method or property to the name given, in the compiled assembly, while ghūl code continues to use the declared name. On a property it also renames the accessors to `get_Name` and `set_Name`, and `@IL.name.read("...")` or `@IL.name.assign("...")` renames one accessor.

## mocking with NSubstitute

The .NET base libraries don't include a mocking framework; [NSubstitute](https://nsubstitute.github.io/) is the lowest-friction third-party option from ghūl. `Substitute.for` builds a stand-in for a trait, and you stub a call by applying the `Returns` extension with `|>`:

<GhulExample name="dotnet-integration-3" />

`for` is a reserved word, so the example escapes it with a backtick. Its argument is the substitute's constructor arguments as an `ARRAY[object]`; a trait doesn't take any, so pass an empty array. If you don't need a full framework, write your own implementation of the trait instead, which avoids the dependency.

