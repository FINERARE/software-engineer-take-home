# Software engineer take-home: catalogue pricing

We sell wine. This repo is a small version of our catalogue system. It has products and
catalogue items, but no prices. Your task is to build pricing.

We use this exercise to see how you work in someone else's codebase: how you read it, what you
decide, and how you explain it.

## Ground rules

- **Time:** spend no more than 5 hours. A smaller scope done well is better than a larger one.
  If you run out of time, stop and tell us what is missing.
- **LLMs are allowed.** Include the prompts you used in a `PROMPTS.md` file. You should be
  able to explain every part of your solution.
- **Stack:** React (frontend) and Node.js with Express (API), in TypeScript. You can add libraries.
  Structure the code however you think is best.
- **Where the rules below don't cover a situation, decide for yourself** and write the decision
  in `NOTES.md`.

## Getting started

First create your own copy of this repository:

1. On GitHub, click **Use this template**, then **Create a new repository**. Make it **private**.
2. In your repository, go to **Settings**, then **Collaborators**, and add these users:
   - [gordonlau-work](https://github.com/gordonlau-work)
   - [gybencefrw](https://github.com/gybencefrw)
   - [horcsafr](https://github.com/horcsafr)
   - [zzsila](https://github.com/zzsila)
3. Clone your repository.

You need Node 22 or later and pnpm.

```bash
cd api && pnpm install && pnpm dev          # http://localhost:3000
cd frontend && pnpm install && pnpm dev     # Vite, proxies /api to the API
```

Run the tests with `pnpm test` in either folder.

The JSON files in `api/data` are the database. The `PATCH` endpoint, and any write endpoint you add, writes to them.
To reset the data, run `git checkout api/data`.

## The data

| File | Contents |
|---|---|
| `products.json` | The wines |
| `suppliers.json` | Suppliers, each with a tier (0 is best, 3 is worst, `null` is below 3) and a status |
| `customers.json` | Customers who hold wine with us |
| `catalogue-items.json` | Supplier offers, and bottles that customers hold with us |
| `entities.json` | The two companies we sell through, and their currencies |
| `fx.json` | Exchange rates |

The types are in `api/src/types.ts`. Documents with a `deletedAt` value are soft-deleted.

The API has one resource, `/api/catalogue-items`. You can list the items and edit one with
`PATCH`. The frontend shows the list as a table.

## Pricing rules

All costs and prices are **per bottle**.

**Items.** A *supplier item* has a `supplierId` and a `cost`. A *customer item* has a
`customerId` and no cost, and is held in one `entity`.

**Supplier item price.** `cost / (1 - margin / 100)`, in the currency of the cost. If `margin`
is `null`, use 5. Margin only applies to supplier items.

**Currency conversion.** `fx.json` gives units of each currency per 1 EUR. To convert an
amount from currency A to B: `amount / rate[A] * rate[B]`.

**Market maker.** Every product is priced from one of its supplier items, the *market maker*.

- An item is eligible if it is a supplier item, is not deleted, is not disabled, has a quantity
  above 0, and its supplier is `ACTIVE`.
- The eligible item with the best tier wins (0 is best, `null` is last).
- If several share that tier, the one with the lowest price wins. Compare prices in the same
  currency.

**Published price.** Every item of a product is published at the market maker's price,
converted into the currency of each entity it is sold in. Supplier items are sold in every
entity. Customer items are sold only in their own `entity`. Customer items are never the
market maker.

## What to build

The end result is a working API and user interface:

1. **Import API.** Build `POST /api/catalogue-items/import`, which accepts pricing data from a
   supplier: a list of rows, each with a product, a supplier, a cost and a quantity. It creates the
   supplier item if it doesn't exist and updates it if it does. The details of the request and
   response are up to you.
2. **Pricing.** `GET /api/catalogue-items` returns, with each item, its published price in every
   entity it is sold in, and whether it is the market maker. You may want to add fields to the
   models to hold the results. The shape is up to you.
3. **User interface.** The table in the frontend shows those prices per entity and marks the
   market maker.
4. **Prices stay current.** Prices must always reflect the current data.
5. **Tests** for the pricing logic and the import.

If you finish early, pick **one** of these:

- Let a product have a manually chosen market maker.
- Let a supplier item have a fixed price, with the margin calculated from it instead.
- Flag items whose published price is below their cost.

## What you can change

You can add to the project, but not take away from it.

- **Allowed:** add fields to the models, endpoints, files, libraries and tests.
- **Not allowed:** removing or renaming existing fields, endpoints or files. Everything that
  works today must keep working the same way.
- **Seed data:** you can add fields to the documents in `api/data`, but don't remove or edit
  the existing documents by hand. If you need extra data for tests, create your own.

## What to hand in

Push your work to your repository and tell us when you are done. It should include:

- Your code and tests
- `PROMPTS.md`: the prompts you used
- `NOTES.md`: your decisions, your assumptions, roughly how long you spent, and what you would do next

In the next interview we will go through your solution together and ask you to extend it.
