# WebAssembly

You can compile a ghūl program to WebAssembly as well as to .NET. The compiler writes a WasmGC module and a small JavaScript loader beside it. The program runs under [Node.js](https://nodejs.org) 22.19 or later on the 22 line, 24.15 or later on the 24 line, or 25 or later, or in a browser that supports WasmGC. Node 23 can't run it. You can build the same source for the [native target](/native) as well.

## installing

The `ghul`{:sh} command builds WebAssembly programs. You can install it without .NET, as a native executable. On Linux, x64 or arm64, and on macOS on Apple silicon:

```sh
curl -fsSL https://raw.githubusercontent.com/ghul-lang/ghul-cli/main/install.sh | sh
```

On Windows, x64 or arm64, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/ghul-lang/ghul-cli/main/install.ps1 | iex
```

If the [.NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) is installed, you can also install `ghul`{:sh} as the [`ghul.cli`{:text}](https://www.nuget.org/packages/ghul.cli) .NET tool. On any other machine, this is how you install it:

```sh
dotnet tool install -g ghul.cli
```

`ghul`{:sh} fetches its compiler the first time it builds, and `ghul install compiler`{:sh} fetches it ahead of time. `ghul`{:sh} always installs the newest release of each tool, and `ghul update`{:sh} brings `ghul`{:sh}, the compiler and Node.js up to date. To run the result, you need one of the Node.js releases above. `ghul install node`{:sh} fetches one, and `ghul run`{:sh} tells you when the Node.js it finds is older.

## hello world

A WebAssembly program is a project: a directory holding a `ghul-project.json`{:text} manifest, which lists the project's name, targets and sources. `ghul new`{:sh} creates one. On Linux, x64 or arm64, `ghul new`{:sh} lists the [native](/native) target first and WebAssembly second; elsewhere it lists WebAssembly first. To make a project for WebAssembly alone, use `--target wasm`{:sh}:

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

The manifest lists the library that the compiler compiles into a WebAssembly build, with a version range: `>=`{:text} is a floor that admits newer releases, `^1.0.0`{:text} stays within version 1, and a bare `1.0.0`{:text} is exactly that release. `ghul new`{:sh} writes the releases that were current when it ran, as floors.

`ghul run`{:sh} builds the project into `out/wasm/`{:text} and runs it:

```sh
ghul run      # runs out/wasm/hello.mjs under Node.js
```

On the first build, `ghul`{:sh} installs the compiler if it isn't already installed, and fetches the library. `ghul`{:sh} reuses them on later builds. In each file, import what you call with `use`{:text}, or start the file with `use default`{:text} to import `write_line`, the sequence functions, the collections and the maths functions.

`ghul build`{:sh} builds without running. The [ghul-cli README](https://github.com/ghul-lang/ghul-cli#projects) covers the manifest in full.

## differences from .NET

The compiler supports the whole language on WebAssembly except `decimal` and pointer types. If a closure captures a mutable local, you can't pass that local by `ref`, and if it is a struct, you can't call a method on it that can change it. [Available on .NET only](/dotnet-integration#available-on-net-only) lists the interpolation formats that WebAssembly and native programs can't use.

If you build with `--rtti`{:sh}, reflection supports a subset of .NET's. Without it, reflection throws `NotSupportedException`.

A WebAssembly program uses ghūl's own library, ghul-runtime, in place of .NET's, so it can use only the .NET APIs that ghul-runtime declares, and it runs on a single [thread](/threads). [Available on .NET only](/dotnet-integration#available-on-net-only) lists what a WebAssembly program can't use. The compiler compiles the ghūl libraries a project depends on into the program from source. Under Node, a program reads and writes the real file system. In a browser, a program can't reach a file system, so `File` and `Directory` work on an in-memory one, which starts empty. A program can call JavaScript only through `@extern`{:text} declarations. The script that loads the module passes an `externs`{:text} object to the loader's `run`{:text}, and the loader looks up each function the program declares in that object. If the script doesn't provide a function the program declares, the program fails to start.

An uncaught exception ends the program with `Unhandled exception.`, its type and its message. If you build with `--debug`, as in `ghul run --target wasm --debug`{:sh}, the report also lists the functions the exception was thrown through, innermost first, one per line. Without `--debug`, throwing is cheaper, and the report doesn't list any frames. If the error comes from the WebAssembly engine, such as dividing an integer by zero, the report lists the frames either way.

## the same program on .NET

You can build the program above for the .NET target without changing it, as an ordinary .NET executable, with the .NET SDK and a `.ghulproj`{:text} project rather than `ghul`{:sh}. The .NET base class library isn't available on WebAssembly. In its place, the compiler compiles one library into the module from source: [ghul-runtime](https://github.com/ghul-lang/ghul-runtime), which defines the members of the built-in types, declares the collections, and provides the sequence functions and the rest of `Ghul`{:text}. If a program calls .NET APIs directly, you can build it only for .NET, unless you restrict those calls to the .NET build.

Strings, numbers and dates behave as they do in a .NET program configured for invariant globalization: strings compare and sort by UTF-16 code unit, and numbers and dates format the same way whatever the culture of the machine. To get the same behavior in a .NET program, set `<InvariantGlobalization>true</InvariantGlobalization>` in its project.

## code for one target

Write `@IF.dotnet()` before a definition or a statement to keep it only in a .NET build, `@IF.wasm()` to keep it only in a `wasm` build, and `@IF.native()` to keep it only in a [native](/native) build. When the targets need different code, you can write a separate version for each:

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

`@IF.not.wasm()` keeps what it marks in every build except a `wasm` build. The compiler doesn't compile anything that a pragma leaves out of the build, so a `@IF.dotnet()` declaration can call a .NET API the `wasm` target doesn't have. To leave a whole file out of one target, mark its namespace.

The same pragma works with names of your own, which you turn on with the compiler's `--define <name>`{:sh} option. A name you don't turn on is off. The compiler always sets `dotnet`, `wasm` and `native` according to the target being built.

## errors

If a program calls a .NET API that the core library doesn't declare, the compiler reports it in the same way as any other missing name:

```text
main.ghul: 11,23..11,34: error: member 'Environment' not found in 'System'
```

If the WebAssembly target can't support something at all, such as a pointer type or an `IL.`{:text} pragma, the compiler reports it where it's written:

```text
main.ghul: 20,15..20,22: error: pointer types not supported on the 'wasm' target
main.ghul: 4,6..4,13: error: pragma 'IL.name' not supported on the 'wasm' target
```

If the target will support something but the compiler can't compile it yet, the compiler reports it at the function holding it:

```text
main.ghul: 3,1..3,6: error: code generation for a decimal literal is not supported on the wasm target
```
