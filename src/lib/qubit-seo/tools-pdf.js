// Page text of the PDF converters and locks.
const T = `
pdf-to-word: PDF to Word converter: a DOCX you can edit | Add your PDF. | Choose text you can edit, or pages that look exactly the same. | Press Convert to Word and save the file.
= A PDF stores letters at fixed places on a page. This tool reads them, joins the lines into paragraphs, finds headings, lists and tables, and writes a Word file you can edit.
Will the Word file look the same as the PDF? The words, headings and tables come across, but fonts, colours and columns can shift. Choose "Pages as pictures" when the look matters more than editing.
Why is the Word file empty? The PDF is probably a scan, which is a picture of text. There are no letters in it to copy.
Does it open in Google Docs? Yes. The file is a normal .docx, so Word, Google Docs, LibreOffice and Pages all open it.
pdf-to-excel: PDF to Excel converter: get the tables out | Add your PDF. | Choose one sheet per page or all rows on one sheet. | Press Convert to Excel, check the rows and save the file.
= The tool looks at where each word stands on the page. Words under each other become a column and words next to each other become a row, and numbers become real numbers you can add up.
Can I turn a bank statement into Excel? Yes, if you can select its text in a PDF viewer. Check the totals against the PDF before you rely on them.
Why are some columns joined? The gap between them is very small in the PDF. Split them in Excel with Data, Text to Columns.
Can I get a CSV file instead? Yes. Choose CSV and you get one file with all the rows.
pdf-to-powerpoint: PDF to PowerPoint converter: pages to slides | Add your PDF. | Choose slides that look like the pages, or slides with text you can edit. | Press Convert to PowerPoint and save the file.
= Every page becomes one slide. "Same look" places a sharp picture of the page on each slide, and "Text to edit" turns the headings and lines into normal slide text.
Can I edit the slides? With "Text to edit", yes. With "Same look" you can add text and shapes on top, but not change the words in the picture.
How many pages can it take? Up to 300. A long PDF with pictures makes a large file, so split it first if you need only a part.
html-to-pdf: HTML to PDF converter: file or code to PDF | Add an HTML file or paste the code. | Look at the preview and choose the paper. | Press Save as PDF and pick "Save as PDF" in the print window.
= Your browser draws the page, then prints it into a PDF. The text stays sharp, and it can be selected and searched.
Can I turn a web address into a PDF? Open the page in your browser and press Ctrl+P, or Cmd+P on a Mac, then choose Save as PDF. Most sites do not let other sites load their pages.
Why are the background colours missing? Browsers leave them out to save ink. Turn on "Background graphics" in the print window.
protect-pdf: Protect PDF: put a password on a PDF | Add your PDF. | Type a password twice. | Press Protect PDF and save the locked file.
= The file is locked with AES-256, the strongest kind a PDF can use. Every PDF reader made in the last ten years or so asks for the password before it shows a page.
What if I forget the password? Nobody can get it back, and we do not have it. Keep the original file or write the password down somewhere safe.
What makes a good password? Length. Four random words are stronger than eight mixed characters, and easier to type.
How should I send the password? Not in the same e-mail as the file. Use a message or a call.
unlock-pdf: Unlock PDF: remove a password you know | Add the locked PDF. | Type its password. | Press Unlock PDF and save the copy without a password.
= You need the password once. The tool opens the PDF with it, draws every page and saves them in a new PDF that opens without a password.
Can it open a PDF when I do not know the password? No. It does not guess or break passwords. Ask the person who sent you the file.
Can I still select the text? No. The pages in the new file are sharp pictures. To keep the text, open the PDF in your browser with the password and print it to PDF, if the file allows printing.
sign-pdf: Sign PDF: add your signature to a PDF | Add your PDF. | Choose Signature and draw your name with a finger, pen or mouse. | Put it in place on the page and save the PDF.
= You draw your name once and place it anywhere on the page. You can add the date, initials or a tick in the same way, then save the signed PDF.
Is a drawn signature legal? For many everyday papers, yes, in most countries. Some papers, such as wills and property deeds, need more. Ask the person who wants it signed.
Is this a digital certificate? No. It is a picture of your signature. A certificate signature proves who signed and shows later changes, and needs a paid certificate.
repair-pdf: Repair PDF: fix a file that will not open | Add the damaged PDF. | Press Repair PDF. | Save the new file and check its pages.
= A PDF holds a list of where each part is. When a download stops early or a disk fails, that list is wrong and readers give up. This tool reads the parts one by one and writes a new list.
Can every PDF be repaired? No. If parts of the file are missing, those pages are gone. Try to download or copy the file again first.
Why are the pages pictures now? When the parts cannot be put back together, the tool draws every page it can still read and saves those.
`;
export const PDF_MORE_SEO = {};
let now = null;
for (const l of T.trim().split("\n")) {
  const m = /^([a-z-]+): (.*)$/.exec(l);
  if (m) { const [title, ...steps] = m[2].split(" | "); now = PDF_MORE_SEO[m[1]] = { title, steps, faq: [] }; }
  else if (l.startsWith("= ")) now.answer = l.slice(2);
  else { const q = l.indexOf("? ") + 1; now.faq.push([l.slice(0, q), l.slice(q + 1)]); }
}
