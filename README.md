# Rep Library

A mobile-first training and food diary, built with the Next.js App Router and TypeScript. Training identifies exercises and shows demos and muscle maps. Routines saves reusable strength workouts and session history. Diet combines a browser-local food log with a Telugu-first meal guide, a three-day rotation, and recipes and quick-commerce snack ideas that can prefill the meal form without guessing your portions.

```sh
npm ci
npm run dev
npm run build
```

The public Next.js routes deploy through the existing GitHub–Vercel project. Favorites, exercise notes, routines, workout history, food logs, and repeat meals stay in the browser. There is no account, backend, cross-device sync, or public personal sample data. The Training route preserves the existing `repSaved` and `repNotes` keys.

## Attribution and launch notes

Exercise metadata from [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset). Existing inline animations are credited to [Gym Visual](https://gymvisual.com/); they are not covered by the dataset's MIT license. [Upstream media notice](https://github.com/hasaneyldrm/exercises-dataset/blob/main/NOTICE.md). Confirm website media rights or substitute cleared media **before marketing the product**. Reference videos link to their publishers. Eligible YouTube videos can also be loaded on demand using YouTube’s privacy-enhanced player. GIFs are externally served, not copied into this repository. Do not publish private logs or nutrition data in this public repository.
