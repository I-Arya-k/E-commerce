# Test Cases: E-commerce Frontend

## Part 1: Homepage, menu and banners

| Test code | What to do | Expected |
|---|---|---|
| TC-001 | Compare "Our products" with the backend list | Same products, prices and images |
| TC-002 | Click Electronics in the menu | Only Electronics products show |
| TC-003 | Click the banner arrows and dots | The banner changes correctly |
| TC-004 | Move the mouse off the banner and wait 7 seconds | The banner changes by itself |
| TC-005 | Click Shop Workspace on the banner | Workspace products show |
| TC-006 | Click View My Cart on the banner | The cart opens |
| TC-007 | Choose a category, then click the UrbanMarket logo | All products show again |
| TC-008 | Add items over Rs. 10,000 and choose a delivery area | Delivery is free, as the banner says |
| TC-009 | Click a price range in Shop by Budget | Only products in that range show |
| TC-010 | Click the footer links, such as Privacy Policy | The correct page opens |


## Part 2: Products, search, filters and sort

| Test code | What to do | Expected |
|---|---|---|
| TC-011 | Search for "phone" | 3 matching products show |
| TC-012 | Search for "SMART WATCH" in capitals | Smart Watch shows |
| TC-013 | Search for "zzzz" | A "No products match" message shows |
| TC-014 | Search by SKU "WORK-001" | Mechanical Keyboard shows |
| TC-015 | Type "watch" and click the suggestion | The product opens |
| TC-016 | Type "kitch" and click the Kitchen suggestion | Kitchen products show |
| TC-017 | Choose Appliances in the sidebar | 4 products show |
| TC-018 | Set the price from 10000 to 20000 | 5 products show |
| TC-019 | Set the minimum price above the maximum | A clear message explains the problem |
| TC-020 | Enter a negative price | The price is not accepted |
| TC-021 | Tick In stock only | Sold-out products are hidden |
| TC-022 | Sort by Price: Low to High | Cheapest first, most expensive last |
| TC-023 | Sort by Newest | The newest products show first |
| TC-024 | Use two filters together, then clear them | Both filters work, then all products return |
| TC-025 | Switch between 3-col and 4-col | The layout changes correctly |


## Part 3: Product details, compare, wishlist and reviews

| Test code | What to do | Expected |
|---|---|---|
| TC-026 | Open a product | Name, price, category and stock are correct |
| TC-027 | Click the small pictures, then View larger | The picture changes, then opens bigger and closes |
| TC-028 | Increase the quantity above the stock | It stops at the stock number |
| TC-029 | Open a sold-out product | It shows Out of stock and can't be added |
| TC-030 | Click a product under "More in ..." | That product opens |
| TC-031 | Compare two products | Correct details show side by side |
| TC-032 | Add a fourth product to compare | A message says the limit is 3 |
| TC-033 | Save a product, then move it to the cart | It leaves Saved and shows in the cart |
| TC-034 | Save a product, then sign in from another browser | The saved product shows there too |
| TC-035 | Post a review with 4 stars | The review shows with 4 stars |
| TC-036 | Post a review with no text | A message asks for the text |
| TC-037 | Open the reviewed product in another browser as a visitor | The review shows |


## Part 4: Register, login, logout and session

| Test code | What to do | Expected |
|---|---|---|
| TC-038 | Register a new customer | The account is created and signed in, with no Admin Panel button |
| TC-039 | Sign in as admin | The Admin Panel button shows |
| TC-040 | Register with an email that is already used | A message says the email is already registered |
| TC-041 | Register with everything empty | A clear message shows |
| TC-042 | Register with a wrong email, such as "padma@" | A message asks for a valid email |
| TC-043 | Register with a short password, then with two different passwords | A clear message shows each time |
| TC-044 | Register with 8 spaces as the password | The password is not accepted |
| TC-045 | Sign in with a wrong password | "Invalid email or password" shows |
| TC-046 | Sign in with the email in capitals | Sign in works |
| TC-047 | Refresh the page after signing in | The user stays signed in |
| TC-048 | Break the access token, then refresh | The user stays signed in |
| TC-049 | Break both tokens, then refresh | The user is asked to sign in again |
| TC-050 | Sign out, then refresh | The user is signed out and the cart is empty |


## Part 5: Cart

| Test code | What to do | Expected |
|---|---|---|
| TC-051 | Add two different products | Names, prices and total are correct |
| TC-052 | Change the quantity with + and - | The price and total change correctly |
| TC-053 | Increase the quantity above the stock | It stops at the stock number |
| TC-054 | Remove one product | Only that product is removed and the total changes |
| TC-055 | Click Clear cart | The cart is empty and shows a message |
| TC-056 | Refresh the page with products in the cart | Products and quantities stay the same |
| TC-057 | Rename the cart, then refresh | The new name stays |
| TC-058 | Add a product as a guest, then sign in | The product is still in the cart |
| TC-059 | A product in the cart becomes sold out | The customer is told and can't buy it |
| TC-060 | Open the cart in another browser with the same account | The same products show |


## Part 6: Checkout, delivery form and promo codes

| Test code | What to do | Expected |
|---|---|---|
| TC-061 | Try to buy as a guest | The customer is asked to sign in |
| TC-062 | Click Proceed to Pay with no delivery details | A message asks for the delivery details |
| TC-063 | Save the delivery form with no phone, then with a wrong phone | A clear message shows each time |
| TC-064 | Choose only the area, then click Proceed to Pay | The order is not placed without a phone and address |
| TC-065 | Save a correct delivery address | The address and delivery fee show |
| TC-066 | Compare the delivery fee of a near and a far area | The far area costs more and the total changes |
| TC-067 | Refresh the page after saving an address | The saved address can be used again |
| TC-068 | Use the promo code URBAN10 | 10% is taken off the total |
| TC-069 | Use a wrong promo code | A clear message shows |
| TC-070 | Use a promo code below the minimum order | A message shows the minimum order |
| TC-071 | Use a promo code, then lower the total below the minimum | The discount is removed and the customer is told |
| TC-072 | Place an order with Cash on Delivery | The order is confirmed with the correct total |
| TC-073 | Check the stock and cart after the order | The stock goes down and the cart is empty |
| TC-074 | Choose eSewa and place an order | The customer gets steps to pay |
| TC-075 | Sign out after filling in the address | The next person can't see the address and phone |


## Part 7: Order history, cancel and receipt

| Test code | What to do | Expected |
|---|---|---|
| TC-076 | Open Orders after a refresh | All orders show with the right products and totals |
| TC-077 | Click Details & History on an order | The products, address and status history show |
| TC-078 | Filter the orders by status | Only orders with that status show |
| TC-079 | Open the receipt of the eSewa order | Payment, address, delivery fee and total are correct |
| TC-080 | Click Download Receipt and open the file | The file has the same details as the receipt |
| TC-081 | Cancel a pending order | The status is Cancelled and the button is gone |
| TC-082 | Check the stock after cancelling | The stock goes back up |
| TC-083 | Click Buy all again | The same products and quantity go into the cart |
| TC-084 | Admin confirms an order | The customer sees Confirmed and the right history |
| TC-085 | Admin ships an order | The customer can't cancel it any more |


## Part 8: Admin products, stock, images and CSV

| Test code | What to do | Expected |
|---|---|---|
| TC-086 | Check the numbers on the dashboard | Users, products, active and low stock are correct |
| TC-087 | Create a product with an image | It shows in the Admin Panel and on the storefront |
| TC-088 | Create a product with no name, then with price 0 | A clear message shows each time |
| TC-089 | Create a product with a SKU that is already used | A message says the SKU already exists |
| TC-090 | Change the name and price of a product | The storefront shows the new name and price |
| TC-091 | Remove the SKU of a product and save | The SKU is removed |
| TC-092 | Type a new stock number, then a negative one | The new stock is saved and the negative one is refused |
| TC-093 | Make a product Inactive | It is hidden from the storefront |
| TC-094 | Delete a product | It asks first, then the product is gone |
| TC-095 | Open the category filter | All 9 categories are in the list |
| TC-096 | Save a very high price, 1234567890.12 | The price is saved or a clear message shows |
| TC-097 | Import products from a CSV file | New products are added and repeated ones are skipped |
| TC-098 | Export the products to a CSV file | All 21 products are in the file with the right details |
| TC-099 | Upload an image that is too big | A clear message shows the size limit |
| TC-100 | Delete an image that a product uses | A warning shows first |


## Part 9: Admin orders, promo codes and banners

| Test code | What to do | Expected |
|---|---|---|
| TC-101 | Open the Orders tab after a refresh | Orders show with the right products, totals and revenue |
| TC-102 | Look at the customer on an order | The customer's name or email shows |
| TC-103 | Filter the orders by status | Only orders with that status show |
| TC-104 | Change the quantity in a pending order | The order total and the stock change |
| TC-105 | Mark a shipped order as Delivered | The admin and the customer both see Delivered |
| TC-106 | Cancel an order with a note | The customer sees Cancelled and the note |
| TC-107 | Create a promo code and use it in the cart | The discount is correct |
| TC-108 | Use the new promo code in another browser | The code works for customers too |
| TC-109 | Create a 95% promo code, then a repeated code | A clear message shows each time |
| TC-110 | Pause a promo code, then delete it | The code stops working, then it is gone |
| TC-111 | Add a banner | It shows on the homepage |
| TC-112 | Open the homepage in another browser | The new banner shows for customers too |


## Part 10: Mobile view and error handling

| Test code | What to do | Expected |
|---|---|---|
| TC-113 | Open the homepage and menu on a phone screen | Everything fits and the menu works |
| TC-114 | Use the filters and open a product on a phone screen | Both are easy to read and use |
| TC-115 | Open the cart and delivery form on a phone screen | All fields and buttons fit and can be used |
| TC-116 | Open the Admin Panel on a phone screen | The products and buttons can be used |
| TC-117 | Open the site when the backend is stopped | A clear message shows, and Try again works later |
| TC-118 | Refresh while signed in when the backend is stopped | The user is still signed in when the backend is back |
| TC-119 | Add a product when the backend is stopped | A clear message shows and the cart doesn't change |
| TC-120 | Double-click Proceed to Pay on slow internet | Only one order is placed |