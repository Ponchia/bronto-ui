# Connector geometry

`@ponchia/ui/connectors` computes the path of a leader line between two
rectangles or two points. The helpers are pure: they return SVG strings and
coordinates, touch no DOM, and own no scales or tracking. The host draws the
line and keeps it in sync.

```js
import { connectRects, arrowHead } from '@ponchia/ui/connectors';

const { d, to, angle } = connectRects({
  fromRect: { x: 0, y: 0, width: 80, height: 32 },
  toRect: { x: 220, y: 120, width: 80, height: 32 },
  shape: 'curve',
});
const head = arrowHead(to, angle); // place at the endpoint
```

- `anchorPoint(rect, side)` — a point on a rect's edge.
- `connectorPath({ from, to, shape, curvature, mid })` — path between two points.
- `straightPath` / `elbowPath` / `curvePath` — the individual shapes.
- `connectRects(opts)` → `{ d, from, to, angle }`.
- `arrowHead(point, angle, size)` / `dotMark(point, radius)` — end markers.
- `autoSides(fromRect, toRect)` / `angleBetween(from, to)`.
- `endTangentAngle(from, to, shape)` — the angle the path *arrives* at `to`
  (chord for `straight`, axis-aligned for `elbow`/`curve`); rotate an end marker
  by this so it points along the path. `connectRects().angle` already uses it.
- Low-level scalar/SVG kernel helpers are exported for hosts that need the same
  rounding and guard semantics as the path builders: `PRECISION`,
  `roundNumber(value)`, `fmt(value)`, `point(x, y)`, `finite(name, value,
  fallback)`, `dimension(name, value, fallback)`, `clamp(value, min, max)`, and
  `rectPath(left, top, right, bottom)`.

## Drawing the line

Place an SVG over a `position: relative` container that holds both endpoints
(`position: absolute; inset: 0`), measure the two rectangles relative to that
container, and leave out `viewBox` so its user units are CSS pixels. Stroke the
path with `var(--edge)`, which holds 3:1 against the surface. Give the SVG
`aria-hidden="true"` and state the relationship in the text or the DOM order.
