# Work by other people used in this app

The app's libraries are listed in `package.json`. Each keeps its own licence, found in its folder in `node_modules`. Most use the MIT licence.

| What                                      | Where it is used                                                    | Source                                                                                                      | Licence                                                   |
| ----------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Food nutrition                            | `data/sources/usda-sr28.tsv`, `src/library/food-list.json`          | USDA National Nutrient Database for Standard Reference, Release 28                                          | Public domain                                             |
| Exercise names and steps                  | `data/sources/free-exercise-db.json`, `src/library/exercise-*.json` | [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (no photos are used)                        | Unlicense, public domain                                  |
| Activity values for calorie estimates     | `data/activities.mjs`, `src/library/exercises.ts`                   | 2011 Compendium of Physical Activities; ACSM walking and running equations                                  | Published numbers, cited                                  |
| Food and object photos                    | `public/photos`, listed one by one in `data/photos.json`            | Flickr photographers, found through [Open Images](https://storage.googleapis.com/openimages/web/index.html) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| Photos of equipment, spices and dry foods | `public/photos`, marked `abo` in `data/photos.json`                 | Amazon.com, [Amazon Berkeley Objects](https://amazon-berkeley-objects.s3.amazonaws.com/index.html)          | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Icons                                     | `src/ui/icon-data.ts`                                               | [Phosphor Icons](https://phosphoricons.com)                                                                 | MIT, below                                                |
| Fonts                                     | installed packages                                                  | Readex Pro, Amiri                                                                                           | SIL Open Font License 1.1                                 |
| Project template                          | the first files of this project                                     | Expo                                                                                                        | MIT, below                                                |

The app shows the name of every photographer under Account > About this app > Photo credits. Keep that page: the licences require it. Every photo was cropped, made smaller and evened out in light, and small maker marks were removed. Amazon Berkeley Objects was made by Matthieu Guillaumin (Amazon.com), Thomas Dideriksen (Amazon.com), Kenan Deng (Amazon.com), Himanshu Arora (Amazon.com), Jasmine Collins (UC Berkeley) and Jitendra Malik (UC Berkeley).

The two pictures of the home screen (`assets/home`) were supplied by the owner of this app. They are not covered by the licences above. The app icon was drawn for this app. Home-cooked dishes in `data/dishes.mjs` were worked out for this app and are estimates.

## MIT licence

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
