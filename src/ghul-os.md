# ghūl OS

ghūl OS is a small operating system for x86-64 PCs, written in ghūl with a little assembly. The kernel, the disk driver, the file system, the console and the shell are all ghūl programs, with classes, closures, exceptions and garbage collection. The ghūl compiler runs on it too.

The source is at [ghul-lang/ghul-os](https://github.com/ghul-lang/ghul-os). You run the system in QEMU, a virtual machine. It hasn't been tried on a real PC yet.

![Programs, such as the shell, the compiler and your own, call services: display, console, files and the disk driver. The services are programs too. Below them, the kernel manages memory, gives programs turns, passes calls on and lends devices. Below that is the machine.](/ghul-os.svg)

## at the shell

You type ghūl at the shell's prompt. The compiler compiles each line, and the shell runs it and shows the result:

```plaintext
1> 6 * 7
int: 42
2> struct POINT(x: int public, y: int public)
3> double(n: int) -> int => n * 2
4> let points = [POINT(1, 2)] |> LIST(), count mut = double(20)
5> points.add(POINT(count, 4)); count = count + 1
6> "{points} {count}"
string: [POINT(x = 1, y = 2), POINT(x = 40, y = 4)] 41
7> points.clear(); while true do od
^C
the line was interrupted, and what it did was undone
8> points.count
int: 2
```

`points.clear(); while true do od`{:ghul} clears the list and then never ends. Pressing Ctrl-C stops it, and the list has its two points again. One program runs all your lines, and it marks its state before each one. If a line crashes, or you interrupt it, the kernel puts the program's memory back to how it was at the mark.

You can also draw a picture with [ghul-raster](https://github.com/ghul-lang/ghul-raster), and show it below the prompt:

```ghul
let image = Raster.IMAGE(200, 100)
image.clear(255ub, 255ub, 255ub)
image.line(10.0, 90.0, 190.0, 10.0)
show(image)
```

You can keep a program in a file too. `edit("hello.ghul")`{:ghul} opens the file in a text editor, and `run("hello.ghul")`{:ghul} compiles the program and runs it. The program can read what you type.

## programs and services

Each program has its own memory and its own garbage collector, and can't reach the memory of another unless the two agree to share some. If a program crashes, the kernel stops it and the others carry on.

A program can use only what the program that started it gave it: some memory, and handles for the services it can call. For example, a program that isn't given the file service can't open a file.

A service is a program that others can call. The values that a call sends and returns are ghūl values. You mark their types `@reflected()`{:ghul}, so that the library can turn them into bytes and back:

<GhulExample name="ghul-os-counts" />

This program is a service that counts the words in a text. It receives calls at a port, which it gets from the program that starts it:

<GhulExample name="ghul-os-counter" />

This program starts the service from a file on the disk, and calls it:

<GhulExample name="ghul-os-asker" />

It writes:

```plaintext
the: 2
cat: 1
and: 1
hat: 1
```

A call returns a future, so a program can carry on with other work while it waits for the answer. When a program ends, the kernel stops the programs that it started, so the service stops when its caller ends.

## windows

If you give a program the display service, it can open windows with [ghul-gui](https://github.com/ghul-lang/ghul-gui), which draws buttons, text fields and other widgets. One window is in front at a time, in the middle of the screen, and it gets the keys and the mouse. [How ghul-os works](https://github.com/ghul-lang/ghul-os/blob/main/docs/how-it-works.md#windows) describes what you add to a program to use it.

## trying it

You need a Linux computer with an x86-64 processor, the [`ghul`{:sh} command](/getting-started), GNU binutils, QEMU and the OVMF firmware. On Debian or Ubuntu, install the last three with:

```sh
sudo apt-get install binutils ovmf qemu-system-x86
```

To build a small kernel that writes a line and stops, and start it:

```sh
git clone https://github.com/ghul-lang/ghul-os
cd ghul-os
./build.sh
./run.sh
```

To build the two programs above, run them on the system and check what they write:

```sh
./test.sh calls
```

[The README](https://github.com/ghul-lang/ghul-os#starting-it) has the commands that build a disk with the shell and the compiler, and start it. The first build takes several minutes, and it needs about 5 GB of memory.

## what it can't do

- It doesn't support networking.
- It uses only one processor.
- It can't use a USB keyboard or mouse.
- It only has a driver for virtual disks, which QEMU and other virtual machines provide.

[How ghul-os works](https://github.com/ghul-lang/ghul-os/blob/main/docs/how-it-works.md) describes the system in more detail.
