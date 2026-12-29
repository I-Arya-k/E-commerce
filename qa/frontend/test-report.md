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

## UI review

- With few categories, the menu items are too far apart ([View](screenshots/UI-001-category-spacing.png)).
- The banner is wider than the rest of the page.
- Text touches the line below it on product cards and in the login window ([View](screenshots/UI-002-login-spacing.png)).
- The cart icon is above the "My Cart" title instead of next to it.
- Prices show one decimal, such as Rs. 95.5 instead of Rs. 95.50.
- The automatic banner change could be smoother.