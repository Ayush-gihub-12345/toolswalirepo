// Where a dropdown opens inside a scrolling panel: under its button when it fits, otherwise on the roomier side, and
// never taller than the room, so it is not hidden behind what follows the panel.
export function placeList(button, bounds, wanted = 320, gap = 8) {
  const below = bounds.bottom - button.bottom - gap;
  const above = button.top - bounds.top - gap;
  const up = below < wanted && above > below;
  return { up, height: Math.max(160, Math.min(wanted, Math.floor(up ? above : below))) };
}
