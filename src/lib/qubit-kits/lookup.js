// Things people look up: file types, characters, commands and the shapes of paper and screens.
import { rows } from "./make.js";

// extension | what it is | which programs open it | kind | is it safe to open?
export const FILE_TYPES = rows(`
pdf|Portable Document Format, a page that looks the same everywhere|Any browser, Acrobat, Preview|Document|Safe to view, but it can hold scripts: open from senders you trust
docx|A Word document, really a ZIP of XML files|Word, Google Docs, LibreOffice, Pages|Document|Macros only run in .docm, not .docx
doc|The old Word format, from before 2007|Word, LibreOffice|Document|Can carry macros: be careful with unexpected ones
xlsx|An Excel workbook, a ZIP of XML inside|Excel, Google Sheets, LibreOffice|Spreadsheet|Formulas can call outside data: check the links
xls|The old Excel format|Excel, LibreOffice|Spreadsheet|Can carry macros
pptx|A PowerPoint presentation|PowerPoint, Google Slides, Keynote|Presentation|
csv|Comma separated values, plain text in rows|Any spreadsheet or text editor|Spreadsheet|A cell starting with = can run in a spreadsheet
txt|Plain text with no formatting|Any text editor|Text|Safe
rtf|Rich Text Format, text with basic styling|Word, WordPad, TextEdit|Document|
odt|An OpenDocument text file|LibreOffice, Word, Google Docs|Document|
epub|An ebook, a ZIP of HTML inside|Calibre, Apple Books, most e-readers|Ebook|
mobi|An older Kindle ebook|Kindle, Calibre|Ebook|
azw3|A Kindle ebook|Kindle, Calibre|Ebook|
jpg|A photograph compressed with some loss of detail|Everything|Image|Safe
jpeg|The same as .jpg, just spelled out|Everything|Image|Safe
png|A picture that can have see-through parts, with nothing lost|Everything|Image|Safe
gif|A short looping animation, 256 colours|Everything|Image|Safe
webp|A newer picture format, smaller than JPG or PNG|Modern browsers, most editors|Image|
avif|A very small modern picture format|Modern browsers, newer editors|Image|
svg|A drawing described by shapes, so it never pixelates|Browsers, Illustrator, Inkscape|Image|Can hold scripts: do not open an untrusted one in a browser
bmp|An uncompressed Windows picture|Paint, most viewers|Image|
tiff|A large picture used in printing and scanning|Photoshop, GIMP, print software|Image|
heic|The picture format iPhones use|Photos, Windows 11, recent editors|Image|
raw|An unprocessed camera picture|Lightroom, Capture One, the camera maker's app|Image|
psd|A layered Photoshop file|Photoshop, GIMP, Affinity Photo|Design|
ai|An Illustrator drawing|Illustrator, Inkscape (partly)|Design|
eps|An old PostScript drawing|Illustrator, Inkscape, print software|Design|
indd|An InDesign layout|InDesign only|Design|
xd|An Adobe XD design|Adobe XD|Design|
fig|A Figma design|Figma|Design|
sketch|A Sketch design|Sketch, on Mac|Design|
mp3|Compressed music, playable everywhere|Everything|Audio|Safe
wav|Uncompressed sound, large files|Everything|Audio|Safe
flac|Compressed sound with nothing lost|VLC, foobar2000, most players|Audio|
aac|Compressed sound, used by Apple and in video|Everything modern|Audio|
m4a|An AAC file in an MP4 wrapper|Everything modern|Audio|
ogg|An open compressed sound format|VLC, Firefox, games|Audio|
opus|A very efficient voice and music format|WhatsApp, Discord, modern browsers|Audio|
wma|An old Windows audio format|Windows Media Player, VLC|Audio|
mid|Musical notes and timing, not sound itself|Music software, keyboards|Audio|
mp4|The usual video file|Everything|Video|Safe
mkv|A container that can hold almost any video|VLC, modern players|Video|
mov|Apple's video format|QuickTime, most players|Video|
avi|An old Windows video container|VLC, most players|Video|
webm|An open video format for the web|Browsers, VLC|Video|
flv|An old Flash video|VLC only, really|Video|
wmv|An old Windows video|Windows Media Player, VLC|Video|
m3u8|A playlist pointing at video pieces, used for streaming|VLC, browsers, players|Video|
srt|Subtitles with times, in plain text|Every player|Subtitle|Safe
vtt|Web subtitles, used by browsers|Browsers, players|Subtitle|Safe
ass|Subtitles with styling and positions|VLC, MPV, Aegisub|Subtitle|
zip|A folder of files squeezed into one|Everything|Archive|Check what is inside before running anything
rar|A compressed archive, needs its own program|WinRAR, 7-Zip, Keka|Archive|As for ZIP
7z|A very well compressed archive|7-Zip, Keka, PeaZip|Archive|As for ZIP
tar|Files joined without compression, from Unix|7-Zip, tar, Keka|Archive|
gz|A single file compressed with gzip|7-Zip, gzip, Keka|Archive|
tgz|A tar archive compressed with gzip|7-Zip, tar, Keka|Archive|
iso|A copy of a whole disc|Mount it, or 7-Zip|Archive|
dmg|A Mac disk image|macOS|Archive|Only open ones from the software's own site
exe|A Windows program|Windows|Program|Only run ones you trust: this is how most malware arrives
msi|A Windows installer|Windows|Program|As for .exe
apk|An Android app|Android|Program|Only install from a source you trust
app|A Mac application|macOS|Program|As for .exe
deb|A Debian or Ubuntu package|apt, dpkg|Program|
rpm|A Red Hat or Fedora package|dnf, rpm|Program|
bat|A list of Windows commands|Windows|Script|Read it in a text editor before running it
cmd|A list of Windows commands|Windows|Script|As for .bat
ps1|A PowerShell script|PowerShell|Script|As for .bat
sh|A shell script for Linux or Mac|bash, zsh|Script|Read it first
vbs|A Visual Basic script|Windows|Script|Rarely legitimate in an email
js|JavaScript, for web pages or Node|Browsers, Node, any editor|Code|A .js sent by email can run as a program on Windows
ts|TypeScript, JavaScript with types|Editors, the TypeScript compiler|Code|
py|A Python program|Python, any editor|Code|Read it before running it
java|Java source code|Any editor, the Java compiler|Code|
c|C source code|Any editor, a C compiler|Code|
cpp|C++ source code|Any editor, a C++ compiler|Code|
cs|C# source code|Visual Studio, any editor|Code|
go|Go source code|Any editor, the Go toolchain|Code|
rs|Rust source code|Any editor, cargo|Code|
php|PHP source code, usually for a website|Any editor, a PHP server|Code|
rb|Ruby source code|Any editor, ruby|Code|
swift|Swift source code|Xcode, any editor|Code|
kt|Kotlin source code|Android Studio, any editor|Code|
sql|Database commands in plain text|Any database tool or editor|Code|Read it: a script can delete tables
html|A web page, written as tags a browser understands|Any browser or editor|Web|
css|How a web page looks|Any browser or editor|Web|
json|Data written as text, used by nearly every program|Any editor, browsers|Data|Safe
xml|Data written with tags|Any editor, browsers|Data|
yaml|Settings written to be easy to read|Any editor|Data|
yml|The same as .yaml|Any editor|Data|
toml|Settings, used by Rust and Python tools|Any editor|Data|
ini|Old-style Windows settings|Any text editor|Data|
env|Settings and secrets for a program|Any text editor|Data|Never share one: it usually holds passwords and keys
log|A record of what a program did|Any text editor|Data|
db|A database file, often SQLite|DB Browser for SQLite, any SQLite tool|Data|
sqlite|A SQLite database|DB Browser for SQLite|Data|
bak|A backup copy made by a program|Whatever made it|Data|
tmp|A temporary file|The program that made it|Data|Usually safe to delete when the program is closed
dat|Data in whatever shape its program chose|Only the program that made it|Data|
bin|Raw bytes, often firmware or a disc image|Depends entirely on what it is|Data|
dll|A piece of shared Windows code|Windows loads it; you do not open it|System|Never download one to "fix" an error
sys|A Windows system or driver file|Windows|System|
reg|Windows registry changes|Windows|System|Running one changes your settings: read it first
lnk|A Windows shortcut|Windows|System|Can point at a harmful command: check its target
torrent|A pointer to files other people are sharing|qBittorrent, Transmission|Other|
ics|A calendar event or a whole calendar|Outlook, Google Calendar, Apple Calendar|Other|
vcf|A contact card|Phones, Outlook, Contacts|Other|
dxf|A CAD drawing, written as plain text|AutoCAD, LibreCAD, Fusion|CAD|
dwg|A CAD drawing in AutoCAD's own closed format|AutoCAD, and converters|CAD|
stl|A 3D shape made of triangles, for printing|Cura, PrusaSlicer, Blender|3D|
obj|A 3D model with its surfaces|Blender, most 3D software|3D|
fbx|A 3D model with animation|Blender, Unity, Unreal|3D|
gltf|A 3D model made for the web|Browsers, Blender, three.js|3D|
glb|A gltf model packed into one file|Browsers, Blender|3D|
step|An engineering 3D model that keeps its exact shapes|Fusion, SolidWorks, FreeCAD|3D|
3mf|A 3D print file that carries its settings|PrusaSlicer, Bambu Studio, Cura|3D|
gcode|Instructions telling a printer or router where to move|Any slicer, a text editor|3D|
ttf|A TrueType font, the usual kind|Every operating system|Font|
otf|An OpenType font, with more typographic features|Every operating system|Font|
woff2|A font squeezed for the web|Browsers|Font|
ipynb|A Jupyter notebook: code, text and results|Jupyter, VS Code, Colab|Code|
md|Markdown, text with simple formatting|Any editor, GitHub|Text|Safe
rproj|An RStudio project|RStudio|Other|
sav|A saved game, or SPSS data|The game, or SPSS|Other|
crdownload|A part-finished Chrome download|Nothing: let Chrome finish it|Other|
part|A part-finished download|Nothing: let the downloader finish|Other|
abw|An AbiWord document|AbiWord, LibreOffice|Document|Convert it with LibreOffice; browsers cannot read it
zabw|A compressed AbiWord document|AbiWord|Document|As for .abw
djvu|A scanned document, smaller than PDF for text pages|DjVuLibre, some readers|Document|Convert to PDF with a desktop tool
hwp|A Hangul Word Processor document, used in Korea|Hancom Office, LibreOffice (partly)|Document|Needs Hancom or LibreOffice
hwpx|The newer Hangul format, a ZIP of XML|Hancom Office|Document|As for .hwp
lwp|A Lotus Word Pro document|LibreOffice (partly)|Document|An old format; convert with LibreOffice
sdw|A StarOffice Writer document|LibreOffice|Document|The ancestor of .odt
wpd|A WordPerfect document|WordPerfect, LibreOffice|Document|LibreOffice opens most of them
wps|A Microsoft Works document|Word (older versions), LibreOffice|Document|Convert with LibreOffice
pages|An Apple Pages document, a ZIP inside|Pages, iCloud in a browser|Document|Export to Word or PDF from Pages
dot|An old Word template|Word, LibreOffice|Document|Save as .dotx for the newer format
dotx|A Word template|Word, LibreOffice|Document|Open it to start a new document from it
docm|A Word document that can hold macros|Word|Document|Macros can run code: only open ones you trust
rst|reStructuredText, plain text with simple markup|Any editor, Sphinx|Text|Safe
tex|A LaTeX document|TeXstudio, Overleaf|Text|Compiled to PDF by a TeX system
odp|An OpenDocument presentation|LibreOffice Impress, PowerPoint|Presentation|
ods|An OpenDocument spreadsheet|LibreOffice Calc, Excel|Spreadsheet|
odg|An OpenDocument drawing|LibreOffice Draw|Design|
key|An Apple Keynote presentation|Keynote, iCloud in a browser|Presentation|Export to PowerPoint or PDF from Keynote
numbers|An Apple Numbers spreadsheet|Numbers, iCloud in a browser|Spreadsheet|Export to Excel or CSV from Numbers
pps|An old PowerPoint slideshow that opens playing|PowerPoint, LibreOffice|Presentation|
ppsx|A PowerPoint slideshow that opens playing|PowerPoint, LibreOffice|Presentation|
potx|A PowerPoint template|PowerPoint|Presentation|
xlsm|An Excel workbook that can hold macros|Excel|Spreadsheet|Macros can run code: only open ones you trust
xltx|An Excel template|Excel, LibreOffice|Spreadsheet|
tsv|Tab separated values, plain text in rows|Any spreadsheet or text editor|Spreadsheet|Safe
fb2|A FictionBook ebook, written as XML|Calibre, FBReader|Ebook|
lit|An old Microsoft Reader ebook|Calibre (with a plugin)|Ebook|
pdb|A Palm database, sometimes an ebook|Calibre|Ebook|
lrf|An old Sony Reader ebook|Calibre|Ebook|
cbz|A comic book: pictures in a ZIP|Any comic reader, or rename to .zip|Ebook|Safe; it is a ZIP
cbr|A comic book: pictures in a RAR|Any comic reader|Ebook|As for .cbz
bz2|A single file compressed with bzip2|7-Zip, tar, Keka|Archive|
xz|A single file compressed with xz|7-Zip, tar, Keka|Archive|
zst|A file compressed with Zstandard|7-Zip (newer), zstd|Archive|
lz4|A file compressed with LZ4, built for speed|lz4, some archivers|Archive|
cab|A Windows cabinet archive|7-Zip, Windows|Archive|
arj|An old DOS archive|7-Zip|Archive|
lha|An old Japanese archive, also .lzh|7-Zip, Keka|Archive|
wim|A Windows imaging archive|7-Zip, Windows DISM|Archive|
vhd|A virtual hard disk|7-Zip, Windows, virtual machines|Archive|
squashfs|A read-only Linux filesystem image|7-Zip, unsquashfs|Archive|
emf|A Windows metafile drawing|Office, Inkscape|Design|
wmf|An older Windows metafile drawing|Office, Inkscape|Design|
cdr|A CorelDRAW drawing|CorelDRAW, Inkscape (partly)|Design|
afdesign|An Affinity Designer file|Affinity Designer|Design|
afphoto|An Affinity Photo file|Affinity Photo|Design|
psb|A very large Photoshop file|Photoshop, Affinity Photo|Design|Read here, the same as .psd
dds|A texture for games, with mipmaps|GIMP, Paint.NET, game tools|Image|
tga|An old uncompressed picture format|GIMP, Photoshop, game tools|Image|
exr|A high dynamic range picture, used in film|Photoshop, Nuke, Blender|Image|
hdr|A high dynamic range picture|Photoshop, Blender|Image|
jfif|A JPEG with a different ending|Everything|Image|The same as .jpg
jp2|A JPEG 2000 picture|Preview on Mac, GIMP|Image|Little browser support
ico|A Windows icon, often several sizes in one|Browsers, icon editors|Image|
cur|A Windows cursor|Windows, icon editors|Image|
woff|A font squeezed for the web|Browsers|Font|
eot|An old Internet Explorer web font|Internet Explorer only|Font|No longer needed
pfb|A PostScript Type 1 font|Old print software|Font|Superseded by OpenType
fon|An old Windows bitmap font|Windows|Font|
dwt|An AutoCAD drawing template|AutoCAD|CAD|
dxb|A binary DXF drawing|AutoCAD|CAD|Save as ASCII DXF to open it here
iges|An engineering 3D model, also .igs|Fusion, SolidWorks, FreeCAD|3D|
sat|An ACIS solid model|Most CAD software|3D|
skp|A SketchUp model|SketchUp|3D|
blend|A Blender file|Blender|3D|
ply|A 3D scan or point cloud|MeshLab, Blender|3D|
amf|An additive manufacturing file, XML inside|Slicers, CAD|3D|
`).map(([ext, what, opens, kind, safety]) => ({ ext, what, opens, kind, safety }));

// A character people search for. character | name | HTML entity | what it is for
export const CHARACTERS = rows(`
©|Copyright sign|&copy;|Marks who owns a work
®|Registered trade mark|&reg;|A mark registered with an office
™|Trade mark|&trade;|A mark in use, registered or not
℠|Service mark|&#8480;|A mark for a service rather than goods
€|Euro sign|&euro;|The currency of the eurozone
£|Pound sign|&pound;|British pounds
¥|Yen sign|&yen;|Japanese yen and Chinese yuan
₹|Indian rupee sign|&#8377;|Indian rupees, in use since 2010
¢|Cent sign|&cent;|A hundredth of a dollar
₽|Russian ruble sign|&#8381;|
₩|Won sign|&#8361;|Korean won
₺|Turkish lira sign|&#8378;|
₱|Peso sign|&#8369;|Philippine pesos
฿|Baht sign|&#3647;|Thai baht
¤|Currency sign|&curren;|A stand-in for any currency
°|Degree sign|&deg;|Temperature and angles
±|Plus-minus sign|&plusmn;|A range either side of a number
×|Multiplication sign|&times;|Proper multiplication, not the letter x
÷|Division sign|&divide;|
≈|Almost equal to|&asymp;|About the same
≠|Not equal to|&ne;|
≤|Less than or equal to|&le;|
≥|Greater than or equal to|&ge;|
∞|Infinity|&infin;|
√|Square root|&radic;|
∑|Sum|&sum;|Adding a series up
∏|Product|&prod;|Multiplying a series
∫|Integral|&int;|
∂|Partial differential|&part;|
π|Pi|&pi;|3.14159…
µ|Micro sign|&micro;|A millionth
Ω|Ohm sign|&Omega;|Electrical resistance
Å|Angstrom|&Aring;|A ten-billionth of a metre
‰|Per mille|&permil;|Parts per thousand
′|Prime|&prime;|Feet, or minutes of arc
″|Double prime|&Prime;|Inches, or seconds of arc
—|Em dash|&mdash;|A break in a sentence
–|En dash|&ndash;|A range, as in 10–20
‐|Hyphen|&#8208;|Joining words
…|Ellipsis|&hellip;|Words left out
•|Bullet|&bull;|A list marker
·|Middle dot|&middot;|A separator
†|Dagger|&dagger;|A footnote
‡|Double dagger|&Dagger;|A second footnote
§|Section sign|&sect;|A part of a law or document
¶|Pilcrow|&para;|A paragraph mark
«|Left guillemet|&laquo;|Quotation marks in French and Russian
»|Right guillemet|&raquo;|
“|Left double quote|&ldquo;|A proper opening quote
”|Right double quote|&rdquo;|A proper closing quote
‘|Left single quote|&lsquo;|
’|Right single quote|&rsquo;|Also the proper apostrophe
¡|Inverted exclamation|&iexcl;|Opens a Spanish exclamation
¿|Inverted question mark|&iquest;|Opens a Spanish question
←|Left arrow|&larr;|
→|Right arrow|&rarr;|
↑|Up arrow|&uarr;|
↓|Down arrow|&darr;|
↔|Left right arrow|&harr;|
⇒|Double right arrow|&rArr;|Implies, in logic
★|Black star|&#9733;|A rating
☆|White star|&#9734;|An empty rating
♥|Heart|&hearts;|
♦|Diamond|&diams;|
♣|Club|&clubs;|
♠|Spade|&spades;|
♪|Eighth note|&#9834;|Music
♫|Beamed notes|&#9835;|
☀|Sun|&#9728;|
☁|Cloud|&#9729;|
☂|Umbrella|&#9730;|
☃|Snowman|&#9731;|
✓|Check mark|&#10003;|Done
✔|Heavy check mark|&#10004;|
✗|Ballot X|&#10007;|Not done
✘|Heavy ballot X|&#10008;|
✎|Pencil|&#9998;|
✉|Envelope|&#9993;|
☎|Telephone|&#9742;|
⌘|Command key|&#8984;|The Mac command key
⌥|Option key|&#8997;|The Mac option key
⇧|Shift key|&#8679;|
⌫|Delete key|&#9003;|
␣|Space|&#9251;|Shows where a space is
¬|Not sign|&not;|Logical not
¦|Broken bar|&brvbar;|
ß|Sharp s|&szlig;|German double s
æ|Ash|&aelig;|
ø|O with stroke|&oslash;|Danish and Norwegian
å|A with ring|&aring;|Swedish, Danish and Norwegian
ñ|N with tilde|&ntilde;|Spanish
ç|C with cedilla|&ccedil;|French, Portuguese and Turkish
ü|U with diaeresis|&uuml;|German and Turkish
é|E with acute|&eacute;|French
è|E with grave|&egrave;|French
ê|E with circumflex|&ecirc;|French
ά|Greek alpha with tonos|&#940;|
α|Greek alpha|&alpha;|
β|Greek beta|&beta;|
γ|Greek gamma|&gamma;|
δ|Greek delta|&delta;|
θ|Greek theta|&theta;|
λ|Greek lambda|&lambda;|Wavelength
σ|Greek sigma|&sigma;|Standard deviation
τ|Greek tau|&tau;|
φ|Greek phi|&phi;|The golden ratio
ω|Greek omega|&omega;|
Δ|Greek capital delta|&Delta;|A change in something
Σ|Greek capital sigma|&Sigma;|
Φ|Greek capital phi|&Phi;|
Ψ|Greek capital psi|&Psi;|
½|One half|&frac12;|
¼|One quarter|&frac14;|
¾|Three quarters|&frac34;|
⅓|One third|&#8531;|
⅔|Two thirds|&#8532;|
⅛|One eighth|&#8539;|
²|Superscript two|&sup2;|Squared
³|Superscript three|&sup3;|Cubed
¹|Superscript one|&sup1;|
ª|Feminine ordinal|&ordf;|Spanish and Portuguese
º|Masculine ordinal|&ordm;|
№|Numero sign|&#8470;|Number, in several languages
℃|Degree Celsius|&#8451;|
℉|Degree Fahrenheit|&#8457;|
`).map(([char, name, entity, use]) => ({ char, name, entity, use, code: char.codePointAt(0) }));

// Commands people look up. tool | command | what it does | example
export const COMMANDS = rows(`
git|git init|Start tracking a folder with git|git init
git|git clone|Copy a repository to your computer|git clone https://github.com/user/repo.git
git|git status|Show what has changed and what is staged for commit|git status
git|git add|Stage changes for the next commit|git add . or git add file.txt
git|git commit|Save the staged changes with a message|git commit -m "What changed"
git|git push|Send your commits to the remote|git push origin main
git|git pull|Fetch and merge the remote's commits|git pull origin main
git|git fetch|Fetch the remote without merging anything|git fetch origin
git|git branch|List, make or delete branches|git branch new-feature
git|git checkout|Move to another branch or commit|git checkout main
git|git switch|Move to another branch, the clearer way|git switch -c new-feature
git|git merge|Bring another branch into this one|git merge feature
git|git rebase|Replay your commits on top of another branch|git rebase main
git|git log|Show the history|git log --oneline --graph
git|git diff|Show what changed, line by line|git diff HEAD~1
git|git stash|Put changes aside for a moment|git stash then git stash pop
git|git reset|Move the branch, optionally throwing work away|git reset --soft HEAD~1
git|git revert|Undo a commit with a new commit|git revert abc1234
git|git cherry-pick|Copy one commit onto this branch|git cherry-pick abc1234
git|git tag|Mark a commit, usually to name a release|git tag -a v1.0 -m "Release"
git|git remote|Manage where the repository is hosted|git remote -v
git|git blame|Show who last changed each line|git blame file.txt
git|git bisect|Find the commit that broke something|git bisect start
git|git clean|Delete files git is not tracking|git clean -fd
git|git restore|Throw away changes in a file|git restore file.txt
linux|ls|List what is in a folder|ls -lah
linux|cd|Change to another folder|cd /var/log
linux|pwd|Print the folder you are standing in|pwd
linux|cp|Copy files or whole folders|cp -r source/ target/
linux|mv|Move a file, or rename it|mv old.txt new.txt
linux|rm|Delete files for good|rm -i file.txt
linux|mkdir|Make a new folder|mkdir -p a/b/c
linux|cat|Print a whole file to the screen|cat file.txt
linux|less|Read a file a screen at a time|less file.txt
linux|head|Show the first lines|head -n 20 file.txt
linux|tail|Show the last lines, or follow them|tail -f app.log
linux|grep|Find the lines that match a pattern|grep -rn "error" .
linux|find|Find files by name, size or age|find . -name "*.log" -mtime +7
linux|sed|Change text as it passes through|sed 's/old/new/g' file.txt
linux|awk|Pull out and work on columns|awk '{print $1}' file.txt
linux|sort|Sort lines, alphabetically or by number|sort -u names.txt
linux|uniq|Collapse repeated lines|sort file | uniq -c
linux|wc|Count the lines, words or characters|wc -l file.txt
linux|chmod|Change who may read, write or run a file|chmod 644 file.txt
linux|chown|Change who owns a file|chown user:group file.txt
linux|ps|List the running processes|ps aux
linux|top|Watch what is using the machine, live|top
linux|kill|Stop a running process|kill -9 1234
linux|df|Show how much disk space is free|df -h
linux|du|Show what is using the space|du -sh *
linux|tar|Pack or unpack an archive|tar -czf out.tar.gz folder/
linux|curl|Fetch a URL from the command line|curl -I https://example.com
linux|wget|Download a file over HTTP|wget https://example.com/file.zip
linux|ssh|Open a shell on another machine|ssh user@host
linux|scp|Copy files over ssh|scp file.txt user@host:/path
linux|rsync|Copy only what changed|rsync -av source/ target/
linux|systemctl|Start, stop and inspect services|systemctl status nginx
linux|journalctl|Read the system log|journalctl -u nginx -f
linux|crontab|Schedule jobs|crontab -e
linux|ln|Make a link that points at a file|ln -s /real/path link
linux|which|Find where a command lives|which python3
linux|history|Show the commands you have run before|history | grep ssh
linux|nohup|Keep a command running after you log out|nohup ./script.sh &
sql|SELECT|Read rows from a table|SELECT name, price FROM products
sql|WHERE|Keep only the rows that match|SELECT * FROM users WHERE age > 18
sql|ORDER BY|Sort the result|SELECT * FROM users ORDER BY created_at DESC
sql|GROUP BY|Collapse rows and count or total them|SELECT city, COUNT(*) FROM users GROUP BY city
sql|HAVING|Filter after grouping|GROUP BY city HAVING COUNT(*) > 10
sql|JOIN|Match rows in two tables|SELECT * FROM a JOIN b ON a.id = b.a_id
sql|LEFT JOIN|Keep every row on the left, matched or not|SELECT * FROM a LEFT JOIN b ON a.id = b.a_id
sql|INSERT|Add new rows to a table|INSERT INTO users (name) VALUES ('Asha')
sql|UPDATE|Change rows|UPDATE users SET active = 1 WHERE id = 3
sql|DELETE|Remove rows from a table|DELETE FROM users WHERE id = 3
sql|CREATE TABLE|Make a table|CREATE TABLE users (id INT PRIMARY KEY, name TEXT)
sql|ALTER TABLE|Change a table|ALTER TABLE users ADD COLUMN email TEXT
sql|CREATE INDEX|Make lookups faster|CREATE INDEX idx_users_email ON users (email)
sql|DISTINCT|Drop rows that repeat|SELECT DISTINCT city FROM users
sql|LIMIT|Return only a few of the rows|SELECT * FROM users LIMIT 10 OFFSET 20
sql|UNION|Stack the results of two queries|SELECT a FROM x UNION SELECT a FROM y
sql|CASE|Choose a value per row|SELECT CASE WHEN n > 0 THEN 'yes' ELSE 'no' END
sql|COALESCE|Use the first value that is not null|SELECT COALESCE(nickname, name) FROM users
sql|WITH|Name a sub-query and reuse it|WITH recent AS (SELECT ...) SELECT * FROM recent
sql|ROW_NUMBER|Number the rows within a group|ROW_NUMBER() OVER (PARTITION BY city ORDER BY age)
sql|TRANSACTION|Make several changes all or nothing|BEGIN; UPDATE ...; COMMIT;
docker|docker run|Start a container|docker run -it ubuntu bash
docker|docker ps|List the containers that are running|docker ps -a
docker|docker build|Build an image from a Dockerfile|docker build -t myapp .
docker|docker exec|Run a command inside a container|docker exec -it myapp sh
docker|docker logs|Read a container's output|docker logs -f myapp
docker|docker compose up|Start everything in a compose file|docker compose up -d
docker|docker images|List the images you hold|docker images
docker|docker rm|Remove a container you no longer need|docker rm myapp
docker|docker rmi|Remove an image you no longer need|docker rmi myapp:latest
docker|docker volume|Manage stored data|docker volume ls
docker|docker system prune|Clear out what is unused|docker system prune -a
npm|npm install|Install the dependencies, or one package|npm install express
npm|npm run|Run one of the scripts in package.json|npm run build
npm|npm init|Start a new package.json|npm init -y
npm|npm update|Update packages within their ranges|npm update
npm|npm audit|Report known weaknesses in your dependencies|npm audit fix
npm|npx|Run a package without installing it|npx create-next-app
npm|npm publish|Publish a package|npm publish --access public
npm|npm ci|Install exactly what the lock file says|npm ci
`).map(([tool, command, what, example]) => ({ tool, command, what, example }));

// Paper sizes in millimetres. name | width | height | series | what it is for
export const PAPER = rows(`
A0|841|1189|A|Posters and technical drawings
A1|594|841|A|Large posters and flip charts
A2|420|594|A|Drawings and medium posters
A3|297|420|A|Spreadsheets, drawings and small posters
A4|210|297|A|Letters, forms and printing at home
A5|148|210|A|Notebooks, flyers and small booklets
A6|105|148|A|Postcards and pocket notebooks
A7|74|105|A|Tickets and small cards
A8|52|74|A|Business cards in some countries
B0|1000|1414|B|Very large posters
B1|707|1000|B|Posters on hoardings
B2|500|707|B|Posters
B3|353|500|B|Posters and large leaflets
B4|250|353|B|Books and newspapers
B5|176|250|B|Books and journals
C4|229|324|C|An envelope that takes an unfolded A4 sheet
C5|162|229|C|An envelope for A4 folded once
C6|114|162|C|An envelope for A4 folded twice
DL|110|220|C|The usual business envelope, A4 folded in three
Letter|215.9|279.4|US|The standard US page
Legal|215.9|355.6|US|US contracts and forms
Tabloid|279.4|431.8|US|US drawings and spreadsheets
Ledger|431.8|279.4|US|Tabloid on its side
Executive|184.1|266.7|US|US letterhead
Half Letter|139.7|215.9|US|US notebooks
Index card 3x5|76.2|127|US|Recipe and note cards
Photo 4x6|101.6|152.4|Photo|The usual photo print
Photo 5x7|127|177.8|Photo|A framed print
Photo 8x10|203.2|254|Photo|A large framed print
Square 8x8|203.2|203.2|Photo|Photo books
Business card (ISO)|85|55|Card|Europe and most of Asia
Business card (US)|88.9|50.8|Card|North America
Credit card (ID-1)|85.6|53.98|Card|Bank cards and ID cards
`).map(([name, w, h, series, use]) => ({ name, w: Number(w), h: Number(h), series, use }));

// Screen resolutions. name | width | height | also called
export const RESOLUTIONS = rows(`
QVGA|320|240|An early phone screen
HVGA|480|320|The first iPhone
VGA|640|480|The old computer standard
WVGA|800|480|Early Android phones
SVGA|800|600|Projectors and old monitors
qHD (quarter Full HD)|960|540|A quarter of Full HD, used by budget phones
XGA|1024|768|Classroom projectors and old laptops
WXGA|1280|800|Older laptops
HD|1280|720|720p, the smaller HD
SXGA|1280|1024|Square-ish office monitors
HD+|1600|900|Budget laptops
UXGA|1600|1200|Old high-end monitors
WSXGA+|1680|1050|Older widescreen monitors
Full HD|1920|1080|1080p, still the most common
WUXGA|1920|1200|Workstation monitors
QWXGA|2048|1152|
QHD|2560|1440|1440p, the gaming favourite
WQXGA|2560|1600|MacBook-class laptops
UWFHD|2560|1080|An ultrawide, 21:9
QHD+|3200|1800|High-end laptops
4K UHD|3840|2160|2160p, televisions and monitors
UWQHD|3440|1440|An ultrawide, 21:9
DCI 4K|4096|2160|Cinema 4K
5K|5120|2880|Apple's 27 inch screens
Dual UHD|5120|1440|A 32:9 super ultrawide
6K|6144|3456|Reference monitors
8K UHD|7680|4320|Very large televisions
iPhone 15 Pro|1179|2556|
iPad Pro 12.9|2048|2732|
Steam Deck|1280|800|
Nintendo Switch|1280|720|Docked output is 1920 by 1080
`).map(([name, w, h, note]) => ({ name, w: Number(w), h: Number(h), note }));
