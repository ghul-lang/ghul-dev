# tooling

ghūl has tooling for each of its three targets. The `ghul`{:sh} command builds, runs and updates projects for all three, from a `ghul-project.json`{:text} manifest, and runs scripts and the REPL. A `.ghulproj`{:text} project is an ordinary .NET SDK project: you build it with `dotnet build`{:sh}, and it can use NuGet packages and other .NET projects, so most of the tooling you already use for .NET works with it. The sections below that mention MSBuild, `dotnet`{:sh} or NuGet are about `.ghulproj`{:text} projects.

## the compiler

You don't usually run the compiler by hand: the `ghul`{:sh} command and MSBuild each run it for you. The `ghul`{:sh} command fetches the compiler the first time it builds, and `ghul update`{:sh} keeps it at the newest release. For a `.ghulproj`{:text} project, the compiler is the [`ghul.compiler`{:text}](https://www.nuget.org/packages/ghul.compiler) .NET tool, invoked as `dotnet ghul-compiler`{:sh}, and the `ghul.runtime`{:text} package supplies the MSBuild targets that drive it. See [creating a project](#creating-a-project) below for setting one up.

You normally install the compiler as a *local* .NET tool, pinned per project in `.config/dotnet-tools.json`{:text}, so everyone building the project uses the same compiler version. `dotnet tool restore`{:sh} restores it.

## building and running

`ghul build`{:sh} and `ghul run`{:sh} build and run a `ghul-project.json`{:text} project for any of the targets listed in its manifest; [getting started](/getting-started#with-the-ghul-command) and the [ghul-cli README](https://github.com/ghul-lang/ghul-cli#projects) describe the manifest.

To run other programs when you build a project, such as a C compiler, list them in the manifest as [build commands](#build-commands).

A `.ghulproj`{:text} project is a normal .NET SDK project, so you can use all the standard `dotnet`{:text} commands:

```sh
dotnet build   # compile the project
dotnet run     # build and run an executable project
dotnet pack    # produce a NuGet package
dotnet test    # run a test project
```

As with a C# project, you can reference NuGet packages from a `.ghulproj`{:text} project, build it as a library or an executable, and pack and publish it.

### build commands

A `ghul-project.json`{:text} manifest can list commands to run before and after the project is built:

```json
"pre-build": [["cc", "-c", "query.c"]],
"post-build": [["cp", "out/native/greeter", "dist/greeter"]]
```

Each command is a list of a program and its arguments. `ghul build`{:sh}, `ghul run`{:sh} and `ghul test`{:sh} run the `pre-build` commands first, so a command can write one of the project's source files. They run the `post-build` commands after the build succeeds. If a command fails, the build stops.

Commands run in the project's directory. `ghul`{:sh} starts each program directly, without a shell, so you can't use pipes, wildcards or variables in a command. To use those, write a script and name it as the program.

`ghul`{:sh} prints each command before running it, and runs only the commands of the project you are building, not those of the libraries it depends on. Read the commands in a project you didn't write before you build it.

If a project builds an [object file for a C program](/calling-ghul-from-c), name the program that its `post-build` commands link in `runs`, as `"runs": "out/native/query"`{:text}. `ghul run`{:sh} and `ghul test`{:sh} then run that program.

## running a script

The `ghul`{:sh} command runs a single `.ghul`{:text} file without a project file, including as an executable with a `#!`{:text} line on Linux. See [scripts, the REPL and notebooks](/scripts-and-repl#running-a-script).

## the REPL

`ghul repl`{:sh} starts an interactive session that compiles and runs each cell as you type it. See [the REPL](/scripts-and-repl#the-repl).

## notebooks

The [`ghul.jupyter`{:text}](https://www.nuget.org/packages/ghul.jupyter) tool is a Jupyter kernel for ghūl. VS Code can use it to run ghūl notebooks. See [notebooks](/scripts-and-repl#notebooks).

## diagnostics

Every warning has a slug, shown in its message. You can suppress a warning by its slug on a declaration with `@suppress("<slug>")`, for a whole source file with [`@@suppress("<slug>")`](/syntax.html) at the top of the file, or for a whole project with `--suppress <slug>`. You can also change its severity on the compiler command line: `--warn-as-hint <slug,…>` downgrades matching warnings to editor-only hints that never appear in a batch build, and `--warn-as-info <slug,…>` downgrades them to informational diagnostics that still show in a build. If a warning is both suppressed and downgraded, the suppression takes effect.

## the Visual Studio Code extension

The [ghūl language extension](https://marketplace.visualstudio.com/items?itemName=degory.ghul) provides language support while you edit:

- errors and warnings reported as you type
- code completion
- hover information
- go to definition and find references
- rename
- signature help
- source code formatting

If you open a `ghul-project.json`{:text} project and the `ghul`{:sh} command isn't installed, the extension asks whether to install it.

Behind the scenes the extension runs the ghūl compiler in its analysis mode. When you open a project, the extension starts the compiler - for a `.ghulproj`{:text} project, after restoring its NuGet packages and building it - and the compiler reads every source file and builds its analysis of the project; even for a small project this takes a few seconds. The compiler then stays resident and updates that analysis incrementally as you edit, reporting diagnostics back into the editor, so hover and completion typically respond in a few milliseconds regardless of project size.

On large projects the extension updates this analysis in two stages: a quick partial pass over the file you are editing, followed by a full pass once you pause. This is usually invisible, though it does mean a diagnostic can occasionally appear or disappear a moment after an edit.

## other editors

The extension's language support comes from a standalone [Language Server Protocol](https://microsoft.github.io/language-server-protocol/) server that doesn't depend on the VS Code API. It communicates over stdio by default, so you can use it from any editor with an LSP client - it has been tested with [Micro](https://micro-editor.github.io/), for example.

Install it from npm:

```sh
npm install -g @ghul/language-server
```

The package installs the command `ghul-language-server`{:text}; point your editor's LSP client at that. The same package is attached as a `.tgz`{:text} to every [ghul-vsce release](https://github.com/ghul-lang/ghul-vsce/releases) if you would rather not install from npm.

## dev containers

If you build a project with the `ghul`{:sh} command and it doesn't target .NET, you don't need the .NET SDK. The [ghūl repository template](https://github.com/ghul-lang/ghul-repository-template) includes a `.devcontainer`{:text} that uses a plain Debian image. Open the project in VS Code with the Dev Containers extension, or in a GitHub Codespace, and the ghūl language extension installs `ghul`{:sh}.

For a `.ghulproj`{:text} project, use an image with the .NET 10 SDK, as the examples repository does. Run `dotnet tool restore`{:sh} to install the compiler from the local tool manifest.

## creating a project

`ghul new hello`{:sh} creates a `ghul-project.json`{:text} project, as [getting started](/getting-started#with-the-ghul-command) shows. Use its `--target`{:sh} option to choose the targets `ghul`{:sh} builds the project for.

To start a project in a new GitHub repository, use the [ghūl repository template](https://github.com/ghul-lang/ghul-repository-template). It has a `ghul-project.json`{:text} project that builds a native Linux program, with a test, a dev container and a GitHub Actions workflow.

The methods below create a `.ghulproj`{:text} project.

### from a project template

The [`ghul.templates`{:text}](https://www.nuget.org/packages/ghul.templates) package adds ghūl project templates to the .NET SDK:

```sh
dotnet new install ghul.templates
```

Once you have installed the package, you can use `dotnet new`{:sh} to scaffold a ghūl project pre-configured with a `.ghulproj`{:text}, the compiler pinned as a local tool, and a starting source file.

### from scratch

A `.ghulproj`{:text} project is built by MSBuild. See the [ghūl test](https://github.com/ghul-lang/ghul-test) project for a real-world example.

`Directory.Build.props`{:text}
```xml
<Project>
  <PropertyGroup>
    <Version>0.1.0-alpha.1</Version>
  </PropertyGroup>

  <ItemGroup>
    <!--
      ghul.runtime provides MSBuild targets required to drive the 
      ghul compiler
     -->
    <PackageReference Include="ghul.runtime" Version="0.0.0-latest.ghul.runtime" />
  </ItemGroup>
</Project>
```

`example.ghulproj`{:text}
```xml
<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net10.0</TargetFramework>

    <GhulCompiler>dotnet ghul-compiler</GhulCompiler>
  </PropertyGroup>

  <ItemGroup>
    <GhulSources Include="src/**/*.ghul" />
  </ItemGroup>
</Project>
```

By convention ghūl source files have the extension `.ghul`{:text}, and the MSBuild targets that `ghul.runtime`{:text} provides include `**/*.ghul`{:text} when building.

To pin the compiler as a local tool in the project folder, so everyone building the project gets the same compiler:

```sh
dotnet new tool-manifest
dotnet tool install --local ghul.compiler --version 0.0.0-latest.ghul.compiler
```

You can also install the compiler globally, from the [ghūl compiler .NET tool package](https://www.nuget.org/packages/ghul.compiler/):

```sh
dotnet tool install --global ghul.compiler
```

### runtime dependencies for ghūl applications

To run a .NET build, you need the [.NET 10 runtime](https://dotnet.microsoft.com/download/dotnet/10.0). You don't need anything installed to run a native executable, and to run a WebAssembly program you need Node.js or a browser that supports WasmGC.
