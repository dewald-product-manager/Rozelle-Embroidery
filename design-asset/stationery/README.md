# Rozelle stationery

Everything uses the main logo, the seal, and the website's colours and fonts (Bellefair and Jost).

`quote.docx`, `quote.xlsx`, `invoice.docx`, `invoice.html`, `invoice-blank.pdf` and `tools/stationery.py` hold the bank account number. Keep them, and this folder, out of anything public.

## Business cards

- `business-card-rosa.pdf` and `business-card-theuns.pdf`: one card each.
- `business-card-both.pdf`: one shared card with both names and numbers, both emails and the website.

In each PDF, page 1 is the front and page 2 the back.

- **Size:** 90 × 50 mm trim with 3 mm bleed on every side, so each page is 96 × 56 mm. Send the printer the PDF as it is.
- **Paper:** a heavy uncoated or soft-touch card, 350 gsm or more, suits the dark front.
- **Colours:**
  - The front is a deep oxblood (`#320a15`). The back is a warm white (`#fbf8f6`) with wine text (`#961732`).
  - The PDF is in screen colour (RGB). Ask the printer to convert it to their CMYK profile and send a proof before the full run.
  - Wine and oxblood shift on different papers, so check the proof against the website.
- `business-cards-preview.png` shows both sides of all three cards, cut to size.

### Print files

- **`business-cards-print.pdf`, for a print shop:** all three cards in one file. Pages 1 and 2 are Rosa's front and back, 3 and 4 Theuns's, 5 and 6 the shared card's. Each page has crop marks outside the bleed and a label that names the card and the side. The trim and bleed are also set inside the PDF, so the printer's software knows where to cut.
- **`business-cards-a4.pdf`, to print on A4 yourself:** ten cards a sheet, in pairs of pages: Rosa's fronts, then her backs, then Theuns's, then the shared card's.
  1. Print one pair on plain paper first, at actual size (100 %, not *Fit to page*), double-sided, turning over on the long edge. Hold the sheet up to the light: the fronts and backs should line up.
  2. Print on card of 350 gsm or more, if your printer can feed it.
  3. Cut on the marks in the margins. Each card is 90 × 50 mm.

## Letterhead

The letter has the address and the date side by side, a subject line, then the letter and the sign-off with your name and number. Small gold marks in the left margin show where to fold the page for a DL envelope (105 and 210 mm) and where to punch it (148.5 mm).

- **To print blank sheets:** use `letterhead.pdf` (A4).
- **To write a letter in Word:** open `letterhead.docx`. Click each grey hint and type over it:
  - the date opens a calendar;
  - *Your name* is a list with Rosa and Theuns.

  A letter that runs onto page 2 gets a smaller logo and the page number by itself. To send it, save it as a PDF (File, then Save a copy or Export, then PDF).
- **To write a letter in the browser:** open `letterhead.html` in Chrome or Edge, click the grey hints and type over them, then press **Print or save as PDF**. In the print window, set margins to *None* and turn *Background graphics* on.

## Quote

Two templates with the same layout as the letterhead. The terms and bank details at the bottom come from the studio's invoice.

### `quote.xlsx` (Excel), which does the sums

- **Filling it in:** fill in the quote number, the dates, the client and a description, quantity and unit price on each line. The item numbers, amounts, total, deposit and balance fill in by themselves. The quote number also goes into the payment reference.
- **Lines:** there are seven, and a row holds two lines of description. For a longer one, drag the row taller.
- **Signed by:** choose Rosa or Theuns from the list.
- **Settings:** these sit beside the page and don't print.
  - **VAT rate:** leave it empty unless the business is registered for VAT. Type 15 % there, and the quote shows the subtotal, the VAT and *Total incl. VAT*.
  - **Deposit:** 50 % unless you change it.
- **Saving it:** File, then Export, then PDF. It always fits one A4 page.

### `quote.docx` (Word)

- **Filling it in:** click each grey hint and type over it. The dates open a calendar, and *Signed by* is a list.
- **Lines:** there are five. To add one, press Tab in the last cell of the last line, and the item number follows on. To remove one, right-click it and delete the row.
- **Sums:** Word doesn't add up, so type the amounts and totals yourself, or use the Excel quote.

A quote with five lines, some of them on two lines, fits one page. A longer one runs onto page 2, with the small logo and the page number at the top.

## Fonts for Word and Excel

- **Word:** the fonts travel inside `quote.docx` and `letterhead.docx`, so they look right in desktop Word even where the fonts aren't installed.
- **Excel:** Excel can't carry fonts, so install the four `.ttf` files in `fonts/` on every computer that edits or prints `quote.xlsx`. Select them, right-click, then click **Install**. Without them, Excel swaps in its own fonts and the quote loses its look.

Both fonts are under the SIL Open Font License (`fonts/OFL-*.txt`), so they are free to use, share and embed.

## Invoice

The invoice has the quote's layout: an invoice number, the date, the quote number and the client's reference at the top, the same lines, totals, terms and bank details, and the invoice number as the payment reference.

### `invoice.docx` (Word)

It works like `quote.docx`: click the grey hints and type, press Tab in the last cell for another line, and type the amounts and totals yourself.

### `invoice.html` (browser), which does the sums

Open it in Chrome or Edge.

- **Filling it in:** fill in the details and the lines. The amounts, the total, the deposit and the balance add up by themselves.
- **VAT:** tick *Add 15 % VAT* only if the business is registered for VAT. The invoice then shows the subtotal, the VAT and *Total incl. VAT*. The tick box itself doesn't print.
- **Saving it:** press **Print or save as PDF** and use the same print settings as the letterhead. Hints don't print, and once one line is filled in, the empty lines don't either.
- The browser remembers the invoice on that computer until you press **New invoice**.

`invoice-blank.pdf` is the blank invoice, as it prints.

## Email signatures

The easiest way to install one is the copy page: <https://dewald-product-manager.github.io/rozelle-signature/>.
1. Open it in Chrome or Edge on the computer you send mail from.
2. Under each name, press **Copy signature**, or **Copy reply version** for the short one.
3. Paste it into your mail program. *Where to paste it*, at the bottom of the page, has the steps for Gmail, Outlook and other programs.

`email-signature-rosa.html` and `email-signature-theuns.html` hold the same signatures as files. Each file has two signatures:
- **Full:** the seal and the name, then mobile, email and web, a *Request a quote* button and the registration number. Use it for new emails.
- **Short:** one line, for replies and forwards.

To install one from a file:
1. Open the file in Chrome.
2. Select the signature, from the name to the last line, and copy it.
3. Paste it into the signature box:
   - **Gmail:** Settings, See all settings, Signature. Choose the full one *For new emails use* and the short one *On reply/forward use*.
   - **Outlook:** Settings, Mail, Compose and reply.

### How the pictures work

The seal and the name are one picture, because email programs can't show the website's fonts. The number, email and web stay as text, so people can tap and copy them.

The pictures load from the copy page's address (`…/rozelle-signature/img/`), so they already show in every email. Keep the `rozelle-signature` repository and its GitHub Pages site in place: emails you have already sent load their pictures from there.

**To change a signature:**
1. Edit the names, numbers or emails at the top of `tools/stationery.py`.
2. Run it. It rewrites `design-asset/email-signatures/`.
3. Copy that folder's files into the `rozelle-signature` repository and push them to its `gh-pages` branch.

## Remaking the files

Names, numbers, emails, the bank details and the terms are all at the top of `tools/stationery.py`.

- **`python tools/stationery.py`** remakes the cards, the print sheets, the letterhead PDF and HTML, the invoice and the signatures.
- **`python tools/office.py`** remakes `quote.docx`, `quote.xlsx`, `invoice.docx` and `letterhead.docx`. It needs `pip install openpyxl`.
