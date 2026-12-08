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

[with the ghul command](#with-the-ghul-command) describes what `ghul`{:sh} fetches the first time it builds, and which target it builds for.

## in the browser

The [ghūl playground](https://ghul.dev/playground/) compiles and runs ghūl in your browser, with live errors, completion and hover as you type. You don't need to install anything. The editable examples on this site run in it, and its menu has complete programs you can start from.

The [online REPL](https://ghul.dev/repl/) runs ghūl one submission at a time: it runs each submission as soon as you finish typing it, and later submissions can use anything an earlier one defined.

## in a Codespace

The [ghūl scratchpad](https://github.com/ghul-lang/ghul-scratchpad) is a minimal one-file project. When you open it in a GitHub Codespace, the .NET SDK, the compiler and the language extension are already installed. Paste any example from this site into `main.ghul`{:text} and run `dotnet run`{:sh}. You only need a GitHub account.

The [examples repository](https://github.com/ghul-lang/ghul-examples) works the same way, with fuller, runnable examples organized by topic.

Both repositories are configured as [dev containers](https://containers.dev), so you can also open the same environment in VS Code with the Dev Containers extension, or in any other tool that supports dev containers.

## on your own machine

To work locally, choose a target, then build with the `ghul`{:sh} command or the .NET SDK. The `ghul`{:sh} command builds for all three targets, and doesn't need .NET for WebAssembly and native executables. The .NET SDK builds `.ghulproj`{:text} projects, which can use NuGet packages and other .NET projects.

### choosing a target

Choose a target according to where you want the program to run, and what you want it to use:

| if you want the program to | target | command |
| --- | --- | --- |
| run on Linux, x64 or arm64, as one executable with nothing else installed | [native](/native) | `ghul build`{:sh} |
| run in a browser, or under Node.js | [WebAssembly](/webassembly) | `ghul build`{:sh} |
| run on macOS or Windows | .NET, or WebAssembly under Node.js | `dotnet build`{:sh} or `ghul build`{:sh} |
| use .NET libraries or NuGet packages, or be a library that C# and other .NET languages can call | [.NET](/dotnet-integration) | `dotnet build`{:sh} or `ghul build`{:sh} |

You can build the same program for more than one target. List the targets in the project's `ghul-project.json`{:text} (`ghul new`{:sh} writes a default list), and `ghul`{:sh} builds for the first one it can. `ghul run --target wasm`{:sh} builds and runs the program for a different target.

The native and WebAssembly targets use ghūl's own library, [ghul-runtime](https://github.com/ghul-lang/ghul-runtime), about 47,000 lines of ghūl, in place of .NET's. The compiler itself is built on it, and so are nearly all the [Rosetta Code](/rosetta/) solutions on this site. It doesn't support HTTP, XML or culture-aware formatting, and the compiler doesn't support `decimal`{:text} on either target. Native programs can call C functions, and WebAssembly programs can call JavaScript functions, through `@extern`{:text} declarations. A WebAssembly program can call only the JavaScript functions that the script loading it provides. [WebAssembly](/webassembly#differences-from-net) and [native executables](/native#differences-from-net) list how each target differs from .NET, and [.NET integration](/dotnet-integration#available-on-net-only) lists what only .NET provides.

### with the ghul command

[install](#install) shows how to install `ghul`{:sh} on each platform, and how to create and run your first project.

On Linux, `ghul new`{:sh} makes a project that builds a [native executable](/native), and the first build fetches the compiler, ghūl's libraries and the native linker. On macOS and Windows, it makes a [WebAssembly](/webassembly) project, and the first build fetches the compiler, ghūl's libraries and, if the machine doesn't already have a suitable one, Node.js to run the program. To make a WebAssembly project on Linux, run `ghul new --target wasm`{:sh}. If .NET is installed, `ghul new --target dotnet`{:sh} makes a .NET project. On any other machine, an Intel Mac among them, you can install `ghul`{:sh} as a .NET tool, as the [next section](#with-the-net-sdk) shows.

### with the .NET SDK

Install the [.NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) and an editor, and get some ghūl code to start from: clone the scratchpad or the examples repository above, or start a project of your own from the [repository template](https://github.com/ghul-lang/ghul-repository-template). Each repository pins the compiler as a local .NET tool; run `dotnet tool restore`{:sh} to fetch it. A ghūl .NET SDK project is a `.ghulproj`{:text} file, and you build it with `dotnet build`{:sh}.

With the SDK installed, you can install the `ghul`{:sh} command as a .NET tool instead. It runs a single `.ghul`{:text} file directly, or starts an interactive session, as [scripts, the REPL and notebooks](/scripts-and-repl) describes:

```sh
dotnet tool install -g ghul.cli
ghul repl
```

[Visual Studio Code](https://code.visualstudio.com) with the [ghūl language extension](https://marketplace.visualstudio.com/items?itemName=degory.ghul) gives you errors and warnings as you type, completion, hover, go to definition, rename and formatting. Any editor that can install VS Code extensions gets the same support; other editors can drive the underlying language server directly - see [other editors](/tooling.html#other-editors) on the tooling page.

::: info the first few seconds
When you first open a project you'll see "loading" on hover and completion, and the ghūl icon in the status bar shows what's happening: the extension restores the project's NuGet packages, builds it, and starts the compiler in analysis mode, which reads the whole project before it can answer. Even a small project takes a few seconds. Once it's up, analysis is incremental - hover, completion and diagnostics respond in a few milliseconds even on a large project.
:::

::: tip ligatures
ghūl code is easier to read in a font with programming ligatures, which display operators such as `=~`, `=>` and `|>` as single glyphs. Set the editor font to one that provides them, such as [Fira Code](https://github.com/tonsky/FiraCode), and turn ligatures on:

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
