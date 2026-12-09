# Rep Library

A mobile-first visual exercise library, built with the Next.js App Router and TypeScript. Training is live; Diet has a separate placeholder route and does not collect data.

```sh
npm ci
npm run dev
npm run build
```

The Next.js app prerenders the public training and Diet pages and deploys through the existing GitHub–Vercel project. The public HTML contains generic movement references, not personal workout logs. Favorites and per-movement notes stay in the browser, using the same `repSaved` and `repNotes` keys as the previous version.

## Attribution and launch notes

Exercise metadata from [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset). Existing inline animations are credited to [Gym Visual](https://gymvisual.com/); they are not covered by the dataset's MIT license. [Upstream media notice](https://github.com/hasaneyldrm/exercises-dataset/blob/main/NOTICE.md). Confirm website media rights or substitute cleared media **before marketing the product**. Reference videos link to their publishers. Eligible YouTube videos can also be loaded on demand using YouTube’s privacy-enhanced player. GIFs are externally served, not copied into this repository. Do not publish private logs or nutrition data in this public repository.
