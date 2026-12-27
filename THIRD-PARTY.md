# Work by other people used in this app

The app's libraries are listed in `package.json`. Each keeps its own licence, found in its folder in `node_modules`. Most use the MIT licence.

| What                                  | Where it is used                                                    | Source                                                                               | Licence                   |
| ------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------- |
| Food nutrition                        | `data/sources/usda-sr28.tsv`, `src/library/food-list.json`          | USDA National Nutrient Database for Standard Reference, Release 28                   | Public domain             |
| Exercise names and steps              | `data/sources/free-exercise-db.json`, `src/library/exercise-*.json` | [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (no photos are used) | Unlicense, public domain  |
| Activity values for calorie estimates | `data/activities.mjs`, `src/library/exercises.ts`                   | 2011 Compendium of Physical Activities; ACSM walking and running equations           | Published numbers, cited  |
| Food and object pictures              | `src/ui/art-data.ts`                                                | [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) by Microsoft             | MIT, below                |
| Icons                                 | `src/ui/icon-data.ts`                                               | [Phosphor Icons](https://phosphoricons.com)                                          | MIT, below                |
| Fonts                                 | installed packages                                                  | Readex Pro, Amiri                                                                    | SIL Open Font License 1.1 |
| Project template                      | the first files of this project                                     | Expo                                                                                 | MIT, below                |

Gym equipment pictures in `assets/equipment` and the app icon were drawn for this app. Home-cooked dishes in `data/dishes.mjs` were worked out for this app and are estimates.

## MIT licence

Copyright (c) Microsoft Corporation (Fluent Emoji)
Copyright (c) 2023 Phosphor Icons (Phosphor Icons)
Copyright (c) 2015-present 650 Industries, Inc. (aka Expo) (project template)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
