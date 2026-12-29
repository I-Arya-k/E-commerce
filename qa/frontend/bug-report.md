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
| BUG-008 | Extra check | Wrong monthly EMI on products under Rs. 1,200 | Low | Open |
| BUG-009 | TC-034 | Saved products don't show in another browser | Medium | Open |
| BUG-010 | TC-036 | No message when posting an empty review | Low | Open |
| BUG-011 | TC-037 | Other customers can't see reviews | High | Open |
| BUG-012 | TC-044 | A password with only spaces is accepted | Medium | Open |
| BUG-013 | Extra check | Category in the cart changes to "General" after a refresh | Low | Open |
| BUG-014 | TC-059 | No message when a product in the cart is sold out | Medium | Open |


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


## BUG-008: Wrong monthly EMI on products under Rs. 1,200

- **Steps:** Open Trail Running Shoes (Rs. 95.5) > click View plans
- **Expected:** "EMI from" shows the lowest plan, Rs. 8 a month
- **Actual:** It shows Rs. 100 a month, which is more than the product price
- **Evidence:** [View](screenshots/BUG-008-emi-plans.png)

## BUG-009: Saved products don't show in another browser

- **Steps:** Sign in and save Smart Watch > sign in with the same account in another browser > open Saved
- **Expected:** Smart Watch shows there too, as the cart does
- **Actual:** "No saved items yet" shows
- **Evidence:** [First browser](screenshots/TC-034-saved-browser-1.png), [Second browser](screenshots/TC-034-saved-browser-2.png)

## BUG-010: No message when posting an empty review

- **Steps:** Open a product > leave the review text empty > click Post review
- **Expected:** A message asks for the text
- **Actual:** Nothing happens
- **Evidence:** [View](screenshots/TC-036-empty-review.png)

## BUG-011: Other customers can't see reviews

- **Steps:** Post a review on Everyday Backpack > open the same product in another browser
- **Expected:** The review shows to everyone
- **Actual:** Reviews (0) shows. The review only shows in the browser where it was written
- **Evidence:** [Review posted](screenshots/TC-035-post-review.png), [Other browser](screenshots/TC-037-review-other-customer.png)


## BUG-012: A password with only spaces is accepted

- **Steps:** Sign up > type 8 spaces in both password boxes > click Create Account & Continue
- **Expected:** The password is not accepted and a message shows
- **Actual:** The account is created and signed in
- **Evidence:** [View](screenshots/TC-044-spaces-password.png)


## BUG-013: Category in the cart changes to "General" after a refresh

- **Steps:** Add LED Desk Lamp to the cart > refresh the page > open the cart
- **Expected:** The category stays "Home"
- **Actual:** It sometimes changes to "General", which is not a category in the store
- **Evidence:** [Before](screenshots/TC-054-remove.png), [After](screenshots/TC-056-refresh-cart.png)

## BUG-014: No message when a product in the cart is sold out

- **Steps:** Add Hardcover Notebook > admin sets its stock to 0 > refresh and open the cart > click Proceed to Pay
- **Expected:** The cart says the product is out of stock
- **Actual:** The cart shows it as normal. After Proceed to Pay, the cart goes empty with no message. After a refresh, the product is back in the cart
- **Evidence:** [Sold out in cart](screenshots/TC-059-sold-out-cart-2.png), [After Proceed to Pay](screenshots/TC-059-sold-out-cart-3.png), [After refresh](screenshots/TC-059-sold-out-cart-4.png)