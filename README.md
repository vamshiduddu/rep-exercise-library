# Rep Library

A mobile-first training and food diary, built with the Next.js App Router and TypeScript. Training identifies exercises and shows demos and muscle maps. Routines saves reusable strength workouts and session history. Diet combines a browser-local food log with a Telugu-first meal guide, a three-day rotation, and recipes and quick-commerce snack ideas that can prefill the meal form without guessing your portions.

```sh
npm ci
npm run dev
npm run build
```

The public Next.js routes deploy through the existing GitHub–Vercel project. Favorites, exercise notes, routines, workout history, food logs, and repeat meals stay in the browser. There is no account, backend, cross-device sync, or public personal sample data. The Training route preserves the existing `repSaved` and `repNotes` keys.

## Attribution and launch notes

Exercise metadata from [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset). Existing inline animations are credited to [Gym Visual](https://gymvisual.com/); they are not covered by the dataset's MIT license. [Upstream media notice](https://github.com/hasaneyldrm/exercises-dataset/blob/main/NOTICE.md). Confirm website media rights or substitute cleared media **before marketing the product**. Reference videos link to their publishers. Eligible YouTube videos can also be loaded on demand using YouTube’s privacy-enhanced player. Third-party GIFs are externally served, not copied into this repository. The custom seated dumbbell open-and-close GIF is an original Rep Library illustration of the described movement, with the external reference reel linked separately. The bench cross-body climber animation is credited to [Fit PT](https://yourfitpt.com/2024/03/07/20-minute-bodyweight-workout/); the alternating knee raise illustration is credited to [Weight Training Guide](https://weighttraining.guide/exercises/lying-alternating-knee-raise/). These externally hosted assets also require media-rights review before commercial use. Do not publish private logs or nutrition data in this public repository.

## Adding a curated exercise

Publish a new exercise only after checking both an inline visual (prefer an animated GIF) and a playable reference video for the same movement and equipment. Label the variation explicitly, and test the card, zoom, and video in the mobile collection. If either asset is unavailable or the equipment cannot be matched, keep the exercise out of the curated collection until it can be verified.
