import type { SiteConfig, UrlExtractor } from "./types"

interface StoreDefinition {
  config: SiteConfig
  extractor: UrlExtractor
}

function extractWithSelector(
  card: Element,
  selector: string,
  baseUrl: string,
  attr: "href" | "pathname" = "href",
): string | null {
  const link = card.querySelector<HTMLAnchorElement>(selector)
  if (!link) return null
  const value = attr === "pathname" ? link.pathname : link.getAttribute("href")
  if (!value) return null
  return `${baseUrl}${value}`
}

const stores: Record<string, StoreDefinition> = {
  target: {
    config: {
      hostnames: ["www.target.com", "target.com"],
      // Target is rolling out a CDUI listing layout; match both it and the
      // legacy ProductCardWrapper layout in case the rollout is partial.
      selector:
        '[data-test$="ProductCardWrapper"]:has(a[data-test="@web/ProductCard/title"]), [data-test="ListingPageProductListing"]:has(a[href^="/p/"])',
      label: "TARGET",
    },
    extractor: (card) =>
      extractWithSelector(card, 'a[data-test="content"]', "https://www.target.com", "pathname") ??
      extractWithSelector(
        card,
        'a[data-test="@web/ProductCard/title"]',
        "https://www.target.com",
        "pathname",
      ),
  },

  wholefoods: {
    config: {
      hostnames: ["www.wholefoodsmarket.com", "wholefoodsmarket.com"],
      selector: '.w-pie--product-tile, div:has(> a[data-csa-c-type="productTile"])',
      label: "WHOLE FOODS",
    },
    extractor: (card) => {
      const link = card.querySelector<HTMLAnchorElement>('a[href*="/product/"]')
      return link?.href ?? null
    },
  },

  amazon: {
    config: {
      hostnames: ["www.amazon.com", "amazon.com"],
      selector: '[data-component-type="s-search-result"]',
      label: "AMAZON",
    },
    extractor: (card) => {
      const asin = (card as HTMLElement).dataset.asin
      if (!asin) return null
      return `https://www.amazon.com/dp/${asin}`
    },
  },

  lamsseafood: {
    config: {
      hostnames: ["seattle.lamsseafood.com"],
      selector: '[class*="ProductCardWrapper"]',
      label: "LAMS SEAFOOD",
    },
    extractor: (card) => {
      const title = card.querySelector('[class*="ProductTitle"]')?.textContent?.trim()
      if (!title) return null
      return `https://seattle.lamsseafood.com/search?filter%5Betext%5D=${btoa(title)}&filter%5Bwidget%5D=1`
    },
  },

  safeway: {
    config: {
      hostnames: ["www.safeway.com", "safeway.com"],
      selector: 'product-item-al-v2[data-qa="prd-itm"]',
      label: "SAFEWAY",
    },
    extractor: (card) => {
      const link = card.querySelector<HTMLAnchorElement>('a[href*="/shop/product-details"]')
      if (link) return `https://www.safeway.com${link.getAttribute("href")}`

      const bpn = card.querySelector("[data-bpn]")?.getAttribute("data-bpn")
      if (!bpn) return null
      return `https://www.safeway.com/shop/product-details.${bpn}.html`
    },
  },

  qfc: {
    config: {
      hostnames: ["www.qfc.com", "qfc.com"],
      selector: '[data-testid="auto-grid-cell"] [data-testid^="default-product-card-"], [data-testid="auto-grid-cell"] .ProductCard',
      label: "QFC",
      dismissibleMessages: [
        {
          name: "global-alert",
          selector: '[data-testid="kds-GlobalMessage-closeButton"]',
        },
      ],
    },
    extractor: (card) => extractWithSelector(card, 'a[href*="/p/"]', "https://www.qfc.com"),
  },

  fredmeyer: {
    config: {
      hostnames: ["www.fredmeyer.com", "fredmeyer.com"],
      selector: '[data-testid="auto-grid-cell"] [data-testid^="default-product-card-"], [data-testid="auto-grid-cell"] .ProductCard',
      label: "FRED MEYER",
      dismissibleMessages: [
        {
          name: "global-alert",
          selector: '[data-testid="kds-GlobalMessage-closeButton"]',
        },
      ],
    },
    extractor: (card) => extractWithSelector(card, 'a[href*="/p/"]', "https://www.fredmeyer.com"),
  },

  hmart: {
    config: {
      hostnames: ["www.hmart.com", "hmart.com"],
      selector: '[class*="galleryItem"]',
      label: "HMART",
    },
    extractor: (card) => extractWithSelector(card, 'a[href*="/p"]', "https://www.hmart.com"),
  },

  instacart: {
    config: {
      hostnames: ["www.instacart.com", "instacart.com"],
      selector: '[role="group"]:has(a[href*="/products/"])',
      label: "INSTACART",
      subStores: [
        { pathPattern: "/store/costco", label: "COSTCO" },
        { pathPattern: "/costco", label: "COSTCO" },
        { pathPattern: "/store/pcc-community-markets", label: "PCC" },
        { pathPattern: "/pcc-community-markets", label: "PCC" },
        { pathPattern: "/store/grocery-outlet", label: "GROCERY OUTLET" },
        { pathPattern: "/grocery-outlet", label: "GROCERY OUTLET" },
        { pathPattern: "/store/central-coop", label: "CENTRAL COOP" },
        { pathPattern: "/central-coop", label: "CENTRAL COOP" },
        { pathPattern: "/store/uwajimaya", label: "UWAJIMAYA" },
        { pathPattern: "/uwajimaya", label: "UWAJIMAYA" },
      ],
    },
    extractor: (card) => {
      const link = card.querySelector<HTMLAnchorElement>('a[href*="/products/"]')
      if (!link) return null
      const href = link.getAttribute("href")
      if (!href) return null
      return `https://www.instacart.com${href}`
    },
  },

  traderjoes: {
    config: {
      hostnames: ["www.traderjoes.com", "traderjoes.com"],
      selector: 'article[class*="SearchResultCard_searchResultCard"]',
      label: "TRADER JOES",
    },
    extractor: (card) =>
      extractWithSelector(card, 'a[href*="/home/products/pdp/"]', "https://www.traderjoes.com"),
  },

  walmart: {
    config: {
      hostnames: ["www.walmart.com", "walmart.com"],
      selector: '[role="group"][data-item-id]',
      label: "WALMART",
    },
    extractor: (card) => {
      const link = card.querySelector<HTMLAnchorElement>("a[link-identifier]")
      if (!link) return null
      const href = link.getAttribute("href")
      if (!href) return null

      const rdMatch = href.match(/[?&]rd=([^&]+)/)
      if (rdMatch) return decodeURIComponent(rdMatch[1]).split("?")[0]

      if (href.includes("/ip/")) {
        const cleanUrl = href.split("?")[0]
        return cleanUrl.startsWith("/") ? `https://www.walmart.com${cleanUrl}` : cleanUrl
      }

      return null
    },
  },

  chefstore: {
    config: {
      hostnames: ["www.chefstore.com", "chefstore.com"],
      selector: ".product-tile[data-tile]",
      label: "CHEF STORE",
    },
    extractor: (card) =>
      extractWithSelector(card, 'a.product-tile-link[href*="/p/"]', "https://www.chefstore.com"),
  },
  selefina: {
    config: {
      hostnames: ["www.selefina.com", "selefina.com"],
      // Out of stock items have no cart button, so don't filter on it.
      selector: ".productIndexParent",
      label: "SELEFINA",
    },
    extractor: (card) => {
      // The product link comes first; drop its tracking query string.
      const link = card.querySelector<HTMLAnchorElement>('a[href*=".html"]')
      return link ? `${link.origin}${link.pathname}` : null
    },
  },
  meijer: {
    config: {
      hostnames: ["www.meijer.com", "meijer.com"],
      selector: 'article[data-testid="product-card"]',
      label: "MEIJER",
    },
    extractor: (card) => {
      const link = card.querySelector<HTMLAnchorElement>('a[href*="/shopping/product/"]')
      if (!link) return null
      const href = link.getAttribute("href")
      if (!href) return null
      // Clean URL by removing query parameters
      const cleanUrl = href.split("?")[0]
      return cleanUrl.startsWith("http") ? cleanUrl : `https://www.meijer.com${cleanUrl}`
    },
  },
}

export const siteConfigs: Record<string, SiteConfig> = Object.fromEntries(
  Object.entries(stores).map(([key, { config }]) => [key, config]),
)

export const urlExtractors: Record<string, UrlExtractor> = Object.fromEntries(
  Object.entries(stores).map(([key, { extractor }]) => [key, extractor]),
)
