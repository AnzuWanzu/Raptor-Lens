# @deskworks/contracts

The shapes that travel between the Deskworks services and the storefront: users,
products, orders and payments. Every service imports its request and response types
from here, so a change to an order's shape shows up as a type error everywhere that
uses it, instead of as a broken page at runtime.

This library holds types only, so nothing from it ends up in a build.

```ts
import type { Order, PlaceOrderRequest } from '@deskworks/contracts';
```
