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
| BUG-004 | TC-002, TC-009 | Choosing a category or price range jumps to the footer | High | Open |
| BUG-005 | TC-010 | Footer links don't open any page | Medium | Open |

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

## BUG-004: Choosing a category or price range jumps to the footer

- **Steps:** Homepage > click Kitchen in the menu, or Under Rs. 5,000 in Shop by Budget
- **Expected:** The page goes to the product list
- **Actual:** The page goes to the footer, and the user has to scroll up to see the products
- **Evidence:** [Menu](screenshots/BUG-004-category-menu.png), [Shop by Budget](screenshots/TC-009-shop-by-budget-1.png)

## BUG-005: Footer links don't open any page

- **Steps:** Scroll to the footer > click Privacy Policy, Contact Us or the Facebook icon
- **Expected:** Each link opens its page
- **Actual:** Nothing opens
- **Evidence:** [View](screenshots/TC-010-footer-links.png)