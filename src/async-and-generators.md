# async and generators

::: tip editable examples
You can edit and run every example on this page here: click the pencil to open it in an editor, change it, and run it in your browser. Errors, hovers and completions come from the ghūl compiler as you type.

The [async-await](/examples/async-await) and [generators](/examples/generators) examples are whole programs you can run here, or build from the [ghul-examples repository](https://github.com/ghul-lang/ghul-examples).
:::

Two kinds of ghūl function can return control to their caller partway through and later carry on from the same point: an asynchronous function does so at an `await` whose task hasn't completed, so the thread isn't blocked while it waits, and a generator does so at each `yield`, producing its sequence one element per request. A function that contains `await` is asynchronous, and must return a task such as `Concurrency.Future[T]`. A function that contains `yield` is a generator, and must return an iterable such as `T{}`. Either way, you write the body as ordinary code that runs top to bottom.

## asynchronous code

A function that contains `await` is asynchronous, and must return `Concurrency.Future[T]`, or `Concurrency.Future` if it doesn't produce a value. The compiler turns only an asynchronous function into a state machine that can suspend and resume. A function that returns a `Concurrency.Future` without containing `await` is an ordinary function, and its callers can still `await` the task it returns. [Top-level statements](/syntax.html#top-level-statements) can `await` as well, and so can an [`entry` function](/definitions.html#the-entry-point) that returns a `Concurrency.Future`: the program keeps running until their task completes.

Inside such a function, `await e` evaluates to the result of the task `e` once it completes. `let x = await e;` defines a local variable holding the result, and the rest of the function continues:

<GhulExample name="control-flow-46" />

`await e;` as a bare statement is the value-less form: it waits for `e` to complete and discards any result. Use it when you only care that the work has finished:

<GhulExample name="control-flow-47" />

`await` can also appear inside the body of a `for` or `while` loop: the loop iterates, awaiting and resuming once per iteration. A `return` from inside an awaiting loop body propagates out through the loop as usual:

<GhulExample name="control-flow-48" />

`await` is not limited to tasks. You can await anything that follows .NET's awaiter pattern: a type with a parameterless `get_awaiter()`. The awaiter that `get_awaiter()` returns has a `bool` property `is_completed` and a parameterless `get_result()`, and it implements `Concurrency.NotifyCompletion`.
`System.Threading.Tasks.ValueTask[T]` and `Concurrency.Future.yield()` both
qualify, and the `await` expression has the type that `get_result` returns:

<GhulExample name="async-and-generators-2" />

If you `await` a value that doesn't follow the pattern, the compiler
reports an error for the first member the value lacks.

A `try` / `catch` / `finally` around awaiting code works as expected, including a `return` from inside the `try`. The compiler doesn't yet support an `await` inside a `catch` or `finally` handler. You can also handle a faulted task at the call site: reading `.result` on a returned task throws the fault as a `Ghul.AggregateException`.

## coroutines

Asynchronous code runs cooperatively on the thread that starts it. Each
thread has its own event loop, created on first use, which runs the work
queued on it one piece at a time. An asynchronous function runs until it
awaits a task that hasn't completed, and the loop then runs other queued
work. When the task completes, the function resumes on the thread that
awaited it. `run` drives the calling thread's loop until a future
completes:

<GhulExample name="async-and-generators-3" />

`pause` gives up the turn until the event loop has run the other work
already queued, and `sleep(milliseconds)` waits until a deadline has
passed. Use `Channel[T]` to pass values between futures on the same
thread, and `Mutex` and `Semaphore` to guard what those futures share.
[Threads](/threads) describes running work on other threads.

## time limits and cancellation

`Concurrency.timeout` runs asynchronous code with a time limit in milliseconds, and cancels it if the time runs out. Pass the code as a function that returns a future. You get a `Result` that has either the code's own result or a `TimedOut`:

<GhulExample name="async-and-generators-5" />

The operations in `Net` and `Process` already return a `Result` with an `IO.Error`. If you give one of those a time limit, you get the same `Result` type back, and the error is `IO.Error.TIME_LIMIT` if the time ran out.

To cancel code yourself, run it in a `Concurrency.Scope` and call the scope's `cancel()`, from any thread. `run` then returns a `Result` with a `Cancelled`:

<GhulExample name="async-and-generators-6" />

Time limits and scopes cancel code in the same way:

- Every wait in the code throws a `CancelledException`, so the `finally` clauses run and the `use` variables are disposed. If you catch the exception and carry on, the next wait throws again.
- Code that computes without waiting carries on until its next wait.
- `timeout` and `run` don't complete until the code has ended.
- Cancelling a scope also cancels the scopes and time limits inside it.

A scope can't cancel a wait for a future that your own code completes, such as a `Completer`'s. Pass that future to `Concurrency.cancellable` to make a wait that it can cancel:

<GhulExample name="async-and-generators-7" />

Cancelling a scope also cancels the futures that you gave to `Concurrency.detach` inside it. To start something that outlives the scope, pass `detach` a function that returns the future, as in `Concurrency.detach(() => save(document))`.

## other task types

An asynchronous function can return a task type other than
`Concurrency.Future`, such as `System.Threading.Tasks.ValueTask[T]`. Any
type with .NET's `AsyncMethodBuilderAttribute` works: the attribute specifies
a builder type, and the compiler uses that builder to create and complete
the task.

## generators

A function that contains `yield` is a generator, and must return `T{}`, an iterable of `T`. Each `yield` produces the next value in the sequence; execution suspends until the caller asks for another value, then resumes from the statement after the `yield`:

<GhulExample name="control-flow-49" />

A generator's result is a sequence, so you can loop over it directly and compose it with `map` / `filter` / `take` and the other [stages](/runtime-library.html#stages). Each read of it runs the body from the start, with the arguments it was called with, and two reads in progress at once are independent.

<GhulExample name="control-flow-50" />

`yield in E` yields every element of `E` in turn, and `E` can be anything you
can iterate with a `for` loop. The elements are pulled one at a time as the
consumer asks for them, so you can write a recursive generator by yielding its recursive calls with `yield in`:

<GhulExample name="async-and-generators-1" />

`return;` ends the sequence early; falling off the end of the body has the same effect.

A function literal that contains `yield` is a generator too. Its element type is its declared return type if it has one, or else the element type of the slot it's assigned to. Otherwise it's the join of the types its `yield`s produce, as a function's return type is the join of its `return`s:

<GhulExample name="async-and-generators-4" />

As with `await`, the compiler doesn't yet support a `yield` inside a `catch` or `finally` handler, and a function can't be both a generator and asynchronous.
