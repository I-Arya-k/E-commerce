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
| BUG-004 | TC-002, TC-009, TC-113 | The page jumps to the wrong place when filters change | High | Open |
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
| BUG-015 | TC-064 | An order can be placed without a phone number or address | High | Open |
| BUG-016 | TC-102 | Orders and receipts show the user ID instead of the customer | Medium | Open |
| BUG-017 | TC-072 | The receipt total leaves out the delivery fee and discount | High | Open |
| BUG-018 | TC-071 | No message when a promo code stops working | Low | Open |
| BUG-019 | TC-074 | No payment steps when ordering with eSewa | Medium | Open |
| BUG-020 | TC-075 | The customer's address and phone still show after signing out | High | Open |
| BUG-021 | TC-076, TC-101 | The order list shows no products and Rs. 0 | High | Open |
| BUG-022 | TC-079 | The receipt from order history is empty and shows the wrong payment method | High | Open |
| BUG-023 | TC-084 | The Refresh button doesn't update the order status | Medium | Open |
| BUG-024 | TC-084 | Status History shows Pending for every step | Medium | Open |
| BUG-025 | Extra check | Wrong shipped date on an order | Low | Open |
| BUG-026 | TC-086 | The dashboard fails to load and Total Users is missing | Medium | Open |
| BUG-027 | TC-091 | Removing a product's SKU is not saved | Low | Open |
| BUG-028 | TC-095 | Some categories are missing in the admin filter | Medium | Open |
| BUG-029 | TC-096 | Wrong message for a high price with 2 decimals | Low | Open |
| BUG-030 | TC-100 | No warning when deleting an image that a product uses | Medium | Open |
| BUG-031 | TC-099 | Unclear message when an image is too big | Low | Open |
| BUG-032 | TC-108 | New promo codes don't work for customers | High | Open |
| BUG-033 | TC-112 | New banners don't show for customers | Medium | Open |
| BUG-034 | TC-116 | Media Library can't be opened on a phone | Medium | Open |
| BUG-035 | TC-119 | Unclear message when adding a product fails | Low | Open |
| BUG-036 | TC-118 | The user is signed out when the backend is down | Medium | Open |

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
- **Evidence:** [Menu](screenshots/BUG-004-category-menu.png), [Shop by Budget](screenshots/TC-009-shop-by-budget-1.png), [Clear filters](screenshots/BUG-004-clear-filters.png), [Phone](screenshots/TC-113-mobile-jump.png)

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


## BUG-015: An order can be placed without a phone number or address

- **Steps:** Add a product > choose only the region, city and area > don't click SAVE > click Proceed to Pay
- **Expected:** A message asks for the phone number and address
- **Actual:** The order is placed without them
- **Evidence:** [Before](screenshots/TC-064-no-phone-1.png), [After](screenshots/TC-064-no-phone-2.png)

## BUG-016: Orders and receipts show the user ID instead of the customer

- **Steps:** Place an order > look at the Order Confirmed page > click View Receipt
- **Expected:** The customer's name or email shows
- **Actual:** A long user ID shows
- **Evidence:** [Order page](screenshots/TC-064-no-phone-2.png), [Receipt](screenshots/TC-072-receipt-1.png), [Admin orders](screenshots/TC-101-admin-orders-2.png)

## BUG-017: The receipt total leaves out the delivery fee and discount

- **Steps:** Add 2 Steel Water Bottles > use URBAN10 > choose Kathmandu Center (New Road) > place the order > click View Receipt
- **Expected:** Total is Rs. 3,658, the same as on the Proceed to Pay button
- **Actual:** Total is Rs. 3,998
- **Evidence:** [Cart](screenshots/TC-072-order-total.png), [Receipt](screenshots/TC-072-receipt-2.png)

## BUG-018: No message when a promo code stops working

- **Steps:** Use URBAN10 on 2 Steel Water Bottles > lower the quantity to 1
- **Expected:** A message says the order is below the Rs. 2,000 minimum
- **Actual:** The discount goes away with no message, and URBAN10 still shows in the box
- **Evidence:** [View](screenshots/TC-071-below-minimum.png)

## BUG-019: No payment steps when ordering with eSewa

- **Steps:** Choose eSewa > click Proceed to Pay
- **Expected:** The customer gets steps to pay
- **Actual:** The order is placed, and nothing says how or when to pay. Please confirm if online payment is not built yet
- **Evidence:** [Cart](screenshots/TC-074-esewa-1.png), [Order page](screenshots/TC-074-esewa-2.png)

## BUG-020: The customer's address and phone still show after signing out

- **Steps:** Sign in and save a delivery address > sign out without refreshing > add a product as a guest > open the cart
- **Expected:** The delivery form is empty
- **Actual:** The last customer's name, phone number and address show
- **Evidence:** [View](screenshots/TC-075-after-sign-out.png)


## BUG-021: The order list shows no products and Rs. 0

- **Steps:** Place an order > refresh the page > click Orders
- **Expected:** Each order shows its products and total
- **Actual:** No products show, and the totals are 0 until the order's details are opened. In the Admin Panel, Orders Revenue is also Rs. 0
- **Evidence:** [Customer 1](screenshots/TC-076-order-list-1.png), [Customer 2](screenshots/TC-076-order-list-2.png), [Admin](screenshots/TC-101-admin-orders-1.png)

## BUG-022: The receipt from order history is empty and shows the wrong payment method

- **Steps:** Place an order with eSewa > refresh the page > click Orders > click Receipt
- **Expected:** The product, address, eSewa and Rs. 2,059 show
- **Actual:** It shows Cash on Delivery, no product, no address and Rs. 0
- **Evidence:** [Receipt](screenshots/TC-079-esewa-receipt.png), [Downloaded file](screenshots/TC-080-download.png)

## BUG-023: The Refresh button doesn't update the order status

- **Steps:** Customer opens Details & History on an order > admin confirms it > customer clicks Refresh
- **Expected:** The order shows Confirmed
- **Actual:** It still shows Pending. It only changes after reloading the whole page
- **Evidence:** [After Refresh](screenshots/TC-084-customer-1.png), [After reloading](screenshots/TC-084-customer-2.png)

## BUG-024: Status History shows Pending for every step

- **Steps:** Admin confirms an order > customer reloads the page > opens Details & History
- **Expected:** The history shows Pending, then Confirmed
- **Actual:** Both lines show Pending
- **Evidence:** [View](screenshots/TC-084-customer-3.png)

## BUG-025: Wrong shipped date on an order

- **Steps:** Admin marks an order as shipped on 29 December > customer opens Orders
- **Expected:** Shipped: Dec 29, 2026
- **Actual:** Shipped: Dec 30, 2026
- **Evidence:** [View](screenshots/TC-085-cancel-shipped-2.png)


## BUG-026: The dashboard fails to load and Total Users is missing

- **Steps:** Sign in as admin > open Admin Panel > check the Network tab
- **Expected:** The dashboard request works and Total Users shows
- **Actual:** The request fails with status 500, and Media Assets shows instead of Total Users
- **Evidence:** [View](screenshots/TC-086-dashboard.png)

## BUG-027: Removing a product's SKU is not saved

- **Steps:** Edit a product > clear the SKU > click Save Changes
- **Expected:** The product shows No SKU
- **Actual:** The old SKU is still there
- **Evidence:** [View](screenshots/TC-091-remove-sku.png)

## BUG-028: Some categories are missing in the admin filter

- **Steps:** Admin Panel > Manage Products > open All categories on page 1
- **Expected:** All 9 categories show
- **Actual:** Only 6 show. Footwear, Home and Workspace are missing
- **Evidence:** [View](screenshots/TC-095-category-filter.png)

## BUG-029: Wrong message for a high price with 2 decimals

- **Steps:** Edit a product > set the price to 1234567890.12 > click Save Changes
- **Expected:** The price is saved, because it has 2 decimals
- **Actual:** "Price can have at most 2 decimal places" shows
- **Evidence:** [View](screenshots/TC-096-high-price.png)

## BUG-030: No warning when deleting an image that a product uses

- **Steps:** Media Library > click Delete on an image that a product uses > open the product as a customer
- **Expected:** A warning shows before the image is deleted
- **Actual:** The image is deleted with one click, and the product has no picture
- **Evidence:** [Deleted](screenshots/TC-100-delete-image-1.png), [Customer view](screenshots/TC-100-delete-image-3.png)

## BUG-031: Unclear message when an image is too big

- **Steps:** Media Library > Upload Image > choose a 7 MB file
- **Expected:** A message says the limit is 5 MB
- **Actual:** "Request failed (413)" shows
- **Evidence:** [View](screenshots/TC-099-big-image.png)


## BUG-032: New promo codes don't work for customers

- **Steps:** Admin creates the promo code QATEST20 > customer uses it in another browser
- **Expected:** The discount is applied
- **Actual:** "Promo code is invalid or expired" shows. The code only works in the admin's browser
- **Evidence:** [Admin](screenshots/TC-107-promo-used.png), [Customer](screenshots/TC-108-promo-customer.png)

## BUG-033: New banners don't show for customers

- **Steps:** Admin adds a banner > customer opens the homepage in another browser
- **Expected:** The new banner shows
- **Actual:** Only the 3 old banners show. The new one only shows in the admin's browser
- **Evidence:** [Admin](screenshots/TC-111-banner-store.png), [Customer](screenshots/TC-112-banner-customer.png)

## BUG-034: Media Library can't be opened on a phone

- **Steps:** Open Admin Panel on iPhone SE size > look at the tabs
- **Expected:** All 5 tabs can be reached
- **Actual:** Media Library is cut off, and the tabs can't be scrolled
- **Evidence:** [View](screenshots/TC-116-mobile-admin-1.png)

## BUG-035: Unclear message when adding a product fails

- **Steps:** Stop the backend > click Add on a product without refreshing
- **Expected:** A message says the product was not added
- **Actual:** "Request failed (502)" shows with a success tick
- **Evidence:** [View](screenshots/TC-119-backend-stopped.png)

## BUG-036: The user is signed out when the backend is down

- **Steps:** Sign in > stop the backend > refresh the page > start the backend > click Try again
- **Expected:** The user is still signed in
- **Actual:** The user is signed out and has to sign in again
- **Evidence:** [View](screenshots/TC-118-signed-out.png)