# 公共图标库

[原始 Figma 图标页](https://www.figma.com/design/JWmYTvuFkgnHX5DyLpKfIQ/?node-id=102-836) 包含 21 组、905 个有标注的图标，对应 904 个本地 SVG。图标名以本地文件为准。下表保留原始标注和节点编号，方便追溯。

## 调用

Vue 页面使用 `<LibraryIcon name="book-01" :width="18" :height="18" />`。组件根据本目录中的 SVG 自动识别可用名称。未找到文件时保留空位。

独立工作台使用相对路径，如 `../../../../assets/icons/book-01.svg`。预览、封面与离线交付复用同一文件，只内嵌实际使用的资源。不要依赖 Figma 的临时下载地址。

同名不同图形追加 `-variant-2` 等后缀。跨分类同名且内容完全一致的 calculator-02 共用一个文件。与原有公共图标重名的 Figma 版本使用 `figma-` 前缀，侧边栏已使用的下箭头沿用 `research-chevron-down`。

## 其他已有 SVG

[31logo](./31logo.svg) · [AI-copy](./AI-copy.svg) · [arrow-expand-04](./arrow-expand-04.svg) · [arrow-right](./arrow-right.svg) · [bell-ringing-02](./bell-ringing-02.svg) · [brand-angular](./brand-angular.svg) · [brand-formance](./brand-formance.svg) · [brand-golang](./brand-golang.svg) · [brand-javascript](./brand-javascript.svg) · [brand-kotlin](./brand-kotlin.svg) · [brand-nextjs](./brand-nextjs.svg) · [brand-postqued](./brand-postqued.svg) · [brand-python](./brand-python.svg) · [brand-react](./brand-react.svg) · [brand-rust](./brand-rust.svg) · [brand-svelte](./brand-svelte.svg) · [brand-swift](./brand-swift.svg) · [brand-typescript](./brand-typescript.svg) · [brand-vue](./brand-vue.svg) · [brand-xata](./brand-xata.svg) · [check](./check.svg) · [chevron-down](./chevron-down.svg) · [code](./code.svg) · [copy](./copy.svg) · [cursor](./cursor.svg) · [dots](./dots.svg) · [download](./download.svg) · [heart](./heart.svg) · [moon](./moon.svg) · [plus-03](./plus-03.svg) · [preview](./preview.svg) · [principle-approach](./principle-approach.svg) · [principle-follow](./principle-follow.svg) · [principle-release](./principle-release.svg) · [reset](./reset.svg) · [search](./search.svg) · [sun](./sun.svg) · [x-close](./x-close.svg)

## Arrows/箭头（70）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [arrow-curve-left-down](./arrow-curve-left-down.svg) | arrow-curve-left-down | 102:1224 |
| [arrow-curve-left-right](./arrow-curve-left-right.svg) | arrow-curve-left-right | 102:1228 |
| [arrow-curve-left-up](./arrow-curve-left-up.svg) | arrow-curve-left-up | 102:1232 |
| [arrow-down-left](./arrow-down-left.svg) | arrow-down-left | 102:1236 |
| [arrow-curve-up-left](./arrow-curve-up-left.svg) | arrow-curve-up-left | 102:1240 |
| [arrow-curve-right-up](./arrow-curve-right-up.svg) | arrow-curve-right-up | 102:1244 |
| [arrow-left-square-contained](./arrow-left-square-contained.svg) | arrow-left-square-contained | 102:1248 |
| [arrow-right-square-contained](./arrow-right-square-contained.svg) | arrow-right-square-contained | 102:1252 |
| [arrow-up-square-contained](./arrow-up-square-contained.svg) | arrow-up-square-contained | 102:1256 |
| [arrow-down-square-contained](./arrow-down-square-contained.svg) | arrow-down-square-contained | 102:1260 |
| [arrow-down-left-square-contained](./arrow-down-left-square-contained.svg) | arrow-down-left-square-contained | 102:1264 |
| [arrow-up-right-square-contained](./arrow-up-right-square-contained.svg) | arrow-up-right-square-contained | 102:1268 |
| [arrow-down-right-square-contained](./arrow-down-right-square-contained.svg) | arrow-down-right-square-contained | 102:1272 |
| [arrow-up-left-square-contained](./arrow-up-left-square-contained.svg) | arrow-up-left-square-contained | 102:1276 |
| [arrow-left-contained-02](./arrow-left-contained-02.svg) | arrow-left-contained-02 | 102:1281 |
| [arrow-up-left-contained](./arrow-up-left-contained.svg) | arrow-up-left-contained | 102:1285 |
| [arrow-down-left-contained](./arrow-down-left-contained.svg) | arrow-down-left-contained | 102:1289 |
| [arrow-down-right-contained](./arrow-down-right-contained.svg) | arrow-down-right-contained | 102:1293 |
| [arrow-up-right-contained](./arrow-up-right-contained.svg) | arrow-up-right-contained | 102:1297 |
| [arrow-right-contained-02](./arrow-right-contained-02.svg) | arrow-right-contained-02 | 102:1301 |
| [arrow-up-contained-02](./arrow-up-contained-02.svg) | arrow-up-contained-02 | 102:1305 |
| [arrow-down-contained-02](./arrow-down-contained-02.svg) | arrow-down-contained-02 | 102:1309 |
| [arrow-left-contained-01](./arrow-left-contained-01.svg) | arrow-left-contained-01 | 102:1313 |
| [arrow-up-contained-01](./arrow-up-contained-01.svg) | arrow-up-contained-01 | 102:1317 |
| [arrow-right-contained-01](./arrow-right-contained-01.svg) | arrow-right-contained-01 | 102:1321 |
| [arrow-down-contained-01](./arrow-down-contained-01.svg) | arrow-down-contained-01 | 102:1325 |
| [arrow-expand-01](./arrow-expand-01.svg) | arrow-expand-01 | 102:1329 |
| [arrow-expand-02](./arrow-expand-02.svg) | arrow-expand-02 | 102:1333 |
| [arrow-expand-03](./arrow-expand-03.svg) | arrow-expand-03 | 102:1338 |
| [figma-arrow-expand-04](./figma-arrow-expand-04.svg) | arrow-expand-04 | 102:1342 |
| [arrow-up](./arrow-up.svg) | arrow-up | 102:1346 |
| [down-arrow](./down-arrow.svg) | down-arrow | 102:1350 |
| [figma-arrow-right](./figma-arrow-right.svg) | arrow-right | 102:1354 |
| [arrow-left](./arrow-left.svg) | arrow-left | 102:1358 |
| [arrow-up-left](./arrow-up-left.svg) | arrow-up-left | 102:1362 |
| [arrow-down-right](./arrow-down-right.svg) | arrow-down-right | 102:1366 |
| [arrow-down-left-variant-2](./arrow-down-left-variant-2.svg) | arrow-down-left | 102:1370 |
| [arrow-up-right](./arrow-up-right.svg) | arrow-up-right | 102:1374 |
| [arrow-down-right-variant-2](./arrow-down-right-variant-2.svg) | arrow-down-right | 102:1378 |
| [arrow-curve-up-right](./arrow-curve-up-right.svg) | arrow-curve-up-right | 102:1382 |
| [arrow-switch-horizontal](./arrow-switch-horizontal.svg) | arrow-switch-horizontal | 102:1386 |
| [arrow-switch-horizontal-variant-2](./arrow-switch-horizontal-variant-2.svg) | arrow-switch-vertical | 102:1390 |
| [arrow-refresh-01](./arrow-refresh-01.svg) | arrow-refresh-01 | 102:1395 |
| [arrow-refresh-02](./arrow-refresh-02.svg) | arrow-refresh-02 | 102:1399 |
| [arrow-refresh-03](./arrow-refresh-03.svg) | arrow-refresh-03 | 102:1403 |
| [arrow-refresh-04](./arrow-refresh-04.svg) | arrow-refresh-04 | 102:1407 |
| [arrow-refresh-05](./arrow-refresh-05.svg) | arrow-refresh-05 | 102:1411 |
| [arrow-refresh-06](./arrow-refresh-06.svg) | arrow-refresh-06 | 102:1415 |
| [arrow-rotate-left-01](./arrow-rotate-left-01.svg) | arrow-rotate-left-01 | 102:1419 |
| [arrow-rotate-left-02](./arrow-rotate-left-02.svg) | arrow-rotate-left-02 | 102:1423 |
| [arrow-rotate-right-01](./arrow-rotate-right-01.svg) | arrow-rotate-right-01 | 102:1427 |
| [arrow-rotate-right-02](./arrow-rotate-right-02.svg) | arrow-rotate-right-02 | 102:1431 |
| [chevron-double-down](./chevron-double-down.svg) | chevron-double-down | 102:1435 |
| [chevron-double-left](./chevron-double-left.svg) | chevron-double-left | 102:1439 |
| [chevron-double-right](./chevron-double-right.svg) | chevron-double-right | 102:1443 |
| [chevron-double-up](./chevron-double-up.svg) | chevron-double-up | 102:1447 |
| [research-chevron-down](./research-chevron-down.svg) | chevron-down | 102:1452 |
| [chevron-left](./chevron-left.svg) | chevron-left | 102:1456 |
| [chevron-right](./chevron-right.svg) | chevron-right | 102:1460 |
| [chevron-up](./chevron-up.svg) | chevron-up | 102:1464 |
| [flip-left](./flip-left.svg) | flip-left | 102:1468 |
| [flip-right](./flip-right.svg) | flip-right | 102:1472 |
| [arrow-up-sm](./arrow-up-sm.svg) | arrow-up-sm | 102:1476 |
| [down-arrow-sm](./down-arrow-sm.svg) | down-arrow-sm | 102:1480 |
| [arrow-right-sm](./arrow-right-sm.svg) | arrow-right-sm | 102:1484 |
| [arrow-left-sm](./arrow-left-sm.svg) | arrow-left-sm | 102:1488 |
| [arrow-up-left-sm](./arrow-up-left-sm.svg) | arrow-up-left-sm | 102:1492 |
| [arrow-down-right-sm](./arrow-down-right-sm.svg) | arrow-down-right-sm | 102:1496 |
| [arrow-down-left-sm](./arrow-down-left-sm.svg) | arrow-down-left-sm | 102:1500 |
| [arrow-up-right-sm](./arrow-up-right-sm.svg) | arrow-up-right-sm | 102:1504 |

## General/通用（128）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [activity](./activity.svg) | activity | 102:1512 |
| [add-square-01](./add-square-01.svg) | add-square-01 | 102:1516 |
| [add-square-02](./add-square-02.svg) | add-square-02 | 102:1520 |
| [add-square-03](./add-square-03.svg) | add-square-03 | 102:1524 |
| [add-square-04](./add-square-04.svg) | add-square-04 | 102:1528 |
| [calendar-05](./calendar-05.svg) | calendar-05 | 102:1532 |
| [calendar-06](./calendar-06.svg) | calendar-06 | 102:1536 |
| [calendar-07](./calendar-07.svg) | calendar-07 | 102:1540 |
| [cancel-left](./cancel-left.svg) | cancel-left | 102:1544 |
| [cancel-right](./cancel-right.svg) | cancel-right | 102:1548 |
| [check-01](./check-01.svg) | check-01 | 102:1552 |
| [check-02](./check-02.svg) | check-02 | 102:1556 |
| [check-broken](./check-broken.svg) | check-broken | 102:1560 |
| [check-contained](./check-contained.svg) | check-contained | 102:1564 |
| [check-square-broken](./check-square-broken.svg) | check-square-broken | 102:1568 |
| [check-square-contained](./check-square-contained.svg) | check-square-contained | 102:1572 |
| [copy-left](./copy-left.svg) | copy-left | 102:1576 |
| [copy-right](./copy-right.svg) | copy-right | 102:1580 |
| [component](./component.svg) | component | 102:1584 |
| [compare](./compare.svg) | compare | 102:1588 |
| [dash](./dash.svg) | dash | 102:1592 |
| [delivery](./delivery.svg) | delivery | 102:1596 |
| [figma-download](./figma-download.svg) | download | 102:1600 |
| [download-01](./download-01.svg) | download-01 | 102:1604 |
| [download-02](./download-02.svg) | download-02 | 102:1608 |
| [dot-horizontal](./dot-horizontal.svg) | dot-horizontal | 102:1612 |
| [dot-vertical](./dot-vertical.svg) | dot-vertical | 102:1616 |
| [edit-01](./edit-01.svg) | edit-01 | 102:1621 |
| [edit-02](./edit-02.svg) | edit-02 | 102:1625 |
| [edit-03](./edit-03.svg) | edit-03 | 102:1629 |
| [edit-04](./edit-04.svg) | edit-04 | 102:1633 |
| [edit-contained](./edit-contained.svg) | edit-contained | 102:1637 |
| [email](./email.svg) | email | 102:1641 |
| [embed](./embed.svg) | embed | 102:1645 |
| [eye-open](./eye-open.svg) | eye-open | 102:1649 |
| [eye-closed](./eye-closed.svg) | eye-closed | 102:1653 |
| [equals](./equals.svg) | equals | 102:1657 |
| [equals-not](./equals-not.svg) | equals-not | 102:1661 |
| [expand](./expand.svg) | expand-01 | 102:1665 |
| [expand-02](./expand-02.svg) | expand-02 | 102:1669 |
| [favourite](./favourite.svg) | favourite | 102:1673 |
| [file](./file.svg) | file | 102:1677 |
| [filter](./filter.svg) | filter | 102:1681 |
| [gear](./gear.svg) | gear | 102:1685 |
| [globe](./globe.svg) | globe | 102:1689 |
| [hash-01](./hash-01.svg) | hash-01 | 102:1693 |
| [hash-02](./hash-02.svg) | hash-02 | 102:1697 |
| [figma-heart](./figma-heart.svg) | heart | 102:1701 |
| [help](./help.svg) | help | 102:1705 |
| [help-circle-contained](./help-circle-contained.svg) | help-circle-contained | 102:1709 |
| [help-square-contained](./help-square-contained.svg) | help-square-contained | 102:1713 |
| [home-01](./home-01.svg) | home-01 | 102:1717 |
| [home-02](./home-02.svg) | home-02 | 102:1721 |
| [home-03](./home-03.svg) | home-03 | 102:1725 |
| [home-04](./home-04.svg) | home-04 | 102:1730 |
| [home-05](./home-05.svg) | home-05 | 102:1734 |
| [image](./image.svg) | image | 102:1738 |
| [information-circle-contained](./information-circle-contained.svg) | information-circle-contained | 102:1742 |
| [info-square-01-contained](./info-square-01-contained.svg) | info-square-01-contained | 102:1746 |
| [info-square-02-contained-filled](./info-square-02-contained-filled.svg) | info-square-02-contained | 102:1750 |
| [lightning-circle-contained](./lightning-circle-contained.svg) | lightning-circle-contained | 102:1754 |
| [lightning-filled](./lightning-filled.svg) | lightning-filled | 102:1758 |
| [lightning-square-contained](./lightning-square-contained.svg) | lightning-square-contained | 102:1762 |
| [link](./link.svg) | link | 102:1766 |
| [link-angled](./link-angled.svg) | link-angled | 102:1770 |
| [link-broken](./link-broken.svg) | link-broken | 102:1774 |
| [link-external](./link-external.svg) | link-external | 102:1778 |
| [loader-01](./loader-01.svg) | loader-01 | 102:1782 |
| [loader-02](./loader-02.svg) | loader-02 | 102:1786 |
| [logout-01](./logout-01.svg) | logout-01 | 102:1790 |
| [logout-02](./logout-02.svg) | logout-02 | 102:1794 |
| [logout-03](./logout-03.svg) | logout-03 | 102:1798 |
| [logout-04](./logout-04.svg) | logout-04 | 102:1802 |
| [menu-01](./menu-01.svg) | menu-01 | 102:1806 |
| [menu-02](./menu-02.svg) | menu-02 | 102:1810 |
| [menu-03](./menu-03.svg) | menu-03 | 102:1814 |
| [menu-04](./menu-04.svg) | menu-04 | 102:1818 |
| [menu-05](./menu-05.svg) | menu-05 | 102:1822 |
| [minus-circle-contained](./minus-circle-contained.svg) | minus-circle-contained | 102:1826 |
| [minus-square-contained](./minus-square-contained.svg) | minus-square-contained | 102:1830 |
| [percent-01](./percent-01.svg) | percent-01 | 102:1835 |
| [percent-02](./percent-02.svg) | percent-02 | 102:1839 |
| [percent-03](./percent-03.svg) | percent-03 | 102:1843 |
| [plus-01](./plus-01.svg) | plus-01 | 102:1847 |
| [plus-02](./plus-02.svg) | plus-02 | 102:1851 |
| [figma-plus-03](./figma-plus-03.svg) | plus-03 | 102:1855 |
| [paperclip](./paperclip.svg) | paperclip | 102:1859 |
| [progress](./progress.svg) | progress | 102:1863 |
| [quote](./quote.svg) | quote | 102:1867 |
| [save-01](./save-01.svg) | save-01 | 102:1871 |
| [save-02](./save-02.svg) | save-02 | 102:1875 |
| [search-01](./search-01.svg) | search-01 | 102:1879 |
| [search-02](./search-02.svg) | search-02 | 102:1883 |
| [settings](./settings.svg) | settings | 102:1887 |
| [share](./share.svg) | share | 102:1891 |
| [share-variant-2](./share-variant-2.svg) | arrow-rotate-left-01 | 102:1895 |
| [slash-01-backward](./slash-01-backward.svg) | slash-backward | 102:1899 |
| [slash-01-forward](./slash-01-forward.svg) | slash-forward | 102:1903 |
| [slash-02-forward](./slash-02-forward.svg) | slash-forward | 102:1907 |
| [slash-02-forward-variant-2](./slash-02-forward-variant-2.svg) | slash-backward | 102:1911 |
| [sort-horizontal](./sort-horizontal.svg) | sort-horizontal | 102:1915 |
| [sort-vertical-01](./sort-vertical-01.svg) | sort-vertical-01 | 102:1919 |
| [sort-vertical-02](./sort-vertical-02.svg) | sort-vertical-02 | 102:1923 |
| [target-01](./target-01.svg) | target-01 | 102:1927 |
| [target-02](./target-02.svg) | target-02 | 102:1931 |
| [target-03](./target-03.svg) | target-03 | 102:1935 |
| [target-04](./target-04.svg) | target-04 | 102:1940 |
| [toggle-right](./toggle-right.svg) | toggle-right | 102:1944 |
| [toogle-left](./toogle-left.svg) | toogle-left | 102:1948 |
| [trash-01](./trash-01.svg) | trash-01 | 102:1952 |
| [trash-02](./trash-02.svg) | trash-02 | 102:1956 |
| [trash-03](./trash-03.svg) | trash-03 | 102:1960 |
| [trash-04](./trash-04.svg) | trash-04 | 102:1964 |
| [upload-01](./upload-01.svg) | upload-01 | 102:1968 |
| [upload-02](./upload-02.svg) | upload-02 | 102:1972 |
| [upload-03](./upload-03.svg) | upload-03 | 102:1976 |
| [upload-04](./upload-04.svg) | upload-04 | 102:1980 |
| [variant](./variant.svg) | variant | 102:1984 |
| [x-01](./x-01.svg) | x-01 | 102:1988 |
| [x-02](./x-02.svg) | x-02 | 102:1992 |
| [x-03](./x-03.svg) | x-03 | 102:1996 |
| [x-circle-contained](./x-circle-contained.svg) | x-circle-contained | 102:2000 |
| [x-square-contained](./x-square-contained.svg) | x-square-contained | 102:2004 |
| [thumb-down](./thumb-down.svg) | thumb-down | 102:2008 |
| [thumb-up](./thumb-up.svg) | thumb-up | 102:2012 |
| [wrench](./wrench.svg) | wrench | 102:2016 |
| [light](./light.svg) | light | 497:758 |
| [night](./night.svg) | night | 497:772 |

## Finance/金融（64）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [coins-rotate](./coins-rotate.svg) | coins-rotate | 102:2024 |
| [bag-01](./bag-01.svg) | bag-01 | 102:2028 |
| [bag-02](./bag-02.svg) | bag-02 | 102:2032 |
| [bag-03](./bag-03.svg) | bag-03 | 102:2036 |
| [bag-04](./bag-04.svg) | bag-04 | 102:2040 |
| [bag-05](./bag-05.svg) | bag-05 | 102:2044 |
| [bank](./bank.svg) | bank | 102:2048 |
| [bank-note-01](./bank-note-01.svg) | bank-note-01 | 102:2052 |
| [bank-note-02](./bank-note-02.svg) | bank-note-02 | 102:2056 |
| [bank-note-03](./bank-note-03.svg) | bank-note-03 | 102:2060 |
| [bank-note-04](./bank-note-04.svg) | bank-note-04 | 102:2064 |
| [bank-note-05](./bank-note-05.svg) | bank-note-05 | 102:2068 |
| [bank-note-06](./bank-note-06.svg) | bank-note-06 | 102:2072 |
| [card-01](./card-01.svg) | card-01 | 102:2077 |
| [card-02](./card-02.svg) | card-02 | 102:2081 |
| [card-add](./card-add.svg) | card-add | 102:2085 |
| [card-check](./card-check.svg) | card-check | 102:2089 |
| [card-down](./card-down.svg) | card-down | 102:2093 |
| [card-edit](./card-edit.svg) | card-edit | 102:2097 |
| [card-lock](./card-lock.svg) | card-lock | 102:2101 |
| [card-minus](./card-minus.svg) | card-minus | 102:2105 |
| [card-number](./card-number.svg) | card-number | 102:2109 |
| [card-shield](./card-shield.svg) | card-shield | 102:2113 |
| [card-up](./card-up.svg) | card-up | 102:2117 |
| [card-x](./card-x.svg) | card-x | 102:2121 |
| [cart](./cart.svg) | cart | 102:2125 |
| [coins](./coins.svg) | coins | 102:2130 |
| [coin-broken](./coin-broken.svg) | coin-broken | 102:2134 |
| [coin-hand](./coin-hand.svg) | coin-hand | 102:2138 |
| [coin-number](./coin-number.svg) | coin-number | 102:2142 |
| [coin-unbroken](./coin-unbroken.svg) | coin-unbroken | 102:2146 |
| [currency-bath](./currency-bath.svg) | currency-bath | 102:2150 |
| [currency-bitcoin](./currency-bitcoin.svg) | currency-bitcoin | 102:2154 |
| [currency-cent](./currency-cent.svg) | currency-cent | 102:2158 |
| [currency-coin-bath](./currency-coin-bath.svg) | currency-coin-bath | 102:2162 |
| [currency-coin-bitcoin](./currency-coin-bitcoin.svg) | currency-coin-bitcoin | 102:2166 |
| [currency-coin-cent](./currency-coin-cent.svg) | currency-coin-cent | 102:2170 |
| [currency-coin-dollar](./currency-coin-dollar.svg) | currency-coin-dollar | 102:2174 |
| [currency-coin-euro](./currency-coin-euro.svg) | currency-coin-euro | 102:2178 |
| [currency-coin-pound](./currency-coin-pound.svg) | currency-coin-pound | 102:2183 |
| [currency-coin-rubel](./currency-coin-rubel.svg) | currency-coin-rubel | 102:2187 |
| [currency-coin-rupee](./currency-coin-rupee.svg) | currency-coin-rupee | 102:2191 |
| [currency-coin-yen](./currency-coin-yen.svg) | currency-coin-yen | 102:2195 |
| [currency-dollar](./currency-dollar.svg) | currency-dollar | 102:2199 |
| [currency-euro](./currency-euro.svg) | currency-euro | 102:2203 |
| [currency-pound](./currency-pound.svg) | currency-pound | 102:2207 |
| [currency-rubel](./currency-rubel.svg) | currency-rubel | 102:2211 |
| [currency-rupee](./currency-rupee.svg) | currency-rupee | 102:2215 |
| [currency-yen](./currency-yen.svg) | currency-yen | 102:2219 |
| [diamond](./diamond.svg) | diamond | 102:2223 |
| [discount-circle](./discount-circle.svg) | discount-circle | 102:2227 |
| [discount-square](./discount-square.svg) | discount-square | 102:2231 |
| [discount-star-01](./discount-star-01.svg) | discount-star-01 | 102:2236 |
| [discount-star-02](./discount-star-02.svg) | discount-star-02 | 102:2240 |
| [discount-star-03](./discount-star-03.svg) | discount-star-03 | 102:2244 |
| [gift-01](./gift-01.svg) | gift-01 | 102:2248 |
| [gift-02](./gift-02.svg) | gift-02 | 102:2252 |
| [receipt](./receipt.svg) | receipt | 102:2256 |
| [receipt-lines](./receipt-lines.svg) | receipt-lines | 102:2260 |
| [tag](./tag.svg) | tag | 102:2264 |
| [wallet-01](./wallet-01.svg) | wallet-01 | 102:2268 |
| [wallet-02](./wallet-02.svg) | wallet-02 | 102:2272 |
| [wallet-03](./wallet-03.svg) | wallet-03 | 102:2276 |
| [wallet-04](./wallet-04.svg) | wallet-04 | 102:2280 |

## Media/媒体（69）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [audio-settings-01](./audio-settings-01.svg) | audio-settings-01 | 102:2288 |
| [audio-settings-02](./audio-settings-02.svg) | audio-settings-02 | 102:2292 |
| [battery-01](./battery-01.svg) | battery-01 | 102:2296 |
| [battery-02](./battery-02.svg) | battery-02 | 102:2300 |
| [battery-03](./battery-03.svg) | battery-03 | 102:2304 |
| [battery-04](./battery-04.svg) | battery-04 | 102:2308 |
| [battery-fill-01](./battery-fill-01.svg) | battery-fill-01 | 102:2312 |
| [battery-fill-02](./battery-fill-02.svg) | battery-fill-02 | 102:2316 |
| [battery-fill-04](./battery-fill-04.svg) | battery-fill-01 | 102:2320 |
| [battery-empty](./battery-empty.svg) | battery-empty | 102:2324 |
| [chromecast](./chromecast.svg) | chromecast | 102:2328 |
| [computer](./computer.svg) | computer | 102:2332 |
| [disc](./disc.svg) | disc | 102:2336 |
| [fast-backward](./fast-backward.svg) | fast-backward | 102:2340 |
| [fast-forward](./fast-forward.svg) | fast-forward | 102:2345 |
| [headphones](./headphones.svg) | headphones | 102:2349 |
| [iphone-01](./iphone-01.svg) | iphone-01 | 102:2353 |
| [iphone-02](./iphone-02.svg) | iphone-02 | 102:2357 |
| [keyboard](./keyboard.svg) | keyboard | 102:2361 |
| [laptop-01](./laptop-01.svg) | laptop-01 | 102:2365 |
| [laptop-02](./laptop-02.svg) | laptop-02 | 102:2369 |
| [lightbulb-01](./lightbulb-01.svg) | lightbulb-01 | 102:2373 |
| [lightbulb-02](./lightbulb-02.svg) | lightbulb-02 | 102:2377 |
| [lightbulb-03](./lightbulb-03.svg) | lightbulb-03 | 102:2381 |
| [media-strip-01](./media-strip-01.svg) | media-strip-01 | 102:2385 |
| [media-strip-02](./media-strip-02.svg) | media-strip-02 | 102:2389 |
| [microphone-01](./microphone-01.svg) | microphone-01 | 102:2393 |
| [microphone-02](./microphone-02.svg) | microphone-02 | 102:2397 |
| [microphone-off-01](./microphone-off-01.svg) | microphone-off-01 | 102:2402 |
| [microphone-off-02](./microphone-off-02.svg) | microphone-off-02 | 102:2406 |
| [mouse](./mouse.svg) | mouse | 102:2410 |
| [note-01](./note-01.svg) | note-01 | 102:2414 |
| [note-02](./note-02.svg) | note-02 | 102:2418 |
| [pause-01](./pause-01.svg) | pause-01 | 102:2422 |
| [pause-02](./pause-02.svg) | pause-02 | 102:2426 |
| [pause-03](./pause-03.svg) | pause-03 | 102:2430 |
| [play-01](./play-01.svg) | play-01 | 102:2434 |
| [play-02](./play-02.svg) | play-02 | 102:2438 |
| [play-03](./play-03.svg) | play-03 | 102:2442 |
| [power](./power.svg) | power | 102:2446 |
| [refresh-01](./refresh-01.svg) | refresh-01 | 102:2450 |
| [refresh-01-variant-2](./refresh-01-variant-2.svg) | refresh-01 | 102:2454 |
| [rss](./rss.svg) | rss | 102:2459 |
| [shuffle](./shuffle.svg) | shuffle | 102:2463 |
| [signal](./signal.svg) | signal | 102:2467 |
| [skip-back](./skip-back.svg) | skip-back | 102:2471 |
| [skip-forward](./skip-forward.svg) | skip-forward | 102:2475 |
| [speaker](./speaker.svg) | speaker | 102:2479 |
| [stop-circle-contained](./stop-circle-contained.svg) | Stop circle contained | 102:2483 |
| [stop-01](./stop-01.svg) | stop-01 | 102:2487 |
| [stop-02](./stop-02.svg) | stop-02 | 102:2491 |
| [tv](./tv.svg) | tv | 102:2495 |
| [video-off](./video-off.svg) | video-off | 102:2499 |
| [video-on](./video-on.svg) | video-on | 102:2503 |
| [volume-01](./volume-01.svg) | volume-01 | 102:2507 |
| [volume-02](./volume-02.svg) | volume-02 | 102:2511 |
| [volume-03](./volume-03.svg) | volume-03 | 102:2516 |
| [volume-04](./volume-04.svg) | volume-04 | 102:2520 |
| [volume-05](./volume-05.svg) | volume-05 | 102:2524 |
| [volume-06](./volume-06.svg) | volume-06 | 102:2528 |
| [volume-07](./volume-07.svg) | volume-07 | 102:2532 |
| [waveform](./waveform.svg) | waveform | 102:2536 |
| [webcam](./webcam.svg) | webcam | 102:2540 |
| [bluetooth-01](./bluetooth-01.svg) | bluetooth-01 | 102:2544 |
| [bluetooth-02](./bluetooth-02.svg) | bluetooth-02 | 102:2548 |
| [wifi-off](./wifi-off.svg) | wifi-off | 102:2552 |
| [wifi-on](./wifi-on.svg) | wifi-on | 102:2556 |
| [youtube](./youtube.svg) | youtube | 102:2560 |
| [printer](./printer.svg) | printer | 102:2564 |

## Alerts/警示（17）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [alert-circle](./alert-circle.svg) | alert-circle | 102:2572 |
| [alert-square](./alert-square.svg) | alert-square | 102:2576 |
| [alert-triangle](./alert-triangle.svg) | alert-triangle | 102:2580 |
| [bell-01](./bell-01.svg) | bell-01 | 102:2584 |
| [bell-02](./bell-02.svg) | bell-02 | 102:2589 |
| [bell-03](./bell-03.svg) | bell-03 | 102:2593 |
| [bell-04](./bell-04.svg) | bell-04 | 102:2597 |
| [bell-off-01](./bell-off-01.svg) | bell-off-01 | 102:2601 |
| [bell-off-02](./bell-off-02.svg) | bell-off-02 | 102:2606 |
| [bell-ringing-01](./bell-ringing-01.svg) | bell-ringing-01 | 102:2610 |
| [figma-bell-ringing-02](./figma-bell-ringing-02.svg) | bell-ringing-02 | 102:2614 |
| [bell-ringing-03](./bell-ringing-03.svg) | bell-ringing-03 | 102:2618 |
| [bell-ringing-04](./bell-ringing-04.svg) | bell-ringing-04 | 102:2623 |
| [notification-box](./notification-box.svg) | notification-box | 102:2627 |
| [notification-bubble](./notification-bubble.svg) | notification-bubble | 102:2631 |
| [notification-square-01](./notification-square-01.svg) | notification-square-01 | 102:2635 |
| [notification-square-02](./notification-square-02.svg) | notification-square-02 | 102:2640 |

## Security/安全（28）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [face-id-01](./face-id-01.svg) | face-id-01 | 102:2648 |
| [face-id-02](./face-id-02.svg) | face-id-02 | 102:2652 |
| [file-lock-01](./file-lock-01.svg) | file-lock-01 | 102:2656 |
| [file-lock-02](./file-lock-02.svg) | file-lock-02 | 102:2660 |
| [file-lock-03](./file-lock-03.svg) | file-lock-03 | 102:2664 |
| [file-shield-01](./file-shield-01.svg) | file-shield-01 | 102:2668 |
| [file-shield-02](./file-shield-02.svg) | file-shield-02 | 102:2673 |
| [file-shield-03](./file-shield-03.svg) | file-shield-03 | 102:2677 |
| [fingerpint-01](./fingerpint-01.svg) | fingerpint-01 | 102:2681 |
| [fingerpint-02](./fingerpint-02.svg) | fingerpint-02 | 102:2685 |
| [folder-shield](./folder-shield.svg) | folder-shield | 102:2689 |
| [key-01](./key-01.svg) | key-01 | 102:2693 |
| [key-02](./key-02.svg) | key-02 | 102:2698 |
| [lock-01](./lock-01.svg) | lock-01 | 102:2702 |
| [lock-02](./lock-02.svg) | lock-02 | 102:2706 |
| [lock-03](./lock-03.svg) | lock-03 | 102:2710 |
| [lock-04](./lock-04.svg) | lock-04 | 102:2714 |
| [lock-open-01](./lock-open-01.svg) | lock-open-01 | 102:2718 |
| [lock-open-02](./lock-open-02.svg) | lock-open-02 | 102:2723 |
| [lock-open-03](./lock-open-03.svg) | lock-open-03 | 102:2727 |
| [lock-open-04](./lock-open-04.svg) | lock-open-04 | 102:2731 |
| [password-01](./password-01.svg) | password-01 | 102:2735 |
| [password-02](./password-02.svg) | password-02 | 102:2739 |
| [scan](./scan.svg) | scan | 102:2743 |
| [shield-01](./shield-01.svg) | shield-01 | 102:2748 |
| [shield-02](./shield-02.svg) | shield-02 | 102:2752 |
| [shield-check](./shield-check.svg) | shield-check | 102:2756 |
| [shield-plus](./shield-plus.svg) | shield-plus | 102:2760 |

## Images/图像（22）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [camera-01](./camera-01.svg) | camera-01 | 102:2768 |
| [camera-02](./camera-02.svg) | camera-02 | 102:2772 |
| [camera-lens](./camera-lens.svg) | camera-lens | 102:2776 |
| [camera-off](./camera-off.svg) | camera-off | 102:2780 |
| [colors-01](./colors-01.svg) | colors-01 | 102:2784 |
| [colors-02](./colors-02.svg) | colors-02 | 102:2789 |
| [flash-off](./flash-off.svg) | flash-off | 102:2793 |
| [flash-on](./flash-on.svg) | flash-on | 102:2797 |
| [image-01](./image-01.svg) | image-01 | 102:2801 |
| [image-02](./image-02.svg) | image-02 | 102:2805 |
| [image-03](./image-03.svg) | image-03 | 102:2810 |
| [image-04](./image-04.svg) | image-04 | 102:2814 |
| [image-add](./image-add.svg) | image-add | 102:2818 |
| [image-avatar](./image-avatar.svg) | image-avatar | 102:2822 |
| [image-check](./image-check.svg) | image-check | 102:2826 |
| [image-down](./image-down.svg) | image-down | 102:2831 |
| [image-focus](./image-focus.svg) | image-focus | 102:2835 |
| [image-minus](./image-minus.svg) | image-minus | 102:2839 |
| [image-no-borders](./image-no-borders.svg) | image-no-borders | 102:2843 |
| [image-question](./image-question.svg) | image-question | 102:2847 |
| [image-up](./image-up.svg) | image-up | 102:2852 |
| [image-x](./image-x.svg) | image-x | 102:2856 |

## Files/文件（53）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [file-attach-01](./file-attach-01.svg) | file-attach-01 | 102:2864 |
| [file-attach-02](./file-attach-02.svg) | file-attach-02 | 102:2868 |
| [file-attach-03](./file-attach-03.svg) | file-attach-03 | 102:2872 |
| [file-01](./file-01.svg) | file-01 | 102:2876 |
| [file-02](./file-02.svg) | file-02 | 102:2880 |
| [file-03](./file-03.svg) | file-03 | 102:2884 |
| [file-04](./file-04.svg) | file-04 | 102:2888 |
| [file-05](./file-05.svg) | file-05 | 102:2892 |
| [file-06](./file-06.svg) | file-06 | 102:2896 |
| [file-branch](./file-branch.svg) | file-branch | 102:2900 |
| [file-check-01](./file-check-01.svg) | file-check-01 | 102:2904 |
| [file-check-02](./file-check-02.svg) | file-check-02 | 102:2909 |
| [file-down-01](./file-down-01.svg) | file-down-01 | 102:2913 |
| [file-down-02](./file-down-02.svg) | file-down-02 | 102:2917 |
| [file-edit-01](./file-edit-01.svg) | file-edit-01 | 102:2921 |
| [file-edit-02](./file-edit-02.svg) | file-edit-02 | 102:2925 |
| [file-eye-01](./file-eye-01.svg) | file-eye-01 | 102:2929 |
| [file-eye-02](./file-eye-02.svg) | file-eye-02 | 102:2933 |
| [file-minus-01](./file-minus-01.svg) | file-minus-01 | 102:2937 |
| [file-minus-02](./file-minus-02.svg) | file-minus-02 | 102:2941 |
| [file-multiple](./file-multiple.svg) | file-multiple | 102:2945 |
| [file-none](./file-none.svg) | file-none | 102:2949 |
| [file-plus-01](./file-plus-01.svg) | file-plus-01 | 102:2954 |
| [file-plus-02](./file-plus-02.svg) | file-plus-01 | 102:2958 |
| [file-question-01](./file-question-01.svg) | file-question-01 | 102:2962 |
| [file-question-02](./file-question-02.svg) | file-question-02 | 102:2966 |
| [file-return-01](./file-return-01.svg) | file-return-01 | 102:2970 |
| [file-return-02](./file-return-02.svg) | file-return-02 | 102:2974 |
| [file-search-01](./file-search-01.svg) | file-search-01 | 102:2978 |
| [file-search-02](./file-search-02.svg) | file-search-02 | 102:2982 |
| [file-shred](./file-shred.svg) | file-shred | 102:2986 |
| [file-up-01](./file-up-01.svg) | file-up-01 | 102:2990 |
| [file-up-02](./file-up-02.svg) | file-up-02 | 102:2994 |
| [file-up-02-variant-2](./file-up-02-variant-2.svg) | file-up-02 | 102:2999 |
| [file-x-02](./file-x-02.svg) | file-x-02 | 102:3003 |
| [folder](./folder.svg) | folder | 102:3007 |
| [folder-down-01](./folder-down-01.svg) | folder-down-01 | 102:3011 |
| [folder-down-02](./folder-down-02.svg) | folder-down-02 | 102:3015 |
| [folder-minus-01](./folder-minus-01.svg) | folder-minus-01 | 102:3019 |
| [folder-minus-01-variant-2](./folder-minus-01-variant-2.svg) | folder-minus-01 | 102:3023 |
| [folder-open-01](./folder-open-01.svg) | folder-open-01 | 102:3027 |
| [folder-open-02](./folder-open-02.svg) | folder-open-02 | 102:3031 |
| [folder-open-03](./folder-open-03.svg) | folder-open-03 | 102:3035 |
| [folder-plus-01](./folder-plus-01.svg) | folder-plus-01 | 102:3039 |
| [folder-plus-02](./folder-plus-02.svg) | folder-plus-02 | 102:3044 |
| [folder-search-01](./folder-search-01.svg) | folder-search-01 | 102:3048 |
| [folder-search-02](./folder-search-02.svg) | folder-search-02 | 102:3052 |
| [folder-up-01](./folder-up-01.svg) | folder-up-01 | 102:3056 |
| [folder-up-02](./folder-up-02.svg) | folder-up-02 | 102:3060 |
| [folder-x-01](./folder-x-01.svg) | folder-x-01 | 102:3064 |
| [folder-x-02](./folder-x-02.svg) | folder-x-02 | 102:3068 |
| [paperclip-01](./paperclip-01.svg) | paperclip-01 | 102:3072 |
| [paperclip-02](./paperclip-02.svg) | paperclip-02 | 102:3076 |

## Weather/天气（30）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [cloud-01](./cloud-01.svg) | cloud-01 | 102:3084 |
| [cloud-02](./cloud-02.svg) | cloud-02 | 102:3088 |
| [cloud-03](./cloud-03.svg) | cloud-03 | 102:3092 |
| [cloud-04](./cloud-04.svg) | cloud-04 | 102:3096 |
| [cloud-lightning](./cloud-lightning.svg) | cloud-lightning | 102:3100 |
| [cloud-rain](./cloud-rain.svg) | cloud-rain | 102:3104 |
| [cloud-snow](./cloud-snow.svg) | cloud-snow | 102:3109 |
| [cloud-sun](./cloud-sun.svg) | cloud-sun | 102:3113 |
| [drop](./drop.svg) | drop | 102:3117 |
| [flame-01](./flame-01.svg) | flame-01 | 102:3121 |
| [lightning-01](./lightning-01.svg) | lightning-01 | 102:3125 |
| [lightning-02](./lightning-02.svg) | lightning-02 | 102:3129 |
| [moon-01](./moon-01.svg) | moon-01 | 102:3134 |
| [moon-02](./moon-02.svg) | moon-02 | 102:3138 |
| [snowflake](./snowflake.svg) | snowflake | 102:3142 |
| [stars](./stars.svg) | stars | 102:3146 |
| [sun-01](./sun-01.svg) | sun-01 | 102:3150 |
| [sun-02](./sun-02.svg) | sun-02 | 102:3154 |
| [sun-03](./sun-03.svg) | sun-03 | 102:3159 |
| [sun-down](./sun-down.svg) | sun-down | 102:3163 |
| [sun-up](./sun-up.svg) | sun-up | 102:3167 |
| [temperature-01](./temperature-01.svg) | temperature-01 | 102:3171 |
| [temperature-02](./temperature-02.svg) | temperature-02 | 102:3175 |
| [temperature-03](./temperature-03.svg) | temperature-03 | 102:3179 |
| [temperature-04](./temperature-04.svg) | temperature-04 | 102:3184 |
| [umbrella-01](./umbrella-01.svg) | umbrella-01 | 102:3188 |
| [umbrella-02](./umbrella-02.svg) | umbrella-02 | 102:3192 |
| [wind-01](./wind-01.svg) | wind-01 | 102:3196 |
| [wind-02](./wind-02.svg) | wind-02 | 102:3200 |
| [wind-03](./wind-03.svg) | wind-03 | 102:3204 |

## Travel & Location/旅行&定位（34）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [box](./box.svg) | box-filled | 102:3212 |
| [globe-01](./globe-01.svg) | globe-01 | 102:3216 |
| [globe-02](./globe-02.svg) | globe-02 | 102:3220 |
| [globe-03](./globe-03.svg) | globe-03 | 102:3224 |
| [globe-04](./globe-04.svg) | globe-04 | 102:3228 |
| [globe-05](./globe-05.svg) | globe-05 | 102:3232 |
| [luggage-01](./luggage-01.svg) | luggage-01 | 102:3236 |
| [luggage-02](./luggage-02.svg) | luggage-02 | 102:3241 |
| [luggage-03](./luggage-03.svg) | luggage-03 | 102:3245 |
| [luggage-04](./luggage-04.svg) | luggage-04 | 102:3249 |
| [map-01](./map-01.svg) | code-03 | 102:3253 |
| [map-01-variant-2](./map-01-variant-2.svg) | map-01 | 102:3257 |
| [map-02](./map-02.svg) | map-01 | 102:3261 |
| [map-03](./map-03.svg) | map-03 | 102:3265 |
| [map-04](./map-04.svg) | map-04 | 102:3270 |
| [marker-01](./marker-01.svg) | marker-01 | 102:3274 |
| [marker-02](./marker-02.svg) | marker-02 | 102:3278 |
| [marker-03](./marker-03.svg) | marker-03 | 102:3282 |
| [marker-04](./marker-04.svg) | marker-04 | 102:3286 |
| [marker-05](./marker-05.svg) | marker-05 | 102:3290 |
| [marker-06](./marker-06.svg) | marker-06 | 102:3294 |
| [passport](./passport.svg) | passport | 102:3299 |
| [plane](./plane.svg) | plane | 102:3303 |
| [pointer-01](./pointer-01.svg) | pointer-01 | 102:3307 |
| [pointer-02](./pointer-02.svg) | pointer-02 | 102:3311 |
| [target-01-variant-2](./target-01-variant-2.svg) | target-01 | 102:3315 |
| [target-02-variant-2](./target-02-variant-2.svg) | target-02 | 102:3319 |
| [ticket-01](./ticket-01.svg) | ticket-01 | 102:3323 |
| [compass](./compass.svg) | terminal | 102:3328 |
| [ticket-02](./ticket-02.svg) | ticket-02 | 102:3332 |
| [train](./train.svg) | train | 102:3336 |
| [truck](./truck.svg) | truck | 102:3340 |
| [car](./car.svg) | car | 102:3344 |
| [umbrella](./umbrella.svg) | umbrella | 102:3348 |

## Charts/图表（38）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [bar-chart-01](./bar-chart-01.svg) | bar-chart-01 | 102:3356 |
| [bar-chart-02](./bar-chart-02.svg) | bar-chart-02 | 102:3360 |
| [bar-chart-03](./bar-chart-03.svg) | bar-chart-03 | 102:3364 |
| [bar-chart-04](./bar-chart-04.svg) | bar-chart-04 | 102:3368 |
| [bar-chart-05](./bar-chart-05.svg) | bar-chart-04 | 102:3372 |
| [bar-chart-square-01](./bar-chart-square-01.svg) | bar-chart-square-01 | 102:3376 |
| [bar-chart-square-02](./bar-chart-square-02.svg) | bar-chart-square-02 | 102:3380 |
| [bar-chart-square-03](./bar-chart-square-03.svg) | bar-chart-square-03 | 102:3384 |
| [bar-chart-square-down-01](./bar-chart-square-down-01.svg) | bar-chart-square-down-01 | 102:3389 |
| [bar-chart-square-down-02](./bar-chart-square-down-02.svg) | bar-chart-square-down-02 | 102:3393 |
| [bar-chart-square-up-01](./bar-chart-square-up-01.svg) | bar-chart-square-up-01 | 102:3397 |
| [bar-chart-square-up-01-variant-2](./bar-chart-square-up-01-variant-2.svg) | bar-chart-square-up-01 | 102:3401 |
| [bar-group-01](./bar-group-01.svg) | bar-group-01 | 102:3405 |
| [bar-group-02](./bar-group-02.svg) | bar-group-02 | 102:3409 |
| [bar-group-03](./bar-group-03.svg) | bar-group-03 | 102:3413 |
| [chart-breakout-circle](./chart-breakout-circle.svg) | chart-breakout-circle | 102:3417 |
| [chart-breakout-square](./chart-breakout-square.svg) | chart-breakout-square | 102:3422 |
| [calculator-02](./calculator-02.svg) | calculator-02 | 102:3426 |
| [compass-variant-2](./compass-variant-2.svg) | compass | 102:3430 |
| [glasses-01](./glasses-01.svg) | glasses-01 | 102:3434 |
| [glasses-02](./glasses-02.svg) | glasses-02 | 102:3438 |
| [horizontal-chart-01](./horizontal-chart-01.svg) | horizontal-chart-01 | 102:3442 |
| [horizontal-chart-02](./horizontal-chart-02.svg) | horizontal-chart-02 | 102:3446 |
| [horizontal-chart-03](./horizontal-chart-03.svg) | horizontal-chart-03 | 102:3450 |
| [line-chart-down-01](./line-chart-down-01.svg) | line-chart-down-01 | 102:3455 |
| [line-chart-down-02](./line-chart-down-02.svg) | line-chart-down-02 | 102:3459 |
| [line-chart-up-01](./line-chart-up-01.svg) | line-chart-up-01 | 102:3463 |
| [line-chart-up-02](./line-chart-up-02.svg) | line-chart-up-02 | 102:3467 |
| [pie-chart-01](./pie-chart-01.svg) | pie-chart-01 | 102:3471 |
| [pie-chart-02](./pie-chart-02.svg) | pie-chart-02 | 102:3475 |
| [pie-chart-03](./pie-chart-03.svg) | pie-chart-03 | 102:3479 |
| [presentation-01](./presentation-01.svg) | presentation-01 | 102:3483 |
| [presentation-02](./presentation-02.svg) | presentation-02 | 102:3488 |
| [presentation-03](./presentation-03.svg) | presentation-03 | 102:3492 |
| [trend-down-01](./trend-down-01.svg) | trend-down-01 | 102:3496 |
| [trend-down-02](./trend-down-02.svg) | trend-down-02 | 102:3500 |
| [trend-up-01](./trend-up-01.svg) | trend-up-01 | 102:3504 |
| [trend-up-02](./trend-up-02.svg) | trend-up-02 | 102:3508 |

## Profiles & Users/用户（33）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [smiley-happy](./smiley-happy.svg) | smiley-happy | 102:3516 |
| [smiley-happy-plus](./smiley-happy-plus.svg) | smiley-happy-plus | 102:3520 |
| [smiley-neutral](./smiley-neutral.svg) | smiley-neutral | 102:3524 |
| [smiley-sad](./smiley-sad.svg) | smiley-sad | 102:3528 |
| [smiley-wink](./smiley-wink.svg) | smiley-wink | 102:3532 |
| [user-profile-01](./user-profile-01.svg) | user-profile-01 | 102:3536 |
| [user-profile-02](./user-profile-02.svg) | user-profile-02 | 102:3540 |
| [user-profile-03](./user-profile-03.svg) | user-profile-03 | 102:3545 |
| [user-profile-add-01](./user-profile-add-01.svg) | user-profile-add-01 | 102:3549 |
| [user-profile-check](./user-profile-check.svg) | user-profile-check | 102:3553 |
| [user-profile-circle](./user-profile-circle.svg) | user-profile-circle | 102:3557 |
| [user-profile-down](./user-profile-down.svg) | user-profile-down | 102:3561 |
| [user-profile-left](./user-profile-left.svg) | user-profile-left | 102:3565 |
| [user-profile-minus](./user-profile-minus.svg) | user-profile-minus | 102:3569 |
| [user-profile-right](./user-profile-right.svg) | user-profile-right | 102:3574 |
| [user-profile-square](./user-profile-square.svg) | user-profile-square | 102:3578 |
| [user-profile-up](./user-profile-up.svg) | user-profile-up | 102:3582 |
| [user-profile-x](./user-profile-x.svg) | user-profile-x | 102:3586 |
| [users-profiles-01](./users-profiles-01.svg) | users-profiles-01 | 102:3590 |
| [users-profiles-02](./users-profiles-02.svg) | users-profiles-02 | 102:3594 |
| [users-profiles-03](./users-profiles-03.svg) | users-profiles-03 | 102:3598 |
| [users-profiles-check](./users-profiles-check.svg) | users-profiles-check | 102:3603 |
| [users-profiles-down](./users-profiles-down.svg) | users-profiles-down | 102:3607 |
| [users-profiles-left](./users-profiles-left.svg) | users-profiles-left | 102:3611 |
| [users-profiles-minus](./users-profiles-minus.svg) | users-profiles-minus | 102:3615 |
| [users-profiles-plus](./users-profiles-plus.svg) | users-profiles-plus | 102:3619 |
| [users-profiles-right](./users-profiles-right.svg) | users-profiles-right | 102:3623 |
| [users-profiles-up](./users-profiles-up.svg) | users-profiles-up | 102:3627 |
| [users-profiles-x](./users-profiles-x.svg) | users-profiles-x | 102:3632 |
| [user-profile-03-variant-2](./user-profile-03-variant-2.svg) | user-profile-03 | 102:3636 |
| [user-profile-add-02](./user-profile-add-02.svg) | user-profile-add-02 | 102:3640 |
| [user-profile-star](./user-profile-star.svg) | user-profile-star | 102:3644 |
| [user-profile-group](./user-profile-group.svg) | user-profile-group | 102:3648 |

## Layout/布局（61）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [align-down-01](./align-down-01.svg) | align-down-01 | 102:3656 |
| [align-down-02](./align-down-02.svg) | align-down-02 | 102:3660 |
| [align-horizontal-center-01](./align-horizontal-center-01.svg) | align-horizontal-center-01 | 102:3664 |
| [align-horizontal-center-02](./align-horizontal-center-02.svg) | align-horizontal-center-02 | 102:3668 |
| [align-horizontal-center-03](./align-horizontal-center-03.svg) | align-horizontal-center-03 | 102:3672 |
| [align-left-01](./align-left-01.svg) | align-left-01 | 102:3676 |
| [align-left-02](./align-left-02.svg) | align-left-02 | 102:3680 |
| [align-right-01](./align-right-01.svg) | align-right-01 | 102:3684 |
| [align-right-02](./align-right-02.svg) | align-right-02 | 102:3688 |
| [align-up-01](./align-up-01.svg) | align-up-01 | 102:3692 |
| [align-up-02](./align-up-02.svg) | align-up-02 | 102:3696 |
| [align-vertical-center-01](./align-vertical-center-01.svg) | align-vertical-center-01 | 102:3700 |
| [align-vertical-center-02](./align-vertical-center-02.svg) | align-vertical-center-02 | 102:3704 |
| [align-vertical-center-03](./align-vertical-center-03.svg) | align-vertical-center-03 | 102:3709 |
| [center](./center.svg) | center | 102:3713 |
| [column-horizontal-01](./column-horizontal-01.svg) | column-horizontal-01 | 102:3717 |
| [column-horizontal-02](./column-horizontal-02.svg) | column-horizontal-02 | 102:3721 |
| [column-horizontal-03](./column-horizontal-03.svg) | column-horizontal-03 | 102:3725 |
| [column-vertical-01](./column-vertical-01.svg) | column-vertical-01 | 102:3729 |
| [column-vertical-02](./column-vertical-02.svg) | column-vertical-02 | 102:3733 |
| [column-vertical-03](./column-vertical-03.svg) | column-vertical-03 | 102:3737 |
| [divider](./divider.svg) | divider | 102:3741 |
| [flex-align-bottom-01](./flex-align-bottom-01.svg) | flex-align-bottom-01 | 102:3745 |
| [flex-align-center-01](./flex-align-center-01.svg) | flex-align-center-01 | 102:3749 |
| [flex-align-left-01](./flex-align-left-01.svg) | flex-align-left-01 | 102:3753 |
| [flex-align-right-01](./flex-align-right-01.svg) | flex-align-right-01 | 102:3757 |
| [flex-align-spaced-01](./flex-align-spaced-01.svg) | flex-align-spaced-01 | 102:3762 |
| [flex-align-top-01](./flex-align-top-01.svg) | flex-align-top-01 | 102:3766 |
| [flex-columns](./flex-columns.svg) | flex-columns | 102:3770 |
| [flex-rows](./flex-rows.svg) | flex-rows | 102:3774 |
| [grid-01](./grid-01.svg) | grid-01 | 102:3778 |
| [grid-02](./grid-02.svg) | grid-02 | 102:3782 |
| [grid-03](./grid-03.svg) | grid-03 | 102:3786 |
| [grid-04-filled](./grid-04-filled.svg) | grid-04 | 102:3790 |
| [intersect](./intersect.svg) | intersect | 102:3794 |
| [layers-01](./layers-01.svg) | layers-01 | 102:3798 |
| [layers-02](./layers-02.svg) | layers-02 | 102:3802 |
| [layers-03](./layers-03.svg) | layers-03 | 102:3806 |
| [layers-04](./layers-04.svg) | layers-04 | 102:3810 |
| [layers-05](./layers-05.svg) | layers-05 | 102:3815 |
| [layout-01](./layout-01.svg) | layout-01 | 102:3819 |
| [layout-02](./layout-02.svg) | layout-02 | 102:3823 |
| [layout-03](./layout-03.svg) | layout-03 | 102:3827 |
| [layout-04](./layout-04.svg) | layout-04 | 102:3831 |
| [layout-bottom](./layout-bottom.svg) | layout-bottom | 102:3835 |
| [layout-grid-01](./layout-grid-01.svg) | layout-grid-01 | 102:3839 |
| [layout-right](./layout-right.svg) | layout-right | 102:3843 |
| [layout-left](./layout-left.svg) | layout-left | 102:3847 |
| [layout-scale](./layout-scale.svg) | layout-scale | 102:3851 |
| [layout-top](./layout-top.svg) | layout-top | 102:3855 |
| [maximise-01](./maximise-01.svg) | maximise-01 | 102:3859 |
| [maximise-02](./maximise-02.svg) | maximise-02 | 102:3863 |
| [minimise-01](./minimise-01.svg) | minimise-01 | 102:3868 |
| [minimise-02](./minimise-02.svg) | minimise-02 | 102:3872 |
| [overlap](./overlap.svg) | overlap | 102:3876 |
| [space-height](./space-height.svg) | sapce-height | 102:3880 |
| [space-horizontal](./space-horizontal.svg) | space-horizontal | 102:3884 |
| [space-vertical](./space-vertical.svg) | space-vertical | 102:3888 |
| [space-width](./space-width.svg) | space-width | 102:3892 |
| [table](./table.svg) | table | 102:3896 |
| [union](./union.svg) | union | 102:3900 |

## Development/开发（40）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [brackets](./brackets.svg) | brackets | 102:3908 |
| [brackets-check](./brackets-check.svg) | brackets-check | 102:3912 |
| [brackets-minus](./brackets-minus.svg) | brackets-minus | 102:3916 |
| [brackets-plus](./brackets-plus.svg) | brackets-plus | 102:3920 |
| [brackets-slash](./brackets-slash.svg) | brackets-slash | 102:3924 |
| [brackets-typing](./brackets-typing.svg) | brackets-typing | 102:3928 |
| [brackets-x](./brackets-x.svg) | brackets-X | 102:3932 |
| [browser](./browser.svg) | browser | 102:3936 |
| [browser-code](./browser-code.svg) | browser-code | 102:3941 |
| [code-01](./code-01.svg) | code-01 | 102:3945 |
| [code-02](./code-02.svg) | code-02 | 102:3949 |
| [code-03](./code-03.svg) | code-03 | 102:3953 |
| [code-04](./code-04.svg) | code-04 | 102:3957 |
| [data-01](./data-01.svg) | data-01 | 102:3961 |
| [data-02](./data-02.svg) | data-02 | 102:3965 |
| [data-03](./data-03.svg) | data-03 | 102:3969 |
| [data-04](./data-04.svg) | data-04 | 102:3974 |
| [file-code](./file-code.svg) | file-code | 102:3978 |
| [folder-code](./folder-code.svg) | folder-code | 102:3982 |
| [git-branch-01](./git-branch-01.svg) | git-branch-01 | 102:3986 |
| [git-branch-02](./git-branch-02.svg) | git-branch-02 | 102:3990 |
| [git-branch-03](./git-branch-03.svg) | git-branch-03 | 102:3994 |
| [git-branch-04](./git-branch-04.svg) | git-branch-04 | 102:3998 |
| [git-branch-05](./git-branch-05.svg) | git-branch-05 | 102:4002 |
| [package-01](./package-01.svg) | package-01 | 102:4007 |
| [package-02](./package-02.svg) | package-02 | 102:4011 |
| [package-check](./package-check.svg) | package-check | 102:4015 |
| [package-minus](./package-minus.svg) | package-minus | 102:4019 |
| [package-plus](./package-plus.svg) | package-plus | 102:4023 |
| [package-x](./package-x.svg) | package-x | 102:4027 |
| [server-01](./server-01.svg) | server-01 | 102:4031 |
| [server-02](./server-02.svg) | server-02 | 102:4035 |
| [server-03](./server-03.svg) | server-03 | 102:4040 |
| [server-04](./server-04.svg) | server-04 | 102:4044 |
| [server-05](./server-05.svg) | server-05 | 102:4048 |
| [server-06](./server-06.svg) | server-06 | 102:4052 |
| [server-down](./server-down.svg) | server-down | 102:4056 |
| [server-up](./server-up.svg) | server-up | 102:4060 |
| [terminal](./terminal.svg) | terminal | 102:4064 |
| [plug-01](./plug-01.svg) | plug-01 | 102:4068 |

## Communication（46）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [annotation-plus](./annotation-plus.svg) | annotation-plus | 102:4076 |
| [annotation-typing](./annotation-typing.svg) | annotation-typing | 102:4080 |
| [annotation](./annotation.svg) | annotation | 102:4084 |
| [annotation-alert](./annotation-alert.svg) | annotation-alert | 102:4088 |
| [annotation-check](./annotation-check.svg) | annotation-check | 102:4092 |
| [annotation-information](./annotation-information.svg) | annotation-information | 102:4096 |
| [annotation-x](./annotation-x.svg) | annotation-x | 102:4100 |
| [inbox-01](./inbox-01.svg) | inbox-01 | 102:4104 |
| [inbox-02](./inbox-02.svg) | inbox-02 | 102:4108 |
| [mail-01](./mail-01.svg) | mail-01 | 102:4112 |
| [mail-02](./mail-02.svg) | mail-02 | 102:4117 |
| [mail-03](./mail-03.svg) | mail-03 | 102:4121 |
| [mail-04](./mail-04.svg) | mail-04 | 102:4125 |
| [mail-05](./mail-05.svg) | mail-05 | 102:4129 |
| [message-alert-circle](./message-alert-circle.svg) | message-alert-circle | 102:4133 |
| [message-alert-plus](./message-alert-plus.svg) | message-alert-plus | 102:4137 |
| [message-chat-01](./message-chat-01.svg) | message-chat-01 | 102:4141 |
| [message-chat-01-variant-2](./message-chat-01-variant-2.svg) | message-chat-01 | 102:4145 |
| [message-circle](./message-circle.svg) | message-circle | 102:4149 |
| [message-typing](./message-typing.svg) | message-typing | 102:4153 |
| [message-x](./message-x.svg) | message-x | 102:4158 |
| [message-notify-circle](./message-notify-circle.svg) | message-notify-circle | 102:4162 |
| [message-notify-square](./message-notify-square.svg) | message-notify-square | 102:4166 |
| [message-square](./message-square.svg) | message-square | 102:4170 |
| [message-square-alert](./message-square-alert.svg) | message-square- alert | 102:4174 |
| [message-square-information](./message-square-information.svg) | message-square-information | 102:4178 |
| [message-square-plus](./message-square-plus.svg) | message-square-plus | 102:4182 |
| [message-square-plus-variant-2](./message-square-plus-variant-2.svg) | message-square-plus | 102:4186 |
| [message-square-typing](./message-square-typing.svg) | message-square-typing | 102:4190 |
| [message-square-x](./message-square-x.svg) | message-square-x | 102:4194 |
| [message-text-01](./message-text-01.svg) | message-text-01 | 102:4199 |
| [message-text-02](./message-text-02.svg) | message-text-02 | 102:4203 |
| [phone](./phone.svg) | phone | 102:4207 |
| [phone-call-01](./phone-call-01.svg) | phone-call-01 | 102:4211 |
| [phone-call-02](./phone-call-02.svg) | phone-call-02 | 102:4215 |
| [phone-down](./phone-down.svg) | phone-down | 102:4219 |
| [phone-incoming-01](./phone-incoming-01.svg) | phone-incoming-01 | 102:4223 |
| [phone-incoming-02](./phone-incoming-02.svg) | phone-incoming-02 | 102:4227 |
| [phone-off](./phone-off.svg) | phone-off | 102:4231 |
| [phone-outgoing-01](./phone-outgoing-01.svg) | phone-outgoing-01 | 102:4235 |
| [phone-outgoing-02](./phone-outgoing-02.svg) | phone-outgoing-02 | 102:4240 |
| [phone-up](./phone-up.svg) | phone-up | 102:4244 |
| [phone-x](./phone-x.svg) | phone-x | 102:4248 |
| [send-01](./send-01.svg) | send-01 | 102:4252 |
| [send-02](./send-02.svg) | send-02 | 102:4256 |
| [send-03](./send-03.svg) | send-03 | 102:4260 |

## Time（35）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [alarm-01](./alarm-01.svg) | alarm-01 | 102:4268 |
| [alarm-02](./alarm-02.svg) | alarm-02 | 102:4272 |
| [alarm-03](./alarm-03.svg) | alarm-03 | 102:4276 |
| [alarm-04](./alarm-04.svg) | alarm-04 | 102:4280 |
| [alarm-05](./alarm-05.svg) | alarm-05 | 102:4284 |
| [alarm-06](./alarm-06.svg) | alarm-06 | 102:4288 |
| [alarm-check](./alarm-check.svg) | alarm-check | 102:4292 |
| [alarm-minus](./alarm-minus.svg) | alarm-minus | 102:4297 |
| [alarm-off](./alarm-off.svg) | alarm-off | 102:4301 |
| [alarm-plus](./alarm-plus.svg) | alarm-plus | 102:4305 |
| [calendar-01](./calendar-01.svg) | calendar-01 | 102:4309 |
| [calendar-02](./calendar-02.svg) | calendar-02 | 102:4313 |
| [calendar-03](./calendar-03.svg) | calendar-03 | 102:4317 |
| [calendar-04](./calendar-04.svg) | calendar-04 | 102:4321 |
| [calendar-check](./calendar-check.svg) | calendar-check | 102:4326 |
| [calendar-minus](./calendar-minus.svg) | calendar-minus | 102:4330 |
| [calendar-number](./calendar-number.svg) | calendar-number | 102:4334 |
| [calendar-plus](./calendar-plus.svg) | calendar-plus | 102:4338 |
| [clock-01](./clock-01.svg) | clock-01 | 102:4342 |
| [clock-backward](./clock-backward.svg) | clock-backward | 102:4346 |
| [clock-check](./clock-check.svg) | clock-check | 102:4350 |
| [clock-forward](./clock-forward.svg) | clock-forward | 102:4355 |
| [clock-plus](./clock-plus.svg) | clock-plus | 102:4359 |
| [hourglass-01](./hourglass-01.svg) | hourglass-01 | 102:4363 |
| [hourglass-02](./hourglass-02.svg) | hourglass-02 | 102:4367 |
| [hourglass-03](./hourglass-03.svg) | hourglass-03 | 102:4371 |
| [stopwatch-01](./stopwatch-01.svg) | stopwatch-01 | 102:4375 |
| [stopwatch-02](./stopwatch-02.svg) | stopwatch-02 | 102:4379 |
| [stopwatch-03](./stopwatch-03.svg) | stopwatch-03 | 102:4384 |
| [stopwatch-04](./stopwatch-04.svg) | stopwatch-04 | 102:4388 |
| [stopwatch-05](./stopwatch-05.svg) | stopwatch-05 | 102:4392 |
| [stopwatch-snooze](./stopwatch-snooze.svg) | stopwatch-snooze | 102:4396 |
| [stopwatch-off](./stopwatch-off.svg) | stopwatch-off | 102:4400 |
| [watch-01](./watch-01.svg) | watch-01 | 102:4404 |
| [watch-02](./watch-02.svg) | watch-02 | 102:4408 |

## Editor（78）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [align-center](./align-center.svg) | align-center | 102:4416 |
| [align-justify](./align-justify.svg) | align-justify | 102:4420 |
| [align-left](./align-left.svg) | align-left | 102:4424 |
| [align-right](./align-right.svg) | align-right | 102:4428 |
| [attatchment-01](./attatchment-01.svg) | attatchment-01 | 102:4432 |
| [attatchment-02](./attatchment-02.svg) | attatchment-02 | 102:4436 |
| [bezier-01](./bezier-01.svg) | bezier-01 | 102:4440 |
| [bezier-02](./bezier-02.svg) | bezier-02 | 102:4444 |
| [bold-01](./bold-01.svg) | bold-01 | 102:4448 |
| [bold-02](./bold-02.svg) | bold-02 | 102:4452 |
| [color-picker](./color-picker.svg) | color-picker | 102:4456 |
| [color-swatch-01](./color-swatch-01.svg) | color-swatch-01 | 102:4460 |
| [color-swatch-02](./color-swatch-02.svg) | color-swatch-02 | 102:4464 |
| [contrast](./contrast.svg) | contrast | 102:4468 |
| [crop-01](./crop-01.svg) | crop-01 | 102:4472 |
| [crop-02](./crop-02.svg) | crop-02 | 102:4476 |
| [cursor-01](./cursor-01.svg) | cursor-01 | 102:4481 |
| [cursor-02](./cursor-02.svg) | cursor-02 | 102:4485 |
| [cursor-03](./cursor-03.svg) | cursor-03 | 102:4489 |
| [cursor-04](./cursor-04.svg) | cursor-04 | 102:4493 |
| [cursor-05](./cursor-05.svg) | cursor-05 | 102:4497 |
| [cursor-06](./cursor-06.svg) | cursor-06 | 102:4501 |
| [delete](./delete.svg) | delete | 102:4505 |
| [eraser-01](./eraser-01.svg) | eraser-01 | 102:4509 |
| [eraser-02](./eraser-02.svg) | eraser-02 | 102:4513 |
| [feather-01](./feather-01.svg) | feather-01 | 102:4517 |
| [feather-02](./feather-02.svg) | feather-02 | 102:4521 |
| [flip-01](./flip-01.svg) | flip-01 | 102:4525 |
| [flip-02](./flip-02.svg) | flip-02 | 102:4529 |
| [header-01](./header-01.svg) | header-01 | 102:4533 |
| [header-02](./header-02.svg) | header-02 | 102:4537 |
| [image-indent-left](./image-indent-left.svg) | image-indent-left | 102:4541 |
| [image-indent-right](./image-indent-right.svg) | image-indent-right | 102:4546 |
| [indent-decrease](./indent-decrease.svg) | indent-decrease | 102:4550 |
| [indent-increase](./indent-increase.svg) | indent-increase | 102:4554 |
| [indent-right](./indent-right.svg) | indent-right | 102:4558 |
| [indent-left](./indent-left.svg) | indent-left | 102:4562 |
| [italics-01](./italics-01.svg) | italics-01 | 102:4566 |
| [italics-02](./italics-02.svg) | italics-02 | 102:4570 |
| [letter-spacing-01](./letter-spacing-01.svg) | letter-spacing-01 | 102:4574 |
| [letter-spacing-02](./letter-spacing-02.svg) | letter-spacing-02 | 102:4578 |
| [letter-spacing-03](./letter-spacing-03.svg) | letter-spacing-03 | 102:4582 |
| [line-height](./line-height.svg) | line-height | 102:4586 |
| [list](./list.svg) | list | 102:4590 |
| [list-numbers](./list-numbers.svg) | list-numbers | 102:4594 |
| [move](./move.svg) | move | 102:4598 |
| [paint-bucket-01](./paint-bucket-01.svg) | paint-bucket-01 | 102:4602 |
| [paint-bucket-02](./paint-bucket-02.svg) | paint-bucket-2 | 102:4606 |
| [palette](./palette.svg) | palette | 102:4611 |
| [pen-tool-01](./pen-tool-01.svg) | pen-tool-01 | 102:4615 |
| [pen-tool-02](./pen-tool-02.svg) | pen-tool-02 | 102:4619 |
| [pen-tool-03](./pen-tool-03.svg) | pen-tool-03 | 102:4623 |
| [pen-tool-04](./pen-tool-04.svg) | pen-tool-04 | 102:4627 |
| [pencil-01](./pencil-01.svg) | pencil-01 | 102:4631 |
| [pencil-02](./pencil-02.svg) | pencil-02 | 102:4635 |
| [pencil-03](./pencil-03.svg) | pencil-03 | 102:4639 |
| [perspective](./perspective.svg) | perspective | 102:4643 |
| [scale-01](./scale-01.svg) | scale-01 | 102:4647 |
| [scale-02](./scale-02.svg) | scale-02 | 102:4651 |
| [scale-03](./scale-03.svg) | scale-03 | 102:4655 |
| [scissors-01](./scissors-01.svg) | scissors-01 | 102:4659 |
| [scissors-02](./scissors-02.svg) | scissors-02 | 102:4663 |
| [scissors-03](./scissors-03.svg) | scissors-03 | 102:4667 |
| [scissors-04](./scissors-04.svg) | scissors-04 | 102:4671 |
| [skew](./skew.svg) | skew | 102:4676 |
| [superscript](./superscript.svg) | superscript | 102:4680 |
| [text-input-01](./text-input-01.svg) | text-input-01 | 102:4684 |
| [text-input-02](./text-input-02.svg) | text-input-02 | 102:4689 |
| [transform](./transform.svg) | transform | 102:4693 |
| [type-01](./type-01.svg) | type-01 | 102:4697 |
| [type-02](./type-02.svg) | type-02 | 102:4701 |
| [type-03](./type-03.svg) | type-03 | 102:4705 |
| [type-strike-01](./type-strike-01.svg) | type-strike-01 | 102:4709 |
| [type-strike-02](./type-strike-02.svg) | type-strike-02 | 102:4713 |
| [underline-01](./underline-01.svg) | underline-01 | 102:4717 |
| [underline-02](./underline-02.svg) | underline-02 | 102:4721 |
| [zoom-in](./zoom-in.svg) | zoom-in | 102:4725 |
| [zoom-out](./zoom-out.svg) | zoom-out | 102:4729 |

## Shapes（9）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [circle](./circle.svg) | circle | 102:4737 |
| [diamond-variant-2](./diamond-variant-2.svg) | diamond | 102:4741 |
| [hexagon](./hexagon.svg) | hexagon | 102:4746 |
| [octagon](./octagon.svg) | octagon | 102:4750 |
| [pentagon](./pentagon.svg) | pentagon | 102:4755 |
| [square](./square.svg) | square | 102:4759 |
| [star-01](./star-01.svg) | star-01 | 102:4764 |
| [triangle](./triangle.svg) | triangle | 102:4768 |
| [star-02](./star-02.svg) | star-02 | 102:4773 |

## Education（17）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [atom](./atom.svg) | atom | 102:4781 |
| [book-01](./book-01.svg) | book-01 | 102:4785 |
| [book-02](./book-02.svg) | book-02 | 102:4789 |
| [book-03](./book-03.svg) | book-03 | 102:4793 |
| [book-04](./book-04.svg) | book-04 | 102:4798 |
| [book-05](./book-05.svg) | book-05 | 102:4802 |
| [book-06](./book-06.svg) | book-06 | 102:4806 |
| [calculator-01](./calculator-01.svg) | calculator-01 | 102:4810 |
| [calculator-02](./calculator-02.svg) | calculator-02 | 102:4815 |
| [compass-variant-3](./compass-variant-3.svg) | compass | 102:4819 |
| [glasses-01-variant-2](./glasses-01-variant-2.svg) | glasses-01 | 102:4823 |
| [glasses-01-variant-3](./glasses-01-variant-3.svg) | glasses-01 | 102:4827 |
| [figma-globe-01](./figma-globe-01.svg) | globe-01 | 102:4832 |
| [globe-02-variant-2](./globe-02-variant-2.svg) | globe-02 | 102:4836 |
| [graduation-cap-01](./graduation-cap-01.svg) | graduation-cap-01 | 102:4840 |
| [graduation-cap-02](./graduation-cap-02.svg) | graduation-cap-02 | 102:4844 |
| [ruler](./ruler.svg) | ruler | 102:4849 |

## System（4）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [cursor-arrow](./cursor-arrow.svg) | cursor-arrow | 102:4857 |
| [cursor-pointer](./cursor-pointer.svg) | cursor-pointer | 102:4862 |
| [cursor-grab](./cursor-grab.svg) | cursor-grab | 102:4872 |
| [cursor-grabbed](./cursor-grabbed.svg) | cursor-grabbed | 102:4882 |

## AI（29）

| 调用名称 | Figma 标注 | 节点 |
| --- | --- | --- |
| [ai-icon](./ai-icon.svg) | AI Icon | 102:4897 |
| [ai-icon-variant-2](./ai-icon-variant-2.svg) | AI Icon | 102:4901 |
| [ai-icon-variant-3](./ai-icon-variant-3.svg) | AI Icon | 102:4905 |
| [assistant](./assistant.svg) | Assistant | 102:4909 |
| [select](./select.svg) | Select | 102:4913 |
| [select-variant-2](./select-variant-2.svg) | Select | 102:4917 |
| [generate-image](./generate-image.svg) | Generate Image | 102:4922 |
| [remove-background](./remove-background.svg) | Remove Background | 102:4926 |
| [generate-image-variant-2](./generate-image-variant-2.svg) | Generate Image | 102:4930 |
| [enlarge](./enlarge.svg) | Enlarge | 102:4934 |
| [generate-photo](./generate-photo.svg) | Generate Photo | 102:4938 |
| [enlarge-image](./enlarge-image.svg) | Enlarge Image | 102:4942 |
| [enlarge-image-variant-2](./enlarge-image-variant-2.svg) | Enlarge Image | 102:4946 |
| [enhance-colors](./enhance-colors.svg) | Enhance Colors | 102:4950 |
| [improve-text](./improve-text.svg) | Improve Text | 102:4955 |
| [prompt](./prompt.svg) | Prompt | 102:4959 |
| [ai-message](./ai-message.svg) | AI Message | 102:4963 |
| [generate-text](./generate-text.svg) | Generate Text | 102:4967 |
| [generate-document](./generate-document.svg) | Generate Document | 102:4971 |
| [generate-text-variant-2](./generate-text-variant-2.svg) | Generate Text | 102:4975 |
| [clean-text](./clean-text.svg) | Clean text | 102:4979 |
| [token](./token.svg) | Token | 102:4984 |
| [token-variant-2](./token-variant-2.svg) | Token | 102:4988 |
| [dataset](./dataset.svg) | Dataset | 102:4992 |
| [dataset-variant-2](./dataset-variant-2.svg) | Dataset | 102:4996 |
| [cloud](./cloud.svg) | Cloud | 102:5000 |
| [finetune](./finetune.svg) | Finetune | 102:5004 |
| [data-dataset](./data-dataset.svg) | Data, Dataset | 102:5008 |
| [openai](./openai.svg) | OpenAI | 102:5012 |
