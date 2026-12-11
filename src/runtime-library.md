# runtime library

`Ghul.Runtime` is released alongside the compiler and provides `Pipe[T]` and other
everyday building blocks used throughout this site. `Ghul.Pipes` is the sequence-processing library behind [filter, map, reduce](/functional-programming#filter-map-reduce) and the [thread-first operator](/expressions#thread-first-calls). Its reference comes first, followed by [how the runtime displays values](#displaying-values) and then [`Result` and `Error`](#result-and-error), the types returned by a function that can fail.

Write a pipeline with the `|>` operator and these free functions, each of
which takes the sequence as its first argument:

<GhulExample name="pipes-intro-thread-first" />

## how a pipeline runs

The sequence functions come in two kinds. A **stage** returns a lazy sequence, a
`T{}`: nothing is computed until something reads it. Returning a sequence is
what lets stages chain: `map` returns a lazy sequence that maps, and `filter` returns one that filters. A **terminal** returns something else - a value, a list, a count -
so it is where a pipeline ends.

Elements travel through a pipeline one at a time, and the terminal pulls them
through. It asks the lazy sequence it was called on for an element, that
sequence asks the one it was built from, and so on back to the iterable at the
start; the element then passes down the pipeline, each stage working on it before
passing it on to the next stage. No stage buffers the whole sequence - typical
stages hold only one element at a time - so a `map` over a million elements
doesn't construct a million-element list.

Until something - a terminal - asks a lazy sequence for elements, no stage runs,
so you can hold a lazy sequence or pass it around until you need it. When the consumer stops pulling elements from a lazy sequence, the lazy sequence stops pulling elements from its source iterator. Every read of a lazy sequence starts from the beginning, pulling elements through its chain of stages from the source again,
and two reads in progress at once are independent of each other.

<GhulExample name="pipes-lazy-chain" />

Because stages are lazy, a source can have an infinite number of elements, such
as a [generator](/async-and-generators.html#generators) that yields
indefinitely. A later stage or the terminal stops reading it: `take(n)`
stops pulling after `n` elements have passed through it, and a terminal such as
`find` stops at the first match.

`reverse`, the `sort` family, `transpose` and `permutations` do buffer: they
need the whole sequence before they can produce anything, so they read the
whole source first. They are listed separately below.

You need to dispose a source that holds a resource: the lines of a file, a
directory listing, a database reader. Take its iterator with `use`, and build
the pipeline over that iterator with `cursor`. Here `open_lines` stands in for
`IO.File.read_lines(path).iterator`, and prints a line when it is disposed:

<GhulExample name="pipes-held-iterator" />

`cursor` reads the iterator it is given, rather than asking the source for a
new one. `use` disposes that iterator when the function returns, before its
result is printed. Without `use` the lines would stay open: `find` stops at the
first long line, and a terminal never disposes the iterator it reads.

The compiler reports an `undisposed-source` warning where a read of one of these
sources can stop early without the source being disposed.

## reading the signatures

`pure` on a function type - `predicate: (T) -> bool pure` - means the function
you pass must only read, and must not write to the heap. Most anonymous
functions already satisfy it; see [type narrowing](/type-narrowing.html#calls-purity-and-stable)
for what the compiler does with the guarantee.

A function that might not find anything returns `T?`, an [optional type](/optional-types.html#unconstrained-generic-types):
it holds a `T` or doesn't hold one. Use `??`, `!` or `if let` to read the value out.

## starting a pipeline

### pipe

Turns any iterable - an array, a `LIST[T]`, a `MAP[K, V]`'s values, anything
with an `.iterator` - into a `Pipe[T]`. You rarely need it: the free
functions all take a `T{}`, so you can start a pipeline from the source itself.

<GhulExample name="pipes-ref-pipe-function" signature />

## stages

A stage returns a new sequence, so stages chain onto one another.

### filter

<GhulExample name="pipes-ref-filter-function" signature />

### map

<GhulExample name="pipes-ref-map-function" signature />

### flat_map

Maps each element to an iterable and runs the results together into one sequence.

<GhulExample name="pipes-ref-flat_map-function" signature />

### skip

<GhulExample name="pipes-ref-skip-function" signature />

### take

<GhulExample name="pipes-ref-take-function" signature />

### skip_while

<GhulExample name="pipes-ref-skip_while-function" signature />

### take_while

<GhulExample name="pipes-ref-take_while-function" signature />

`distinct` and the set operators `|`, `&` and `--` all discard duplicates. This is what they do to the same pair of sources:

<GhulExample name="pipes-set-operations" />

### distinct

Removes duplicates, keeping the first occurrence of each element. The set operators, `intersect` and `except` all do this too, so each produces a sequence without repeats, in the order first seen. Elements are compared with `=~` and `get_hash_code`, so if you use these with your own type, it needs to define [both](/dotnet-integration.html#equality).

<GhulExample name="pipes-ref-distinct-function" signature />

### set operators

`left | right` is every element of both sources, taking the left source's elements first. `left & right` is the elements the two have in common, in the order the left source has them. `left -- right` is the elements of the left source that aren't in the right source. Each reads its sources lazily.

### intersect

The function form of `&`, for use in a pipeline.

<GhulExample name="pipes-ref-intersect-function" signature />

### except

The function form of `--`, for use in a pipeline.

<GhulExample name="pipes-ref-except-function" signature />

### peek

Calls `action` on each element and passes it through unchanged.

<GhulExample name="pipes-ref-peek-function" signature />

`chunk` and `windows` both produce groups of elements, and differ in how the groups are cut:

<GhulExample name="pipes-chunk-windows" />

### chunk

The first `size` elements, then the next `size`, and so on, each element appearing in one group only. The last group is short when the source doesn't divide evenly. Compare `windows`, below.

<GhulExample name="pipes-ref-chunk-function" signature />

### windows

Every run of `size` neighboring elements: the first `size`, then the same run moved along by one, and so on. Each window therefore shares all but one of its elements with the window before it. A window is always `size` long, so a source with fewer than `size` elements doesn't produce any windows.

<GhulExample name="pipes-ref-windows-function" signature />

### group

Runs of neighboring equal elements, each a read-only list, compared with `=~`. A new run starts wherever an element differs from the one before it, so equal elements that are not neighbors go into separate runs. Compare `group_by`, below, which gathers every element with the same key wherever it appears.

<GhulExample name="pipes-group" />

<GhulExample name="pipes-ref-group-function" signature />

### cat

Concatenation: every element of the left source, then every element of the right.

<GhulExample name="pipes-ref-cat-function" signature />

### ++

`++` is `cat` written as an operator: `[1, 2] ++ [3] ++ [4, 5]` produces 1, 2, 3, 4, 5 in order. Like `cat` it is lazy, and it groups to the left. It binds more tightly than `|>`, so `xs |> map(f) ++ ys` appends `ys` to the mapped sequence. Both operands are sequences: put a single element in an array literal, as in `[x] ++ xs`.

<GhulExample name="pipes-ref-concat-operator-function" signature />

### index

Pairs each element with its index. `IndexedValue[T]` has `index` and `value`, and you can destructure it by position, so `for (i, x) in xs |> index() do` splits the pair into `i` and `x`. The second form starts the index at a given number rather than at 0.

<GhulExample name="pipes-ref-index-function" signature />

### zip

Pairs elements of the source with elements of `other`, stopping when either side runs out. The second form combines each pair with a mapper instead of yielding a tuple.

<GhulExample name="pipes-ref-zip-function" signature />

## stages that buffer

These return a sequence, like any other stage, but they can't work out their first element until they have read the last one. So they buffer the whole source
before producing anything, rather than passing elements along one at a time.
`reverse` and the `sort` family read the source the moment they are called, and
`transpose` and `permutations` read it each time their result is read.

### reverse

Yields the source's elements last to first.

<GhulExample name="pipes-ref-reverse-function" signature />

### sort

Yields the source's elements in order. The first form uses the element type's own ordering: to sort without a comparer, the element type must define `<>`, or be comparable on the .NET side. The other two forms take a `Comparer[T]` or a comparison function returning negative, zero or positive.

<GhulExample name="pipes-ref-sort-function" signature />

### sort_descending

<GhulExample name="pipes-ref-sort_descending-function" signature />

### sort_by

<GhulExample name="pipes-ref-sort_by-function" signature />

### sort_by_descending

<GhulExample name="pipes-ref-sort_by_descending-function" signature />

`transpose` and `permutations` both produce read-only lists built from the whole source:

<GhulExample name="pipes-transpose-permutations" />

### transpose

The source's rows and columns exchanged, each column a read-only list: the first column holds the first element of each row, in row order, and so on. Transposing stops at the shortest row, so a ragged source is read as its rectangular part.

<GhulExample name="pipes-ref-transpose-function" signature />

### permutations

Every ordering of the source's elements, each a read-only list. The orderings come in the order of the source's own positions, which is sorted order when the source is sorted.

<GhulExample name="pipes-ref-permutations-function" signature />

## terminals

A terminal returns something other than a lazy sequence, so it is where a pipeline ends. They
fall into three loose groups:
finding a single element, collecting the elements into a container, and folding
or consuming the sequence as a whole.

The searching terminals fall into two families. `find`-style ones take a
predicate or a mapper and scan; `first`-style ones use only the leading element. Each returns `T?`, which is absent if there isn't an element to return:

<GhulExample name="pipes-searching" />

### find

The first element matching the predicate, absent if none does. `first` does the same without a predicate.

<GhulExample name="pipes-ref-find-function" signature />

### find_map

Calls `mapper` on each element in turn and returns the first present result. `first_map` differs: it calls the mapper on the *first* element only, and returns absent if the mapper returns absent for it.

<GhulExample name="pipes-ref-find_map-function" signature />

### first

The leading element, absent when the source is empty.

<GhulExample name="pipes-ref-first-function" signature />

### first_map

Calls `mapper` on the leading element only. Compare `find_map`, above, which keeps going.

<GhulExample name="pipes-ref-first_map-function" signature />

### last

The final element, absent when the source is empty. `last` reads the whole source to find it.

<GhulExample name="pipes-ref-last-function" signature />

### only

The single element the source holds, or absent when it is empty or holds more than one.

<GhulExample name="pipes-ref-only-function" signature />

### any

<GhulExample name="pipes-ref-any-function" signature />

### all

<GhulExample name="pipes-ref-all-function" signature />

### count

The first form counts every element. The second counts the elements the predicate accepts: `numbers |> count(n => n % 2 == 1)`.

<GhulExample name="pipes-ref-count-function" signature />

### sum

Every element added together. An empty source sums to zero.

<GhulExample name="pipes-ref-sum-function" signature />

### sum_by

The total of what `selector` returns for each element, zero for an empty source. `sum_by(f)` gives the same total as `map(f) |> sum()`:

<GhulExample name="pipes-sum_by-last" />

<GhulExample name="pipes-ref-sum_by-function" signature />

### product

Every element multiplied together. The product of an empty source is one.

<GhulExample name="pipes-ref-product-function" signature />

### min

The smallest element, absent when the source is empty.

<GhulExample name="pipes-ref-min-function" signature />

### max

<GhulExample name="pipes-ref-max-function" signature />

### min_by

<GhulExample name="pipes-ref-min_by-function" signature />

### max_by

<GhulExample name="pipes-ref-max_by-function" signature />

The collection constructors and the collecting terminals differ in what they return:

<GhulExample name="pipes-collecting" />

### collect

`collect`, `collect_mutable` and `collect_set` are older names for the [collection constructors](/functional-programming.html#filter-map-reduce): `collect` is `ARRAY(p)`, `collect_mutable` is `LIST(p)` and `collect_set` is `SET(p)`; in new code, use the constructor. Given a sequence of key and value pairs, `collect_mutable_map` is `MAP(p)`; `collect_map` doesn't have a matching constructor, because it returns the read-only `Map[K, V]`. Given a key function and a value function, the two map functions build a map from each element's key and value, which the constructors can't do. `join` is `string(p, separator)`.

<GhulExample name="pipes-ref-collect-function" signature />

### collect_mutable

<GhulExample name="pipes-ref-collect_mutable-function" signature />

### collect_set

<GhulExample name="pipes-ref-collect_set-function" signature />

### collect_map

The first form takes each element's key and value from two functions. The second takes a sequence of key and value pairs, as `MAP(p)` does. To write a map with fixed contents, use `MAP`: `MAP([("a", 1), ("b", 2)])`.

<GhulExample name="pipes-ref-collect_map-function" signature />

### collect_mutable_map

As `collect_map`, but returns the mutable `MAP[K, V]` rather than the read-only `Map[K, V]`, so you can add entries to it afterwards.

<GhulExample name="pipes-ref-collect_mutable_map-function" signature />

### partition

Splits the source in two on a predicate. The elements matching the predicate come first, then the elements not matching.

<GhulExample name="pipes-ref-partition-function" signature />

### group_by

Collects the elements into a map, keyed by what `key_selector` returns for each.

<GhulExample name="pipes-ref-group_by-function" signature />

### reduce

Folds the source into a single value, starting at `seed` and calling `accumulator` with the running value and each element in turn. The second form passes the final running value through a mapper before returning it.

<GhulExample name="pipes-ref-reduce-function" signature />

### each

Calls `action` on every element. It doesn't return a value, and it is the only one of these that isn't `pure`: you call it for its side effects.

<GhulExample name="pipes-ref-each-function" signature />

### append_to

Appends each element to a `StringBuilder`, separated by `separator`, or by `", "` when that is left off. `join` does the same and returns a new string.

<GhulExample name="pipes-ref-append_to-function" signature />

### join

Joins the elements into one string, separated by `separator`, or by `", "` when left off.

<GhulExample name="pipes-ref-join-function" signature />

### render_elements

Writes the elements in brackets, as `[1, 2, 3]`, regardless of any `to_string` the source's type declares. It stops at 100 elements with `...`, so it can write an unbounded sequence too. The runtime's lazy sequences use this text for their `to_string` and in string interpolation.

<GhulExample name="pipes-ref-render_elements-function" signature />

## linear algebra

`Ghul.LinearAlgebra` treats an `E[]` as a vector and an `E[,]` as a matrix, for any numeric element type `E`. `use default` doesn't include it, so add `use Ghul.LinearAlgebra` to any file that uses it.

The operators are:

- `+` and `-` between two vectors or two matrices of the same shape, and unary `-`.
- `⊙`, the element-by-element product, between two vectors or two matrices of the same shape.
- `*` and `/` by a scalar of the element type. The scalar can go on either side of `*`. `/` divides as the element type does, so an integer matrix's elements are truncated.
- `*` between two matrices, which is the matrix product. Between a matrix and a vector, `m * v` treats the vector as a column and `v * m` treats it as a row.
- `⋅`, the dot product of two vectors, and `⊗`, the outer product of two vectors or the Kronecker product of two matrices.
- `**`, which raises a square matrix to an `int` power. `m ** 0` is the identity.

<GhulExample name="linear-algebra-operators" />

The functions are `identity`, `trace`, `determinant`, `inverse` and `solve`:

- `identity(n)` is the `n` by `n` identity matrix. The compiler infers its element type from the context, as in `let i: double[,] = identity(3)`, or you can give it as a type argument: `identity[int](3)`.
- `trace` and `determinant` work for any numeric element type. `determinant` is exact for the integer types.
- `inverse(m)` and `solve(m, v)` work over `double` and `single` matrices, and on .NET over `decimal` and `complex` too. `solve(m, v)` gives the `x` for which `m * x` is `v`. `solve(m, b)` with a matrix `b` solves for each column of `b`.

<GhulExample name="linear-algebra-functions" />

Every operation returns a new array or two-dimensional array, and never changes its operands. An operation whose operands don't fit together throws an `ArgumentException` whose message gives both shapes. So does a function that needs a square matrix if you give it one that isn't square, and so do `inverse` and `solve` if you give them a singular matrix. The order in which `⋅` and the matrix products add up their terms isn't specified, so a floating-point result can differ in its last digits from one target to another.

## displaying values

The runtime formats any value as text in two ways. `$(value)` gives the text you would show to a user of the program: string interpolation uses it for any value whose type doesn't provide text of its own, as [string interpolation](/language-basics#string-interpolation) describes. `inspect(value)` gives the detailed form that suits a REPL or a debugging session: the same structure, with each string and character quoted wherever it appears inside a value. `$` doesn't need a `use`, and `inspect` is in `Ghul`:

<GhulExample name="display-values" />

When the value passed is itself a string or character, both functions write it unchanged. Inside a value, `inspect` quotes it and `$` does not.

`$` and `inspect` write a value by the first of these rules that fits:

- They write an absent value as `null`, and a `bool` as `true` or `false`.
- They let a type that implements `Displayable` write itself, as described below.
- They write a tuple as its parts in parentheses, and a map entry as `(key, value)`.
- They write a value whose type declares its own `to_string` with that `to_string`, even when the value is also a sequence. The runtime's own lazy sequences, and generators, are the exception: their `to_string` writes their elements.
- They write a sequence, such as an array, a list or a lazy sequence, as its elements in brackets.
- If a class, struct or union variant doesn't declare its own `to_string`, they write it as its type and members, such as `Point(x = 3, y = 4)`.
- If a type from another language doesn't declare its own `to_string`, they write a value of that type as its .NET type name. They do not read its properties, because a property getter can run any code: reading a task's result waits for the task.

They stop a sequence after 100 elements and end it with `, ...]`, so they can write an unbounded sequence. Stopping there doesn't leave anything behind for the next read of the sequence. If a value contains itself, they write `<cycle>` at the point it recurs. The same value appearing in two places is not a cycle, and they write it in full both times.

To choose how a type is displayed, implement `Displayable`. Its one method writes the value through a `DISPLAY_STATE`. Write each child value with `state.render(child)` rather than `$(child)`: the state carries the element limit and the values already being written, and a fresh call to `$` starts without them. `state.mode` is `DisplayMode.CLEAN` if the text is for `$`, and `DisplayMode.DETAILED` if the text is for `inspect`:

<GhulExample name="display-displayable" />

You can also create a `DISPLAY_STATE` directly, with a mode and a different element limit, write into it, and then read it back with `to_string()`.

`display(value)` shows a value while the code goes on running, rather than only at the end. A host that shows values, such as a REPL, a notebook or the playground, installs a `DisplaySink`, and `display` sends the value to it. If no host is installed, `display` writes what `inspect` gives for the value as a line of standard output. `display(value, id)` shows a value under the name `id`, and `update_display(value, id)` replaces what was shown under that name, which lets code in a cell show progress in place. If no host is installed, there isn't a display to replace, so `update_display` writes another line. All three are in `Ghul`:

<GhulExample name="display-show" />

`Displayable` customizes the text `$` and `inspect` produce for a value. Implement `Renderable` to provide other media for the same value, such as an image, which a host can show in place of that text. Its `representations()` method returns each as a MIME type and its content, best first:

<GhulExample name="display-renderable" />

The host chooses which MIME types it shows, and the text `$` writes is always the fallback. A host that shows output in a web page does not insert `text/html` or `image/svg+xml` from a value into its own document, since either can carry script.

## Result and Error

A function that can fail returns a `Ghul.Result[T, E]`: `OK` holding what it produced, or `ERROR` holding what it failed with. `OK` is the default variant, so `?`, `!`, `??`, `?.` and `&|>` read the value, and `||>` converts the error:

```ghul
@MustUse()
union Result[T, E] is
    OK(value: T) default
    ERROR(error: E)
si
```

`Ghul.Error` is the trait an error type implements. Its one member, `message`, gives the error's text for a person to read. By default it is the error written into a string by interpolation, and an error type can declare its own. Inside a function that returns a `Result`, a failed `!` on a `Result` whose error type implements `Error` returns the error from the function. Elsewhere it throws a `Ghul.ErrorException`, whose `error` is the error and whose message is the error's `message`:

```ghul
trait Error open is
    message: string => "{self}"
si
```

Because of `@MustUse()`, the compiler reports a `discarded-must-use` warning if you discard a `Result`. [Handling errors](/error-handling) shows each of these with worked examples.
