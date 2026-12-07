# Artwork sources — classical gallery set

All images are **public domain** (PD-Art / PD-old) reproductions of paintings or
lithographs downloaded from Wikimedia Commons, stored locally in `public/art/` by
`scripts/fetch-art.py` and rendered at 400 / 800 / 1600 / 2400 px wide progressive
JPEGs. No image is hotlinked; no Behance or other copyrighted reference asset is
included in the repository.

| id              | Artist            | Title, year                                            | Licence       | Source                                                                                                                                                        | Original size |
| --------------- | ----------------- | ------------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `hero`          | Peter Paul Rubens | _Landscape with a Rainbow_, c. 1632–35                 | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Rubens_Peter_Paul_-_Landscape_with_a_Rainbow.jpg)                                                           | `4570×3000`   |
| `self-portrait` | Peter Paul Rubens | _Self-Portrait_, c. 1623                               | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Peter_Paul_Rubens_-_Self-Portrait_-_WGA20380.jpg)                                                           | `2588×3508`   |
| `turkey`        | Ivan Aivazovsky   | _View of Constantinople and the Bosphorus_, 1856       | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Aivazovsky_-_View_of_Constantinople_and_the_Bosphorus.jpg)                                                  | `4000×2509`   |
| `egypt`         | David Roberts     | _The Great Sphinx, Pyramids of Gizeh_, 1839            | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:The_Great_Sphinx,_Pyramids_of_Gizeh-1839)_by_David_Roberts,_RA.jpg)                                         | `2560×1626`   |
| `poland`        | Bernardo Bellotto | _View of Warsaw from the Royal Castle_, 1773           | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Bellotto_View_of_Warsaw_from_the_Royal_Castle.jpg)                                                          | `2434×1470`   |
| `georgia`       | Ivan Aivazovsky   | _Caucasus Mountains from the Sea_, 1899                | Public domain | [Commons](<https://commons.wikimedia.org/wiki/File:Aivazovsky_Ivan_Konstantinovich_-_Caucasus_mountains_from_the_sea_(1899).jpg>)                             | `1945×1200`   |
| `europe`        | Bernardo Bellotto | _The Grand Canal from the Punta della Dogana_, c. 1740 | Public domain | [Commons](<https://commons.wikimedia.org/wiki/File:(Venice)_Veduta_del_Canal_Grande_dalla_Punta_della_Dogana_-_Bernardo_Bellotto.jpg>)                        | `6851×4348`   |
| `belarus`       | Napoleon Orda     | _Mir Castle_, 1864–76                                  | Public domain | [Commons](<https://commons.wikimedia.org/wiki/File:Mirski_zamak._%D0%9C%D1%96%D1%80%D1%81%D0%BA%D1%96_%D0%B7%D0%B0%D0%BC%D0%B0%D0%BA_(N._Orda,_1864-76).jpg>) | `3681×2502`   |
| `local`         | Napoleon Orda     | _Hniezno_, 19th century                                | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Napoleon_Orda,_Hniezno.jpg)                                                                                 | `800×528`     |
| `grodno`        | Napoleon Orda     | _Grodno on the Niemen_, 19th century                   | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Napoleon_Orda_Grodno_nad_rzek%C4%85_Niemnem.jpg)                                                            | `800×548`     |
| `belovezha`     | Ivan Shishkin     | _Morning in a Pine Forest_, 1889                       | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Shishkin,_Ivan_-_Morning_in_a_Pine_Forest.jpg)                                                              | `5668×3840`   |
| `nesvizh`       | Napoleon Orda     | _Nesvizh Castle_, 19th century                         | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Nie%C5%9Bwie%C5%BC._Zamek_Radziwi%C5%82%C5%82%C3%B3w._Rysunek_Napoleona_Ordy.jpg)                           | `800×555`     |

Generation: `python3 scripts/fetch-art.py` (deterministic; requires network access to
Wikimedia Commons and Pillow). The same metadata feeds `src/content/art.ts` and the
plate captions on the website; credits stay in Latin museum-label style to remain
language-neutral across ru/be/en.
