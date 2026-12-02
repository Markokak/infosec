DITO ILAGAY ANG MGA PICTURE NG PRODUCTS
=======================================

I-save ang bawat picture sa folder na ito gamit ang EXACT na filename
(pareho sa "image" field ng product).

Mga filename ng sample products (galing sa server/seed.js):

  tshirt.png        -> Budol Oversized Tee
  tote-bag.png      -> Everyday Tote Bag
  cap.png           -> Classic Dad Cap
  earbuds.png       -> Wireless Earbuds
  tumbler.png       -> Steel Tumbler 750ml
  sling-bag.png     -> Urban Sling Bag
  phone-case.png    -> Phone Case Bundle
  desk-lamp.png     -> Desk Lamp Mini
  hero.png          -> (optional) malaking picture sa Home page

- Kapag walang picture, "placeholder.svg" (green X) ang lalabas, hindi mag-e-error.
- Para sa NEW product: sa Admin > Products, ilagay sa "Image filename" ang pangalan ng file
  (hal. "hoodie.png"), tapos i-save ang hoodie.png dito.
- Pwede ring full link (https://...) sa "Image filename".
- Pagkatapos magdagdag ng picture, kung naka-deploy na: "npm run build" ulit, tapos i-publish.
  Sa local (npm run dev) kusa nang lalabas pag nag-refresh.
