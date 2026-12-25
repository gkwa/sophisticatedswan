# Changelog

## 2026-12-24

Added Selefina product capture.

- Cards are `.productIndexParent`, which includes out of stock items and purchasable recipe samplers
- The product URL drops the `searchTerm` query string

## 2026-11-02

Restored QFC and Fred Meyer capture after the Kroger search page dropped the `ProductCard` class.

- `[data-testid="auto-grid-cell"] .ProductCard` matched 0 elements on both sites, so they silently vanished from capture sessions
- Each grid cell now holds a `div[data-testid="default-product-card-N"]`, with ad tiles marked `data-testid="NonProductCard"`
- The selector now matches `[data-testid^="default-product-card-"]` inside the grid cell and keeps the legacy `.ProductCard` clause in case the rollout is partial
- The extractor is unchanged because every new card still carries one `a[href*="/p/"]`
- Verified live against `qfc.com/search?query=fenugreek%20seeds`: 29 cells, 28 product cards (the ad tile excluded), 28 with a product link, none nested
- Verified live against `fredmeyer.com/search?query=fenugreek%20seeds`: 29 cells, 29 product cards, 29 with a product link

## 2026-08-23

Restored Target capture again after Target reverted to the CDUI listing layout.

- The `ProductCardWrapper` layout adopted on 2026-07-30 is gone: both `[data-test$="ProductCardWrapper"]` and `a[data-test="@web/ProductCard/title"]` matched 0 elements, so Target silently vanished from capture sessions once more
- Search results are back to `data-test="ListingPageProductListing"` inside `ListingPageProductGrid`, with the product URL on `a[data-test="content"]` (the pre-July `a[data-test="assets"]` anchor also exists but `content` carries the title text too)
- Target has now flipped between these two layouts within a month, so the selector matches both: the legacy `ProductCardWrapper:has(title link)` clause and `ListingPageProductListing:has(a[href^="/p/"])`, and the extractor tries `a[data-test="content"]` before falling back to the title anchor
- The `:has(a[href^="/p/"])` clause keeps the recommendation carousels out: those now render as `productCardVariantMini` outside the grid
- Verified live against `target.com/s?searchTerm=eight+o%27clock+coffee`: old selectors matched 0 elements, the combined selector matched 4 cards with 0 null product URLs and no carousel leakage

## 2026-07-30

Restored Target capture after Target rewrote its listing markup.

- Both Target selectors stopped matching: the card wrapper moved from `data-test="ListingPageProductListing"` to `data-test="@web/site-top-of-funnel/ProductCardWrapper"`, and the `a[data-test="assets"]` URL anchor was replaced by `a[data-test="@web/ProductCard/title"]`
- `discoverProducts()` returns `null` on zero matches, so the break was silent — Target simply vanished from capture sessions while the other sixteen sites kept reporting
- The cultured butter session of 2026-07-31T03:14:46.547Z recorded 16 sites with no Target rows; every prior session had Target, most recently 24 cards on 2026-07-30T02:44:10.706Z
- The card wrapper is now matched by suffix so a change to the `@web/site-top-of-funnel/` prefix will not break capture again
- A `:has(a[data-test="@web/ProductCard/title"])` clause excludes the unhydrated placeholder wrappers below the fold, which carry no title link; without it the selector matched 24 wrappers of which 8 yielded a null `productUrl`, and every historical Target row has a non-null `productUrl`
- Verified live against `target.com/s?searchTerm=cultured+butter`: old selectors matched 0 elements, the new selector matched 16 cards with 0 nulls and no leakage from the sponsored "Related to your search" carousel
