# scripts, the REPL and notebooks

The `ghul`{:sh} command runs a ghūl source file directly, without a project file, or starts an interactive session that compiles and runs code as you type it. The [online REPL](https://ghul.dev/repl/) runs the same kind of session in the browser, without installing anything.

A session at a terminal:

```plaintext
$ ghul repl
ghūl repl; :help for commands
1> ["ada", "grace", "barbara"] |> map(n => n.length)
int{}: [3, 5, 7]
```

## installing

You can install `ghul`{:sh} as a native executable, without .NET. On Linux, x64 or arm64, and on macOS on Apple silicon:

```sh
curl -fsSL https://raw.githubusercontent.com/ghul-lang/ghul-cli/main/install.sh | sh
```

On Windows, x64 or arm64, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/ghul-lang/ghul-cli/main/install.ps1 | iex
```

On other platforms, or if you have the [.NET 10 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/10.0) installed, install it as the [`ghul.cli`{:text}](https://www.nuget.org/packages/ghul.cli) .NET tool:

```sh
dotnet tool install -g ghul.cli
```

.NET installs global tools in `~/.dotnet/tools`{:text}, and that directory must be on your `PATH`{:text}; if it isn't, the first `dotnet tool install -g`{:sh} tells you how to add it.

`ghul`{:sh} needs [git](https://git-scm.com), which it uses to fetch the libraries it builds with.

You can run scripts and build projects with either install. To use the .NET REPL, you need the .NET SDK. `ghul repl --target native`{:sh} starts the [native REPL](/native#the-repl), and the [Jupyter kernel](#notebooks) can run cells natively too.

`ghul`{:sh} installs its own copy of the compiler the first time it needs one. `ghul install compiler`{:sh} installs it ahead of time, and `ghul update`{:sh} brings `ghul`{:sh}, the compiler and the libraries that scripts use to the newest release. `ghul version`{:sh} shows both versions:

```plaintext
$ ghul version
ghul 12.4.0
ghul.compiler 97.6.3
```

`dotnet tool update -g ghul.cli`{:sh} updates a `ghul`{:sh} installed as a .NET tool.

## running a script

A script is one `.ghul`{:text} file of [top-level statements](/syntax.html#top-level-statements). `args`{:text} holds its command-line arguments and `env`{:text} its environment:

```ghul
#!/usr/bin/env ghul

let name = if args.count > 0 then args[0] else "world" fi

write_line("hello, {name}")
write_line("your shell is {env["SHELL"] ?? "unknown"}")
```

To run a script, give `ghul`{:sh} the file's name: `ghul`{:sh} compiles and runs the script, and passes it everything after the name:

```plaintext
$ ghul greet.ghul ada
hello, ada
your shell is /bin/bash
```

The compiler's default imports apply in a script, as they do in the REPL, so you don't need a `use` for `write_line`, the sequence functions or the collections. If a script declares a `namespace`, the default imports don't apply, and you write its imports yourself. A script's top-level statements can `await`, and the script ends when the last of them finishes. `ghul`{:sh} also runs a file that has an `entry` function instead of top-level statements; if `entry` returns an `int`, that value is the exit status.

On Linux, if a script's first line is `#!/usr/bin/env ghul`{:text}, you can mark it as executable and run it like any other executable:

```plaintext
$ chmod +x greet.ghul
$ ./greet.ghul grace
hello, grace
your shell is /bin/bash
```

`ghul`{:sh} compiles a script the first time you run it and keeps the result under `~/.cache/ghul-cli/scripts`{:text}. If you run the script again without changing it, `ghul`{:sh} starts that result straight away. It doesn't use the network or look for a newer compiler, so the script keeps running the same build after you update `ghul`{:sh} or the compiler.

When you change a script, `ghul`{:sh} compiles it with the compiler and libraries already on your machine, and uses the network only to fetch one that is missing. `ghul update`{:sh} fetches newer versions for later compiles. `ghul --no-cache greet.ghul`{:sh} compiles an unchanged script again, and `ghul cache clear`{:sh} empties the cache. Scripts need `ghul`{:sh} 12.4.0 or later to work this way.

`ghul -`{:sh} reads the script from standard input, and `ghul compile greet.ghul`{:sh} compiles a script without running it and prints the path of the result.

`ghul`{:sh} runs a file only if it looks like a script: its name ends in `.ghul`{:text}, or it is executable and starts with `#!`{:text}. `ghul run notes.txt`{:sh} runs a file whatever it is called.

## the REPL

`ghul repl`{:sh} starts an interactive session. You type a cell, the session compiles and runs it, and everything the cell defines stays available to the cells after it. If you installed `ghul`{:sh} with the install script on Linux x64 or arm64, the session compiles each cell to native code. If you installed `ghul`{:sh} as a .NET tool, it runs the cells on .NET. `ghul repl --target native`{:sh} and `ghul repl --target dotnet`{:sh} choose the session. You can also run a session in the browser, without installing anything, in the [online REPL](https://ghul.dev/repl/).

The REPL as described here needs `ghul`{:sh} 12.3.0 and `ghul.compiler`{:text} 97.5.0 or later. `ghul update`{:sh} installs both.

### submitting a cell

A cell is finished when its last line produces a value, or when you say so: a blank line, `.`{:text} or Alt-Enter. The prompt shows the number of the next cell. When a line finishes an expression or a call, the session runs the cell and shows the value with its type. When a line finishes a `let`, an assignment or a definition, the session keeps the cell open and shows a `|`{:text} prompt, so the lines after it join the same cell:

```plaintext
1> let names = ["ada", "grace", "barbara"]
 | names |> map(n => n.length)
int{}: [3, 5, 7]
```

When you write an `if`, `case`, loop or `try` over several lines, the session also keeps the cell open after it closes. A blank line submits the cell. A line holding only `.`{:text} submits it and shows the value it ends on:

```plaintext
2> greet(name: string) -> string =>
 |     "hello, {name}"
 |
3> greet("ada")
string: hello, ada
4> if 3 > 2 then
 |     "several"
 | else
 |     "few"
 | fi
 | .
string: several
```

A line that leaves something open, such as an open bracket or a block without its closing keyword, also keeps the cell open. A line ending in a `\`{:text} on its own keeps the cell open whatever it holds, and the session drops the `\`{:text}. Alt-Enter submits the cell from any line and shows its value. `:types off`{:text} shows values without their types, and `:types on`{:text} shows them again.

The compiler's default imports (`use default`) are in force in every cell, and a `use` you type stays in force for the rest of the session. `ghul repl --no-default-use`{:sh} leaves the default imports out.

### redefining a name

A new definition of a name replaces it for the cells that follow, and can read the value it replaces. A function that takes other arguments adds an overload instead, and the earlier function stays:

```plaintext
5> describe(n: int) -> string =>
 |     "the number {n}"
 |
6> describe(s: string) -> string =>
 |     "the text {s}"
 |
7> describe(3)
string: the number 3
8> describe("abc")
string: the text abc
9> describe(n: int) -> string =>
 |     "number {n}"
 |
10> describe(3)
string: number 3
```

You define types the same way, and the session reports a mistake with the line it points at:

```plaintext
11> union Shape is
  |     CIRCLE(radius: double)
  |     RECT(width: double, height: double)
  | si
  |
12> area(s: Shape) -> double =>
  |     case s
  |     when c: Shape.CIRCLE then 3.14159 * c.radius * c.radius
  |     when r: Shape.RECT then r.width * r.height
  |     esac
  |
13> [Shape.CIRCLE(1.0), Shape.RECT(3.0, 4.0)] |> map(area)
double{}: [3.14159, 12]
14> area(Shape.SQUARE(2.0))
cell-14: 1,12..1,18: error: [member-not-found] member 'SQUARE' not found in 'Shape'
 1 | area(Shape.SQUARE(2.0))
   |            ^^^^^^
```

A cell that doesn't compile still takes a number, and it doesn't change the session.

### cells as a notebook

The session keeps every cell you submit, numbered, like a notebook. When you run a cell again or edit it, it keeps its number. `:cells`{:text} lists the cells, each with how it last ended, and `:cells 3`{:text} shows the whole of cell 3.

`:change 3`{:text} puts the text of cell 3 at the prompt for you to change. When you submit it, it replaces cell 3 and runs on the session as it is, and the cells after it aren't run again. `:redo 3`{:text} runs cell 3 again as it now stands. `:redo 3..`{:text} runs cell 3, then every later cell whose last run went to the end, and stops at the first cell that doesn't. Use it after you change something that later cells used:

```plaintext
1> let rate = 2; rate
int: 2
2> rate * 10
int: 20
3> :change 1
1> let rate = 3; rate
int: 3
3> :redo 2..
2> rate * 10
int: 30
3> :cells
1  ok          let rate = 3; rate  (edited)
2  ok          rate * 10
```

`:save FILE`{:text} writes every cell, as it now stands, to a file, and `:load FILE`{:text} submits the cells in a file in order, each as a new cell.

### an earlier cell's value

When a cell ends on a value, later cells can use the value as `` `N ``. N is the number of the cell:

```plaintext
3> `2 + 1
int: 31
```

`` `N `` is the value cell N ended on the last time it ran, so after `:change`{:text}, `:redo`{:text} or `:replay`{:text} it's the value from that run. A cell that ends on a statement doesn't have a value, so `` `N `` isn't defined for it. If you define `` `N `` yourself, the session uses your definition. The session holds each value until you use `:reset`{:text}, as it holds the variables a cell defines.

### calling a function with words

In the native session, you can call a function that a cell defined by typing `:`{:text}, its name and then its arguments as words. This needs version 98.6.0 or later of the compiler:

```plaintext
1> greet(name: string, times: int) -> string => repeat("hello {name}", times) |> join(", ")
2> :greet "Ada Lovelace" 2
string: hello Ada Lovelace, hello Ada Lovelace
```

Spaces separate the words, and quotes keep a word with spaces together. The session reads each word by the type of its parameter, which can be a string, a number or a `bool`{:ghul}. If the last parameter is a sequence of these, it takes all the words that are left. A word is never an expression: for anything else, write the call in ghūl.

Tab completes the function's name. In a word for a string, it completes the path of a file. F1 shows the function's signatures and its `///`{:ghul} comment.

### going back, in the native session

The native session keeps its state after each of the last 20 cells, and can go back to one of them:

- When a cell crashes, the session tells you, goes back to how it was before that cell, and carries on with everything the earlier cells defined.
- Ctrl-C while a cell is running ends the cell and goes back to how it was before the cell ran, so the session doesn't keep anything the interrupted cell did.
- `:replay 3`{:text} goes back to how the session was before cell 3, then runs cell 3 and the later cells as `:redo 3..`{:text} does. If the session doesn't have the state from before cell 3, it goes back to the latest state it has from before that cell and names the cells that run again first.

A cell that calls `exit` ends the session with the status it gave, as it would end a program.

The session can't keep its state while a thread that a cell started is still running. After such a cell it tells you, for example `a thread is still running after cell 7, so until it ends the session can only go back to how it was before cell 7`{:text}. `Net` and `Process` start a thread the first time a cell uses them, and that thread doesn't end, so the session can't go back past that cell.

Going back doesn't undo what a cell did to a file: the file stays as the later cells left it. If a cell that runs again writes to a file the session still has open, it writes after what is already there. If you open a file, write it and close it in one cell, running that cell again writes the file afresh.

The .NET session doesn't keep earlier states, so `:replay`{:text} is for the native session only. Ctrl-C in the .NET session brings the prompt back and keeps everything the session has defined, including the definitions of the interrupted cell. .NET can't stop a running thread from outside, so the interrupted cell can go on running in the background until it finishes or the session ends.

### editing

At a terminal you edit the whole cell in place, however many lines it has. Enter on the last line submits the cell or waits for more, as described above, and Enter on an earlier line starts a new line there. Up and Down move between lines, and past the first or last line they bring back earlier cells, including those of earlier sessions. The session indents each line that follows a line opening a block, and removes the indent again as you type a closing word such as `fi`{:text}.

Tab completes the name being typed from everything the session has defined. If more than one name fits, it fills in as much as they share and lists them. Pressing Tab again shows them as a menu: Tab and the arrow keys move through it, Enter keeps the name chosen, and Escape puts back what you typed. F1 or Shift-Tab shows what the name at the cursor is.

Tab also helps you write a call:

- After a function's name, it types the `(`{:ghul}. If the first argument has to be a string, it types the opening quote too.
- At the start of an argument, it shows the function's parameters.
- In a string, it completes the path of a file or directory.

If a call on one line is only missing its closing quote and brackets, you can press Enter without typing them: the session adds them and runs the cell. For example, you can type `IO.File.read_all_text("notes.txt`{:text} and press Enter.

Home and End, or Ctrl-A and Ctrl-E, go to either end of a line. Ctrl-Left and Ctrl-Right, or Alt-B and Alt-F, move by a word. Ctrl-U and Ctrl-K delete to either end of the line, and Ctrl-W deletes the word before the cursor. Ctrl-L clears the screen.

At the prompt, Ctrl-C sets aside what you have typed: it stays on the screen marked `^C`{:text}, a new prompt with the same number takes its place, and Up brings it back from history. Ctrl-D in an empty cell exits the REPL.

The session colors what you type as you type it, in the same colors as the examples on this site, and colors the line an error points at. Choose the colors with `ghul repl --theme dark`{:sh}, `--theme light`{:sh} or `--theme none`{:sh}, or set `NO_COLOR`{:text} to turn them off.

### commands

A line starting with `:`{:text} is a command:

| command | what it does |
| --- | --- |
| `:cells`{:text} | lists the cells, each with how it last ended |
| `:cells 3`{:text} | shows the whole of cell 3 |
| `:redo 3`{:text} | runs cell 3 again, as it now stands |
| `:redo 3..`{:text} | runs cell 3, then every later cell that ran to the end |
| `:change 3`{:text} | changes the text of cell 3, then runs it |
| `:replay 3`{:text} | goes back to before cell 3, then runs it and the later cells (native session) |
| `:type EXPRESSION`{:text} | shows the type of an expression without running it |
| `:types off`{:text}, `:types on`{:text} | shows values without or with their types |
| `:complete TEXT`{:text} | lists what could follow some text |
| `:hover TEXT`{:text} | shows what the end of some text refers to |
| `:ref FILE`{:text} | references an assembly in every later cell (.NET session) |
| `:nuget PACKAGE [VERSION]`{:text} | references a NuGet package and what it depends on, the latest stable release without a version (.NET session) |
| `:NAME WORDS`{:text} | calls the function `NAME` with words as its arguments (native session) |
| `:save FILE`{:text} | writes every cell to a file |
| `:load FILE`{:text} | submits each cell in a file, in order |
| `:reset`{:text} | starts a new session |
| `:help`{:text} | lists the commands and keys |
| `:quit`{:text} | exits the REPL |

Call a C# extension method as the static method it is, through its class, and pass `_` for an optional argument to use its default:

```plaintext
1> :nuget Humanizer.Core 2.14.1
restoring Humanizer.Core
referenced Humanizer
1> Humanizer.NumberToWordsExtension.to_words(1234, _)
string: one thousand two hundred and thirty-four
```

### how a session differs from a file

The session compiles each cell as a small library of its own. Compiler messages refer to the third cell as `cell-3`{:text}.

A new definition replaces a name for later cells rather than changing what has already run: code compiled earlier keeps what it was compiled against. A `partial` or `impl` block in a later cell defines the type again, so a function that takes the earlier type still takes that one until you define the function again.

A later cell can extend a class or trait that an earlier cell defined, since each cell is another assembly. The compiler still treats the hierarchy as closed, so a `case` that covers every subclass doesn't need an `else`. If a later cell adds a subclass, code compiled before it raises an exception when it gets a value of the new type, rather than treating it as one of the types it was compiled against.

A cell's top-level statements can't `await`, because the session runs each cell and shows its value before it reads the next one. Inside a cell, `Concurrency.run(() => ...)` runs asynchronous code until it completes and returns its result.

A name that begins with `_` is visible to later cells, as it is to the rest of a file:

```plaintext
15> _helper() -> int =>
  |     42
  |
16> _helper() + 1
int: 43
```

`ghul repl --no-server`{:sh} starts a new compiler for each cell in the .NET session instead of keeping one running. Starting it each time takes about a second a cell, rather than tens of milliseconds.

## notebooks

`ghul jupyter install`{:sh} installs a [Jupyter](https://jupyter.org) kernel for ghūl, so you can run ghūl in a notebook. Each notebook cell is a cell of the same kind of session the REPL runs:

```sh
ghul jupyter install
```

On Linux x64 and arm64, the kernel compiles cells to native code, as the [native REPL](/native#the-repl) does, and doesn't need .NET. If you installed `ghul`{:sh} as a .NET tool, the kernel runs cells on .NET instead, and `ghul jupyter --target native install`{:sh} installs the native kernel. `ghul jupyter uninstall`{:sh} removes the kernel. The [`ghul.jupyter`{:text}](https://www.nuget.org/packages/ghul.jupyter) .NET tool installs the .NET kernel on its own, with `ghul-jupyter install`{:sh}.

To use it in VS Code, install the Jupyter extension, then reload the window (**Developer: Reload Window**), since the Jupyter extension only looks for kernels when it starts. Open or create a `.ipynb`{:text} file, choose **Jupyter Kernel...** from the kernel picker, and pick **ghūl**. The ghūl extension highlights the cells. A cell keeps the language it was created with, so cells made before the ghūl kernel was chosen stay in their earlier language until you change it from the language indicator at the cell's bottom right.

A cell's value shows as text, with an image beside it if the value has one, such as a ghul.raster image. [`display` and `update_display`](/runtime-library#displaying-values) show values the same way while a cell runs. A line of output written as `<<image path>>` shows that PNG, JPEG or GIF file. The .NET kernel shows a sequence of tuples as a table, and the native kernel shows it as text.

A later cell can use the value a cell ended on as `` `N ``, where N is the execution count the notebook shows beside it, as in `Out[N]`.

The notebook's stop button interrupts a running cell, as Ctrl-C does in the REPL: the native kernel goes back to how it was before the cell, and the .NET kernel keeps what the cell defined. Hover isn't available in a notebook cell.

The kernel compiles cells with the compiler `ghul`{:sh} installs, and installs one the first time it needs it.
