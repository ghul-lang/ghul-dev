# network connections

::: tip not in the browser
You can open connections with `Net` on the [native target](/native), on .NET, and in WebAssembly under Node. A program in a browser can't open a network connection, so in a browser every operation returns `IO.Error.UNSUPPORTED`, and you can't run the examples on this page there: build them with `ghul build --target native`, or read the output shown beside each one.
:::

`Tcp.connect(host, port)` looks `host` up and connects to the first of its addresses that answers. `send_line` sends a line, and `receive_line` waits for the next one:

<GhulExample name="network-1" />

`Tcp`, `Endpoint`, `Address` and the other names on this page are in `Net`, except `Error`, which is `IO.Error`; the servers below import it with `use IO.Error`. Every operation that waits returns a `Concurrency.Future` of a `Result`. The program awaits the future, and `!` unwraps the result. `receive_line` returns null once the other end has finished sending, which is why the example's `while let` loop ends. For a line longer than 1 MiB, it returns `Error.LINE_TOO_LONG` instead, so a client that never ends its line can't fill the program's memory. `receive_line(max_length)` sets a different limit for one line.

`use` closes a connection when the block that holds it ends, however it ends. In the example, `let connection = use await Tcp.connect(...)!` keeps the connection open until the program ends. In the servers below, the statement `use connection` closes each client's connection when the function serving it returns. The servers hold their listeners without `use`, because they close them explicitly, with `close()`.

## failures

A failure that a program should handle is an `IO.Error`, the same type every `IO`, `Net` and `Process` operation fails with: `NOT_FOUND`, `REFUSED`, `UNREACHABLE`, `TIMED_OUT`, `ADDRESS_IN_USE`, `PERMISSION_DENIED`, `BROKEN`, `CLOSED`, `LINE_TOO_LONG`, `TIME_LIMIT`, `UNSUPPORTED` or `OTHER`. A [`!`](/unions-and-pattern-matching#option-shaped-unions) on a failed result throws. To handle a failure where it happens, test the result with `if let`, as the servers below do. If the program has a bug, such as starting a second receive on a connection while one is waiting, the operation throws.

To limit how long an operation can wait, give it a [time limit](/async-and-generators#time-limits-and-cancellation), as in `Concurrency.timeout(5000, () => listener.accept())`.

## servers

`Tcp.listen(port)` listens on every interface, and `Tcp.listen(Endpoint(Address.LOOPBACK, port))` listens on the loopback only. With port 0, the system chooses a free port, and the listener's `endpoint` shows which one it chose. `accept()` waits for the next client to connect.

`Concurrency.detach` runs a future without anything waiting for it, so a server can serve each client while it waits for the next. A failure in a detached future is written to standard error. Once the program closes the listener, `accept` returns `Error.CLOSED`, which is how this echo server stops:

<GhulExample name="network-2" />

On every target, a program ends when its last statement finishes. Any detached future still waiting at that point is abandoned.

## a chat server

A chat server keeps a list of the clients connected to it and sends each line that one client sends to all the others. If a send fails, the server drops that client:

<GhulExample name="network-3" />

The server and the clients that talk to it run on one thread: each `await` lets the others carry on while it waits.

## bytes

A `Connection` reads into and writes from two `IO.Bytes` buffers, its `input` and `output`. `receive()` adds whatever has arrived to `input`, and `receive_bytes(count)` waits for exactly `count` bytes. You read an `IO.Bytes` from the front with `take`, `take_line` and `take_text`, and you write to its back with `put` and `put_line`. An `IO.Bytes` never waits and never touches the network, so you can test code that reads or writes a protocol through one without opening a real connection.
