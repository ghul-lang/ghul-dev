# syntax in ghūl

## projects and files

A ghūl project is composed of a set of ghūl source files. Source files should have a `.ghul`{:text} file extension, and must be UTF-8 text.

Each source file can contain zero, one or more global definitions. Definitions can be in any order and in any file. Source files can have any name, provided they have a `.ghul`{:text} extension, and can be in any folder under the project root (subject to any source file glob pattern given in the `.ghulproj`{:text})

In a file without a `namespace`, you can mix definitions with statements at the top level, so you can write a whole program as a script, without an explicit `entry` function. These are called [top-level statements](#top-level-statements).

## tokens and trees

Source files are translated into various kinds of tokens. Some tokens are a fixed sequence of characters (like the keyword `while`). Others are composed of characters according to various rules (identifiers, strings, numbers etc.)

With a couple of exceptions, ghūl tokens are similar to most common programming languages. The exceptions are:

### operators

Operators are any contiguous string of operator characters. This is only significant in the rare case where running together the characters that comprise two different operators might not have the result you expect

### escaped identifiers

A leading backtick escapes a keyword or operator so you can use it as an ordinary identifier: `` `while`` is the identifier `while`, and `` `+`` is the identifier `+`. The backtick is not part of the escaped name, so escaping a name that is not a keyword, like `` `count``, means the same as plain `count`. A backtick is only meaningful immediately before an identifier, operator, or opening bracket; anywhere else it is a dangling-backtick error.


## comments

`//` starts a comment that runs to the end of the line. `/*` starts a comment that runs to the next `*/`, across line breaks if there are any. Block comments don't nest.

### doc comments

A line comment is a doc comment if it starts with exactly three slashes and is the first thing on its line. A block of doc comments written directly above a declaration documents that declaration:

<GhulExample name="syntax-8" />

The block documents a declaration when its last line is the line directly above the declaration, or directly above the declaration's first pragma. If a blank line, an ordinary comment or any code separates the block from the declaration, the block doesn't document it.

The text is Markdown. The compiler removes `///` and one following space from each line and keeps the rest as written, so an empty `///` line separates two paragraphs. Describe arguments in a bullet list with one `- name: description` line for each argument, as `repeat_with` does above.

The VS Code extension shows the text in hover and completion wherever the declaration is used. The compiler stores it in the compiled assembly, so the doc comments of a library appear in the editor for code that references it.

Classes, structs, traits, unions and their variants, enums and their members, functions, methods, properties and global variables can have doc comments. A comment that starts with four or more slashes is an ordinary comment.

## block structure

ghūl is a [block structured programming language](https://en.wikipedia.org/wiki/Block_(programming)). Source code in ghūl is composed of blocks, typically many of them, with blocks nested inside other blocks.

Blocks are delimited by keywords. The keywords that begin and end a block are specific to each different kind of block. This way of delimiting blocks comes from the ALGOL family of languages, most specifically from [ALGOL 68](https://en.wikipedia.org/wiki/ALGOL_68). Because keywords delimit the blocks, the reader and the compiler can both tell where each block starts and ends.

<GhulExample name="syntax-1" />

In this example `then`, `else` and `fi` all delimit blocks. The blocks they delimit contain statement lists, and they do so whether the `if` is used as a statement or as an expression - see [every arm is a statement block](/expression-oriented-programming.html#every-arm-is-a-statement-block).

## semicolons

Code written in the style of the examples on this site doesn't need a semicolon anywhere, except to put two statements on one line. [Statement terminators](/grammar.html#statement-terminators) in the grammar lists the rules for where a line break ends a statement.

## definitions and statements

Blocks in ghūl can contain definitions, statements, or a mix of both. Which is permitted in a given block depends on the type of block.

## file structure

At its top level a ghūl source file contains [definitions](/definitions.html) and `use` directives; a file without a `namespace` can also contain statements. The compiler doesn't require any particular order, or a file header.

<GhulExample name="syntax-2" />

The definitions in a file can be global functions, properties, classes, structs, traits, unions and enums, or `namespace` blocks that group definitions under a name. A definition is visible to the rest of the project regardless of which file it appears in, so you can split source across files however you like.

A file that declares any `namespace` must place all of its definitions inside namespaces. If a file doesn't declare any namespace, the compiler places its definitions in a separate private namespace, which is convenient for small programs and tests. Namespaces, `use` and symbol visibility are covered in full under [definitions](/definitions.html#namespaces).

### a `#!` first line

A file can begin with a `#!` line that specifies an interpreter, as a shell script does. The compiler recognizes it only as the very first line, and skips it:

<GhulExample name="syntax-4" />

With the [`ghul`{:sh} command](/scripts-and-repl#running-a-script) installed, you can mark such a file executable and run it directly.

### file-level pragmas

An ordinary pragma applies to the one definition written after it. A pragma written with two `@` signs applies to the whole file instead, and must come before anything else in it, after a `#!` line if there is one:

<GhulExample name="syntax-3" />

Use `@@suppress` to suppress a warning reported at a top-level statement: a top-level statement isn't inside a definition, so an ordinary pragma can't apply to it. `@@precedence` sets an operator's precedence for the rest of the file.

## imports

Every file can use the built-in types, such as `int` and `string`, and the operators on them without a `use`: they are declared in the namespace `Ghul.Intrinsics`, which every file imports implicitly. Import everything else the runtime library provides as you would any other library, with `use Ghul.Functional` for the function combinators and `use Ghul.Pipes` for the sequence functions. The rest of `use` is covered under [definitions](/definitions.html#importing-symbols-with-use).

### `use default`

`use default` imports the names most programs need first: `IO.Std.write_line` and `IO.Std.read_line`, the sequence functions in `Ghul.Pipes`, the collections in `Collections`, the maths functions in `Ghul.Math`, the number theory functions in `Ghul.NumberTheory` and the function combinators in `Ghul.Functional`:

<GhulExample name="syntax-5" />

Like any `use`, it applies only to the file or namespace block it is written in. You can replace the set for a project with your own list, using the `--default-use` compiler flag or the `<GhulDefaultUses>`{:text} MSBuild property.

### wildcard imports

`use X.*` imports every usable member of `X` at once. On an enum it imports the members; on a class, struct or union it imports the static members, and a union's variants:

<GhulExample name="syntax-6" />

Each name is imported exactly as if it had appeared in a `use` of its own, so if a name clashes with one already in scope, the compiler reports the usual duplicate-use error.

### type aliases

A `use` whose right-hand side is a type gives that type a second name. An alias can take type parameters:

<GhulExample name="syntax-7" />

An alias is another name for a type rather than a new type, so you can use a value of either type wherever the other is expected.

## top-level statements

A file without a `namespace` can also have statements at its top level. They run in source order as the program's entry point, so a short program doesn't need an `entry` function:

<GhulExample name="top-level-statements-1" />

Definitions in the same file are still hoisted, so a top-level statement can use a function or type declared anywhere in the file. A file with top-level statements can't declare a namespace block, but its namespace can be a [whole-file namespace](/definitions.html#namespaces).

Top-level statements can `await`. The program then ends when the last one finishes:

<GhulExample name="top-level-statements-3" />

In a file with top-level statements, you can write a function without any types in its signature. It's compiled as a nested function of the top-level statements: the compiler infers its parameter types from its calls and its return type from its body. A top-level `let` that the function uses also takes its type from those uses:

<GhulExample name="top-level-statements-2" />

Such a function is private to the file. A function with types in its signature that calls such a function is private to the file too, unless a class, a trait or a function that stays global uses it. A class, a trait, a generic function, an operator or another file can't call either kind, so a function called from any of them must have types in its signature, and so must everything it calls. You can write the functions in any order, and they can call each other. As with a function literal, you can mark such a function `memo` or `pure`.

Otherwise, execution of a program begins at a function named `entry`.

