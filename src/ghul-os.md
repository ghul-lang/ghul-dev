# ghūl OS

ghūl OS is a small operating system for x86-64 PCs, written in ghūl with a little assembly. It has a microkernel, which does the scheduling, virtual memory and inter-process communication (IPC). The disk driver, the file system, the display, the console and the shell run in user mode. All of them, the kernel included, are ghūl programs, with classes, closures, exceptions and garbage collection. The ghūl compiler runs on it too.

The source is at [ghul-lang/ghul-os](https://github.com/ghul-lang/ghul-os). You run the system in QEMU, a virtual machine. A development build has also run on one real PC, which loaded it over the network.

<GhulOsVideo description="A video of ghūl OS: the shell, the text editor with a coding agent, the monitor, and programs in windows." />

The preview is the last part of the full video. Both play at real speed. The text in the editor, the coding agent and the monitor is larger than it is when you run the system.

<GhulOsDiagram description="In user mode, the shell, the compiler and your own programs make IPC calls to the services: display, console, file system and disk driver. Below them, the kernel has the scheduler, virtual memory, IPC and device access. Below that is the hardware." />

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

`points.clear(); while true do od`{:ghul} clears the list and then never ends. Pressing Ctrl-C interrupts it, and the list has its two points again. One process runs all your lines, and it makes a checkpoint before each one. If a line crashes, or you interrupt it, the kernel rolls the process back to the checkpoint. Checkpoints are copy-on-write: the kernel copies a page of memory only when the process first writes to it.

You can also draw a picture with [ghul-raster](https://github.com/ghul-lang/ghul-raster), and show it below the prompt:

```ghul
let image = Raster.IMAGE(200, 100)
image.clear(255ub, 255ub, 255ub)
image.line(10.0, 90.0, 190.0, 10.0)
show(image)
```

You can keep a program in a file too. `edit("hello.ghul")`{:ghul} opens the file in a text editor, and `run("hello.ghul")`{:ghul} compiles the program and runs it. The program can read what you type.

The editor marks the errors in a program as you type. When you type a `.`{:ghul}, or press Ctrl-Space, it lists the names that you can write there. Press Ctrl-E to see the declaration of the name at the cursor, and Ctrl-P to go to the next error.

If a program has several files, put them in a directory and give `run` its name. The compiler process stays running and has already compiled the libraries, so a program such as the clock [below](#windows) starts in a second or two.

## processes and services

Each program runs as a process, with its own address space and its own garbage collector. A process can't access another's memory, unless the two set up shared memory. If a process crashes, the kernel terminates it and the others carry on.

The scheduler is preemptive and round-robin, with a time slice of 10 ms.

Access control is based on capabilities. A process can use only the resources that its parent gave it: a memory limit, and handles for the services it can call. For example, a process without a handle for the file service can't open a file.

A service is a process that others can call by IPC. The arguments and results of a call are ghūl values. You mark their types `@reflected()`{:ghul}, so that the library can serialize and deserialize them:

<GhulExample name="ghul-os-counts" />

This program is a service that counts the words in a text. It receives calls at a port, which it gets from its parent process:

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

A call returns a future, so calls are asynchronous: a process can carry on with other work while it waits for the reply. When a process exits, the kernel terminates its child processes, so this service stops when its caller exits.

## windows

A program can open windows with [ghul-gui](https://github.com/ghul-lang/ghul-gui), which draws buttons, text fields and other widgets. The same source also runs on Linux with an X11 display.

![The ghūl OS screen, with a clock and some pendulums in two windows. The shell's prompt is behind them.](/ghul-os-windows.png)

The disk has four examples: a clock, pendulums, an order form, and a monitor that shows how busy the processor is and how much memory is in use. `run`{:ghul} waits until a program ends, and `start`{:ghul} gives you the prompt back while the program runs:

```ghul
run("examples/monitor")
start("examples/clock")
start("examples/pendulums")
```

`started()`{:ghul} lists the programs that are running, with their numbers, and `stop(1)`{:ghul} ends the first one. If a program that you start writes text or reads a line, it gets a terminal window for that.

`explore()`{:ghul} opens a window that lists the files on the disk. Double-click a directory to open it, or a text file to edit it. To run a program, select its directory or its source file and click Run.

To move a window, drag its title bar. To close it, click the button at the right of the title bar or press Alt-F4. Alt-Tab goes to the next window. The window with the blue title bar gets what you type. To type at the prompt again, click the console or press Ctrl-Alt-F1.

To see how an example works, open its source, as in `edit("examples/clock/face.ghul")`{:ghul}. You can change it and run it again.

## trying it

You need a Linux computer with an x86-64 processor. Each [release](https://github.com/ghul-lang/ghul-os/releases) has the kernel, a disk image and a script that starts them in QEMU. On Debian or Ubuntu, run:

```sh
sudo apt-get install ovmf qemu-system-gui qemu-system-x86
curl -fLO https://github.com/ghul-lang/ghul-os/releases/latest/download/ghul-os-x86-64.tar.xz
tar -xf ghul-os-x86-64.tar.xz
ghul-os/start.sh
```

The system's screen is in a window, and you can type there or in the terminal. The virtual machine has 3 GB of memory. If you don't have access to `/dev/kvm`, the system still runs, but much more slowly.

The disk has the shell, the compiler and about 1,700 programs from [Rosetta Code](https://rosettacode.org). For example, this one draws a fern:

```ghul
run("rosetta/barnsley-fern")
```

`exit()`{:ghul} shuts the system down.

### building it

To build the system from its source, you also need the [`ghul`{:sh} command](/getting-started) and GNU binutils:

```sh
sudo apt-get install binutils
```

To build a small kernel that writes a line and halts, and boot it in QEMU:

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

[The README](https://github.com/ghul-lang/ghul-os#starting-it) has the commands that build a disk image with the shell and the compiler, and boot it. The first build takes several minutes, and it needs about 5 GB of memory.

### keeping your files

What you save stays on the disk image, so it is still there when you start the system again. When you build a new disk image, you lose the files on the old one. To keep files between builds, make a second disk. This one has room for 64 MB:

```sh
files/image.sh out/saved.img make 16384
```

Then add `DISK2=out/saved.img`{:sh} to the command that boots the system. The files on that disk are in the directory `saved`:

```ghul
IO.File.write_all_text("saved/notes.txt", "remember this")
```

The system can also keep `saved` in a file on a USB stick. [The README](https://github.com/ghul-lang/ghul-os#keeping-your-files-on-a-usb-stick) explains how to set that up.

## what it can't do

- It doesn't support networking.
- It doesn't support multiprocessing (SMP): it uses only one processor core.
- The release doesn't include the driver for USB keyboards, mice and sticks. You can type in QEMU without it, because the virtual machine has a PS/2 keyboard and mouse. If you build the system yourself, you can [add it](https://github.com/ghul-lang/ghul-os#starting-it). The driver supports xHCI controllers, and hubs.
- It doesn't have a driver for a PC's own disks. It can use virtio disks, which QEMU and other virtual machines provide, and one file on a FAT32 USB stick.
- It can't play sound.

[How ghul-os works](https://github.com/ghul-lang/ghul-os/blob/main/docs/how-it-works.md) describes the system in more detail.
