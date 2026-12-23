# native executables

You can compile a ghūl program to a native executable for Linux on x64 or arm64, as well as to .NET and WebAssembly. The compiler writes an LLVM module and links it into a single statically linked file, which runs on its own.

## installing

The `ghul`{:sh} command builds native programs. On Linux, x64 or arm64, you can install it without .NET:

```sh
curl -fsSL https://raw.githubusercontent.com/ghul-lang/ghul-cli/main/install.sh | sh
```

If the [.NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) is installed, you can also install `ghul`{:sh} as the [`ghul.cli`{:text}](https://www.nuget.org/packages/ghul.cli) .NET tool. The native target is released for Linux only, so you can't build native programs on macOS or Windows.

On the first native build, `ghul`{:sh} fetches the compiler and `ghul-llvm`{:text} into `~/.cache/ghul-cli`{:text}. `ghul-llvm`{:text} contains the linker and the runtime library that native programs are linked against. `ghul install llvm`{:sh} fetches `ghul-llvm`{:text} ahead of time, and `ghul update`{:sh} keeps the tools at their newest releases. In versions of `ghul`{:sh} before 13, the native target is called `llvm`{:text}. On x64 the executables need an x86-64-v3 processor (AVX2 and BMI2, from about 2013 on).

## hello world

On Linux, x64 or arm64, `ghul new`{:sh} creates a project that builds for the native target:

```sh
ghul new hello
cd hello
```

The new directory holds a `ghul-project.json`{:text} manifest, which lists the `native`{:text} and `wasm`{:text} targets, native first, and declares ghul-runtime. It also holds a `.gitignore`{:text} for the build output in `out/`{:text}, and the program, as `src/main.ghul`{:text}:

```ghul
use IO.Std.write_line

entry() is
    write_line("hello")
si
```

`ghul run`{:sh} builds for the first target listed, into `out/native/`{:text}, and runs the executable it built:

```sh
ghul run
```

`ghul build`{:sh} builds without running, and `out/native/hello`{:text} is then an ordinary executable that you can copy to another Linux machine of the same architecture and run there. To build for another target listed in the manifest, name it with `--target`{:sh}: `ghul run --target wasm`{:sh} builds and runs the same program as WebAssembly. `ghul new hello --target native`{:sh} makes a project that lists only the native target.

## the REPL

`ghul repl --target native`{:sh} starts an interactive session that compiles each cell to native code and runs it in a process that keeps every earlier cell loaded. The session keeps its state after each of the last 20 cells, so when a cell crashes, or you press Ctrl-C while it runs, the session goes back to how it was before that cell. `:replay`{:text} runs cells again from an earlier state. Completion and hover work as they do in the .NET session. See [the REPL](/scripts-and-repl#the-repl) for the commands, and [going back](/scripts-and-repl#going-back-in-the-native-session) for what the session can and can't undo.

```sh
ghul repl --target native
```

## calling C

To declare a C function, write `@extern("libc", "abs")`{:text} before a function without a body. The ghūl signature is the whole declaration, and the program is linked with the C function. You can link a native program statically against a C library built for musl, or dynamically against the system's shared libraries. [Calling C libraries](/calling-c) describes declaring C functions, strings, out-parameters, buffers, C structs, memory C keeps, callbacks, and linking.

A C program can also call ghūl functions. [Calling ghūl from C](/calling-ghul-from-c) describes building a ghūl project as an object file that a C or C++ program links.

## debugging

If a program ends with an unhandled exception, it writes the exception and a backtrace to standard error:

```plaintext
Unhandled exception. Ghul.ArgumentOutOfRangeException: index
   at Collections.LIST.get_Item[int] in ghul-runtime/ghul-core/src/list.ghul:line 76
   at outer in src/main.ghul:line 9
```

Each line gives a function, and the file and line it had reached. The names of your own files are relative to the project's directory, so the program doesn't contain paths from the machine that you built it on.

`--debug`{:sh} builds with debug information, into `out/native-debug/`{:text} beside the ordinary build:

```sh
ghul build --debug
```

A debug build is unoptimized and records variables as well as lines, so a debugger can show both. It also contains the full path of each source file, because a debugger uses the path to find the source. `objdump`{:sh} shows the source beside the machine code, and `gdb`{:sh} steps through it:

```sh
objdump -d -S out/native-debug/hello
gdb out/native-debug/hello
```

`--optimise <0-3>`{:sh} sets the optimization level, which is otherwise 2, or 0 for a debug build. `ghul`{:sh} puts a build at another level in a separate directory, such as `out/native-O3/`{:text}, or `out/native-debug-O2/`{:text} for an optimized build with debug information. You can set a default level in the manifest's `options`{:text}, as `"optimise": 3`{:text}.

## the experimental garbage collector

A native program uses the Boehm collector by default. You can build it with a collector written in ghūl instead. This collector is experimental. It is part of ghul-runtime and is compiled with your program. To turn it on, set `collector` in the `native` section of `ghul-project.json`{:text}:

```json
"native": { "collector": "ghul" }
```

You need `ghul`{:sh} 13.4 or later, and compiler 97.14 or later. To go back to the default collector, remove the setting or set it to `default`.

The collector has these limits:

- The program runs on one thread. Starting a thread throws `NotSupportedException`. If C code calls the program from a second thread, the program reports the error and ends.
- You can only build a statically linked executable with it. `ghul`{:sh} reports an error if you combine it with `"link-mode": "dynamic"`{:text}, an object file for a C program, or `--code-generator ghul`{:sh}. The REPL always uses the default collector.
- The build can fail on some functions, such as one that uses values of a union like `Result`. The error names the function and says that the collector can't follow a reference in it. Rewrite the function, or build with the default collector.
- If the only reference to an object is an address that you keep as a number, in another object or in a global, the collector frees the object. Keep a reference to the object as well.

To test a program with it, set `COLLECT_EVERY`{:sh} when you run the program. With `COLLECT_EVERY=100`{:sh}, the program collects at every hundredth allocation and overwrites each object it frees, so a mistake shows up soon after it happens:

```sh
COLLECT_EVERY=100 ghul run
```

See [garbage collection](/how-programs-run#garbage-collection) for a comparison of the default collectors of the three targets.

## differences from .NET

The compiler supports the whole language on the native target except `decimal`.

A native program fails the way a .NET one does: reading through a null reference throws `NullReferenceException`, a failed cast to a class or a trait throws `InvalidCastException`, an array index out of range throws `IndexOutOfRangeException`, and an integer division by zero throws `DivideByZeroException`, each of which a `try` can catch.

Strings, numbers and dates behave as they do in a .NET program configured for invariant globalization: strings compare and sort by UTF-16 code unit, and numbers and dates format the same way whatever the culture of the machine. To get the same behavior in a .NET program, set `<InvariantGlobalization>true</InvariantGlobalization>` in its project.

A native program uses ghūl's own library, ghul-runtime, in place of .NET's, so it can use only the .NET APIs that ghul-runtime declares, and a native build can't reference a .NET assembly or a NuGet package. [Available on .NET only](/dotnet-integration#available-on-net-only) lists what a native program can't use. The compiler compiles the ghūl libraries a project depends on into the program from source, and you call C libraries with `@extern`{:text}.

If you build with `--rtti`{:sh}, reflection supports a subset of .NET's. Without it, reflection throws `NotSupportedException`.

## code for one target

Write `@IF.native()` before a definition or a statement to keep it only in a native build, and `@IF.source_core()` to keep it in both a native and a WebAssembly build. These are the two targets whose core library is compiled from source rather than taken from .NET:

```ghul
use IO.Std.write_line

entry() is
    write_line(target_name())
si

@IF.dotnet()
target_name() -> string => "dotnet"

@IF.native()
target_name() -> string => "native"
```

[Code for one target](/webassembly#code-for-one-target) on the WebAssembly page describes the pragma in full.

## errors

If a program calls a .NET API that the core library doesn't declare, the compiler reports it in the same way as any other missing name. If the native target will support something but the compiler can't compile it yet, the compiler reports it at the function that contains it, but only in code the program reaches:

```text
main.ghul: 3,1..3,6: error: code generation for a decimal literal is not supported on the native target
```

LLVM reserves names starting `llvm.`, so the compiler reports a namespace named `llvm` at the root of a program as an error. To use the name, nest it inside another namespace, as `Outer.llvm`.
