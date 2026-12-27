---
slug: wasm-yaml
title: "wasm-yaml is the fastest YAML library"
description: "wasm-yaml is a YAML parser for JavaScript powered by WebAssembly. Here’s what makes it fast."
publishedAt: "2026-12-27"
---

I built [wasm-yaml](https://github.com/ryuapp/wasm-yaml) as a byproduct of developing [openapi-content-mapper](https://github.com/ryuapp/openapi-content-mapper).

wasm-yaml is a YAML parser and serializer for JavaScript powered by WebAssembly. It has zero dependencies. The parser is written in WebAssembly text format (WAT).

```ts
import { parse } from "wasm-yaml";

const config = parse("port: 4321");
console.log(config); // { port: 4321 }
```

When I benchmarked YAML parsers on [GitHub’s OpenAPI schema](https://github.com/github/rest-api-description/blob/b92256ce46b5b43d8b43e016c9a8158167a23b0a/descriptions/api.github.com/api.github.com.yaml), wasm-yaml outperformed even Bun’s built-in YAML parser. It's the fastest JavaScript YAML library in this benchmark.

![Mean parse time for GitHub’s OpenAPI schema](https://raw.githubusercontent.com/ryuapp/yaml-benchmarks/641f5189ce74c8c345d753bb1d8944abaab6a659/benchmark.svg)

For benchmark details, see [ryuapp/yaml-benchmarks](https://github.com/ryuapp/yaml-benchmarks).

---

## Why is it fast?

Two design choices contribute to the performance of wasm-yaml. The parser flattens the abstract syntax tree (AST) and uses WebAssembly SIMD to scan multiple bytes simultaneously. Since SIMD is a well-established optimization technique, we omit a detailed explanation here and focus on the in-memory layout of the AST.

In JavaScript, a syntax tree is typically represented as a graph of objects linked by references. Each node is allocated as a separate heap object.

In wasm-yaml, the parser stores nodes as fixed-size records in a contiguous region of WebAssembly linear memory. Each record occupies 28 bytes, and relationships between nodes are encoded as integer indices. This representation, known as a [Flat AST](https://next.swc.rs/architecture/flat-ast), allows the parser to append records sequentially without a separate heap allocation for each node. [Yuku](https://github.com/yuku-toolchain/yuku) and [SWC Next](https://github.com/swc-project/swc-next) use similar index-based representations.

Figure 1 illustrates these two representations for the YAML input `port: 4321`. The mapping, key, and value nodes in Figure 1(a) correspond to records 2, 1, and 3, respectively, in Figure 1(b).

<figure class="my-8 text-center text-base leading-tight text-black" style="font-family: 'Times New Roman', Times, serif">
  <div class="grid gap-y-6 sm:grid-cols-2">
    <div>
      <svg class="mx-auto w-full max-w-72" viewBox="0 0 280 128" role="img" aria-label="A map object linked to the key port and the value 4321">
        <g fill="none" stroke="currentColor">
          <ellipse cx="140" cy="24" rx="36" ry="17"/>
          <path d="M120 38 L74 78 M160 38 L206 78"/>
          <path d="M83 76 L74 78 L77 69 M197 76 L206 78 L203 69" fill="currentColor"/>
          <rect x="27" y="80" width="74" height="32"/>
          <rect x="179" y="80" width="74" height="32"/>
        </g>
        <g text-anchor="middle" font-size="17">
          <text x="140" y="29" font-style="italic">Map</text>
          <text x="64" y="101">port</text>
          <text x="216" y="101">4321</text>
          <text x="77" y="52" font-size="14" font-style="italic">key</text>
          <text x="207" y="52" font-size="14" font-style="italic">value</text>
        </g>
      </svg>
      <div>(a) <i>Object-based AST</i></div>
    </div>
    <div>
      <svg class="mx-auto w-full max-w-72" viewBox="0 0 280 128" role="img" aria-label="Three consecutive 28-byte records in order: port, Map, 4321">
        <g fill="none" stroke="currentColor">
          <rect x="14" y="42" width="252" height="38"/>
          <path d="M98 42 V80 M182 42 V80"/>
          <path d="M14 85 V96 M98 85 V96 M182 85 V96 M266 85 V96 M14 91 H266" stroke-width=".75"/>
        </g>
        <g text-anchor="middle" font-size="17">
          <text x="56" y="66">port</text>
          <text x="140" y="66" font-style="italic">Map</text>
          <text x="224" y="66">4321</text>
          <g font-size="14">
            <text x="56" y="34">1</text>
            <text x="140" y="34">2</text>
            <text x="224" y="34">3</text>
            <text x="56" y="111">28 bytes</text>
            <text x="140" y="111">28 bytes</text>
            <text x="224" y="111">28 bytes</text>
          </g>
        </g>
      </svg>
      <div>(b) <i>Flat AST in wasm-yaml</i></div>
    </div>
  </div>
  <figcaption class="mt-5"><span style="font-variant: small-caps">Fig. 1.</span> Two representations of the syntax tree for <span class="font-mono text-sm">port: 4321</span>.</figcaption>
</figure>

A Flat AST also speeds up the transfer of parse results from WebAssembly to JavaScript. Because JavaScript can read the records directly from WebAssembly linear memory, the parser can skip serializing and copying the intermediate tree.

For a more detailed discussion of Flat ASTs, see [Flat AST](https://next.swc.rs/architecture/flat-ast) in the SWC Next documentation and [The Design of Yuku](https://www.arshad.fyi/posts/yuku.html) by [Arshad Yaseen](https://github.com/arshad-yaseen).

---

What is particularly compelling here is that, with the right architectural design, a library built with JavaScript and WebAssembly can outperform even a native parser built directly into the runtime. Looking ahead, we can expect to see an increasing number of libraries leverage WebAssembly to achieve similar performance breakthroughs.

wasm-yaml will continue to get faster and easier to use. If you’d like to support that work, please give the project a star on GitHub.\
<https://github.com/ryuapp/wasm-yaml>
