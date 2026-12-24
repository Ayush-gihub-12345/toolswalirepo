// Search copy for the document tools (PDF, image, text, Markdown, Excel, Word, code): the page title people search
// for, three steps that match what the tool shows, and two questions about this tool. Shown on the page and in its
// structured data, so every line must stay true of the tool.
export const DOC_SEO = {
  // ─── PDF ───
  "pdf-editor": {
    title: "PDF editor: edit text, sign, draw and add pictures online",
    steps: ["Open your PDF.", "Choose a tool: edit or add text, sign, draw, highlight, or add a picture.", "Turn, move or delete pages if you need to, then download the PDF."],
    faq: [
      ["Can I change the text that is already in a PDF?", "Yes. Choose Edit text and press a line. The new words cover the old line in the nearest of three fonts: Helvetica, Times or Courier."],
      ["Can I edit a scanned PDF?", "A scan is a picture, so its words cannot be typed over. Cover them, then add your own text on top."],
      ["How do I sign a PDF?", "Choose Signature, write with a mouse, pen or finger, then drag it into place."],
      ["Does Cover remove private words?", "No. The words stay inside the file. Use the Redact PDF tool to take them out for good."],
    ],
  },
  "merge-pdf": {
    title: "Merge PDF files online: combine PDFs in any order",
    steps: ["Add the PDF files you want to join.", "Move them up or down into the order you want.", "Merge, then download the single PDF."],
    faq: [
      ["Can I change the order of the files before merging?", "Yes. Move each file up or down before you merge. The pages inside each file keep their own order."],
      ["Do bookmarks and page sizes survive?", "Each page keeps its own size and orientation, so mixed A4 and Letter pages come through as they were."],
    ],
  },
  "split-pdf": {
    title: "Split PDF online: extract pages or one file per page",
    steps: ["Open the PDF you want to split.", "Pick pages, or split into every page or every few pages.", "Download the new PDF, or several files as one zip."],
    faq: [
      ["Can I take out just a few pages?", "Yes. Choose Pick pages and type the pages or ranges you want. Only those go into the new PDF."],
      ["Does splitting lower the quality?", "No. Pages are copied as they are, without being re-drawn or compressed."],
    ],
  },
  "compress-pdf": {
    title: "Compress PDF online: make a PDF smaller to email",
    steps: ["Open the PDF that is too large.", "Choose a compression level.", "Download the smaller PDF and compare the sizes."],
    faq: [
      ["How much smaller will my PDF get?", "PDFs full of photos or scans shrink the most. A PDF that is mostly text is often small already and changes less."],
      ["Will the text still be sharp?", "Text and lines stay sharp. The saving comes mostly from the pictures inside the file."],
    ],
  },
  "rotate-pdf": {
    title: "Rotate PDF pages online: turn pages the right way up",
    steps: ["Open your PDF.", "Pick the angle, and all pages or only some.", "Save the corrected PDF."],
    faq: [
      ["Can I rotate only some pages?", "Yes. Choose Some pages and say which ones, or turn the whole document at once."],
      ["Is the rotation permanent?", "Yes. The saved PDF opens the right way up in any reader."],
    ],
  },
  "remove-pages": {
    title: "Remove pages from a PDF online: delete pages you don't need",
    steps: ["Open the PDF.", "Type the pages to delete, such as 2, 4-6.", "Save the PDF without them."],
    faq: [
      ["Does deleting pages change the rest of the PDF?", "No. The pages you keep stay exactly as they were, in the same order."],
      ["Can I remove blank pages from a scan?", "Yes. Type the numbers of the blank pages and remove them in one go."],
    ],
  },
  "number-pages": {
    title: "Add page numbers to a PDF online",
    steps: ["Open the PDF.", "Choose the style, position and size of the numbers.", "Save the numbered PDF."],
    faq: [
      ["Can I start from a number other than 1?", "Yes. Set Start at to any number, for example to carry on from another document."],
      ["Can it show \"Page 1 of 10\"?", "Yes. Choose a plain number, Page 1, or Page 1 of 10."],
    ],
  },
  "watermark-pdf": {
    title: "Watermark a PDF online: stamp text on every page",
    steps: ["Open the PDF.", "Type the watermark, such as DRAFT or CONFIDENTIAL.", "Set its size, strength, direction and colour, then save."],
    faq: [
      ["Can I make the watermark lighter?", "Yes. Lower its strength so the text behind it stays easy to read."],
      ["Is the watermark on every page?", "Yes. The same text is placed across every page of the document."],
    ],
  },
  "jpg-to-pdf": {
    title: "JPG to PDF online: turn images into one PDF",
    steps: ["Add your JPG, PNG or WebP pictures.", "Move them up or down into the order you want.", "Make the PDF and download it."],
    faq: [
      ["Can I mix JPG and PNG files?", "Yes. JPG, PNG and WebP pictures can go into the same PDF."],
      ["Does each picture get its own page?", "Yes. Every picture becomes one page, in the order you set."],
    ],
  },
  "pdf-to-jpg": {
    title: "PDF to JPG online: save every page as an image",
    steps: ["Open the PDF.", "Choose the picture quality.", "Download the pages as pictures."],
    faq: [
      ["Do I get one picture per page?", "Yes. Every page becomes its own image, numbered in page order."],
      ["Are the images sharp enough to print?", "Choose a higher quality for printing. It makes larger files with finer detail."],
    ],
  },
  // ─── Image ───
  "image-editor": {
    title: "Image editor: add text, arrows and blur, crop and resize",
    steps: ["Open a picture.", "Crop it, change its colours, or add text, arrows, drawings and other pictures.", "Choose JPG, PNG or WebP and download it."],
    faq: [
      ["Can I move something after I add it?", "Yes. Choose Select and press it, then drag it, pull a corner, or change its colour and size."],
      ["How do I hide a face or a number?", "Choose Hide a part and drag over it. It turns into large flat squares that cannot be read back."],
      ["What is the largest picture I can edit?", "Pictures are opened at up to 5,000 pixels on the longer side. Larger ones are made to fit that."],
    ],
  },
  "compress-image": {
    title: "Compress images online: smaller JPG, PNG and WebP",
    steps: ["Add one picture or many.", "Pick the quality you want.", "Download the smaller files."],
    faq: [
      ["Will the picture look different?", "At normal settings it looks the same to the eye. Lower the quality further only if you need a very small file."],
      ["Which format gives the smallest file?", "WebP is usually the smallest for photos. JPG works everywhere, and PNG suits flat graphics and screenshots."],
    ],
  },
  "resize-image": {
    title: "Resize an image online: exact pixels or percent",
    steps: ["Add the picture.", "Type the width and height, or a percentage.", "Download the resized picture."],
    faq: [
      ["Can I keep the proportions?", "Yes. Keep the aspect ratio locked and the other side follows as you type one."],
      ["Can I make a picture bigger?", "Yes, but enlarging can't add detail that isn't there, so large increases look soft."],
    ],
  },
  "convert-image": {
    title: "Convert images online: JPG, PNG and WebP",
    steps: ["Add the picture.", "Choose JPG, PNG or WebP.", "Download the converted file."],
    faq: [
      ["What happens to transparency when I convert to JPG?", "JPG has no transparency, so see-through areas are filled with a solid background."],
      ["Should I use PNG or JPG?", "JPG suits photos. PNG suits logos, screenshots and pictures with transparent parts."],
    ],
  },
  "rotate-image": {
    title: "Rotate or flip an image online",
    steps: ["Add the picture.", "Rotate in 90° steps or mirror it.", "Download the turned picture."],
    faq: [
      ["Can I mirror a selfie?", "Yes. Flip it left to right so text and faces read the right way."],
      ["Does rotating lower the quality?", "Turning in 90° steps doesn't blur the picture."],
    ],
  },
  // ─── Text ───
  "word-counter": {
    title: "Word counter: count words, characters and reading time",
    steps: ["Paste or type your text.", "Read the counts as you type.", "Trim the text until it fits your limit."],
    faq: [
      ["Does it count characters with and without spaces?", "Yes. You see both, along with sentences, paragraphs and reading time."],
      ["How is reading time worked out?", "From the number of words at an average adult reading speed."],
    ],
  },
  "case-converter": {
    title: "Case converter: UPPER, lower, Title, camelCase, snake_case",
    steps: ["Paste your text.", "Pick the case you want.", "Copy the converted text."],
    faq: [
      ["What is Title Case?", "Each main word starts with a capital letter, as in a book or article title."],
      ["Can it make variable names?", "Yes. camelCase, PascalCase, snake_case and kebab-case are there for code."],
    ],
  },
  "line-tools": {
    title: "Sort lines and remove duplicate lines online",
    steps: ["Paste your list, one item per line.", "Sort, reverse or remove duplicates.", "Copy the cleaned list."],
    faq: [
      ["Can it sort alphabetically?", "Yes, A to Z or Z to A. You can also reverse the order of the lines."],
      ["Does removing duplicates keep the first one?", "Yes. The first copy of each line stays and later repeats are removed."],
    ],
  },
  // ─── Markdown ───
  "markdown-editor": {
    title: "Online Markdown editor with live preview",
    steps: ["Write or paste Markdown on the left.", "Watch the formatted result as you type.", "Copy it or download your file."],
    faq: [
      ["Does it support tables and code blocks?", "Yes. Headings, lists, tables, links, quotes and code blocks all show in the preview."],
      ["Can I write a README with it?", "Yes. It's a quick way to check how a README will look before you commit it."],
    ],
  },
  "markdown-to-html": {
    title: "Markdown to HTML converter",
    steps: ["Paste your Markdown.", "See the clean HTML it makes.", "Copy the HTML or download it."],
    faq: [
      ["Is the HTML clean enough to paste into a site?", "Yes. You get plain tags without inline styles, ready for your own CSS."],
      ["Are tables converted too?", "Yes. Markdown tables become HTML tables."],
    ],
  },
  "html-to-markdown": {
    title: "HTML to Markdown converter",
    steps: ["Paste HTML, or text copied from a web page.", "Get Markdown back straight away.", "Copy or download the Markdown."],
    faq: [
      ["Can I paste straight from a web page?", "Yes. Copy part of a page and paste it in. Headings, links and lists become Markdown."],
      ["What happens to styling?", "Colours and fonts are dropped. Structure such as headings, emphasis, links and lists is kept."],
    ],
  },
  "markdown-to-pdf": {
    title: "Markdown to PDF converter",
    steps: ["Paste or write your Markdown.", "Check the formatted preview.", "Save it as a PDF."],
    faq: [
      ["Will code blocks and tables look right in the PDF?", "Yes. They keep their formatting, the same as in the preview."],
      ["Can I turn a README into a PDF?", "Yes. Paste the README and save it as a tidy document."],
    ],
  },
  // ─── Excel ───
  "excel-viewer": {
    title: "Excel viewer online: open XLSX, ODS and CSV files",
    steps: ["Open an Excel, ODS or CSV file.", "Switch between sheets and scroll the table.", "Search for any value."],
    faq: [
      ["Do I need Excel installed?", "No. The file opens in your browser on any computer or phone."],
      ["Can I open old .xls files?", "Yes. Both .xls and .xlsx open, as well as ODS and CSV."],
    ],
  },
  "excel-to-csv": {
    title: "Excel to CSV converter: one sheet or every sheet",
    steps: ["Open the Excel workbook.", "Pick a sheet, or all of them.", "Download the CSV files."],
    faq: [
      ["What if my workbook has several sheets?", "Save one sheet, or every sheet as its own CSV file."],
      ["Are formulas kept?", "CSV only holds values, so each cell is saved as its calculated result."],
    ],
  },
  "csv-to-excel": {
    title: "CSV to Excel converter: make an XLSX from CSV",
    steps: ["Add one or more CSV files.", "Check the preview.", "Download the Excel workbook."],
    faq: [
      ["Can several CSV files go into one workbook?", "Yes. Each CSV becomes its own sheet in the same workbook."],
      ["Does it handle semicolons and tabs?", "Yes. Comma, semicolon and tab separated files are read."],
    ],
  },
  "excel-to-json": {
    title: "Excel to JSON converter",
    steps: ["Open the Excel file.", "Pick the sheet.", "Copy or download the JSON array."],
    faq: [
      ["How are the rows turned into JSON?", "The first row gives the field names, and each row below becomes one object."],
      ["Can I use the result in an API?", "Yes. It's a plain JSON array of objects, ready to send or save."],
    ],
  },
  "json-to-excel": {
    title: "JSON to Excel converter",
    steps: ["Paste a JSON array or open a JSON file.", "Check the table preview.", "Download the Excel sheet."],
    faq: [
      ["What JSON shape works best?", "An array of objects. Each object becomes a row and each key a column."],
      ["What about nested objects?", "A nested value is written into its cell as JSON text, so nothing is lost."],
    ],
  },
  "merge-excel": {
    title: "Merge Excel files online: combine workbooks or stack rows",
    steps: ["Add the Excel or CSV files.", "Keep each file as its own sheet, or stack all rows into one sheet.", "Download the merged workbook."],
    faq: [
      ["Can I combine monthly reports into one sheet?", "Yes. Stack the rows of every file into one sheet, one after another."],
      ["Do the columns need to match?", "For stacking, the same column order works best. Keeping separate sheets works with any columns."],
    ],
  },
  "split-excel": {
    title: "Split an Excel workbook into one file per sheet",
    steps: ["Open the workbook.", "Check the list of sheets.", "Download every sheet as its own file."],
    faq: [
      ["Do I get one file per sheet?", "Yes. Each sheet is saved as its own workbook, named after the sheet."],
      ["Is the data changed?", "No. Each new file holds that sheet's cells as they were."],
    ],
  },
  // ─── Word ───
  "word-viewer": {
    title: "Word viewer online: open DOCX files without Word",
    steps: ["Open a .docx file.", "Read it in your browser.", "Scroll, search or copy the text."],
    faq: [
      ["Do I need Microsoft Word?", "No. The document opens in your browser on any device."],
      ["Will the layout look exactly like Word?", "Text, headings, lists and tables show clearly. Complex page layouts may look simpler."],
    ],
  },
  "word-to-text": {
    title: "Word to text: extract plain text from a DOCX",
    steps: ["Open the Word file.", "See its plain text.", "Copy it or save it as a .txt file."],
    faq: [
      ["What happens to formatting?", "Fonts, colours and pictures are left out. You get only the words, in order."],
      ["Is it good for pasting into a form?", "Yes. Plain text pastes cleanly anywhere."],
    ],
  },
  "word-to-html": {
    title: "Word to HTML converter: clean HTML from DOCX",
    steps: ["Open the Word file.", "Check the clean HTML.", "Copy it or download it."],
    faq: [
      ["Does the HTML include Word's extra code?", "No. You get simple headings, paragraphs, lists and tables without Word's clutter."],
      ["Can I paste it into a website editor?", "Yes. It works in most site builders and CMS editors."],
    ],
  },
  "word-to-markdown": {
    title: "Word to Markdown converter",
    steps: ["Open the Word file.", "See the Markdown with headings, lists and tables.", "Copy or download the Markdown."],
    faq: [
      ["Are Word headings kept?", "Yes. Word heading styles become Markdown headings."],
      ["Can I use the result on GitHub?", "Yes. The Markdown works in READMEs, wikis and docs sites."],
    ],
  },
  "text-to-word": {
    title: "Text to Word: make a DOCX from plain text",
    steps: ["Type or paste your text, or simple Markdown.", "Check the preview.", "Download the .docx file."],
    faq: [
      ["Can I add headings and lists?", "Yes. Simple Markdown such as # headings and - lists becomes real Word formatting."],
      ["Will it open in Word and Google Docs?", "Yes. The file is a standard .docx."],
    ],
  },
  "word-stats": {
    title: "Word document statistics: words, pages and reading time",
    steps: ["Open the Word file.", "Read the word, page and reading-time counts.", "See the words you use most."],
    faq: [
      ["How are pages counted?", "Pages are estimated from the word count at a typical page length."],
      ["Why see the most used words?", "It shows words you repeat often, which helps when editing."],
    ],
  },
  // ─── Code ───
  "code-runner": {
    title: "Run code online: JavaScript, Lua, SQL and more in your browser",
    steps: ["Pick a language.", "Write or paste your code.", "Run it and read the output."],
    faq: [
      ["Can I load extra packages?", "No. Each language runs with its standard library only."],
      ["Which languages can I run?", "JavaScript, Lua, SQL, Scheme, Prolog and WebAssembly text."],
    ],
  },
};
