# calling ghūl from C

You can write a function in [native](/native) ghūl and call it from a C or C++ program. Write `@export` before the function, and build the project as an object file, which the C program links. This project has two functions for C to call:

<GhulExample name="calling-ghul-1" />

This is the C program that calls them, `main.c`{:text}. The output shown above is what it prints:

```c
#include <stdio.h>
#include "calling-ghul-1.h"

int main(void) {
    printf("%d\n", sum_of_squares(4));
    printf("%d %d\n", is_prime(97), is_prime(98));
}
```

`ghul build`{:sh} writes the object file and a C header that declares the functions. Both are in `out/native/`{:text}, and you link the object as you link any other:

```sh
ghul build
cc -Iout/native main.c out/native/calling-ghul-1.o -lm
```

Everything on this page works on the native target only. The compiler reports an error for `@export` in a program for .NET or WebAssembly.

## exporting a function

`@export()` gives the function its own name in C, and `@export("is_prime")` gives it the name in the quotes. You can export a global function or a static method, if it has a body and isn't generic.

Each parameter must be a number, a `word`, a `uword` or a pointer, such as `byte ptr`. The function can return any of those, or be `void`{:text}. The compiler reports an error for a `bool`, a `char`, a `string` or an object. To return a true or false value to C, return an `int`.

Always write the return type of an exported function. The compiler doesn't infer it: if you leave it out, the function is `void`{:text}.

## the project

An object project has the kind `object` in its manifest, `ghul-project.json`{:text}:

```json
{
    "name": "calling-ghul-1",
    "kind": "object",
    "requires": { "compiler": ">=96.11.0" },
    "targets": ["native"],
    "sources": ["calling-ghul-1.ghul"],
    "dependencies": { "ghul-runtime": { "version": ">=63.11.0" } },
    "post-build": [["cc", "-Iout/native", "main.c", "out/native/calling-ghul-1.o", "-lm", "-o", "out/native/calling-ghul-1"]],
    "runs": "out/native/calling-ghul-1"
}
```

The `post-build` command links the C program each time you build the project, so you don't need to run `cc`{:sh} yourself. [Build commands](/tooling#build-commands) describes `pre-build` and `post-build`. `runs` names the program that the command links, so that `ghul run`{:sh} and `ghul test`{:sh} run it. If `post-build` doesn't write that program, the build fails.

If you build the C program in another way, such as with `make`{:sh}, leave out `post-build` and `runs`. `ghul run`{:sh} then reports an error, because it can't run an object.

An object project doesn't have an entry point, so the compiler reports an error for top-level statements or a function named `entry`.

The object contains the ghūl runtime library and the garbage collector, so the C program doesn't need any other ghūl file. Link with `-lm`{:sh} if the program uses functions such as `sqrt`. If the project uses C libraries of its own, link those too: the comment at the top of the header lists them. To make the C program smaller, pass `-Wl,--gc-sections`{:sh} to `cc`{:sh}. The linker then leaves out the parts of the runtime library that the program doesn't use.

## the header

The header works in both C and C++. It declares each exported function with these types:

| ghūl | C |
| --- | --- |
| `byte`, `short`, `int`, `long` | `int8_t`{:text}, `int16_t`{:text}, `int32_t`{:text}, `int64_t`{:text} |
| `ubyte`, `ushort`, `uint`, `ulong` | `uint8_t`{:text}, `uint16_t`{:text}, `uint32_t`{:text}, `uint64_t`{:text} |
| `word`, `uword` | `intptr_t`{:text}, `uintptr_t`{:text} |
| `single`, `double` | `float`{:text}, `double`{:text} |
| `byte ptr` | `char *`{:text} |
| any other pointer, such as `int ptr` | a pointer to the C type of the same width, such as `int32_t *`{:text} |
| a pointer to a struct | `void *`{:text} |

## passing text

A `string` can't cross to C, so pass the address of the text. To read the text at an address, use `Ghul.Interop.read_utf8`. To return text, write it into a buffer that the C program passes with its size:

<GhulExample name="calling-ghul-2" />

```c
#include <stdio.h>
#include "calling-ghul-2.h"

int main(void) {
    char buffer[32];

    if (sort_words("pear apple fig", buffer, sizeof buffer) >= 0) {
        printf("%s\n", buffer);
    }

    printf("%d\n", sort_words("pear apple fig", buffer, 4));
}
```

`text` and `buffer` are [pointers](/calling-c#pointers), which the compiler doesn't check. `@@suppress("unsafe-pointer")` turns off the warning it reports for each use of one.

## keeping objects between calls

C can't hold a ghūl object. Keep the object in ghūl code, and give C a number that stands for it:

<GhulExample name="calling-ghul-3" />

```c
#include <stdio.h>
#include "calling-ghul-3.h"

int main(void) {
    int id = average_new();

    average_add(id, 2.0);
    average_add(id, 5.0);

    printf("%.1f\n", average_value(id));
    printf("%d\n", average_add(99, 1.0));
}
```

Don't give C the address of an object to keep. The garbage collector doesn't search memory that the C program allocated, so it can release an object that only C refers to.

## exceptions

C code can't catch a ghūl exception. If an exception leaves an exported function, the program reports the exception and ends with exit status 134. To report a failure to the C program instead, catch the exception and return a value that stands for it, as `average_add` does above.

## threads

C can call an exported function on any thread, including one that the C program started, and on several threads at once. Functions that share collections or other objects need a [mutex](/threads#sharing-state), as they do in any ghūl program with threads.

## limits

- The object links with glibc 2.35 or later, on x64 and arm64. You can't link it with musl.
- A program can link only one ghūl object. If you link two, the linker reports a duplicate symbol named `$ghul_only_one_object_per_program`{:text}. Put all the functions that C calls in one project.
- You can link the object into an executable, but not into a shared library.
- If you link with `-static`{:sh}, pass `-Wl,--eh-frame-hdr`{:sh} as well. Otherwise an exception that ghūl code catches ends the program.
- The runtime library handles `SIGSEGV` and other fatal signals. The garbage collector uses `SIGPWR` and `SIGXCPU` to stop threads, so don't block those two.
- `write_line` and C's `printf` each have a buffer of their own. If a program uses both, flush each one to keep the output in order.

## building a program around C

You can also have `ghul`{:sh} link the executable. Give the project the kind `program`, leave out the entry point, compile the C in a `pre-build` command, and name its object file in `native.link`{:text}:

```json
{
    "name": "calling-ghul-4",
    "kind": "program",
    "requires": { "compiler": ">=96.11.0" },
    "targets": ["native"],
    "sources": ["calling-ghul-4.ghul"],
    "dependencies": { "ghul-runtime": { "version": ">=63.11.0" } },
    "pre-build": [["cc", "-c", "main.c"]],
    "native": { "link-mode": "dynamic", "link": ["main.o"] }
}
```

<GhulExample name="calling-ghul-4" />

`main` is in the C file. `ghul`{:sh} doesn't write a header for a program, so the C file declares the function itself:

```c
#include <stdint.h>
#include <stdio.h>

int32_t sum_of_squares(int32_t count);

int main(void) {
    printf("%d\n", sum_of_squares(4));
}
```

`ghul run`{:sh} builds the program and runs it.
