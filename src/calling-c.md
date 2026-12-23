# calling C libraries

A [native](/native) ghūl program can call a C function directly. To declare the C function, write `@extern` before a function without a body. The ghūl signature is the whole declaration:

<GhulExample name="calling-c-1" />

::: warning foreign code is unsafe
The compiler doesn't read C headers, so it can't check that a declaration matches the C function it refers to. A wrong parameter type, a buffer shorter than the length passed with it, or a pointer used after the memory it points to is released is undefined behavior, as it is in C. The program can crash, or carry on with corrupted memory.
:::

The examples here are for the native target. Each one was built and run as a native executable, and the output shown is what it printed. You can also use `@extern` on .NET, which loads the library as it does for `DllImport`. The compiler's documentation lists [what differs between the targets](https://github.com/ghul-lang/ghul/blob/main/docs/targets.md#foreign-functions).

## declaring a C function

`@extern(module, name)` takes the library that provides the function, and the C name of the function. For a function in the C library, the module is `"libc"`, or empty. The ghūl function can have any name.

The scalar types cross as the C types of the same width: `int` is a C `int`, `long` an `int64_t`, `double` a `double`, and `byte` and `ubyte` are a C `signed char` and `unsigned char`. Declare a C pointer that the program only holds and passes back, such as a handle, as a `word`.

## strings

A `string` argument crosses as a NUL-terminated UTF-8 copy, made for the call and released after it. For a function that returns a string, say who owns the text: `result = "copy"` copies text the C library keeps, and `result = "take"` copies text the C library allocated and then frees it:

<GhulExample name="calling-c-2" />

A null pointer becomes an absent string, so the return type is `string?`. If the library has its own deallocator, use `free = "name"` to name the function that `result = "take"` frees the text with.

## out-parameters

A reference, such as `int ref`, crosses as the address of the variable, so a C function that writes through an `int *` writes into it:

<GhulExample name="calling-c-3" />

The address is valid for the call only. The same works for a field or an array element, and for `word ref` where the C function writes a pointer, as `sqlite3_open` does.

## buffers and variadic functions

An `ARRAY[ubyte]` crosses as the address of its first byte, so the C function reads or writes the array's own bytes. The length is a separate argument, as it is in C. To call a variadic function such as `printf`, use `variadic = n`. The parameters from the `n`th on are then passed as C passes variadic arguments:

<GhulExample name="calling-c-4" />

The length isn't checked against the array: passing a length greater than the array's count is a bug in the caller. To call the function with different argument types, write a separate declaration of the same C function.

## errors

With `errno = <value>`, the function returns `Result[T, int]`. The value is the result that signals failure, and the `ERROR` variant holds the C library's `errno`, read straight after the call. `Ghul.Interop.error_text` returns the C library's description of it:

<GhulExample name="calling-c-5" />

`errno = "negative"` treats any negative result as failure. `errno = "set"` clears `errno` before the call and treats a nonzero `errno` after it as failure, for the few functions documented to be used that way, such as `strtol`.

## C structs

Write `@layout("c")` before a struct to lay out its fields as C lays out a struct with the same fields: in the order they are declared, each aligned to its own size, with the padding C puts between them. A reference to the struct crosses as its address:

<GhulExample name="calling-c-6" />

`Ghul.Interop.size_of` returns the struct's C `sizeof`. `@layout("c")` affects layout only. The compiler doesn't check the fields, so make sure the declaration matches what the C code expects. A reference field, such as a `string`, is laid out as a pointer, and a `bool` takes one byte, as a C `_Bool` does. ghūl doesn't have an equivalent of bit-fields or C unions, and you can't pass a struct by value.

## reading memory through a pointer

`Ghul.Interop.read` reads a value of any type at an offset from an address the C library returned, and `write` writes one. `read_utf8` copies the NUL-terminated text at an address, and `copy_bytes` copies a number of bytes:

<GhulExample name="calling-c-7" />

The reads are unchecked: an address that isn't readable, or memory that doesn't hold what is read, is undefined behavior. `Ghul.Interop.elements` returns the address of an array's first element, which is valid while the array is kept alive.

## pointers

You can also declare a C pointer as a pointer type, such as `int ptr`. `p!` is the value at the address, and `p! = v` writes it. `p + n` is a pointer `n` elements further on, and `n` must be a `word`. `p - q` is the number of elements between two pointers:

<GhulExample name="calling-c-12" />

The compiler reports a warning, `unsafe-pointer`, for each read or write through a pointer, and for each cast that makes one. `@@suppress("unsafe-pointer")` at the top of the file turns the warning off.

`cast (int) -> int(address)` makes a function value from the address of a C function. The type must match the C function, because the compiler can't check it.

`dlsym` finds a function in the libraries a running program has loaded, so this example is [linked dynamically](#linking-against-a-system-library).

## callbacks

If a C function takes a pointer to a function, declare that parameter with a function type, and pass the name of a ghūl function. `qsort` calls `descending` to compare two elements of the array:

<GhulExample name="calling-c-11" />

The parameters and the result of the function must be numbers, `word`s or pointers. Pass a global function or a static method by its name. The compiler reports an error for a function literal, an instance method, or a function value in a variable. If the C function takes an argument to hand back to the callback, use it to pass what the callback needs.

C can keep the pointer and call the function later, on any thread. An exception can't pass through C code, so if one leaves the callback, the program reports it and ends with exit status 134.

To have a C program call ghūl, rather than ghūl call C, see [calling ghūl from C](/calling-ghul-from-c).

## memory C keeps

A foreign argument is valid for the call only. If the C library keeps a pointer to memory after the call returns, that memory must stay where it is, and stay alive, for as long as the library uses it. Use a `Ghul.Interop.PINNER` to hold it: `pin` gives the address of an array, `pin_utf8` the address of a NUL-terminated copy of a string, and `keep` keeps any object alive. Disposing the pinner releases every pin at once:

<GhulExample name="calling-c-8" />

`pin_struct` copies a struct into pinned memory, for a struct the library keeps the address of across calls, and returns a `Pinned` whose `value` reads back what the library wrote. If the library still holds a pointer after its pinner is disposed, that is a use-after-free, and it isn't checked, so dispose the pinner only after releasing whatever C resource holds the pointers.

The garbage collector doesn't scan memory the C library allocated with `malloc`, so a ghūl object referred to only from there isn't kept alive. That is why the pin is needed.

## handles

A `Ghul.Interop.HANDLE` subclass holds a resource the C library owns, by its address, and releases it exactly once with the library's own function:

<GhulExample name="calling-c-9" />

`address` throws once the handle has been released, so a released handle can't be passed to C by mistake. A handle doesn't have a finalizer: release it explicitly, with `dispose` or `use`.

## linking against a system library

By default, `ghul`{:sh} links a program statically against musl, so any library it calls must be a static archive built for musl. To link the program against the system's glibc and shared libraries instead, set `"link-mode": "dynamic"` in the `native` section of the manifest, and declare the C libraries the program uses under `"system-libraries"`:

<GhulExample name="calling-c-10" />

The example's manifest, `ghul-project.json`{:text}:

```json
{
    "name": "calling-c-10",
    "kind": "program",
    "targets": ["native"],
    "sources": ["calling-c-10.ghul"],
    "dependencies": { "ghul-runtime": { "version": ">=42.7.0" } },
    "native": {
        "link-mode": "dynamic",
        "system-libraries": {
            "zlib": { "soname": "libz.so.1", "version": "^1.2.11", "libraries": ["z"], "install": { "debian": "zlib1g" } }
        }
    }
}
```

`soname` is required: it is the shared library the program is built against, and the dynamic loader checks it again when the program starts. `libraries` lists the names of the libraries to link, as `lib<name>`. `version` is a range of the library's release; the build checks it against the version that pkg-config reports for the installed library. `install` names what to install. If the library is missing, `ghul build`{:sh} shows that name in its message.

`ghul build`{:sh} finds the library where the dynamic loader finds it, through the runtime file given by its soname, such as `libz.so.1`{:text}. So you only need to install the library's runtime package (`zlib1g`{:text} on Debian and Ubuntu), not its development package, and you don't need a C compiler. The program then needs glibc and the library on the machine it runs on, whereas a statically linked program runs on any Linux.

## a library of bindings

In a library project, you can declare the C libraries the library calls under `native.system-libraries` in its manifest. `ghul`{:sh} then checks and links every program that depends on the library against them, and the program's manifest doesn't need to mention the C library. The [zlib example](https://github.com/ghul-lang/ghul-examples/tree/main/zlib) in ghul-examples is one such library, `ghul-zlib`. Another project can depend on it from git, pointing at a branch and a directory of the repository:

```json
"dependencies": {
    "ghul-runtime": { "version": ">=42.7.0" },
    "ghul-zlib": { "git": "https://github.com/ghul-lang/ghul-examples", "branch": "main", "directory": "zlib/ghul-zlib" }
},
"native": { "link-mode": "dynamic" }
```

It keeps zlib's `z_stream` in a `PINNER` across calls to `deflate` and `inflate`, and pins the input and output buffers that the stream points into on the same `PINNER`.

## linking statically

To link a C library statically, so that the program runs on any Linux, build the library for musl and name the archive in the manifest's `native.link`{:text}, or its directory in `native.library-paths`{:text}. `ghul build`{:sh} refuses the distribution's own archives, such as `/usr/lib/x86_64-linux-gnu/libz.a`{:text}, which are built for glibc.

## what doesn't cross

The compiler reports an error for a parameter that is a class, a tuple, an array of anything but `ubyte`, or a struct passed by value.
