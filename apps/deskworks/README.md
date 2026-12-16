# Deskworks: the sample shop

Deskworks is the sample e-commerce site that Raptor Lens watches. It is four small
Express services and a React storefront. No real money moves.

| Project           | Port | What it does                                              |
| ----------------- | ---- | --------------------------------------------------------- |
| `storefront`      | 4201 | The shop website (React + Vite)                            |
| `user-service`    | 3101 | Customer accounts (`GET /users`, `GET /users/:id`)         |
| `order-service`   | 3102 | Checkout and order history (`POST /orders`, `GET /orders`) |
| `payment-service` | 3103 | Takes payments, and can be told to fail                    |
| `product-service` | 3104 | The product catalog (`GET /products`)                      |

## How the code is laid out

Each service has the same layers, so once you know one you know them all:

```text
apps/deskworks/order-service/src/
├── main.ts            starts the server
├── config.ts          reads env vars, in one place
├── app.ts             wires the layers together
├── routes/            HTTP: request in, status code out
├── services/          business rules (the checkout lives here)
├── repositories/      where data is kept (in memory for now)
└── clients/           calls to other services (order-service only)
```

A request flows down the layers and the answer flows back up:
route → service → repository or client. Only routes know about HTTP, and only
repositories know where data lives, so swapping the in-memory store for a database
touches one file per service.

The shapes that travel between services (users, products, orders, payments) live in
`libs/deskworks/contracts` and are imported as `@deskworks/contracts`, by the services
and the storefront alike.

## Run it

```sh
pnpm install
pnpm start:shop
```

Then open http://localhost:4201. The storefront's dev server forwards
`/api/users`, `/api/orders` and `/api/products` to the services, so the browser
only ever talks to port 4201.

Run every shop test with `pnpm test:shop`.

## Test accounts

Pick the account in the "Signed in as" box at the top of the page.

- **Ada Lovelace** (`u_1`) and **Grace Hopper** (`u_2`) are real customers.
- **Unknown customer (test)** (`u_unknown`) doesn't exist, so checkout gets a 404.

## Checkout outcomes

| What happens                         | HTTP status | What the shopper sees           |
| ------------------------------------ | ----------- | ------------------------------- |
| Payment goes through                 | 201         | Order confirmed, cart emptied   |
| Order is over the decline limit      | 402         | Payment declined                |
| Customer doesn't exist               | 404         | No account found                |
| payment-service errors or is down    | 502 / 503   | Payment failed, try again       |
| payment-service is too slow (> 2 s)  | 504         | Not sure, check your orders     |

The 27" monitor (₱12,500) is declined by default, because the decline limit is ₱10,000.

## Break payments on purpose

payment-service reads these environment variables. Set them when you start the shop,
or put them in `apps/deskworks/payment-service/.env`.

| Variable               | Default | Effect                                              |
| ---------------------- | ------- | --------------------------------------------------- |
| `PAYMENT_FAILURE_RATE` | `0`     | Share of payments that fail with a 500 (0 to 1)     |
| `PAYMENT_DELAY_MS`     | `0`     | Wait this long before answering                     |
| `PAYMENT_DECLINE_ABOVE`| `10000` | Decline any amount above this                       |

For example, `PAYMENT_FAILURE_RATE=0.3 pnpm start:shop` fails about 3 in 10 payments,
and `PAYMENT_DELAY_MS=3000 pnpm start:shop` makes every checkout time out (504).

Orders live in order-service's memory, so they're gone when it restarts.
