# overview

ghūl (pronounced 'ghoul') is a statically typed programming language with three targets: .NET, [WebAssembly](/webassembly) and [native executables](/native) through LLVM. The [compiler](https://github.com/ghul-lang/ghul) is about 200,000 lines of ghūl, compiles itself, and runs on all three targets.

Every example on this site is a whole program. Press **edit & run**, change it, and run it in your browser.

<GhulExampleSwitcher
  names="fractal-tree,optionals-narrowing,expression-functional,fibonacci-generators,word-frequency"
  labels="drawing: a fractal tree,optionals: `T?` + narrowing,expression trees: union + pattern matching,fibonacci: generators + pipelines,word frequency: maps + pipelines"
/>

## choosing a target

The .NET target is the broadest. A ghūl project is an ordinary .NET SDK project, ghūl code can use any .NET library and NuGet package, and other .NET languages can call it.

The `ghul`{:sh} command builds all three targets, and doesn't need .NET for WebAssembly and native programs. It installs without .NET on Linux, x64 and arm64. A WebAssembly program runs under Node.js, or in a browser that supports WasmGC, which is how the examples on this site run. A native program is a single statically linked executable for Linux on x64 or arm64.

| | .NET | WebAssembly | native |
| --- | --- | --- | --- |
| build with | `dotnet build`{:sh} or `ghul build`{:sh} | `ghul build`{:sh} | `ghul build`{:sh} |
| runs on | the .NET 10 runtime | Node.js, or a browser | Linux x64 and arm64 |
| libraries | all of .NET and NuGet | ghūl's own library | ghūl's own library |
| calls into | any .NET API | functions the loading script supplies, with `@extern`{:text} | C, with `@extern`{:text} |

WebAssembly and native programs use ghūl's own library, [ghul-runtime](https://github.com/ghul-lang/ghul-runtime), about 47,000 lines of ghūl, in place of .NET's. It builds the compiler and runs nearly all the [Rosetta Code](/rosetta/) solutions on this site. It has no HTTP, XML or culture-aware formatting, and neither target compiles `decimal`{:text}. A native program calls C, and a WebAssembly program calls JavaScript, through `@extern`{:text} declarations; the JavaScript functions available are the ones the script that loads the program supplies. [WebAssembly](/webassembly) and [native executables](/native) list how each target differs from .NET, and [.NET integration](/dotnet-integration#available-on-net-only) lists what only .NET provides.

## where to go next

- [Rosetta Code](/rosetta/) - about 1,700 tasks solved in ghūl, from one-liners to graphics and games, searchable and nearly all runnable here. The page opens on one picked at random.
- [the tour](/expression-oriented-programming) - the language a topic at a time, every example editable.
- [the online REPL](https://ghul.dev/repl/) - type ghūl a submission at a time and see each result, in your browser.
- [scripts, the REPL and notebooks](/scripts-and-repl) - run a `.ghul`{:text} file directly, or type ghūl into an interactive session or a notebook. No project needed.
- [the source](https://github.com/ghul-lang) - real ghūl to read: the compiler, the runtime libraries, and the tools and smaller libraries around them, about twenty repositories.
- [getting started](/getting-started) - ghūl on your own machine, with the .NET SDK or with the `ghul`{:sh} command alone.

The language is under active development: whatever the compiler accepts is the definitive reference.
