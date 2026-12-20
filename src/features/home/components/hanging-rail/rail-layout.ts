// Where things sit in a rail piece, as fractions of the piece's width.
// Shared by the store's rail, the admin preview and the hanger photo
// editor, so all three hang a garment the same way. The hanger itself is
// part of the uploaded photo: its hook is at the photo's top edge.
export const RAIL_LAYOUT = {
  // The rod, through the hook near the top of the photo
  rodTop: 0.022,
  // Top of the 4:5 hanger photo: the piece's top, so the hook meets the rod
  garmentTop: 0,
  // A product without a hanger photo hangs its first photo as a card here
  cardTop: 0.09,
} as const;
