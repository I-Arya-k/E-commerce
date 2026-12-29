# Bug Report: E-commerce Frontend

- **Tester:** Padma Aangmu Lama
- **Date:** 29 December 2026
- **Environment:** Local, http://localhost:5173, backend in Docker
- **Version tested:** dcb26d3

| Bug ID | Test code | Bug | Severity | Status |
|---|---|---|---|---|
| BUG-001 | TC-005 | Banner button opens an empty page when the category has no products | Low | Open |
| BUG-002 | Extra check | Featured Deals shows products with no discount | Low | Open |
| BUG-003 | TC-008 | Free delivery over Rs. 10,000 doesn't work | High | Open |
| BUG-004 | TC-002, TC-009 | The page jumps to the wrong place when filters change | High | Open |
| BUG-005 | TC-010 | Footer links don't open any page | Medium | Open |
| BUG-006 | TC-014 | Searching by SKU shows no products in the list | Medium | Open |
| BUG-007 | TC-019, TC-020 | The price filter accepts wrong prices | Low | Open |

## BUG-001: Banner button opens an empty page when the category has no products

- **Steps:** With no Workspace products in the store, click Shop Workspace on the banner
- **Expected:** The banner only links to categories that have products
- **Actual:** "No products match your search" shows
- **Evidence:** [View](screenshots/TC-005-shop-workspace.png)

## BUG-002: Featured Deals shows products with no discount

- **Steps:** Open the homepage > scroll to Featured Deals
- **Expected:** Only discounted products show, with the old and new price
- **Actual:** Normal products show at full price
- **Evidence:** [View](screenshots/BUG-002-featured-deals.png)

## BUG-003: Free delivery over Rs. 10,000 doesn't work

- **Steps:** Add Budget Smartphone (Rs. 12,999) to the cart > choose Kathmandu Center (New Road)
- **Expected:** Delivery is Rs. 0, as the homepage banner promises
- **Actual:** Delivery is Rs. 60
- **Evidence:** [View](screenshots/TC-008-free-delivery.png)

## BUG-004: The page jumps to the wrong place when filters change

- **Steps:** Homepage > click Kitchen in the menu, or Under Rs. 5,000 in Shop by Budget. Then click Clear active filters
- **Expected:** The page stays at the product list
- **Actual:** Choosing a filter jumps to the footer. Clearing it jumps up to the homepage sections
- **Evidence:** [Menu](screenshots/BUG-004-category-menu.png), [Shop by Budget](screenshots/TC-009-shop-by-budget-1.png), [Clear filters](screenshots/BUG-004-clear-filters.png)

## BUG-005: Footer links don't open any page

- **Steps:** Scroll to the footer > click Privacy Policy, Contact Us or the Facebook icon
- **Expected:** Each link opens its page
- **Actual:** Nothing opens
- **Evidence:** [View](screenshots/TC-010-footer-links.png)


## BUG-006: Searching by SKU shows no products in the list

- **Steps:** Type WORK-001 in the search bar > press Enter
- **Expected:** Mechanical Keyboard shows in the list, as it does in the suggestions
- **Actual:** "No products match your search" shows
- **Evidence:** [Suggestions](screenshots/TC-014-search-sku-1.png), [List](screenshots/TC-014-search-sku-2.png)

## BUG-007: The price filter accepts wrong prices

- **Steps:** Set Min 20000 and Max 5000. Then set Min to -100
- **Expected:** A message explains the wrong price
- **Actual:** The first shows no products and no reason. The second accepts -100 and shows all products
- **Evidence:** [Min above max](screenshots/TC-019-min-above-max.png), [Negative price](screenshots/TC-020-negative-price.png)