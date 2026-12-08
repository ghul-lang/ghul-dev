---
layout: home
title: ghūl programming language
titleTemplate: false
description: ghūl is a general-purpose, statically typed programming language that targets native executables, WebAssembly and .NET. Every example on this site runs in your browser.

hero:
  name: ghūl
  tagline: a general-purpose, statically typed language that targets native executables, WebAssembly and .NET. The same program can be built for all three.
  image:
    src: /ghul-logo-draft.png
    alt: ghūl programming language logo
  actions:
    - theme: brand
      text: try it in your browser
      link: https://ghul.dev/playground/
      target: _self
    - theme: alt
      text: install
      link: /getting-started#install
    - theme: alt
      text: get started
      link: /getting-started
---

The language has classes and traits, unions with pattern matching, type inference, pipelines over lazy sequences, async and generators. The compiler is written in ghūl and builds itself on all three targets.

<GhulExampleSwitcher
  names="shapes-area,fractal-tree,optionals-narrowing,expression-functional,fibonacci-generators,word-frequency"
  labels="areas of shapes: unions + a pipeline,drawing: a fractal tree,optionals: `T?` + narrowing,expression trees: unions + pattern matching,fibonacci: generators + pipelines,word frequency: maps + pipelines"
/>

The arrows and dots show five more programs. Press **edit & run** to change one and run it here.

## in brief

- **one program, three targets** - with the `ghul`{:sh} command, the same project can be built as a native executable, a WebAssembly module or a .NET assembly. [native executables](/native#differences-from-net) and [WebAssembly](/webassembly#differences-from-net) list what differs from .NET.

- **everything runs in your browser** - every example on this site, and nearly all the [Rosetta Code solutions](/rosetta/), opens in an editor where you can change it and run it, with nothing to install. The [REPL](https://ghul.dev/repl/) runs ghūl a line at a time.

- **[unions and pattern matching](/unions-and-pattern-matching), type inference, [pipelines over lazy sequences](/functional-programming#sequences)** - the first program above, areas of shapes, uses all three. The compiler checks that the `case` covers every variant, and each arm sees its variant's fields. The compiler infers the list's type and the pipeline's types, and the pipeline computes nothing until something reads it.

- **[built with ghūl](#built-with-ghul)** - the compiler is about 200,000 lines of ghūl and builds itself on all three targets, and about 1,700 Rosetta Code solutions each have a test that runs against every compiler release.

Blocks open with a keyword and close with its mirror: `is` ... `si`, `if` ... `fi`, `do` ... `od`. On .NET a program can use any .NET library. On the native and WebAssembly targets it uses ghūl's own library, which is smaller: it has collections, regular expressions, files, processes and TCP networking, but no HTTP client.

## built with ghūl

- [the compiler](https://github.com/ghul-lang/ghul) - about 200,000 lines, which builds itself on all three targets
- [the runtime library](https://github.com/ghul-lang/ghul-runtime) - the library every program uses, which on the native and WebAssembly targets stands in for .NET's
- [the `ghul`{:sh} command](https://github.com/ghul-lang/ghul-cli) - builds and runs projects and scripts, and runs the REPL and the Jupyter kernel
- [the test runner](https://github.com/ghul-lang/ghul-test) and an [MCP server](https://github.com/ghul-lang/ghul-mcp)
- [about 1,700 Rosetta Code solutions](/rosetta/) - each with a test that runs against every compiler release, and nearly all runnable here

## where to go next

- [the tour](/expression-oriented-programming) - the language a topic at a time, every example editable.
- [Rosetta Code](/rosetta/) - from one-liners to graphics and games, searchable. The page opens on a task picked at random.
- [the online REPL](https://ghul.dev/repl/) - type ghūl a submission at a time and see each result, in your browser.
- [scripts, the REPL and notebooks](/scripts-and-repl) - run a `.ghul`{:text} file directly with `ghul hello.ghul`{:sh}, with no project and no entry function.
- [getting started](/getting-started) - which target a program needs, and ghūl on your own machine, with the `ghul`{:sh} command alone or with the .NET SDK.
