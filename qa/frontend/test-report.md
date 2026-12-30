# Test Report: E-commerce Frontend

- **Tester:** Padma Aangmu Lama
- **Date:** 29 December 2026
- **Environment:** Local, http://localhost:5173, backend in Docker
- **Version tested:** dcb26d3

## Summary

**Result:** 120 tests, 85 passed, 35 failed

**Bugs found:** 36 (9 High, 15 Medium, 12 Low). See [bug-report.md](bug-report.md).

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

## Part 3: Product details, compare, wishlist and reviews

**Result:** 12 tests, 9 passed, 3 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-026 | Opened 5G Smartphone and compared it with the Admin Panel | Price, category and stock are correct | Pass | [View](screenshots/TC-026-product-details.png) |
| TC-027 | Clicked the small pictures, then View larger | The picture changes, then opens bigger | Pass | [View](screenshots/TC-027-view-larger.png) |
| TC-028 | Increased the quantity of a product with 12 in stock | It stops at 12 | Pass | [1](screenshots/TC-028-quantity-limit-1.png), [2](screenshots/TC-028-quantity-limit-2.png) |
| TC-029 | Opened a sold-out product | It shows Out of stock and can't be added | Pass | [View](screenshots/TC-029-sold-out.png) |
| TC-030 | Clicked a product under "More in Accessories" | That product opens | Pass | [1](screenshots/TC-030-related-1.png), [2](screenshots/TC-030-related-2.png) |
| TC-031 | Compared Everyday Backpack and Smart Watch | Correct details show side by side | Pass | [View](screenshots/TC-031-compare.png) |
| TC-032 | Added a fourth product to compare | A message says the limit is 3 | Pass | [View](screenshots/TC-032-compare-limit.png) |
| TC-033 | Saved a product, then moved it to the cart | It leaves Saved and shows in the cart | Pass | [1](screenshots/TC-033-saved-1.png), [2](screenshots/TC-033-saved-2.png), [3](screenshots/TC-033-saved-3.png) |
| TC-034 | Saved a product, then signed in from another browser | The saved product shows there too | Fail (BUG-009) | [1](screenshots/TC-034-saved-browser-1.png), [2](screenshots/TC-034-saved-browser-2.png) |
| TC-035 | Posted a review with 4 stars | The review shows with 4 stars | Pass | [View](screenshots/TC-035-post-review.png) |
| TC-036 | Clicked Post review with no text | A message asks for the text | Fail (BUG-010) | [View](screenshots/TC-036-empty-review.png) |
| TC-037 | Opened the reviewed product in another browser as a visitor | The review shows | Fail (BUG-011) | [View](screenshots/TC-037-review-other-customer.png) |

## Part 4: Register, login, logout and session

**Result:** 13 tests, 12 passed, 1 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-038 | Registered a new customer | The account is signed in, with no Admin Panel button | Pass | [View](screenshots/TC-038-register.png) |
| TC-039 | Signed in as admin | The Admin Panel button shows | Pass | [1](screenshots/TC-039-login-1.png), [2](screenshots/TC-039-login-2.png) |
| TC-040 | Registered with an email already used | "Email already registered" shows | Pass | [View](screenshots/TC-040-email-used.png) |
| TC-041 | Registered with everything empty | A clear message shows | Pass | [View](screenshots/TC-041-empty-form.png) |
| TC-042 | Registered with the email "testuser@" | A message asks for a valid email | Pass | [View](screenshots/TC-042-wrong-email.png) |
| TC-043 | Used a short password, then two different passwords | A clear message shows each time | Pass | [1](screenshots/TC-043-password-1.png), [2](screenshots/TC-043-password-2.png) |
| TC-044 | Registered with 8 spaces as the password | The password is not accepted | Fail (BUG-012) | [View](screenshots/TC-044-spaces-password.png) |
| TC-045 | Signed in with a wrong password | "Invalid email or password" shows | Pass | [View](screenshots/TC-045-wrong-password.png) |
| TC-046 | Signed in with the email in capitals | Sign in works | Pass | [1](screenshots/TC-046-capital-email-1.png), [2](screenshots/TC-046-capital-email-2.png) |
| TC-047 | Refreshed the page after signing in | The user stays signed in and the cart is kept | Pass | [1](screenshots/TC-047-refresh-1.png), [2](screenshots/TC-047-refresh-2.png) |
| TC-048 | Broke the access token and refreshed | The user stays signed in with a new token | Pass | [View](screenshots/TC-048-new-token.png) |
| TC-049 | Broke both tokens and refreshed | The user is asked to sign in again | Pass | [View](screenshots/TC-049-session-expired.png) |
| TC-050 | Signed out and refreshed | The user is signed out and the cart is empty | Pass | [View](screenshots/TC-050-sign-out.png) |

## Part 5: Cart

**Result:** 10 tests, 9 passed, 1 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-051 | Added LED Desk Lamp and Steel Water Bottle | Prices and total (Rs. 5,298) are correct | Pass | [View](screenshots/TC-051-two-products.png) |
| TC-052 | Changed the quantity with + and - | The price and total change correctly | Pass | [1](screenshots/TC-052-quantity-1.png), [2](screenshots/TC-052-quantity-2.png) |
| TC-053 | Increased a TV with 10 in stock | It stops at 10 | Pass | [1](screenshots/TC-053-stock-limit-1.png), [2](screenshots/TC-053-stock-limit-2.png) |
| TC-054 | Removed the TV | Only the TV is removed and the total changes | Pass | [View](screenshots/TC-054-remove.png) |
| TC-055 | Clicked Clear cart | The cart is empty and shows a message | Pass | [View](screenshots/TC-055-clear-cart.png) |
| TC-056 | Refreshed with products in the cart | Products and quantities stay the same | Pass | [View](screenshots/TC-056-refresh-cart.png) |
| TC-057 | Renamed the cart and refreshed | The new name stays | Pass | [1](screenshots/TC-057-rename-1.png), [2](screenshots/TC-057-rename-2.png) |
| TC-058 | Added a product as a guest, then signed in | The product is still in the cart | Pass | [1](screenshots/TC-058-guest-cart-1.png), [2](screenshots/TC-058-guest-cart-2.png) |
| TC-059 | Made a product in the cart sold out, then tried to buy it | The customer is told and can't buy it | Fail (BUG-014) | [1](screenshots/TC-059-sold-out-cart-1.png), [2](screenshots/TC-059-sold-out-cart-2.png), [3](screenshots/TC-059-sold-out-cart-3.png) |
| TC-060 | Opened the cart in another browser with the same account | The same products show | Pass | [View](screenshots/TC-060-cart-other-browser.png) |

## Part 6: Checkout, delivery form and promo codes

**Result:** 15 tests, 10 passed, 5 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-061 | Tried to buy as a guest | The customer is asked to sign in | Pass | [View](screenshots/TC-061-guest-checkout.png) |
| TC-062 | Clicked Proceed to Pay with no delivery details | A message asks for the delivery details | Pass | [View](screenshots/TC-062-no-delivery.png) |
| TC-063 | Saved the form with no phone, then with "abc" | A clear message shows each time | Pass | [1](screenshots/TC-063-phone-1.png), [2](screenshots/TC-063-phone-2.png) |
| TC-064 | Chose only the area and clicked Proceed to Pay | The order is not placed | Fail (BUG-015) | [1](screenshots/TC-064-no-phone-1.png), [2](screenshots/TC-064-no-phone-2.png), [3](screenshots/TC-064-no-phone-3.png) |
| TC-065 | Saved a correct delivery address | The address and Rs. 60 delivery show | Pass | [View](screenshots/TC-065-save-address.png) |
| TC-066 | Changed the area from Kathmandu to Pokhara | The delivery fee and total go up | Pass | [View](screenshots/TC-066-far-area.png) |
| TC-067 | Refreshed and clicked the saved address | The address fills in again | Pass | [1](screenshots/TC-067-saved-address-1.png), [2](screenshots/TC-067-saved-address-2.png) |
| TC-068 | Used URBAN10 on Rs. 3,998 | Rs. 400 is taken off, total Rs. 3,658 | Pass | [View](screenshots/TC-068-promo-applied.png) |
| TC-069 | Used the wrong code "ABC123" | A clear message shows | Pass | [View](screenshots/TC-069-wrong-promo.png) |
| TC-070 | Used URBAN10 on Rs. 1,999 | A message shows the minimum is Rs. 2,000 | Pass | [View](screenshots/TC-070-promo-minimum.png) |
| TC-071 | Used URBAN10, then went below the minimum | The discount is removed and the customer is told | Fail (BUG-018) | [View](screenshots/TC-071-below-minimum.png) |
| TC-072 | Placed an order with Cash on Delivery | The receipt total is Rs. 3,658 | Fail (BUG-017) | [1](screenshots/TC-072-order-total.png), [2](screenshots/TC-072-receipt-2.png) |
| TC-073 | Checked the stock and cart after the order | Stock goes from 40 to 39 and the cart is empty | Pass | [1](screenshots/TC-073-cart-empty.png), [2](screenshots/TC-073-stock.png) |
| TC-074 | Placed an order with eSewa | The customer gets steps to pay | Fail (BUG-019) | [1](screenshots/TC-074-esewa-1.png), [2](screenshots/TC-074-esewa-2.png) |
| TC-075 | Signed out and opened the cart as a guest | The address and phone are gone | Fail (BUG-020) | [View](screenshots/TC-075-after-sign-out.png) |

## Part 7: Order history, cancel and receipt

**Result:** 10 tests, 7 passed, 3 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-076 | Opened Orders after a refresh | All orders show with the right products and totals | Fail (BUG-021) | [1](screenshots/TC-076-order-list-1.png), [2](screenshots/TC-076-order-list-2.png) |
| TC-077 | Clicked Details & History | The products, address and status history show | Pass | [View](screenshots/TC-077-order-details.png) |
| TC-078 | Filtered by Pending, then Delivered | 3 orders show, then "No orders found" | Pass | [1](screenshots/TC-078-filter-pending.png), [2](screenshots/TC-078-filter-delivered.png) |
| TC-079 | Opened the receipt of the eSewa order | Payment, address, delivery fee and total are correct | Fail (BUG-022) | [View](screenshots/TC-079-esewa-receipt.png) |
| TC-080 | Downloaded the receipt and opened it | The file matches the receipt on the screen | Pass | [View](screenshots/TC-080-download.png) |
| TC-081 | Cancelled a pending order | The status is Cancelled and the button is gone | Pass | [View](screenshots/TC-081-cancel.png) |
| TC-082 | Checked the stock after cancelling | The stock goes from 36 to 37 | Pass | [View](screenshots/TC-082-stock-back.png) |
| TC-083 | Clicked Buy all again | 2 Steel Water Bottles go into the cart | Pass | [View](screenshots/TC-083-buy-again.png) |
| TC-084 | Admin confirmed an order | The customer sees Confirmed and the right history | Fail (BUG-023, BUG-024) | [1](screenshots/TC-084-admin-confirm.png), [2](screenshots/TC-084-customer-1.png), [3](screenshots/TC-084-customer-3.png) |
| TC-085 | Admin shipped the order, then the customer tried to cancel it | The order can't be cancelled | Pass | [1](screenshots/TC-085-cancel-shipped-1.png), [2](screenshots/TC-085-cancel-shipped-2.png) |

## Part 8: Admin products, stock, images and CSV

**Result:** 15 tests, 9 passed, 6 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-086 | Checked the numbers on the dashboard | Users, products, active and low stock are correct | Fail (BUG-026) | [View](screenshots/TC-086-dashboard.png) |
| TC-087 | Created QA Test Mug with an image | It shows in the Admin Panel and on the storefront | Pass | [1](screenshots/TC-087-create-admin.png), [2](screenshots/TC-087-create-store-1.png), [3](screenshots/TC-087-create-store-2.png) |
| TC-088 | Created a product with no name, then with price 0 | A clear message shows each time | Pass | [1](screenshots/TC-088-no-name.png), [2](screenshots/TC-088-price-zero.png) |
| TC-089 | Used the SKU "QA-001" again | A message says the SKU already exists | Pass | [View](screenshots/TC-089-sku-used.png) |
| TC-090 | Changed the name and price to Rs. 650 | The storefront shows the new name and price | Pass | [View](screenshots/TC-090-edit-product.png) |
| TC-091 | Removed the SKU and saved | The SKU is removed | Fail (BUG-027) | [View](screenshots/TC-091-remove-sku.png) |
| TC-092 | Set the stock to 25, then to -5 | 25 is saved and -5 is refused | Pass | [1](screenshots/TC-092-stock-25.png), [2](screenshots/TC-092-stock-negative.png) |
| TC-093 | Made the product Inactive | It is hidden from the storefront | Pass | [1](screenshots/TC-093-inactive-admin.png), [2](screenshots/TC-093-inactive-store.png) |
| TC-094 | Deleted the product | It asks first, then the product is gone | Pass | [1](screenshots/TC-094-delete-1.png), [2](screenshots/TC-094-delete-2.png) |
| TC-095 | Opened the category filter | All 9 categories are in the list | Fail (BUG-028) | [View](screenshots/TC-095-category-filter.png) |
| TC-096 | Saved the price 1234567890.12 | The price is saved or a clear message shows | Fail (BUG-029) | [View](screenshots/TC-096-high-price.png) |
| TC-097 | Imported 20 products from a CSV file | New products are added and repeated ones are skipped | Pass | [View](screenshots/TC-097-csv-import.png) |
| TC-098 | Exported the products to CSV | All 21 products are in the file with the right details | Pass | [1](screenshots/TC-098-export-csv-1.png), [2](screenshots/TC-098-export-csv-2.png) |
| TC-099 | Uploaded a 7 MB image | A clear message shows the 5 MB limit | Fail (BUG-031) | [View](screenshots/TC-099-big-image.png) |
| TC-100 | Deleted an image that a product uses | A warning shows first | Fail (BUG-030) | [1](screenshots/TC-100-delete-image-1.png), [2](screenshots/TC-100-delete-image-3.png) |

## Part 9: Admin orders, promo codes and banners

**Result:** 12 tests, 8 passed, 4 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-101 | Opened the Orders tab after a refresh | Orders show with the right products, totals and revenue | Fail (BUG-021) | [1](screenshots/TC-101-admin-orders-1.png), [2](screenshots/TC-101-admin-orders-2.png) |
| TC-102 | Looked at the customer on each order | The customer's name or email shows | Fail (BUG-016) | [View](screenshots/TC-101-admin-orders-2.png) |
| TC-103 | Filtered by Shipped, then Cancelled | Only orders with that status show | Pass | [1](screenshots/TC-103-filter-shipped.png), [2](screenshots/TC-103-filter-cancelled.png) |
| TC-104 | Changed the quantity from 1 to 2 in a pending order | The total is Rs. 3,998 and the stock goes from 37 to 36 | Pass | [1](screenshots/TC-104-order-quantity.png), [2](screenshots/TC-104-stock.png) |
| TC-105 | Marked a shipped order as Delivered | The admin and the customer both see Delivered | Pass | [1](screenshots/TC-105-delivered-admin.png), [2](screenshots/TC-105-delivered-customer.png) |
| TC-106 | Cancelled an order with a note | The customer sees Cancelled and the note | Pass | [1](screenshots/TC-106-cancel-admin.png), [2](screenshots/TC-106-cancel-customer.png) |
| TC-107 | Created QATEST20 and used it on Rs. 16,498 | Rs. 3,300 is taken off | Pass | [1](screenshots/TC-107-promo-created.png), [2](screenshots/TC-107-promo-used.png) |
| TC-108 | Used QATEST20 as a customer in another browser | The code works for customers too | Fail (BUG-032) | [View](screenshots/TC-108-promo-customer.png) |
| TC-109 | Created a 95% code, then URBAN10 again | A clear message shows each time | Pass | [1](screenshots/TC-109-promo-95.png), [2](screenshots/TC-109-promo-repeated.png) |
| TC-110 | Paused QATEST20, then deleted it | The code stops working, then it is gone | Pass | [1](screenshots/TC-110-promo-paused-1.png), [2](screenshots/TC-110-promo-paused-2.png), [3](screenshots/TC-110-promo-deleted.png) |
| TC-111 | Added QA Test Banner | It shows on the homepage | Pass | [1](screenshots/TC-111-banner-admin.png), [2](screenshots/TC-111-banner-store.png) |
| TC-112 | Opened the homepage in another browser | The new banner shows for customers too | Fail (BUG-033) | [View](screenshots/TC-112-banner-customer.png) |

## Part 10: Mobile view and error handling

**Result:** 8 tests, 4 passed, 4 failed

| Test code | What was done | Expected | Result | Evidence |
|---|---|---|---|---|
| TC-113 | Opened the homepage on iPhone SE size and chose Kitchen in the menu | Everything fits and the Kitchen products show | Fail (BUG-004) | [1](screenshots/TC-113-mobile-home-2.png), [2](screenshots/TC-113-mobile-menu.png), [3](screenshots/TC-113-mobile-jump.png) |
| TC-114 | Opened the filters and a product on a phone screen | Both are easy to read and use | Pass | [1](screenshots/TC-114-mobile-filters.png), [2](screenshots/TC-114-mobile-product-2.png) |
| TC-115 | Opened the cart on a phone screen | All details and buttons fit | Pass | [1](screenshots/TC-115-mobile-cart-1.png), [2](screenshots/TC-115-mobile-cart-2.png) |
| TC-116 | Opened the Admin Panel on a phone screen | All tabs and buttons can be used | Fail (BUG-034) | [1](screenshots/TC-116-mobile-admin-1.png), [2](screenshots/TC-116-mobile-admin-3.png) |
| TC-117 | Refreshed with the backend stopped, then started it | A message shows and Try again works | Pass | [View](screenshots/TC-117-backend-down.png) |
| TC-118 | Refreshed while signed in with the backend stopped | The user is still signed in when it is back | Fail (BUG-036) | [View](screenshots/TC-118-signed-out.png) |
| TC-119 | Added a product with the backend stopped | A clear message shows and the cart doesn't change | Fail (BUG-035) | [View](screenshots/TC-119-backend-stopped.png) |
| TC-120 | Double-clicked Proceed to Pay on slow internet | Only one order is placed | Pass | [1](screenshots/TC-120-double-click-1.png), [2](screenshots/TC-120-double-click-2.png) |

## UI review

- With few categories, the menu items are too far apart ([View](screenshots/UI-001-category-spacing.png)).
- The banner is wider than the rest of the page.
- Text touches the line below it on product cards and in the login window ([View](screenshots/UI-002-login-spacing.png)).
- The cart icon is above the "My Cart" title instead of next to it.
- Prices show one decimal, such as Rs. 95.5 instead of Rs. 95.50.
- The automatic banner change could be smoother.
- The top search bar shows in the Admin Panel but does nothing there ([View](screenshots/UI-003-admin-search.png)).
- The product window still says "pinned location" and "delivery pin", but the map was removed.
- The scrollbar cuts off the rounded corners of the product window.
- The heading "Appliances products" doesn't read well. "Appliances" is enough.
- The three small product pictures are the same photo, cropped differently.
- The brand always shows "UrbanMarket Nepal", even on a realme phone.
- The compare limit message covers part of the compare bar and has a success tick ([View](screenshots/TC-032-compare-limit.png)).
- The message says "Added to your bag", but everywhere else it's called a cart ([View](screenshots/TC-033-saved-2.png)).
- After a refresh, the page opens at a different place instead of the top or where the customer was ([View](screenshots/TC-047-refresh-1.png)).
- Suggestion: after creating an account, the page could go to the top instead of staying in the middle ([View](screenshots/TC-038-register.png)).
- Suggestion: Clear cart could ask "Are you sure?" first, because one click removes everything.
- The order page and receipt also say "Drop pin" and "Delivery Pin", but the map was removed ([View](screenshots/TC-072-receipt-2.png)).
- Question for the developer: is Rs. 5,570 delivery to Pokhara correct for a Rs. 1,999 bottle ([View](screenshots/TC-066-far-area.png))?
- Suggestion: Cancel Order could ask "Are you sure?" first, because the customer can't undo it.
- Reloading the page closes Orders and goes back to the homepage, so the customer has to open Orders again.
- The message "Cannot cancel an order" has a success tick ([View](screenshots/TC-085-cancel-shipped-1.png)).
- Hide History hides the status history but not the product, which only appears after opening Details & History (see BUG-021).
- In the Admin Panel, the blue message covers the product row that was just changed ([View](screenshots/TC-092-stock-25.png)).
- In admin Orders, the boxes at the top change with the filter, so Pending Orders shows 0 on the Shipped filter ([View](screenshots/TC-103-filter-shipped.png)).
- In admin Orders, the product picture doesn't show ([View](screenshots/TC-104-order-quantity.png)).
- Suggestion: deleting a promo code could ask "Are you sure?" first.
- On a phone, Add to cart breaks into 3 lines and Buy now into 2 ([View](screenshots/TC-114-mobile-product-2.png)).
- On a phone, a long cart name hides the number of products in the top cart button ([View](screenshots/TC-113-mobile-home-2.png)).
- On a phone, the price and Add to cart are far down the product window, below "At a glance".
- "Request failed (502)" could be in simpler words, such as "The store is not available right now" ([View](screenshots/TC-117-backend-down.png)).