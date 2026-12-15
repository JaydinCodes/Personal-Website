# Creative direction

## Reference and intent
The supplied mockup is the primary visual reference: a carbon-black portfolio with a fractured globe, precise lime accents, compressed editorial typography, cinematic project imagery, and a dark landscape closing scene. The site should feel like an engineer's carefully art-directed portfolio, with real work and clear paths to explore it.

## Visual system
- Carbon and near-black backgrounds, warm white type, restrained acid-lime signals. Project-specific colour belongs in the imagery, not a rainbow of containers.
- Large, tight headlines contrasted with quiet labels and fine rules. Keep body copy comfortably readable and controls clearly identifiable.
- A broad asymmetrical hero pairs the remastered fractured globe with the introduction. Transparent edges blend into the page at every width. The bottom terrain establishes depth without interrupting native scrolling.
- Project features use a shared frame based on the [14-inch MacBook Pro with M5](https://support.apple.com/en-gb/125405), with a Space Black enclosure, display proportions from the specification, a camera notch and a recessed keyboard. Covers lead on phones. On dedicated case studies, real captures open the story and conceptual diagrams sit with the system walkthrough. Captions identify sample data or editorial photography.
- The about section uses Jaydin's supplied profile photo, isolated and graded in monochrome. On phones the orbit wraps around the portrait, with the lower arc in front of the jacket. A distinct contact banner returns to the dark rock formation in the reference and leads into the project brief.
- Desktop uses generous space and layered art. The phone hero leads with the headline and actions, then uses the globe to close the composition. A single column of capability rows and clear separators keep the phone page easy to scan.

## Motion and behaviour
Use existing native-scroll GSAP reveals, pointer responses and route transitions only where they help orient the visitor. The site must remain usable without animation, WebGL or JavaScript; respect reduced motion and avoid wheel interception. No animation may obscure essential content.

The laptop tilts into position as it enters the viewport and lifts on pointer hover. The scroll and hover transforms run on separate layers. Both respect reduced motion.

## Scope and verification
Preserve URLs, project descriptions, source/demo links, accessible navigation, enquiry flows, metadata, structured data and server-side security. Inspect desktop and narrow mobile renders, including project and case-study routes, then run lint, build and the relevant browser checks.

## Image credits

- Football pitch cover by [Fábio Damico](https://www.pexels.com/photo/aerial-view-of-green-soccer-field-12541271/). Rotated and cropped. This photo illustrates the subject and the case study shows the recorded analysis.
- Hero ridge texture by [Lipot Repaszky](https://www.pexels.com/photo/monochrome-rocky-peaks-of-the-dolomites-38987116/). Cropped from the foreground rocks and blended with the terrain grid.
- Both stock photos are available under the [Pexels License](https://www.pexels.com/license/).

## ImageGen edits

The built-in ImageGen tool edited the supplied portrait and the existing globe art. These prompts record the intended treatment.

`jaydin-portrait.webp`

> Edit the supplied photograph for a personal engineering portfolio. Extract the real man as a chest-up cutout. Preserve his exact right-facing profile, face proportions, nose, beard, hairline, skin texture, body and original jersey, and keep the same expression and angle. Remove the landscape, people and sky completely with real transparency. Grade only the cutout to rich neutral black and white. Preserve silver highlights already in the sunlit face with deepest blacks in the shirt, preserving texture. Aim for cinematic editorial photography. Leave natural hair edges and modest transparent padding around the top and both sides. No background, words, added accessories, or changes to the pose.

`editorial-globe.webp`

> Remaster this existing portfolio globe art at high resolution, keeping its exact distinctive design, silhouette, angle and overall proportions so that it can replace the low-resolution original directly. A charcoal brushed and fractured metallic globe floating in darkness, its jagged layered shell pieces lifted on the left, real soft silver edge reflections on the upper right and visible continents, restrained yellow-green accents. Preserve a single thin acid-lime orbital ellipse crossing diagonally, and the small lime flare at its crossing in front of the globe. Use crisp metal textures and deep shadows. Fully isolate the globe and orbit on a genuinely transparent background with breathing room, keeping the entire globe and orbit in frame. No rectangular backing, grid, text, sky or scene. Keep the existing near-square framing.
