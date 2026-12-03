# Mapple frontend refinement

Target: helio-front/. Preserve the original page structure, centred hero,
navigation, typography, card grids and existing routes. The footer follows the
subsequently supplied clean reference; its full directory moves to /pages.

Requested changes:
- Remove the home Convergence section ("Everything revolves around one brain").
- Replace the cinematic orb/starfield/background artwork with the supplied
  anatomical brain. Rotate it slowly behind the existing content.
- Use the logo centre red (#ff3b30) as the shared accent. Remove blue traces,
  blue gradients and the previous amber accent from marketing surfaces.
- Use rotating-ring.mp4 in the clean closing footer, without a border or frame.
- Keep four bottom links; put the complete link directory on /pages.
- Keep motion pausable; reduced motion and hidden tabs stop playback/rotation.

The brain is the optimized derivative of me/public/Glass_Brain.gltf and .bin.
Source geometry is retained in the restored me folder. Public brain.glb is
1.1 MB rather than the original 104.5 MB. A vector projection of that geometry
is the fallback. No replacement orb or invented brain shape is used.

Original helio-front source is backed up at
/private/tmp/helio-rejected-redesign/helio-front-original-src.

The final production build and source checks passed. The user requested that
further browser testing be deferred after the footer and directory changes.
