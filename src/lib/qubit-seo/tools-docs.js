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
  "excel-to-markdown": {
    title: "Excel to Markdown table converter",
    steps: ["Open a spreadsheet, or press Load example.", "Choose the sheet.", "Copy the Markdown, or download the .md file."],
    faq: [
      ["Where does a Markdown table work?", "On GitHub, in many note apps and in many documentation tools."],
      ["What happens to line breaks in a cell?", "They become spaces."],
    ],
  },
  "excel-pivot-table": {
    title: "Pivot table maker: summarise an Excel sheet online",
    steps: ["Open your file, or press Load example.", "Choose the columns and settings.", "Check the result and download it as Excel or CSV."],
    faq: [
      ["Is it a live Excel pivot table?", "No. You get the worked out table as values. It does not refresh when the data changes."],
      ["Can I use DAX or a data model?", "No. Join two tables first with Excel Merge Tables, then make the pivot."],
    ],
  },
  "excel-append": {
    title: "Append Excel tables: stack files by column name",
    steps: ["Add two or more files, or press Load example.", "Columns with the same name are joined.", "Download the result."],
    faq: [
      ["What if a file has an extra column?", "It is added, and left empty for the other files."],
      ["Is it Power Query?", "It does the same job as Append in Power Query, but saves values, not a query."],
    ],
  },
  "excel-merge-tables": {
    title: "Merge two Excel tables without VLOOKUP",
    steps: ["Add two tables, or press Load example.", "Choose the column that matches in each.", "Download the joined table."],
    faq: [
      ["What if there are two matches?", "The first one in the second table is used."],
      ["Do capitals matter?", "No. Capitals and spaces at the ends are ignored."],
    ],
  },
  "excel-unpivot": {
    title: "Unpivot Excel columns into rows",
    steps: ["Open your file, or press Load example.", "Choose the columns and settings.", "Check the result and download it as Excel or CSV."],
    faq: [
      ["What does unpivot mean?", "Columns such as Jan, Feb and Mar become rows with an Attribute and a Value."],
      ["What about empty cells?", "They are left out."],
    ],
  },
  "excel-group-by": {
    title: "Group by and total in Excel online",
    steps: ["Open your file, or press Load example.", "Choose the columns and settings.", "Check the result and download it as Excel or CSV."],
    faq: [
      ["What does Count count?", "Cells in the value column that are not empty."],
      ["Can I group by two columns?", "Use the Pivot Table Maker for rows and columns."],
    ],
  },
  "excel-filter-clean": {
    title: "Filter rows and remove duplicates from Excel",
    steps: ["Open your file, or press Load example.", "Choose the columns and settings.", "Check the result and download it as Excel or CSV."],
    faq: [
      ["Is my file changed?", "No. You download a new file."],
      ["How are repeated rows found?", "Rows with the same values in the columns you keep, ignoring capitals."],
    ],
  },
  "excel-template-invoice": {
    title: "Invoice Excel template: download the .xlsx",
    steps: ["Look at the preview.", "Download it with the example, or blank.", "Open it in Excel and type over the entries."],
    faq: [
      ["Are the formulas in the file?", "Yes. Totals are worked out by Excel formulas you can change."],
      ["Can I change the colours?", "Yes. It is a normal Excel file."],
    ],
  },
  "excel-template-budget": {
    title: "Monthly Budget Excel template: download the .xlsx",
    steps: ["Look at the preview.", "Download it with the example, or blank.", "Open it in Excel and type over the entries."],
    faq: [
      ["Are the formulas in the file?", "Yes. Totals are worked out by Excel formulas you can change."],
      ["Can I change the colours?", "Yes. It is a normal Excel file."],
    ],
  },
  "excel-template-attendance": {
    title: "Attendance Sheet Excel template: download the .xlsx",
    steps: ["Look at the preview.", "Download it with the example, or blank.", "Open it in Excel and type over the entries."],
    faq: [
      ["Are the formulas in the file?", "Yes. Totals are worked out by Excel formulas you can change."],
      ["Can I change the colours?", "Yes. It is a normal Excel file."],
    ],
  },
  "excel-template-salary-slip": {
    title: "Salary Slip Excel template: download the .xlsx",
    steps: ["Look at the preview.", "Download it with the example, or blank.", "Open it in Excel and type over the entries."],
    faq: [
      ["Are the formulas in the file?", "Yes. Totals are worked out by Excel formulas you can change."],
      ["Can I change the colours?", "Yes. It is a normal Excel file."],
    ],
  },
  "excel-template-stock-list": {
    title: "Stock List Excel template: download the .xlsx",
    steps: ["Look at the preview.", "Download it with the example, or blank.", "Open it in Excel and type over the entries."],
    faq: [
      ["Are the formulas in the file?", "Yes. Totals are worked out by Excel formulas you can change."],
      ["Can I change the colours?", "Yes. It is a normal Excel file."],
    ],
  },
  "excel-template-sales-report": {
    title: "Sales Report Excel template: download the .xlsx",
    steps: ["Look at the preview.", "Download it with the example, or blank.", "Open it in Excel and type over the entries."],
    faq: [
      ["Are the formulas in the file?", "Yes. Totals are worked out by Excel formulas you can change."],
      ["Can I change the colours?", "Yes. It is a normal Excel file."],
    ],
  },
  "excel-template-todo-list": {
    title: "To-Do List Excel template: download the .xlsx",
    steps: ["Look at the preview.", "Download it with the example, or blank.", "Open it in Excel and type over the entries."],
    faq: [
      ["Are the formulas in the file?", "Yes. Totals are worked out by Excel formulas you can change."],
      ["Can I change the colours?", "Yes. It is a normal Excel file."],
    ],
  },
  "excel-fit-to-a4": {
    title: "Fit an Excel sheet to one A4 page wide for printing",
    steps: ["Open a spreadsheet, or press Load example.", "Choose portrait or landscape and the margins.", "Download the file, open it in Excel and print."],
    faq: [
      ["How do I print all columns on one page?", "Open the file here, press Fit to A4 and download it. The page setup is then saved in the file as one page wide."],
      ["Are colours and borders kept?", "Yes, for .xlsx and .xlsm files. Older .xls, .ods and CSV files are written anew and lose their formatting."],
    ],
  },
  "excel-editor": {
    title: "Excel editor online: edit XLSX without Excel",
    steps: ["Open a file, or press Load example.", "Click a cell and type. Undo steps back.", "Download the Excel or CSV file."],
    faq: [
      ["Are colours and borders kept?", "Yes, when you only type in cells of an .xlsx or .xlsm file. Adding or deleting rows or columns writes that sheet anew and loses them."],
      ["Can I type a formula?", "No. What you type is saved as text or as a number."],
    ],
  },
  "excel-data-cleaner": {
    title: "Clean up Excel data: names, phones, dates and more",
    steps: ["Open a spreadsheet, or press Load example.", "Choose columns or rows and a rule.", "Check the changes, apply and download."],
    faq: [
      ["Can I remove repeated rows?", "Yes. Choose Rows and columns, then Remove repeated rows."],
      ["Are colours kept?", "No. The cleaned sheet is saved with its values only."],
    ],
  },
  "excel-to-pdf": {
    title: "Excel to PDF converter: a sheet as a PDF table",
    steps: ["Open a spreadsheet, or press Load example.", "Choose the sheet and the text size.", "Download the PDF."],
    faq: [
      ["Does the PDF look like my Excel sheet?", "It is a plain table with the same values. Colours and fonts are not copied."],
      ["Which languages work?", "English and other Latin letters. Other scripts show as question marks."],
    ],
  },
  "excel-to-html": {
    title: "Excel to HTML table converter",
    steps: ["Open a spreadsheet, or press Load example.", "Choose the sheet.", "Download the HTML file."],
    faq: [
      ["Is the first row a heading?", "Yes. The first row becomes the table head."],
      ["Are colours kept?", "No. The table has its own simple look."],
    ],
  },
  "excel-to-xml": {
    title: "Excel to XML converter",
    steps: ["Open a spreadsheet, or press Load example.", "Choose the sheet.", "Download the XML file."],
    faq: [
      ["Where do the field names come from?", "From the first row of the sheet."],
      ["What happens to spaces in a name?", "They become underscores, because XML names cannot hold spaces."],
    ],
  },
  "excel-to-sql": {
    title: "Excel to SQL: make INSERT statements from a sheet",
    steps: ["Open a spreadsheet, or press Load example.", "Choose the sheet.", "Download the SQL file."],
    faq: [
      ["What is the table called?", "It takes the name of the sheet."],
      ["How are empty cells written?", "As NULL."],
    ],
  },
  "xls-to-xlsx": {
    title: "XLS to XLSX converter for old Excel and ODS files",
    steps: ["Open an old spreadsheet, or press Load example.", "Check the preview.", "Download the XLSX file."],
    faq: [
      ["Are formulas kept?", "Yes, along with the values and every sheet."],
      ["Are colours kept?", "No. Colours, borders and fonts are not carried over."],
    ],
  },
  "excel-case-changer": {
    title: "Change text case in Excel: upper, lower, title and proper",
    steps: ["Open an Excel or CSV file, or press Load example.", "Choose the columns, the rows and the case.", "Check the highlighted cells and download the Excel file."],
    faq: [
      ["How do I make a column UPPER CASE in Excel without a formula?", "Open the file, press the column name, choose UPPER CASE and download. No helper column is needed."],
      ["Are numbers and formulas changed?", "No. Only typed text changes. Numbers, dates, formulas and the column names stay as they are."],
      ["Are colours and fonts kept?", "Yes, for .xlsx and .xlsm files. Older .xls, .ods and CSV files have their formatting left behind."],
    ],
  },
  "split-excel": {
    title: "Split an Excel workbook into one file per sheet",
    steps: ["Open the workbook.", "Check the list of sheets.", "Download every sheet as its own file."],
    faq: [
      ["Do I get one file per sheet?", "Yes. Each sheet is saved as its own workbook, named after the sheet."],
      ["Are colours and borders kept?", "Yes, for .xlsx and .xlsm files: colours, borders, fonts, merged cells, column widths and formulas stay. Older .xls, .xlsb and .ods files lose their formatting."],
      ["What happens to a formula that reads another sheet?", "That sheet is not in the new file, so the formula is replaced by the value it last showed."],
    ],
  },
  // ─── Word ───
  "word-find-replace": {
    title: "Find and replace in a Word file online",
    steps: ["Open your file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["Does the formatting stay?", "Yes. A word split over two styles takes the style it starts in."],
      ["Are headers and footers changed?", "Yes, along with the body and footnotes."],
    ],
  },
  "word-compare": {
    title: "Compare two Word documents online",
    steps: ["Add the old file, then the new one, or press Load example.", "Press Compare.", "Read the added and removed paragraphs."],
    faq: [
      ["Is formatting compared?", "No. Only the text is compared, paragraph by paragraph."],
      ["Are my files changed?", "No."],
    ],
  },
  "word-to-pdf": {
    title: "Word to PDF converter in your browser",
    steps: ["Open your file, or press Load example.", "Look at the pages, laid out the way Word lays them out.", "Download the PDF, or let your browser write it."],
    faq: [
      ["Will it look like Word?", "Yes. The fonts, sizes, colours, spacing, tables, pictures, headers, footers and page size of the document are all used."],
      ["Which should I choose?", "Download PDF is one press and the words become a picture. Save as PDF goes through your browser's print window and keeps the words as text you can select and search."],
    ],
  },
  "markdown-to-word": {
    title: "Markdown to Word converter",
    steps: ["Paste Markdown, open a file or press Load example.", "Press Make Word file.", "Download the .docx."],
    faq: [
      ["Are tables kept?", "Yes."],
      ["What about links and images?", "Links stay as typed text and images are not included."],
    ],
  },
  "html-to-word": {
    title: "HTML to Word converter",
    steps: ["Paste HTML, open a file or press Load example.", "Press Make Word file.", "Download the .docx."],
    faq: [
      ["Is the design of the page kept?", "No. Headings, paragraphs, lists, bold, italic and tables are kept."],
      ["Are pictures kept?", "No."],
    ],
  },
  "gemstone-finder": {
    title: "Gemstone finder: which stone to wear",
    steps: ["Choose whether to ask by planet, sign, birth star or month.", "Pick yours from the list.", "Read the stone, the metal, the finger and the day, and see it drawn."],
    faq: [
      ["Is the stone drawn the real cut?", "Yes. It is a round brilliant worked out from the published proportions: 33 crown facets as 1 table, 8 star, 8 kite and 16 upper girdle, with the table 53% of the width."],
      ["How big would my stone be?", "A one carat round brilliant is about 6.5mm across. Weight follows volume, so the width follows the cube root of the weight: two carats is only about 26% wider, not twice as wide."],
    ],
  },
  "printable-calendar-maker": {
    title: "Printable calendar maker: any month, any year",
    steps: ["Pick the year and the month, or all twelve on one page.", "Choose whether the week starts on Sunday or Monday.", "Write a note on any day, then print it or save it as a PDF."],
    faq: [
      ["Which years can I make?", "Any year from 1900 to 2200. The dates are worked out from the calendar itself, so leap years and the day each month starts on are right."],
      ["Does it print on A4 or Letter?", "Both. A single month goes out as A4 landscape and the twelve-month page as A4 portrait; your print dialog can scale either to Letter."],
    ],
  },
  "gear-drawing-maker": {
    title: "Spur gear drawing maker: DXF, SVG and PNG",
    steps: ["Type the module and the number of teeth.", "Set a bore if you want one.", "Download the DXF, SVG or PNG, or print it."],
    faq: [
      ["What pressure angle does it use?", "20 degrees, the common one. The table gives the pitch, tip, root and base diameters, the circular pitch and the tooth depth."],
      ["Is the DXF ready for CAD?", "Yes. It is the outline at full size in millimetres, without dimensions, so it can go straight into CAD or CAM. Check important sizes against the current standard before making parts."],
    ],
  },
  "word-remove-pages": {
    title: "Remove pages from a Word document",
    steps: ["Open your .docx file.", "Tap the pages you want gone.", "Remove them and download the file."],
    faq: [
      ["How does it know where a page ends?", "By the breaks in the file: a page break, a paragraph set to start on a new page, or a section break. A Word file does not record where Word draws its pages."],
      ["Does the formatting stay?", "Yes. Only the pages you choose are taken out; fonts, styles, headers, footers, tables and pictures are left as they were."],
    ],
  },
  "word-merge": {
    title: "Merge Word documents online",
    steps: ["Add two or more files, or press Load example.", "Put them in order.", "Merge and download."],
    faq: [
      ["Whose headers and page setup are used?", "Those of the first file."],
      ["Are pictures kept?", "Yes. Charts from later files are left out."],
    ],
  },
  "word-case-changer": {
    title: "Change text case in a Word file",
    steps: ["Open your file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["Does the formatting stay?", "Yes. Fonts, styles, tables and pictures stay."],
      ["Can I change only part of it?", "No. The whole document is changed."],
    ],
  },
  "word-extract-images": {
    title: "Extract images from a Word document",
    steps: ["Open a .docx file, or press Load example.", "See the pictures it holds.", "Download them."],
    faq: [
      ["Is the quality reduced?", "No. You get the files as they are inside the document."],
      ["What are EMF files?", "A Windows drawing format that Word sometimes uses."],
    ],
  },
  "word-template-resume": {
    title: "Resume Word template: download the .docx",
    steps: ["Look at the preview.", "Download the Word file.", "Open it in Word and type over the entries."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal Word file."],
      ["Is the text in it real?", "It is sample text. Type your own over it."],
    ],
  },
  "word-template-cover-letter": {
    title: "Cover Letter Word template: download the .docx",
    steps: ["Look at the preview.", "Download the Word file.", "Open it in Word and type over the entries."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal Word file."],
      ["Is the text in it real?", "It is sample text. Type your own over it."],
    ],
  },
  "word-template-letter": {
    title: "Formal Letter Word template: download the .docx",
    steps: ["Look at the preview.", "Download the Word file.", "Open it in Word and type over the entries."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal Word file."],
      ["Is the text in it real?", "It is sample text. Type your own over it."],
    ],
  },
  "word-template-invoice": {
    title: "Invoice Word template: download the .docx",
    steps: ["Look at the preview.", "Download the Word file.", "Open it in Word and type over the entries."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal Word file."],
      ["Is the text in it real?", "It is sample text. Type your own over it."],
    ],
  },
  "word-template-meeting-minutes": {
    title: "Meeting Minutes Word template: download the .docx",
    steps: ["Look at the preview.", "Download the Word file.", "Open it in Word and type over the entries."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal Word file."],
      ["Is the text in it real?", "It is sample text. Type your own over it."],
    ],
  },
  "word-template-report": {
    title: "Report Word template: download the .docx",
    steps: ["Look at the preview.", "Download the Word file.", "Open it in Word and type over the entries."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal Word file."],
      ["Is the text in it real?", "It is sample text. Type your own over it."],
    ],
  },
  "powerpoint-presenter": {
    title: "Present PowerPoint full screen in your browser",
    steps: ["Open your .pptx or PDF, or press Load example.", "Press Start presentation.", "Move with the arrow keys, a click, a swipe or a clicker. Press Esc to end."],
    faq: [
      ["Will it look like PowerPoint?", "Text, pictures, tables and backgrounds keep their places and colours. Charts, SmartArt and animations are not shown. A PDF of your slides looks exactly the same."],
      ["Does a presentation clicker work?", "Yes. Its next and back buttons move between slides."],
    ],
  },
  "powerpoint-viewer": {
    title: "Open a PowerPoint file online",
    steps: ["Open your .pptx file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["Does it show the design?", "No. It shows each slide's words and pictures."],
      ["Do .ppt files work?", "No. Save them as .pptx first."],
    ],
  },
  "powerpoint-stats": {
    title: "PowerPoint word count and speaking time",
    steps: ["Open your .pptx file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["How is the time worked out?", "About 130 words a minute, at least 20 seconds a slide."],
      ["Are notes counted?", "Yes, on their own line."],
    ],
  },
  "powerpoint-find-replace": {
    title: "Find and replace in a PowerPoint file",
    steps: ["Open your .pptx file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["Does the design stay?", "Yes."],
      ["Are charts changed?", "No. Only text on slides and notes."],
    ],
  },
  "powerpoint-to-text": {
    title: "Extract text from PowerPoint",
    steps: ["Open your .pptx file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["Are speaker notes included?", "Yes."],
      ["Is text inside pictures read?", "No."],
    ],
  },
  "powerpoint-to-markdown": {
    title: "PowerPoint to Markdown converter",
    steps: ["Open your .pptx file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["What becomes a heading?", "Each slide's title."],
      ["Are pictures included?", "No."],
    ],
  },
  "powerpoint-to-pdf": {
    title: "PowerPoint to PDF in your browser",
    steps: ["Open your .pptx file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["Will it look like the slides?", "No. The pages are plain, without the slide design."],
      ["Which languages work?", "English and other Latin letters."],
    ],
  },
  "text-to-powerpoint": {
    title: "Text to PowerPoint maker",
    steps: ["Type an outline or press Load example.", "Choose the colours.", "Make and download the .pptx."],
    faq: [
      ["How do I start a new slide?", "With a # or ## heading, or ---."],
      ["What if a list is long?", "It carries on to another slide."],
    ],
  },
  "images-to-powerpoint": {
    title: "Images to PowerPoint converter",
    steps: ["Add pictures, or press Load example.", "Put them in order.", "Make and download the .pptx."],
    faq: [
      ["Are pictures stretched?", "No. They keep their shape."],
      ["Which formats work?", "PNG, JPG, WEBP and GIF. A moving GIF gives its first frame."],
    ],
  },
  "powerpoint-merge": {
    title: "Merge PowerPoint files online",
    steps: ["Add two or more files, or press Load example.", "Put them in order.", "Merge and download."],
    faq: [
      ["Whose design is used?", "The first file's."],
      ["Are pictures kept?", "Yes."],
    ],
  },
  "powerpoint-split": {
    title: "Split a PowerPoint or extract slides",
    steps: ["Open your .pptx file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["Do the slides change?", "No. They keep their design and pictures."],
      ["How do I choose slides?", "Type numbers such as 1-3, 5."],
    ],
  },
  "powerpoint-slide-organiser": {
    title: "Reorder or delete PowerPoint slides",
    steps: ["Open your file, or press Load example.", "Move or delete slides.", "Save and download."],
    faq: [
      ["Is my file changed?", "No. You download a new one."],
      ["Does the design stay?", "Yes."],
    ],
  },
  "powerpoint-extract-images": {
    title: "Extract images from PowerPoint",
    steps: ["Open a .pptx file, or press Load example.", "See the pictures it holds.", "Download them."],
    faq: [
      ["Is quality reduced?", "No."],
      ["Are videos included?", "No. Pictures only."],
    ],
  },
  "powerpoint-case-changer": {
    title: "Change text case in PowerPoint",
    steps: ["Open your .pptx file, or press Load example.", "Check the preview and choose the settings.", "Run it and download the result."],
    faq: [
      ["Does the design stay?", "Yes."],
      ["Are notes changed?", "Yes."],
    ],
  },
  "powerpoint-template-business-pitch": {
    title: "Business Pitch PowerPoint template: download the .pptx",
    steps: ["Look at the slides.", "Choose the colours and download.", "Open it in PowerPoint and type over the text."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal PowerPoint file."],
      ["Is the text real?", "It is sample text. Type your own over it."],
    ],
  },
  "powerpoint-template-project-report": {
    title: "Project Report PowerPoint template: download the .pptx",
    steps: ["Look at the slides.", "Choose the colours and download.", "Open it in PowerPoint and type over the text."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal PowerPoint file."],
      ["Is the text real?", "It is sample text. Type your own over it."],
    ],
  },
  "powerpoint-template-lesson-plan": {
    title: "Lesson Plan PowerPoint template: download the .pptx",
    steps: ["Look at the slides.", "Choose the colours and download.", "Open it in PowerPoint and type over the text."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal PowerPoint file."],
      ["Is the text real?", "It is sample text. Type your own over it."],
    ],
  },
  "powerpoint-template-portfolio": {
    title: "Portfolio PowerPoint template: download the .pptx",
    steps: ["Look at the slides.", "Choose the colours and download.", "Open it in PowerPoint and type over the text."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal PowerPoint file."],
      ["Is the text real?", "It is sample text. Type your own over it."],
    ],
  },
  "powerpoint-template-meeting-agenda": {
    title: "Meeting Agenda PowerPoint template: download the .pptx",
    steps: ["Look at the slides.", "Choose the colours and download.", "Open it in PowerPoint and type over the text."],
    faq: [
      ["Can I edit it?", "Yes. It is a normal PowerPoint file."],
      ["Is the text real?", "It is sample text. Type your own over it."],
    ],
  },
  "zip-creator": {
    title: "Create a ZIP file online",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Can I add a password?", "No. Use File Encryptor on the finished ZIP."],
      ["Which files can I add?", "Any kind."],
    ],
  },
  "zip-extractor": {
    title: "Unzip a ZIP file online",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Do RAR or 7z files work?", "No. Only ZIP based files."],
      ["What about password-protected ZIPs?", "They are not supported."],
    ],
  },
  "zip-viewer": {
    title: "See inside a ZIP file",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Which files can be previewed?", "Text and common pictures up to 5 MB."],
      ["Is the ZIP changed?", "No."],
    ],
  },
  "zip-editor": {
    title: "Edit a ZIP file",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Are the other files recompressed?", "No. They are copied as they are."],
      ["What if a new file has the same name?", "It replaces the old one."],
    ],
  },
  "zip-merge": {
    title: "Merge ZIP files",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["What about equal names?", "The later one gets (2)."],
      ["Is quality lost?", "No."],
    ],
  },
  "zip-splitter": {
    title: "Split a ZIP into smaller ZIPs",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Can each part be opened alone?", "Yes."],
      ["What if one file is bigger than the limit?", "It gets a ZIP to itself. Use File Splitter to cut a single file."],
    ],
  },
  "gzip-compress": {
    title: "Compress a file with GZIP",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["When does it help?", "Text, data and code shrink a lot. Photos and videos hardly at all."],
      ["Several files?", "Each becomes its own .gz."],
    ],
  },
  "gzip-decompress": {
    title: "Open a .gz file",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["What about .tar.gz?", "You get the .tar. TAR Extractor opens both steps at once."],
      ["Is anything lost?", "No."],
    ],
  },
  "tar-extractor": {
    title: "Extract TAR and TGZ files",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Are folders kept?", "Folder names stay in each file's name."],
      ["Are links included?", "No. Only real files."],
    ],
  },
  "file-encryptor": {
    title: "Encrypt a file with a password",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["What if I forget the password?", "The file cannot be opened. There is no recovery."],
      ["How is it opened?", "With File Decryptor and the same password."],
    ],
  },
  "file-decryptor": {
    title: "Decrypt a locked file",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Can it open other encrypted files?", "No. Only .qtenc files from File Encryptor."],
      ["Why does it say wrong password?", "The password differs, or the file was changed."],
    ],
  },
  "file-checksum": {
    title: "Check a file's SHA-256",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Why check it?", "A matching value shows the download is the same file."],
      ["Which type should I use?", "The one the publisher gives. SHA-256 is the usual choice."],
    ],
  },
  "file-splitter": {
    title: "Split a large file into parts",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Can a part be opened alone?", "No. Join the parts first."],
      ["How many parts can there be?", "Up to 999."],
    ],
  },
  "file-joiner": {
    title: "Join split file parts",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Does the order of adding matter?", "No. The numbers give the order."],
      ["What if a part is missing?", "It tells you which one."],
    ],
  },
  "duplicate-file-finder": {
    title: "Find duplicate files",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Are names compared?", "No. Only the contents."],
      ["Are my files deleted?", "No. You can download one copy of each."],
    ],
  },
  "bulk-file-rename": {
    title: "Rename many files at once",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Are my originals renamed?", "No. You download renamed copies in a ZIP."],
      ["What if two names match?", "The later one gets (2)."],
    ],
  },
  "file-type-checker": {
    title: "Identify a file's real type",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["How is it decided?", "By the first bytes of the file."],
      ["Is it a virus check?", "No."],
    ],
  },
  "file-to-base64": {
    title: "Convert a file to Base64 and back",
    steps: ["Add your files, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["How big can the file be?", "Up to 20 MB."],
      ["Do data: links work?", "Yes, the prefix is removed."],
    ],
  },
  "7z-creator": {
    title: "Create a 7z file online",
    steps: ["Add your file, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Is a 7z smaller than a ZIP?", "Often, especially for text and data."],
      ["What does the password lock?", "The contents and the file names."],
    ],
  },
  "7z-extractor": {
    title: "Open a 7z file online",
    steps: ["Add your file, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Do passwords work?", "Yes, type it before extracting."],
      ["How big can it be?", "Up to 500 MB."],
    ],
  },
  "rar-extractor": {
    title: "Open a RAR file online",
    steps: ["Add your file, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Can it make RAR files?", "No. RAR can only be made by its owner's software. Use 7z or ZIP."],
      ["Do passwords work?", "Yes, type it before extracting."],
    ],
  },
  "archive-extractor": {
    title: "Extract any archive file",
    steps: ["Add your file, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Which formats work?", "7z, RAR, ZIP, TAR, GZ, XZ, BZ2 and others 7-Zip reads."],
      ["What about .tar.gz?", "Both layers are opened."],
    ],
  },
  "archive-converter": {
    title: "Convert RAR or 7z to ZIP",
    steps: ["Add your file, or press Load example.", "Choose the settings.", "Run it and download the result."],
    faq: [
      ["Are files changed?", "No. Only the packaging changes."],
      ["Password-protected archives?", "Extract them first with the right extractor."],
    ],
  },
  "text-share": {
    title: "Send text and links between devices",
    steps: ["Open this page on both devices, on the same Wi-Fi.", "Get a code on one and type it on the other.", "Allow the connection and use it."],
    faq: [
      ["Do both need the same Wi-Fi?", "Yes."],
      ["Is an account needed?", "No."],
    ],
  },
  "local-chat": {
    title: "Chat between devices on the same Wi-Fi",
    steps: ["Open this page on both devices, on the same Wi-Fi.", "Get a code on one and type it on the other.", "Allow the connection and use it."],
    faq: [
      ["Are messages saved?", "No. They are gone when you disconnect or close the page."],
      ["Can more than two join?", "No. It joins two devices."],
    ],
  },
  "video-call": {
    title: "Call between two devices on the same Wi-Fi",
    steps: ["Open this page on both devices, on the same Wi-Fi.", "Get a code on one and type it on the other.", "Allow the connection and use it."],
    faq: [
      ["Can it be voice only?", "Yes, turn the camera off before you start."],
      ["Why is there an echo?", "Both devices are in one room. Use headphones."],
    ],
  },
  "screen-share": {
    title: "Show your screen on another device",
    steps: ["Open this page on both devices, on the same Wi-Fi.", "Get a code on one and type it on the other.", "Allow the connection and use it."],
    faq: [
      ["Can a phone share its screen?", "Most phone browsers cannot. A phone can watch."],
      ["Can the viewer control my computer?", "No. They can only watch."],
    ],
  },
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
