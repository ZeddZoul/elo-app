# Èló

"Èló" is Yoruba for "how much?". A simple sales and stock app for small shop owners and online vendors in Nigeria who are not accountants. List what you sell, tap a product each time you sell it, and the app says in plain words how the business is doing.

This is a prototype. There is no backend: everything is saved on the phone in `localStorage`, and a sample shop is loaded on first open so every screen has something to show.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 and narrow the window to phone width (360 to 430px). On a wide screen the app sits in a phone-width column.

```bash
npm test        # checks the maths in lib/calc.ts
npm run build   # production build
```

## Where things are

| Folder | What is in it |
| --- | --- |
| `app/` | The screens: Home, `sell/`, `stock/`, `reports/` (and `reports/share/`), `more/` (`goals/`, `customers/`, `helper/`) |
| `components/` | Shell with the tab bar and weekly tip, bottom sheet, input field, shared looks |
| `lib/calc.ts` | **All the maths**: what you made, best and slow sellers, restock list, month-end estimate, goals, budget. Pure functions, tested in `lib/calc.test.ts`. Every screen reads from here, so the numbers always agree. |
| `lib/mutations.ts` | Every change to the saved data (save a sale, undo, add stock and so on) |
| `lib/helper.ts`, `lib/tips.ts` | The Helper's answers and the eight weekly tips. Rules only, no AI call. |
| `lib/text.ts` | Every word on screen, in one place |
| `data/sample.ts` | The sample shop |

## Change the sample data

Edit `data/sample.ts`:

- `PRODUCTS`: the ten products, with quantity, cost price, selling price, low level, and `weight` (how often it sells compared with the others).
- `CUSTOMERS`: names and how many days ago each first bought.
- `MONEY_OUT`: the money-out entries, as days ago, category and amount.
- `DAYS_OF_SALES`: how many days of sales to generate (21).

Sales are generated counting back from today, so the demo always looks current. The sales goal is set about 12% above the current pace so the demo owner is slightly behind.

To see your changes, open **More** and tap **Reset demo data**. **Clear everything** gives an empty shop.

## How the numbers work

- **Money in** is everything customers paid.
- **Money out** is what the sold items cost you, plus your money-out entries (transport, rent, data and so on).
- **What you made** is money in minus money out. "Made today" on Home is sales minus the cost of the items sold.
- **Adding stock** raises the quantity and sets the cost price to the average of old and new stock. It is counted as money out only when the items are sold.
- **Restock suggestion** covers 14 days at the pace of the chosen period, and is never less than twice the product's low level.
- **Month-end estimate** is the average made per day so far this month, carried to the last day. It is only an estimate.
- **Budget** counts money-out entries, not stock.

## Design rules

Two colours and their tints only: Dodger Blue `#1E90FF` and Deep Navy `#0B2545`, on white (set in `app/globals.css`). Blue buttons carry navy text, because white text on Dodger Blue is too faint to read. No accounting words anywhere.

## Pictures and icons

Icons come from [Lucide](https://lucide.dev) (`lucide-react`, ISC licence).

Product photos are in `public/products`, cropped square. All are freely licensed:

| Picture | Title | By | Licence | Source |
| --- | --- | --- | --- | --- |
| `rice.jpg` | Bag of rice 20221028 150305.jpg | 01x07x2022000 | CC0 | https://commons.wikimedia.org/wiki/File:Bag_of_rice_20221028_150305.jpg |
| `noodles.jpg` | A Box of Egg Instant Noodle at Chinese Noodle Shop in Shenzhen.jpg | Peachyeung316 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:A_Box_of_Egg_Instant_Noodle_at_Chinese_Noodle_Shop_in_Shenzhen.jpg |
| `soft-drink.jpg` | soda bottles | Joelk75 | BY 2.0 | https://www.flickr.com/photos/75001512@N00/3804078768 |
| `water.jpg` | Bottled water | TheDigitel Myrtle Beach | BY 2.0 | https://www.flickr.com/photos/63360473@N08/6972595593 |
| `bread.jpg` | Tonight's loaf of bread | sylvar | BY 2.0 | https://www.flickr.com/photos/44124401501@N01/6205281783 |
| `soap.jpg` | Unusual Cigar Advertising On A Bar Of Soap -- Smoke The Paul Clay 5 Cent Cigar, A Good Clean Smoke, Manufactured By Irwin Horst, Schaefferstown, Pa., 1902 Patent Date | France1978 | BY 2.0 | https://www.flickr.com/photos/51764518@N02/29889831613 |
| `sugar.jpg` | AcucarCubosDSC6111.jpg | CostaPPPR | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:AcucarCubosDSC6111.jpg |
| `milk.jpg` | Condensed and evaporated milk.jpg | Anders Lagerås | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Condensed_and_evaporated_milk.jpg |
| `slippers.jpg` | Green flip flops on red background.jpg | Steve Johnson from Valparaiso Indiana, USA | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Green_flip_flops_on_red_background.jpg |
| `charger.jpg` | Phone charger 2026.jpg | Сергей Михель | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Phone_charger_2026.jpg |
| `tomato.jpg` | tomatoes | Vladimir Morozov | BY-SA 2.0 | https://www.flickr.com/photos/27429206@N02/2694720316 |
| `eggs.jpg` | Eggs in an egg carton | Ivan Radic | BY 2.0 | https://www.flickr.com/photos/26344495@N05/49829839696 |
| `shirt.jpg` | 02123jfClothes shirts pants in Philippinesfvf 05.jpg | Judgefloro | CC0 | https://commons.wikimedia.org/wiki/File:02123jfClothes_shirts_pants_in_Philippinesfvf_05.jpg |
| `biscuits.jpg` | 345Печиво, рогалик з повидлом і порцеляна 2016.jpg | фото Lorry | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:345%D0%9F%D0%B5%D1%87%D0%B8%D0%B2%D0%BE,_%D1%80%D0%BE%D0%B3%D0%B0%D0%BB%D0%B8%D0%BA_%D0%B7_%D0%BF%D0%BE%D0%B2%D0%B8%D0%B4%D0%BB%D0%BE%D0%BC_%D1%96_%D0%BF%D0%BE%D1%80%D1%86%D0%B5%D0%BB%D1%8F%D0%BD%D0%B0_2016.jpg |
