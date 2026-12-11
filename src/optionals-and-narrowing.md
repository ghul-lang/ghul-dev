# optional types and narrowing

::: tip editable examples
You can edit and run every example on this page here: click the pencil to open it in an editor, change it, and run it in your browser. Errors, hovers and completions come from the ghūl compiler as you type.
:::

A type followed by `?` is an *optional* type: a value of `T?` can be present or absent, and a plain `T` always holds a value. The compiler rejects a `T?` where a `T` is needed.

<GhulExample name="optional-types-1" />

`find_first` returns the first element the predicate accepts, or absent if no element matches; `??` supplies a value for the absent case. `?.` reads a member only when the receiver is present, and `!` asserts presence, throwing when the value is absent. For everything else a plain test is enough, because the compiler narrows the value after the test.

## a test is enough

`if x?` narrows `x` to its non-optional form inside the branch, so you can use the value directly, without an unwrap or a cast:

<GhulExample name="control-flow-9" />

The same applies to types. An `isa` test narrows a value to the tested class or union variant, and over a closed set of possibilities the `else` branch narrows to what remains:

<GhulExample name="control-flow-10" />

Narrowing follows the control flow, not only the branch structure. After a guard that returns, the value is narrowed in the code that follows:

<GhulExample name="control-flow-11" />

And it applies to fields and properties as well as local variables:

<GhulExample name="type-inference-4a" />

::: tip narrowing inlays
If you open ghūl code in an editor with the [ghūl language extension](/tooling.html), small triangle hints mark where narrowing changes: `►` where a value narrows, `◄` where it widens back. The same sigils appear in the code examples on this site.
:::

## the narrowing is checked

A narrowing lasts until the value might have changed: a reassignment, or a call to a function that could write the member the narrowing depends on. After that the value has its declared type again, and the editor marks the call with `◄`. To keep the narrowing, copy the value into a local variable before the call, or test it again after.

[Type narrowing](/type-narrowing) covers the details: what invalidates a narrowing, what the `pure` modifier declares, and what a `stable` property promises. [Optional types](/optional-types) covers the operators, the warnings, and the three run-time representations behind `T?`.
