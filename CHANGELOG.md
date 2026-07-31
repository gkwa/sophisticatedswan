# Changelog

## 2026-07-30

Restored Target capture after Target rewrote its listing markup.

- Both Target selectors stopped matching: the card wrapper moved from `data-test="ListingPageProductListing"` to `data-test="@web/site-top-of-funnel/ProductCardWrapper"`, and the `a[data-test="assets"]` URL anchor was replaced by `a[data-test="@web/ProductCard/title"]`
- `discoverProducts()` returns `null` on zero matches, so the break was silent — Target simply vanished from capture sessions while the other sixteen sites kept reporting
- The cultured butter session of 2026-07-31T03:14:46.547Z recorded 16 sites with no Target rows; every prior session had Target, most recently 24 cards on 2026-07-30T02:44:10.706Z
- The card wrapper is now matched by suffix so a change to the `@web/site-top-of-funnel/` prefix will not break capture again
- A `:has(a[data-test="@web/ProductCard/title"])` clause excludes the unhydrated placeholder wrappers below the fold, which carry no title link; without it the selector matched 24 wrappers of which 8 yielded a null `productUrl`, and every historical Target row has a non-null `productUrl`
- Verified live against `target.com/s?searchTerm=cultured+butter`: old selectors matched 0 elements, the new selector matched 16 cards with 0 nulls and no leakage from the sponsored "Related to your search" carousel
