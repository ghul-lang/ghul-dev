# WebAssembly

A ghūl program can be compiled to WebAssembly as well as to .NET. The compiler writes a WasmGC module and a small JavaScript loader beside it. The program runs under [Node.js](https://nodejs.org) 22.19 or later on the 22 line, 24.15 or later on the 24 line, or 25 or later, or in a browser that supports WasmGC. Node 23 can't run it. The same source builds for the [native target](/native) as well.

::: warning work in progress
The WebAssembly target doesn't yet compile the whole language, and it has ghūl's own library in place of .NET's. [What works today](#what-works-today) lists what is missing. The [WebAssembly epic](https://github.com/ghul-lang/ghul/issues/3177) tracks it.
:::

## installing

The `ghul`{:sh} command builds WebAssembly programs. On Linux, x64 or arm64, it installs without .NET:

```sh
curl -fsSL https://raw.githubusercontent.com/ghul-lang/ghul-cli/main/install.sh | sh
```

Where the [.NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) is installed, `ghul`{:sh} is also available as the [`ghul.cli`{:text}](https://www.nuget.org/packages/ghul.cli) .NET tool, which is the install route on macOS and Windows:

```sh
dotnet tool install -g ghul.cli
```

`ghul`{:sh} fetches its compiler the first time it builds, and `ghul install compiler`{:sh} fetches it ahead of time. Tools are always the newest release: `ghul update`{:sh} brings `ghul`{:sh}, the compiler and Node.js up to date. Running the result needs one of the Node.js releases above. `ghul install node`{:sh} fetches one, and `ghul run`{:sh} says so when the Node.js it finds is older.

## hello world

A WebAssembly program is a project: a directory holding a `ghul-project.json`{:text} manifest that names the project, its targets and its sources. `ghul new`{:sh} creates one. On Linux, x64 or arm64, a new project lists the [native](/native) target first and WebAssembly second, and elsewhere WebAssembly first, so `--target wasm`{:sh} makes a project for WebAssembly alone:

```sh
ghul new hello --target wasm
cd hello
```

The new directory holds the manifest:

```json
{
    "name": "hello",
    "kind": "program",
    "targets": ["wasm"],
    "sources": ["src/**/*.ghul"],
    "requires": { "compiler": ">=89.2.2" },
    "dependencies": { "ghul-runtime": { "version": ">=56.2.0" } },
    "test": {
        "sources": ["tests/**/*.ghul"],
        "dependencies": { "ghul-testing": { "git": "https://github.com/ghul-lang/ghul-testing", "version": ">=0.4.2" } }
    }
}
```

a `.gitignore`{:text} for the build output in `out/`{:text}, a test in `tests/`{:text} that `ghul test`{:sh} builds and runs, and the program, as `src/main.ghul`{:text}:

```ghul
use IO.Std.write_line

entry() is
    write_line("hello")
si
```

The manifest declares the library a WebAssembly build compiles in. It takes a version range: `>=`{:text} is a floor that admits newer releases, `^1.0.0`{:text} stays within version 1, and a bare `1.0.0`{:text} is exactly that release. `ghul new`{:sh} writes the releases in use when it ran as floors.

`ghul run`{:sh} builds the project into `out/wasm/`{:text} and runs it:

```sh
ghul run      # runs out/wasm/hello.mjs under Node.js
```

The first build installs the compiler if there isn't one, and fetches the library. Later builds reuse it. Each file in a project imports what it calls with `use`{:text}, or starts with `use default`{:text} for `write_line`, the pipes, the collections and the maths functions.

`ghul build`{:sh} builds without running. The [ghul-cli README](https://github.com/ghul-lang/ghul-cli#projects) covers the manifest in full.

## what works today

With the latest compiler, a WebAssembly build compiles classes, structs, traits and unions, with virtual and trait calls, `case` over a union, generics, arrays, tuples, function values and closures, strings and string interpolation with alignment and formats, `bigint`, the scalar conversions such as `double(n)`, list comprehensions, slicing, `throw`, `try`, `catch` and `finally`, generators, asynchronous functions and `await`, reading standard input, and `for` loops over ranges.

Not yet:

- `decimal`
- an interpolated number formatted other than by the standard formats `D`, `E`, `F`, `G`, `N`, `R` and `X` or a custom pattern of `0`, `#`, `.` and `,`, and an interpolated enum given any format
- reflection beyond a subset: a program that reflects on its types is built with `--rtti`{:sh}, and without it reflection throws `NotSupportedException`

A WebAssembly program uses ghūl's own library, and the .NET libraries aren't available: there are no regular expressions, HTTP, sockets or culture-aware formatting, and a program can't call a library that already exists. A program run by Node reads and writes the real file system. In a browser there is no file system to reach, so `File` and `Directory` work on one held in memory, which starts empty. A program can call JavaScript only through `@extern`{:text}: each function it declares is looked up in the `externs`{:text} object the script that loads the module passes to the loader's `run`{:text}, and a program that declares one the script doesn't supply fails to start.

The [WebAssembly epic](https://github.com/ghul-lang/ghul/issues/3177) tracks what is still to come. Run `ghul update`{:sh} to pick up each release as it adds to the list.

An exception nothing catches ends the program with `Unhandled exception.`, its type and its message. A build with `--debug` also lists the functions the exception was thrown through, innermost first, one per line: `ghul run --target wasm --debug`{:sh}. A build without `--debug` throws more cheaply, and its report lists no frames. An error the WebAssembly engine raises itself, such as dividing an integer by zero, lists its frames either way.

## the same program on .NET

The program above is ordinary ghūl, and the .NET target builds it into an ordinary .NET executable, with the .NET SDK and a `.ghulproj`{:text} project rather than `ghul`{:sh}. WebAssembly has no .NET base class library. One library compiled into the module from source takes its place: [ghul-runtime](https://github.com/ghul-lang/ghul-runtime), which gives the built-in types their members, declares the collections, and supplies the pipes and the rest of `Ghul`{:text}. A program that calls .NET APIs directly builds only for .NET, unless it keeps those calls to the .NET build.

Strings, numbers and dates behave as they do in a .NET program configured for invariant globalization: strings compare and sort by UTF-16 code unit, and numbers and dates format the same way whatever the culture of the machine. A .NET program gets the same behavior by setting `<InvariantGlobalization>true</InvariantGlobalization>` in its project.

## code for one target

`@IF.dotnet()` written before a definition or a statement keeps it only in a .NET build, `@IF.wasm()` keeps it only in a `wasm` build, and `@IF.llvm()` keeps it only in a [native](/native) build. That gives each target a version of its own where they need to differ:

```ghul
use IO.Std.write_line

entry() is
    write_line(target_name())

    @IF.wasm()
    write_line("a statement kept only for wasm")
si

@IF.dotnet()
target_name() -> string => "dotnet"

@IF.wasm()
target_name() -> string => "wasm"
```

`@IF.not.wasm()` keeps what it marks everywhere except a `wasm` build. Whatever a build leaves out is never compiled, so a `@IF.dotnet()` declaration can call a .NET API the `wasm` target doesn't have. To leave a whole file out of one target, mark its namespace.

The same pragma works with names of your own, which the compiler's `--define <name>`{:sh} option turns on. A name nothing turns on is off, and `dotnet`, `wasm` and `llvm` are always decided by the target being built.

## errors

A call to a .NET API that the core library doesn't declare is reported the way any other missing name is:

```text
main.ghul: 11,23..11,34: error: member 'Environment' not found in 'System'
```

Something the WebAssembly target can't support at all is reported where it's written, such as a pointer type or an `IL.`{:text} pragma:

```text
main.ghul: 20,15..20,22: error: pointer types not supported on the 'wasm' target
main.ghul: 4,6..4,13: error: pragma 'IL.name' not supported on the 'wasm' target
```

Something the target will support but can't compile yet is reported at the function holding it:

```text
main.ghul: 3,1..3,6: error: code generation for a decimal literal is not supported on the wasm target
```
