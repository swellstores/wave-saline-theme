# Saline

Saline is a free storefront theme for **Wave**, the Swell storefront app with a visual editor and an AI agent. It is for skincare, makeup, hair and body brands whose shoppers ask "will this suit my skin?" before "how much is it?". It is clean and clinical, yet warm: porcelain white, sea-glass teal and soft blush, with gentle arches framing the photos.

![Saline on a desktop screen](assets/preview.png)

- Listing copy (the Swell Theme Store page): [`DESCRIPTION.md`](DESCRIPTION.md)
- The installable theme app: [`app/`](app)

## Using it

1. Install Saline from the Swell Theme Store. It is free.
2. Customize it in the Wave editor: click any section or line of text to change it, set fonts, colors, spacing and Saline's own settings in the Theme tab, or ask the AI agent for a change in plain words.
3. Publish when it's ready. Until then every change stays a draft.

Saline reads the store's own Swell data (products and their attributes, shades, sizes and subscription plans, cross-sells and up-sells, categories, content pages, menus, the blog and store details), so set those up in the Swell dashboard first. Its skin, ingredient and routine features read a few product attributes (Skin type and Concern as filters, Key ingredients, Routine step and Routine time, Benefit, Size) and one ingredient glossary page; the ingredient and routine sections show nothing until that data is there, and the skin quiz's answers must match your attribute values. Shoppers check out on Swell's hosted checkout.

## What's inside

Saline is the beauty and skincare one of Swell's free themes: skin types, ingredients and routines, built from the store's own product data. Its own sections:

- `spotlight_hero`: the home page opening: a heading, text and two links beside a photo in an arch (or over a full-width photo), with a featured product card on the photo, by default the best seller; the theme's art until there is a photo
- `category_arches`: categories as photo tiles in arches, circles or rounded squares, in a row that swipes on a phone or a grid; also the categories page
- `product_shelf`: products in a grid or a swiping row: the second photo on hover, sale, sold-out and tag badges, a benefit and size line, a reviews app's stars, the price, up to five shade swatches, a subscribe-and-save line and quick add; it can show only products with subscription plans; on category and search pages, quick filter rows with counts (skin type, concern), the chosen filters, every filter in a folding panel, sort, count and pages
- `skin_quiz`: up to four questions, each one of the store's filterable attributes, that open the product list filtered by the answers; as a band or a page
- `routine_steps`: morning and evening routines as numbered steps, from picked products or the Routine step and Routine time attributes, each step with its photo, price and quick add, the routine's total and an optional bundle for the whole routine; on a product page, the product with its cross-sells
- `ingredient_spotlight`: a few ingredients from your glossary page, each in an arch with its photo, first lines and a link to the products that have it
- `ingredient_glossary`: the glossary page itself: an A to Z index and an entry for each heading in a content page, each with a link to the products that have it
- `story_split`: your story beside a photo in an arch, with up to four short points and a link
- `product_showcase`: the product page: the chosen shade's photo large (photos captioned before or after left out) beside a column of blocks: the trail, name, benefit and size, stars, the skin types it suits as links, price, shades and sizes, purchase options, quantity and Add to cart, where the store ships and its refund policy, Pairs with (the up-sells) and folding panels from the description and attributes
- `key_ingredients`: a product's key ingredients as cards with their strength and glossary entry, then the concerns it targets as links and what it is free from
- `how_to_use`: numbered steps from the How to use part of the description, an attribute of that name or steps typed in, with an optional photo in an arch
- `before_after`: before and after photos side by side, from the product's own photos captioned before and after (or uploaded here), with a caption and small print
- `reviews_slot`: a reviews app's rating summary beside its widget, where the product's stars link to
- `press_quotes`: press or customer quotes, each with its source as a name or a logo and an optional link

Its own templates are home, product, collection, categories, search, not found and password, plus Ingredient glossary and Skin quiz page layouts; its own Header group holds the announcement bar and the header, and its own Footer group an email sign-up band above the footer. Its own blocks fill the product page's column: benefit and size, the rating, skin types, purchase options, store facts and description panels. Its theme settings (`theme/config/settings_content.json`) cover: the product cards' second photo on hover, quick add, star rating, subscribe-and-save line, tag badges and the options shown as shade swatches; the attributes under a product's name (benefit and size); the quick filter rows on category and search pages; a sticky header; what happens after adding to the cart; Powered by Swell. Its colors, fonts and style choices are in `theme/config/settings.json`.

Saline adds no JavaScript of its own: the quiz, filters, quick add and panels are plain links and forms.

## How it's built

Saline is built on Swell's shared theme core, like every Wave theme. The core provides the sections every theme has (header, footer, cart, account, search, blog, policies and the rest) and Store text, and every theme must show a Header and a Footer group on every page; Saline adds its own sections, templates, settings and design over it. `app/` is the assembled theme, built from the core and the files here; change Saline's own files and rebuild it, never edit `app/` by hand.

How a section is written, the repository layout and how a theme is assembled are the same for every theme on the core: see the README of [Tide](https://github.com/swellstores/wave-tide-theme), Swell's first free theme.

## License

Saline is open source under the MIT license (`LICENSE`).
