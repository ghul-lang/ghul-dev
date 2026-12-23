# how programs run

ghūl is a managed language on every target: a garbage collector frees memory, the compiler and the runtime check types, and the same source compiles for .NET, WebAssembly and native code. The targets differ in who generates the machine code, which garbage collector runs, and how values are laid out in memory.

## from source to machine code

The compiler checks a program in the same way for every target. After that, what it writes depends on the target:

| Target | The compiler writes | Machine code is generated |
| --- | --- | --- |
| .NET | an assembly that contains .NET's intermediate language | while the program runs, by .NET's just-in-time (JIT) compiler |
| .NET with Native AOT | the same assembly | when you publish, by .NET's ahead-of-time compiler |
| WebAssembly | a WebAssembly module | by the JavaScript engine that loads the module, in the browser or in Node.js |
| native | a Linux executable | when you build, by LLVM or by ghūl's own code generator |

On .NET, the JIT compiler compiles a function when the program first calls it, and can compile it again with more optimization if the program calls it often. A WebAssembly engine makes similar choices of its own. A native executable is already machine code when it starts, so it doesn't spend time compiling.

Choose the target by what the program needs:

- **.NET** if you want to use .NET libraries or NuGet packages, or to run on Windows or macOS without a JavaScript engine. See [.NET integration](/dotnet-integration).
- **WebAssembly** if the program runs in a browser, or if you want one build that runs wherever Node.js does. See [WebAssembly](/webassembly).
- **native** if you want one file that starts quickly and doesn't need anything installed, or if you want to call C libraries. See [native executables](/native).

### two native code generators

LLVM is the default. To use ghūl's own generator, pass `--code-generator ghul`{:sh} to `ghul build`{:sh}, `ghul run`{:sh} or `ghul test`{:sh}, or write `"native": { "code-generator": "ghul" }`{:text} in `ghul-project.json`{:text}. Both use the same runtime library and the same garbage collector.

- **LLVM** optimizes more, so programs usually run faster. It builds for x64 and arm64, it can build object files that C programs link, and its backtraces give the file and line of each function. Choose it for a build you release.
- **ghūl's own generator** compiles faster, and programs built with it usually run slower: by about half as long again on average in our benchmarks, though it varies widely between programs. It builds executables for x64 Linux only, and its backtraces name each function without a file or line. Choose it if you build often and the program is fast enough.

### Native AOT

.NET can compile a ghūl assembly ahead of time through its usual [Native AOT](https://learn.microsoft.com/en-us/dotnet/core/deploying/native-aot/) route. Set `PublishAot`{:xml} in the `.ghulproj`{:text} file, then publish for one operating system and processor:

```xml
<PublishAot>true</PublishAot>
```

```sh
dotnet publish -c Release -r linux-x64
```

The result is a native executable that contains .NET's own libraries and garbage collector. .NET's limits on Native AOT apply: for example, a program can't load assemblies or generate code while it runs. .NET reports a trim warning for `ghul-runtime`{:text}, because parts of it use reflection, so test the published executable as well as the ordinary build.

## values and references

Every type is a reference type or a value type, and that decides what assignment does:

- **Classes, unions, arrays, strings, collections and function values are reference types.** A variable holds a reference to an object on the heap. Assigning it copies the reference, so both variables refer to one object.
- **Structs, tuples, enums, numbers, `bool` and `char` are value types.** A variable holds the value. Assigning it copies the value, so a change to one copy doesn't affect the other.

You pass an argument in the same way that you assign a variable: the function gets a copy of the struct, or a copy of the reference to the object.

<GhulExample name="how-programs-run-copies" />

Copying a struct copies its members, but not the objects they refer to. If a struct has a `LIST` member, both copies refer to the same list.

A union variant is always an object on the heap, even if it holds one number. A unit variant, which doesn't have any fields, is one shared object.

### passing a variable by reference

If a parameter's type is `T ref`, the function gets the variable itself, and can read and change it with a postfix `!`. The caller writes `ref` after the argument:

<GhulExample name="how-programs-run-ref" />

### structs inside objects

A class member declared `field` is storage inside the object, so you can change a struct there in place. A member without `field` is a property. Reading a property returns a copy of the struct, so a method that changes the struct changes the copy:

<GhulExample name="how-programs-run-field" />

If you assign to a member of such a copy directly, as in `sprite.target.x = 5`, the compiler reports an error, because the assignment wouldn't have any effect. It doesn't report an error for the method call.

The elements of a list, a `VECTOR` or an array work like properties: reading one returns a copy. To change a struct in a collection, change a copy and store it back:

<GhulExample name="how-programs-run-elements" />

### boxing

When you convert a value type to `object` or to a trait, the compiler copies the value into a new object on the heap, called a box. The variable then holds a reference to the box. Changes made through the trait change the box, and the original value stays as it was:

<GhulExample name="how-programs-run-boxing" />

Casting back to the struct type copies the value out of the box again. Generic code doesn't box: a `LIST[int]` holds `int`s, not objects.

### optionals

An optional of a reference type, such as `string?`, is a reference that can be null. An optional of a value type, such as `int?`, is a value type too: it holds the value and whether it is present, so assigning it copies both. See [optional types](/optional-types).

### captured variables

A function literal is an object that holds the variables it captures. It holds a copy of an immutable `let` variable. For a `let mut` variable that the code reassigns, the compiler moves the variable into an object on the heap, which the function literal and the code around it share. So each can read what the other assigns. See [capturing and closure](/expressions#capturing-and-closure).

### where values are stored

These rules are the same on every target, but the memory layout isn't:

- **On .NET and native**, a struct is stored in place: in the local variable, in the object that has it as a member, or in the array. An array of a million two-number structs is one block of memory. An array of a million class instances is a block of references and a million objects.
- **On WebAssembly**, every struct is an object on the heap. Assigning a struct that can change makes a new object. If a struct can't change after it is constructed, the copies share one object, and you can't tell the difference. An array of structs is an array of references. So structs don't save memory on WebAssembly as they do on the other targets.

## garbage collection

You don't free objects. A garbage collector frees them after the program can no longer reach them:

| Target | Collector |
| --- | --- |
| .NET, including Native AOT | .NET's own |
| WebAssembly | the JavaScript engine's |
| native | the [Boehm collector](https://www.hboehm.info/gc/), linked into the executable |

The Boehm collector is conservative: it treats any value on a stack that looks like the address of an object as a reference to it. So a native program can occasionally keep an object that it can't reach.

You can rely on an object staying alive for as long as the program can reach it. Don't rely on when the collector frees an object, or on whether it frees it before the program ends.

### releasing files and connections

Memory is the only thing the collector is responsible for. To release anything else, such as a file, a connection or a lock, implement `Ghul.Disposable` and write `use` where you create the object. The compiler calls `dispose` at the end of the scope, in reverse order, whether the scope ends normally or an exception leaves it:

<GhulExample name="how-programs-run-use" />

A finalizer is a method that the collector calls before it frees an object. On .NET, a method named `finalize` that doesn't have any arguments is a finalizer, as it is in any .NET class. A WebAssembly or native program never calls it, and .NET doesn't call it for an object that is still there when the program ends, so don't rely on one to release anything.

On .NET and native, the library's own file objects have a finalizer, which closes a file that you forgot to close at some later time. On WebAssembly they don't, so the file stays open until the program ends. If you write `use`, the file is closed at the end of the scope on every target.

## libraries

A ghūl library is usually distributed as source, in a Git repository. The compiler compiles it with your program, so one library can work on every target, and a native or WebAssembly build contains only the parts that the program uses.

List a library under `dependencies`{:text} in `ghul-project.json`{:text}. `ghul`{:sh} can compile a source library into a program for any target, as long as the library's own `ghul-project.json`{:text} lists that target. Some libraries don't support every target: a library that calls C functions, for example, can't list a target that doesn't have them.

ghūl's own runtime library, `ghul-runtime`{:text}, is also compiled in from source for WebAssembly and native. A .NET build refers to it as an assembly, the [`ghul.runtime`{:text}](https://www.nuget.org/packages/ghul.runtime) package, and takes strings, collections and the rest of the core library from .NET. To use other .NET assemblies or NuGet packages, build with a [`.ghulproj`{:text} project](/dotnet-integration#projects).

## what the `ghul` command does

`ghul`{:sh} fetches what a build needs, runs the compiler, and runs the result.

**For a script**, `ghul hello.ghul`{:sh} compiles the file the first time and keeps the result under `~/.cache/ghul-cli/scripts`{:text}. After that, it runs the saved result until you change the script or fetch newer tools with `ghul update`{:sh}. A script doesn't list dependencies: it can use ghūl's runtime library, but not other source libraries. See [running a script](/scripts-and-repl#running-a-script).

**For a project**, `ghul-project.json`{:text} lists the targets, the source files and the dependencies:

1. `ghul`{:sh} chooses the target: the one you name with `--target`{:sh}, or else the first one in the list that your machine can build.
2. It finds each dependency under `~/.cache/ghul-cli`{:text}, which all your projects share, and fetches any that are missing. A version such as `>=1.2.0`{:text} means the newest release already on the machine, so two machines can use different releases. Write an exact version if you want the same one everywhere.
3. It compiles the program into `out/`{:text}, in a separate directory for each target.

`ghul run`{:sh} skips the build if the sources, the manifest and the tools haven't changed. `ghul`{:sh} uses the network only to fetch something that is missing, or when you run `ghul update`{:sh}. The [ghul-cli documentation](https://github.com/ghul-lang/ghul-cli/blob/main/docs/projects.md) describes every setting.

## what is checked, and what isn't

ghūl tries to stop you accidentally shooting yourself in the foot. If you cast your foot to a pointer, you're free to blow your own toes off.

### checked on every target

An operation that can't succeed throws an exception that you can catch. Arithmetic on integers wraps instead:

<GhulExample name="how-programs-run-checks" />

- **Indexes.** An index outside an array, a list or a `VECTOR` throws. An index outside a string throws on .NET and native, but [on WebAssembly it ends the program](https://github.com/ghul-lang/ghul/issues/4582).
- **Null.** The compiler reports an error if you use an optional value without checking that it is present. If a null does reach a variable that isn't optional, using it throws `NullReferenceException`.
- **Integer arithmetic.** Dividing by zero throws. A result that is too large wraps around.
- **Numeric conversions.** Converting to a smaller integer type keeps the low bits. Converting a floating point number to `int` or `long` drops the fraction. A number that is out of range gives the type's smallest or largest value, and a NaN gives 0.
- **Casts.** A failed cast to a class or a trait throws `InvalidCastException`. A failed cast from `object` to a value type, such as `cast int(x)`, throws on native, but [gives the type's default value on .NET and WebAssembly](https://github.com/ghul-lang/ghul/issues/4583). To handle a failed cast yourself, write `cast int?(x)` or `if let`.
- **Memory.** Local variables, fields and array elements never hold leftover memory. One that hasn't been assigned holds zero, `false` or null.

### not checked

- **Fields that aren't assigned yet.** If a constructor calls a method, or passes `self` to other code, before it has assigned every field, that code can read a null from a field whose type isn't optional.
- **`pure` and `stable`.** When you declare a function `pure` or a property `stable`, the compiler relies on it to keep a [narrowed type](/type-narrowing), and doesn't check that it's true. The library also assumes that calling members such as `to_string` and `get_hash_code` doesn't change anything, so don't assign to a field in your own version of one. If one of these is wrong, the program can treat an object as a type it isn't. The result depends on the target: an exception, a crash, or a wrong value without any error.
- **Threads.** If two threads use the same variable, and at least one changes it, updates can be lost. A thread can also read a struct or an optional while another thread is halfway through writing it, and get part of the old value and part of the new one. A narrowed type doesn't protect you if another thread changes the value between the check and the use. Guard shared data with a mutex or an atomic: see [sharing state](/threads#sharing-state).
- **Stack overflow.** If a function calls itself too deeply, the program ends. You can't catch it on any target.
- **Pointers and C functions.** On .NET and native, the compiler and the runtime don't check that a pointer is valid, or that a C function's declaration matches the C code. A mistake can crash the program or change memory that belongs to something else. The compiler reports an `unsafe-pointer` warning each time you make a pointer with a cast or use one. WebAssembly doesn't have pointers. See [calling C libraries](/calling-c).

### not a sandbox

These checks catch mistakes. They don't protect you from a program that you don't trust. A ghūl program can do anything that your user account can: read and delete files, open connections and start other programs. On .NET and native, it can also use pointers to get around every check on this page. If you need to run code that you don't trust, run it somewhere that limits what it can do, such as a container, a virtual machine or a browser.
