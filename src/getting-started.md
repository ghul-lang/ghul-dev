# getting started

You can write ghūl on your own machine, in the browser, or in a GitHub Codespace. To work on your own machine, install the `ghul`{:sh} command.

## install

On Linux (x64 or arm64) or macOS (Apple silicon), run this command in a terminal:

```sh
curl -fsSL https://raw.githubusercontent.com/ghul-lang/ghul-cli/main/install.sh | sh
```

On Windows (x64 or arm64), run this command in PowerShell:

```powershell
irm https://raw.githubusercontent.com/ghul-lang/ghul-cli/main/install.ps1 | iex
```

If you have the .NET 10 SDK, you can install `ghul`{:sh} as a .NET tool instead. This works on any machine .NET runs on, including an Intel Mac:

```sh
dotnet tool install -g ghul.cli
```

### your first program

When `ghul`{:sh} is installed, create a project called `hello`{:text}. This command makes a new directory with a small program in it:

```sh
ghul new hello
```

Change into the new directory:

```sh
cd hello
```

Build the program and run it. It prints `hello`{:text}:

```sh
ghul run
```

[with the ghul command](#with-the-ghul-command) says what the first build fetches, and which target the project builds for.

## in the browser

The [ghūl playground](https://ghul.dev/playground/) compiles and runs ghūl in your browser, with live errors, completion and hover as you type. You don't need to install anything. It is what runs the editable examples on this site, and its own menu offers complete programs to start from.

The [online REPL](https://ghul.dev/repl/) runs ghūl a submission at a time instead: each one runs as soon as it is complete, and what it defines stays available to the next.

## in a Codespace

The [ghūl scratchpad](https://github.com/ghul-lang/ghul-scratchpad) is a minimal one-file project: open it in a GitHub Codespace and it arrives with the .NET SDK, the compiler and the language extension ready to go. Paste any example from this site into `main.ghul`{:text} and `dotnet run`{:sh}. This needs only a GitHub account.

The [examples repository](https://github.com/ghul-lang/ghul-examples) works the same way, with fuller, runnable examples organized by topic.

Both repositories are configured as [dev containers](https://containers.dev), so the same ready-made environment also opens in VS Code with the Dev Containers extension, or in any other tool that supports them.

## which target a program needs

Where a program has to run, and what it has to use, determine its target:

| the program has to | target | command |
| --- | --- | --- |
| run on Linux, x64 or arm64, as one executable with nothing else installed | [native](/native) | `ghul build`{:sh} |
| run in a browser, or under Node.js | [WebAssembly](/webassembly) | `ghul build`{:sh} |
| run on macOS or Windows | .NET, or WebAssembly under Node.js | `dotnet build`{:sh} or `ghul build`{:sh} |
| use .NET libraries or NuGet packages, or be a library that C# and other .NET languages can call | [.NET](/dotnet-integration) | `dotnet build`{:sh} or `ghul build`{:sh} |

A program that has to run in more than one of these places can be built for each of them. A project the `ghul`{:sh} command builds lists its targets, and `ghul run --target wasm`{:sh} builds and runs the same program for another one.

The native and WebAssembly targets use ghūl's own library, [ghul-runtime](https://github.com/ghul-lang/ghul-runtime), about 47,000 lines of ghūl, in place of .NET's. It builds the compiler and runs nearly all the [Rosetta Code](/rosetta/) solutions on this site. It has no HTTP, XML or culture-aware formatting, and neither target compiles `decimal`{:text}. A native program calls C, and a WebAssembly program calls JavaScript, through `@extern`{:text} declarations; the JavaScript functions available are the ones the script that loads the program supplies. [WebAssembly](/webassembly#differences-from-net) and [native executables](/native#differences-from-net) list how each target differs from .NET, and [.NET integration](/dotnet-integration#available-on-net-only) lists what only .NET provides.

## on your own machine

There are two ways to work locally. The `ghul`{:sh} command builds for all three targets, and doesn't need .NET for WebAssembly and native executables. The .NET SDK builds `.ghulproj`{:text} projects, which can use NuGet packages and other .NET projects.

### with the ghul command

[install](#install) gives the command that installs `ghul`{:sh} on each platform, and the commands that create and run a first project.

On Linux the project builds a [native executable](/native), and its first build fetches the compiler, ghūl's libraries and the native linker. On macOS and Windows it builds a [WebAssembly](/webassembly) program, and its first build fetches the compiler, ghūl's libraries and a Node.js to run the program if the machine has none. `ghul new --target wasm`{:sh} makes a WebAssembly project on Linux too. Where .NET is installed, `ghul new --target dotnet`{:sh} makes one that builds a .NET program. On any other machine, an Intel Mac among them, you can install `ghul`{:sh} as a .NET tool, as the [next section](#with-the-net-sdk) shows.

### with the .NET SDK

Install the [.NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) and an editor, and get some ghūl code to start from: clone the scratchpad or the examples repository above, or start a project of your own from the [repository template](https://github.com/ghul-lang/ghul-repository-template). The compiler is pinned in each repository as a local .NET tool, so it arrives with the code: `dotnet tool restore`{:sh} fetches it. A ghūl project is a `.ghulproj`{:text} file built with `dotnet build`{:sh}.

With the SDK, the `ghul`{:sh} command installs as a .NET tool instead. It runs a single `.ghul`{:text} file directly, or starts an interactive session, as [scripts, the REPL and notebooks](/scripts-and-repl) describes:

```sh
dotnet tool install -g ghul.cli
ghul repl
```

[Visual Studio Code](https://code.visualstudio.com) with the [ghūl language extension](https://marketplace.visualstudio.com/items?itemName=degory.ghul) gives you errors and warnings as you type, completion, hover, go to definition, rename and formatting. Any editor that can install VS Code extensions gets the same support; other editors can drive the underlying language server directly - see [other editors](/tooling.html#other-editors) on the tooling page.

::: info the first few seconds
When you first open a project you'll see "loading" on hover and completion, and the ghūl icon in the status bar shows what's happening: the extension restores the project's NuGet packages, builds it, and starts the compiler in analysis mode, which reads the whole project before it can answer. Even a small project takes a few seconds. Once it's up, analysis is incremental - hover, completion and diagnostics respond in a few milliseconds even on a large project.
:::

::: tip ligatures
ghūl reads best in a font with programming ligatures, which draw operators such as `=~`, `=>` and `|>` as single glyphs. Set the editor font to one that provides them, such as [Fira Code](https://github.com/tonsky/FiraCode), and turn ligatures on:

```json
"editor.fontFamily": "Fira Code",
"editor.fontLigatures": true
```
:::

## .NET projects

A ghūl project built with the .NET SDK is a normal .NET SDK project. In each repository above you'll find a `.ghulproj`{:text} - an MSBuild project file with the usual things in it - and the normal `dotnet`{:text} commands work as you'd expect:

```sh
dotnet build
dotnet run
dotnet test
dotnet pack
```

A ghūl project can reference NuGet packages, produce libraries or executables, and be packed and published exactly like a C# project.

To set up a project from scratch, or for more on the template, see [creating a project](/tooling.html#creating-a-project) on the tooling page.
