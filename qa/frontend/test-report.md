# Test Report: E-commerce Frontend

- **Tester:** Padma Aangmu Lama
- **Date:** 29 December 2026
- **Environment:** Local, http://localhost:5173, backend in Docker
- **Version tested:** dcb26d3

## Part 1: Homepage, menu and banners

**Result:** 10 tests, 5 passed, 5 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-001 | Compared "Our products" with the backend list | Same products, prices and images | Pass | [View](screenshots/TC-001-products-load.png) |
| TC-002 | Clicked a category in the menu | The page goes to that category's products | Fail (BUG-004) | [View](screenshots/BUG-004-category-menu.png) |
| TC-003 | Clicked the banner arrows and dots | The banner changes correctly | Pass | [View](screenshots/TC-003-banner-arrows.png) |
| TC-004 | Waited with the mouse off the banner | The banner changes by itself | Pass | [View](screenshots/TC-004-banner-auto.png) |
| TC-005 | Clicked Shop Workspace and Shop Home Deals | Products from that category show | Fail (BUG-001) | [1](screenshots/TC-005-shop-workspace.png), [2](screenshots/TC-005-shop-home-deals.png) |
| TC-006 | Clicked View My Cart on the banner | The cart opens | Pass | [View](screenshots/TC-006-view-cart.png) |
| TC-007 | Chose Footwear, then clicked the logo | All products show again | Pass | [1](screenshots/TC-007-logo-1.png), [2](screenshots/TC-007-logo-2.png) |
| TC-008 | Added a Rs. 12,999 product and chose a delivery area | Delivery is free | Fail (BUG-003) | [View](screenshots/TC-008-free-delivery.png) |
| TC-009 | Clicked Under Rs. 5,000 in Shop by Budget | The page goes to the matching products | Fail (BUG-004) | [1](screenshots/TC-009-shop-by-budget-1.png), [2](screenshots/TC-009-shop-by-budget-2.png) |
| TC-010 | Clicked Privacy Policy, Contact Us and Facebook in the footer | Each link opens its page | Fail (BUG-005) | [View](screenshots/TC-010-footer-links.png) |

## Part 2: Products, search, filters and sort

**Result:** 15 tests, 12 passed, 3 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-011 | Searched for "phone" | 3 matching products show | Pass | [1](screenshots/TC-011-search-1.png), [2](screenshots/TC-011-search-2.png) |
| TC-012 | Searched for "SMART WATCH" in capitals | Smart Watch shows | Pass | [View](screenshots/TC-012-search-capitals.png) |
| TC-013 | Searched for "zzzz" | A "No products match" message shows | Pass | [View](screenshots/TC-013-no-results.png) |
| TC-014 | Searched by SKU "WORK-001" | Mechanical Keyboard shows | Fail (BUG-006) | [1](screenshots/TC-014-search-sku-1.png), [2](screenshots/TC-014-search-sku-2.png) |
| TC-015 | Typed "watch" and clicked the suggestion | The product opens | Pass | [View](screenshots/TC-015-suggestion-product.png) |
| TC-016 | Typed "kitch" and clicked Kitchen | 2 Kitchen products show | Pass | [1](screenshots/TC-016-suggestion-category-1.png), [2](screenshots/TC-016-suggestion-category-2.png) |
| TC-017 | Chose Appliances in the sidebar | 4 products show | Pass | [View](screenshots/TC-017-category-filter.png) |
| TC-018 | Set the price from 10000 to 20000 | 5 products show | Pass | [View](screenshots/TC-018-price-range.png) |
| TC-019 | Set Min 20000 and Max 5000 | A clear message explains the problem | Fail (BUG-007) | [View](screenshots/TC-019-min-above-max.png) |
| TC-020 | Set Min to -100 | The price is not accepted | Fail (BUG-007) | [View](screenshots/TC-020-negative-price.png) |
| TC-021 | Made one product sold out and ticked In stock only | The sold-out product is hidden, 20 show | Pass | [1](screenshots/TC-021-in-stock-3.png), [2](screenshots/TC-021-in-stock-4.png) |
| TC-022 | Sorted by price, both ways | Products are in the right order | Pass | [1](screenshots/TC-022-sort-price-1.png), [2](screenshots/TC-022-sort-price-2.png) |
| TC-023 | Sorted by Newest | The newest products show first | Pass | [View](screenshots/TC-023-sort-newest.png) |
| TC-024 | Used Electronics and Min 10000, then cleared them | 2 products show, then all 21 | Pass | [View](screenshots/TC-024-two-filters.png) |
| TC-025 | Switched between 3-col and 4-col | The layout changes correctly | Pass | [View](screenshots/TC-025-4-col.png) |

## UI review

- With few categories, the menu items are too far apart ([View](screenshots/UI-001-category-spacing.png)).
- The banner is wider than the rest of the page.
- Text touches the line below it on product cards and in the login window ([View](screenshots/UI-002-login-spacing.png)).
- The cart icon is above the "My Cart" title instead of next to it.
- Prices show one decimal, such as Rs. 95.5 instead of Rs. 95.50.
- The automatic banner change could be smoother.
- The top search bar shows in the Admin Panel but does nothing there ([View](screenshots/UI-003-admin-search.png)).
- The product window still says "pinned location", but the map was removed.
- The scrollbar cuts off the rounded corners of the product window.
- The heading "Appliances products" doesn't read well. "Appliances" is enough.