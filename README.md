# LineItemVat – Line Item VAT Component

## Component overview

`LineItemVat` is a reusable React component responsible for handling VAT-related input for a single invoice line item.

It manages user interaction and keeps net amount, gross amount and VAT rate consistent, while leaving data persistence, validation, and backend communication to the parent component.

Each instance works independently and can be reused repeatedly within an invoice. The component is intentionally backend-agnostic and focuses only on UI behavior and domain consistency.

## Technical stack and tooling

- Vite - chosen to keep the focus on component design and behavior rather than framework-specific concerns.
- TypeScript - for explicit typing and clear domain boundaries.
- Oxc - fast linting and formatting with minimal configuration.
- Vitest - used for testing VAT recalculation logic, rounding behavior and edge cases.
- CSS modules - scoped, predictable styling without extra dependencies.

## Component responsibilities and boundaries

### LineItemVat component responsibilities

-	Handle user input for net amount, gross amount and VAT rate
-	Keep values internally consistent
- Apply VAT recalculation and rounding rules
-	Emit normalized numeric values to the parent
-	Remain backend-agnostic

### Parent component responsibilities

-	Fetch invoice data
-	Pass initialValues into each `LineItemVat`
-	Decide when and how the data is persisted (debounce, batch, save action)
-	Handle backend validation errors

This split keeps UI logic predictable and avoids coupling the component to concerns about persistence and data fetching.

## State model and API contract

### Backend/domain contract

The component communicates with the parent using normalized numeric values:

```ts
type LineItemVatDTO = {
  net: number
  gross: number
  vatRate: number
}
```

This type represents expected backend contract and is used for:
- `initialValues`
- values emitted via `onChange`

### Internal state

Internally, the component stores editable monetary values as strings to support intermediate input states while typing (such as partially entered numbers or decimal points).

```ts
export type LineItemVatState = {
  net: string
  gross: string
  vatRate: number
}
```

This ensures:
- stable typing experience
- no forced formatting while editing

`initialValues` are always numeric and converted internally into formatted strings for input fields.

## Recalculation rules

To avoid ambiguity the follows these rules:
- When the user edits net, gross is recalculated on blur.
- When the user edits gross, net is recalculated on blur.
- When the VAT rate changes, net is treated as the source of truth and gross is recalculated.

This mirrors common accounting workflows and makes the component behavior predictable.

## Input behavior and UX

- The active input is updated immediately on change to keep typing stable
- Dependent values are recalculated only on blur to avoid unexpected cursor jumps or unexpected value changes
- VAT rate change triggers immediate recalculation because the value is discrete and already valid
- Fields are ordered Net -> VAT -> Gross which matches typical accounting data-entry flow

## VAT calculation and rounding strategy

- VAT calculation logic is implemented as pure utility functions, separate from React
- Monetary values are normalized to two decimal place on blur
- The derived value is always rounded, the user-entered value is never re-rounded

VAT calculation logic is covered by unit tests that verify correctness, rounding behavior and consistency across value transformations.

## Disabled state and async loading

The component supports a `disabled` prop for case where invoice data is still loading.

When disabled:
- All inputs are non-interactive
- No change events are emitted.

Async loading and data fetching are intentionally handled by the parent component to keep `LineItemVat` backend-agnostic and reusable.

## VAT rate configuration

The component supports arbitrary VAT values provided via props.

For demonstration purposes Czech VAT rates are used:
- 10%
- 12%
- 21%

This are not hard-coded and can be overridden.

## Styling

The component uses CSS modules for default styling.

Consumers can override styles via `classNames`. This allows customization of individual parts of the UI (root container, cells, inputs, select) without relying on DOM structure or global selectors.

## API contract

Load invoice

```http
GET /api/invoices/:id
```

```json

{
  "id": "inv_123",
  "lineItems": [
    {
      "id": "li_1",
      "net": 1000,
      "gross": 1210,
      "vatRate": 0.21
    }
  ]
}
```

Update line item

```http
PATCH /api/invoices/:id/line-items/:lineItemId
```

```json
{
  "net": 1000,
  "gross": 1210,
  "vatRate": 0.21
}
```

## When API calls happen

API calls are triggered by the parent component, for example:
-	on blur of a line item
-	on debounce (such as 500ms after last change)
-	or on explicit “Save invoice” action

The `LineItemVat` component itself does not perform side effects and only emits normalized values.

## Assumptions & limitations

- A single VAT rate per line item
- Monetary precision fixed to two decimal places
- Currency formatting (symbols, localization) is intentionally out of scope
- Validation rules (such as negative values) are enforced by the parent or backend

## Possible improvements

- Extract VAT calculation into a shared package for reuse across backend and frontend (single source of truth).
- Add support for multiple currencies and localized formatting.
- Improve keyboard navigation for faster data entry.
- Add optimistic UI updates with rollback on backend validation errors.

## Running the demo

The project includes a small demo component that renders `LineItemVat` with example data to make local testing and review easier.

To run it locally:

```bash
pnpm i
pnpm dev
```

Node.js 22+ is recommended.