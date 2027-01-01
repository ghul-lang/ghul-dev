---
layout: home
title: ghūl programming language
titleTemplate: false
description: ghūl is a general-purpose, statically typed programming language. You can build the same program as a native executable, for WebAssembly and for .NET, and run hundreds of examples on this site in your browser.

hero:
  name: ghūl
  tagline: a general-purpose, statically typed language. You can build the same program as a native executable, for WebAssembly and for .NET.
  image:
    light: /ghul-logo.png
    dark: /ghul-logo-white-edge.png
    alt: ghūl programming language logo
  actions:
    - theme: brand
      text: try it in your browser
      link: https://ghul.dev/playground/
      target: _self
    - theme: alt
      text: get started
      link: /getting-started
---

<HomeShowcase />

<HomePlaces>

<GhulExample name="julia-set" run-to-see />

<template #caption>

**One program, four places to run it.** With the `ghul`{:sh} command, you can build the same project as a native executable, as WebAssembly or for .NET, and ghūl OS can compile and run it too. The program draws the same fractal in each place, pixel for pixel. [native executables](/native#differences-from-net) and [WebAssembly](/webassembly#differences-from-net) list what differs from .NET.

</template>

</HomePlaces>

The language has classes and traits, unions with pattern matching, type inference, pipelines over lazy sequences, async and generators.

<GhulExampleSwitcher
  names="shapes-area,fractal-tree,optionals-narrowing,expression-functional,fibonacci-generators,word-frequency"
  labels="areas of shapes: unions + a pipeline,drawing: a fractal tree,optionals: `T?` + narrowing,expression trees: unions + pattern matching,fibonacci: generators + pipelines,word frequency: maps + pipelines"
/>

The first sample, areas of shapes, uses [unions and pattern matching](/unions-and-pattern-matching), type inference and [pipelines over lazy sequences](/functional-programming#sequences). The compiler checks that the `case` covers every variant, and each arm can use its variant's fields. The compiler infers the list's type and the pipeline's types, and the pipeline doesn't compute anything until something reads it.

A block opens with a keyword and closes with the same keyword reversed: `is` and `si`, `if` and `fi`, `do` and `od`. On .NET a program can use any .NET library. On the native and WebAssembly targets it uses ghūl's own library, which is smaller: it includes collections, regular expressions, files, processes and TCP networking, but doesn't include an HTTP client. For that, add [ghul-net](https://github.com/ghul-lang/ghul-net), a separate library with an HTTP client for native programs on Linux and for WebAssembly.

## built with ghūl

- [the compiler](https://github.com/ghul-lang/ghul) - about 200,000 lines of ghūl; it builds itself on all three targets
- [the runtime library](https://github.com/ghul-lang/ghul-runtime) - the library every program uses, which replaces .NET's on the native and WebAssembly targets
- [the `ghul`{:sh} command](https://github.com/ghul-lang/ghul-cli) - builds and runs projects and scripts, and runs the REPL and the Jupyter kernel
- [the test runner](https://github.com/ghul-lang/ghul-test) and an [MCP server](https://github.com/ghul-lang/ghul-mcp)
- [ghūl OS](/ghul-os) - a small, experimental operating system for x86-64 PCs, written in ghūl with a little assembly
- [about 1,700 Rosetta Code solutions](/rosetta/) - each with a test that runs against every compiler release, and nearly all runnable here

## where to go next

- [the tour](/expression-oriented-programming) - the language a topic at a time, every example editable.
- [Rosetta Code](/rosetta/) - from one-liners to graphics and games, searchable. The page opens on a task picked at random.
- [the online REPL](https://ghul.dev/repl/) - type ghūl a submission at a time and see each result, in your browser.
- [scripts, the REPL and notebooks](/scripts-and-repl) - run a `.ghul`{:text} file directly with `ghul hello.ghul`{:sh}, without a project or an entry function.
- [getting started](/getting-started) - how to choose a target for a program, and how to use ghūl on your own machine, with the `ghul`{:sh} command alone or with the .NET SDK.
