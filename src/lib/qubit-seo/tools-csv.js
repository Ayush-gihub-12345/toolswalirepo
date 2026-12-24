// Search copy for the CSV tools. Same shape as tools-docs.js.
const sepQ = ["Which separators are supported?", "Comma, semicolon, tab and pipe. Leave the separator on automatic and it is found from the first lines."];

export const CSV_SEO = {
  "csv-viewer": {
    title: "CSV viewer: open, search and sort a CSV file online",
    steps: ["Paste your CSV or open a file.", "Search any cell, or click a column name to sort.", "Scroll the table, and show more rows when you need them."],
    faq: [
      ["Can it open a large CSV?", "Yes. It shows the first rows quickly and loads more when you ask, so a big file stays smooth."],
      sepQ,
    ],
  },
  "csv-formatter": {
    title: "CSV formatter: tidy quotes, separators and line endings",
    steps: ["Paste your CSV or open a file.", "Choose the separator, quoting and line ending you want.", "Copy or download the tidy CSV."],
    faq: [
      ["What does the formatter change?", "It trims spaces, removes blank rows, and rewrites separators, quotes and line endings in one style. The values themselves stay the same."],
      ["Will values with commas break?", "No. A value that contains the separator, a quote or a line break is always kept inside quotes."],
    ],
  },
  "csv-validator": {
    title: "CSV validator: find broken rows, quotes and column counts",
    steps: ["Paste your CSV or open a file.", "Read the list of errors and warnings with row numbers.", "Fix the rows, or tidy the file with the CSV formatter."],
    faq: [
      ["What does it check?", "Rows with too few or too many values, quotes that are never closed, stray quotes, blank rows, and empty or repeated column names."],
      ["What does the row number mean?", "It counts records, so a value with a line break inside quotes counts as one row. The header is row 1."],
    ],
  },
  "csv-excel-cleaner": {
    title: "CSV and Excel cleaner: fix names, case, phones and dates",
    steps: ["Open a CSV or Excel file, or paste the rows.", "Press the columns, rows or cells to change, then choose a rule.", "Look at the old and new values, press Apply, and download CSV or Excel."],
    faq: [
      ["How do I change the case of one column in Excel?", "Open the file, press the column name, then choose UPPER CASE, lower case, Title Case, Sentence case or Proper name. The table shows every change before you apply it."],
      ["What does Make everything standard do?", "It works out what each column holds, such as names, emails, phones, dates or amounts, and offers one form for each. You can change or switch off any column first."],
      ["Can I undo a change?", "Yes. Undo and Redo step through everything you did."],
      ["Does the Excel file keep its colours and formulas?", "The cleaned sheet is saved with its values only. The other sheets go along with their values and formulas, but without cell colours."],
    ],
  },
  "csv-editor": {
    title: "CSV editor: edit cells, rows and columns online",
    steps: ["Paste your CSV, open a file, or start a blank sheet.", "Edit cells, add or delete rows and columns, sort, or find and replace.", "Copy the CSV or download it."],
    faq: [
      ["Can I undo a change?", "Yes. Undo steps back through your last changes, including deletes and sorts."],
      ["Does it keep my separator?", "Yes. It saves with the separator it found, and you can pick another before you download."],
    ],
  },
  "csv-to-json": {
    title: "CSV to JSON converter online",
    steps: ["Paste your CSV or open a file.", "Choose objects or lists, and whether numbers become numbers.", "Copy or download the JSON."],
    faq: [
      ["How is each row written?", "As one JSON object whose keys are the column names, or as a plain list of values if you choose list of lists."],
      ["Do numbers stay numbers?", "Yes, when you leave the number option on. Turn it off to keep every value as text, which keeps leading zeros."],
      sepQ,
    ],
  },
  "json-to-csv": {
    title: "JSON to CSV converter online",
    steps: ["Paste a JSON list of objects, or open a file.", "Choose the separator and whether nested objects become columns.", "Copy or download the CSV."],
    faq: [
      ["What JSON shape works?", "A list of objects, like [{\"name\": \"Asha\"}]. An object that holds one list of records also works."],
      ["What happens to nested objects?", "They are spread into columns such as address.pin. Turn that off to keep them as JSON text in one cell."],
    ],
  },
  "csv-to-xml": {
    title: "CSV to XML converter online",
    steps: ["Paste your CSV or open a file.", "Name the root and row elements.", "Copy or download the XML."],
    faq: [
      ["How are column names used?", "Each column name becomes an element name inside every row. Names that XML does not allow are cleaned up, for example spaces become underscores."],
      ["Can I change the element names?", "Yes. Set the root element and the row element in the options."],
    ],
  },
  "xml-to-csv": {
    title: "XML to CSV converter online",
    steps: ["Paste your XML or open a file.", "Choose the separator and whether nested elements become columns.", "Copy or download the CSV."],
    faq: [
      ["Which element becomes a row?", "The first repeating element, such as each person in a list of people. Its child elements become columns."],
      ["What happens to attributes?", "They become columns with an @ in front of the name, such as @id."],
    ],
  },
  "csv-to-yaml": {
    title: "CSV to YAML converter online",
    steps: ["Paste your CSV or open a file.", "Choose whether numbers and true/false are written as such.", "Copy or download the YAML."],
    faq: [
      ["What does the YAML look like?", "A list with one item per row, each item holding the column names as keys."],
      sepQ,
    ],
  },
  "yaml-to-csv": {
    title: "YAML to CSV converter online",
    steps: ["Paste a YAML list or open a file.", "Choose the separator and whether nested fields become columns.", "Copy or download the CSV."],
    faq: [
      ["What YAML shape works?", "A list where each item has fields, like a list of people with a name and a city."],
      ["What if items have different fields?", "Columns are gathered from every item, and a missing field leaves an empty cell."],
    ],
  },
  "csv-to-sql": {
    title: "CSV to SQL converter: CREATE TABLE and INSERT statements",
    steps: ["Paste your CSV and set the table name.", "Pick MySQL, PostgreSQL, SQLite or SQL Server.", "Copy or download the SQL."],
    faq: [
      ["How are column types chosen?", "From the values: whole numbers, decimals or text. A value with a leading zero, like a PIN code, stays text."],
      ["Are quotes in the text escaped?", "Yes. A single quote is doubled, and MySQL backslashes are escaped, so the statements run as written."],
      ["Can I get only the INSERT statements?", "Yes. Turn off CREATE TABLE and choose how many rows go into each INSERT."],
    ],
  },
  "sql-to-csv": {
    title: "SQL to CSV converter: turn INSERT statements into CSV",
    steps: ["Paste your SQL dump or INSERT statements.", "Pick the table if there is more than one.", "Copy or download the CSV."],
    faq: [
      ["What does it read?", "INSERT INTO ... VALUES statements, with one or many rows each. Other statements such as CREATE TABLE only supply column names."],
      ["Where do the column names come from?", "From the INSERT. If it has none, from the CREATE TABLE of the same table, otherwise they are named column1, column2 and so on."],
      ["Does it run my SQL?", "No. It only reads the text. Nothing is executed."],
    ],
  },
  "csv-duplicate-remover": {
    title: "CSV duplicate remover: delete repeated rows",
    steps: ["Paste your CSV or open a file.", "Pick the columns that decide a duplicate, or leave none for the whole row.", "Copy or download the CSV without duplicates."],
    faq: [
      ["Which copy is kept?", "The first one by default. You can keep the last one instead."],
      ["Can I compare only some columns?", "Yes. Tick the columns, such as an email address, and rows that repeat them are treated as duplicates."],
    ],
  },
  "csv-empty-row-remover": {
    title: "CSV empty row remover: delete blank rows and columns",
    steps: ["Paste your CSV or open a file.", "Choose to remove blank rows, blank columns, or both.", "Copy or download the cleaned CSV."],
    faq: [
      ["What counts as an empty row?", "A row where every value is blank or only spaces, including rows made of nothing but separators."],
      ["Can it remove empty columns too?", "Yes. Turn on the option, and any column with no value in any row is dropped."],
    ],
  },
  "csv-filter": {
    title: "CSV filter: keep or remove rows by value",
    steps: ["Paste your CSV or open a file.", "Add conditions, such as city contains Pune or age is greater than 30.", "Copy or download the matching rows."],
    faq: [
      ["Can I use several conditions?", "Yes. Match all of them, or any of them, and you can invert the result to remove the matching rows instead."],
      ["Are numbers compared as numbers?", "Yes. 9 is less than 10, and thousands separators are ignored."],
      ["Can I filter with a pattern?", "Yes. Choose matches pattern and enter a regular expression."],
    ],
  },
};
