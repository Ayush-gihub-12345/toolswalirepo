// The automation tools drawn by CreatorTool: they write scripts and settings files from a few answers.
import { describeCron, nextRuns, parseCron } from "@/lib/qubit/automation.js";
import { repeatDates, repeatRule, repeatText, toIcs } from "@/lib/qubit/ics.js";

const stop = (m) => { throw new Error(m); };
// What people type goes into scripts, so each kind of quote is made safe for its language.
const sh = (s) => `'${String(s).replaceAll("'", `'\\''`)}'`, ps = (s) => `'${String(s).replaceAll("'", "''")}'`, py = (s) => JSON.stringify(String(s)), vb = (s) => `"${String(s).replaceAll('"', '""')}"`, js = (s) => JSON.stringify(String(s));
const yml = (s) => (/^[A-Za-z0-9_./@-]+$/.test(s) && !/^(true|false|yes|no|on|off|null|~|\d[\d.]*)$/i.test(s) ? s : JSON.stringify(String(s)));
const int = (v, name, a, b) => { const n = Number(v); if (!Number.isInteger(n) || n < a || n > b) stop(`"${name}" must be a whole number from ${a} to ${b}.`); return n; };
const must = (v, name) => String(v).trim() || stop(`Fill in "${name}".`), lines = (t) => t.split("\n").map((l) => l.trim()).filter(Boolean);
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "app";
const t = (k, l, d, x = {}) => ({ k, l, d, ...x }), pick = (k, l, o, d) => ({ k, l, t: "pick", o, ...(d ? { d } : {}) }), yes = (k, l, d = false, x = {}) => ({ k, l, t: "check", d, ...x }), long = (k, l, d, x = {}) => ({ k, l, t: "long", rows: 5, d, code: true, ...x });
const time = (v) => { const m = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(v.trim()) || stop("Write the time like 09:00 or 21:30."); return [Number(m[1]), Number(m[2]), `${m[1].padStart(2, "0")}:${m[2]}`]; };
const cronOf = (s) => { const c = parseCron(s); if (!c.fields) stop(c.error || "Write a cron expression, such as 0 9 * * 1-5."); return c; };
const DAY = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], WD = { MO: "Mon", TU: "Tue", WE: "Wed", TH: "Thu", FR: "Fri", SA: "Sat", SU: "Sun" };
const TRY = "Try it on a copy of a few files first.";

/** New names for a list of files. */
export function renameAll(names, v) {
  const seen = new Map();
  return names.map((n, i) => {
    const dot = n.lastIndexOf("."), hasExt = dot > 0; let base = hasExt ? n.slice(0, dot) : n; const ext = hasExt ? n.slice(dot) : "";
    if (v.find) base = base.split(v.find).join(v.rep); if (v.space !== "keep") base = base.trim().replace(/\s+/g, v.space === "dash" ? "-" : "_"); base = v.kase === "lower" ? base.toLowerCase() : v.kase === "upper" ? base.toUpperCase() : base;
    if (v.num) base = v.only ? String(i + Number(v.from || 1)).padStart(Number(v.pad || 3), "0") : `${base}-${String(i + Number(v.from || 1)).padStart(Number(v.pad || 3), "0")}`;
    const out = `${v.pre}${base}${v.post}${ext}`, k = out.toLowerCase(); seen.set(k, (seen.get(k) || 0) + 1); return out;
  }).map((n) => [n, seen.get(n.toLowerCase()) > 1 || !n || /[\\/:*?"<>|]/.test(n)]);
}
/** A five-field cron line as a systemd calendar line, or null when it has both a day of the month and a weekday. */
export function onCalendar(c) {
  const [m, h, d, mo, w] = c.fields, f = (x, all, name) => { const a = [...x.set].sort((p, q) => p - q); return a.length === all ? "*" : a.map(name || ((n) => String(n).padStart(2, "0"))).join(","); };
  if (!d.star && !w.star) return null; const days = f(w, 7, (n) => DAY[n][0] + DAY[n].slice(1).toLowerCase()); return `${days === "*" ? "" : `${days} `}*-${f(mo, 12)}-${f(d, 31)} ${f(h, 24)}:${f(m, 60)}:00`;
}
/** The same line for Quartz and AWS, which want a ? in one of the two day fields and count weekdays from 1. */
export function questionCron(c) { const p = c.text.split(" "), [, , d, , w] = c.fields; if (!d.star && !w.star) return null; const dow = w.star ? "?" : [...w.set].sort((a, b) => a - b).map((n) => DAY[n]).join(","); return `${p[0]} ${p[1]} ${w.star ? p[2] : "?"} ${p[3]} ${dow}`; }

const APPS = {
  mail: ["Send an email to every row of a sheet", (v) => `/** Sends one email for each row. Columns: ${v.a || "Email"}, ${v.b || "Name"}, Sent */
function sendEmails() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const [head, ...rows] = sheet.getDataRange().getValues();
  const col = (name) => { const i = head.indexOf(name); if (i < 0) throw new Error("No column called " + name); return i; };
  const mail = col(${js(v.a || "Email")}), name = col(${js(v.b || "Name")}), sent = col("Sent");
  rows.forEach((row, i) => {
    if (!row[mail] || row[sent]) return;
    if (MailApp.getRemainingDailyQuota() < 1) return;
    MailApp.sendEmail({ to: row[mail], subject: ${js(v.s || "Hello")}, body: "Hi " + row[name] + ",\\n\\n" + ${js(v.m || "Your message")} });
    sheet.getRange(i + 2, sent + 1).setValue(new Date());
  });
}`], remind: ["Email me rows whose date is today", (v) => `/** Mails you the rows whose "${v.a || "Date"}" is today. */
function remindMe() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const zone = Session.getScriptTimeZone();
  const [head, ...rows] = sheet.getDataRange().getValues();
  const at = head.indexOf(${js(v.a || "Date")});
  const day = (d) => Utilities.formatDate(new Date(d), zone, "yyyy-MM-dd");
  const due = rows.filter((r) => r[at] && day(r[at]) === day(new Date()));
  if (due.length) MailApp.sendEmail(Session.getActiveUser().getEmail(), ${js(v.s || "Due today")}, due.map((r) => r.join(" | ")).join("\\n"));
}`], form: ["Answer everyone who fills in my form", (v) => `/** Runs on every form answer. Add it as an "On form submit" trigger. */
function onFormSubmit(e) {
  const answers = e.namedValues;
  const to = (answers[${js(v.a || "Email")}] || [""])[0];
  const name = (answers[${js(v.b || "Name")}] || [""])[0];
  if (to) MailApp.sendEmail(to, ${js(v.s || "Thank you")}, "Hi " + name + ",\\n\\n" + ${js(v.m || "We have your answer.")});
}`], pdf: ["Save this sheet as a PDF in Drive", (v) => `/** Saves the open spreadsheet as a PDF next to it, with the date in its name. */
function savePdf() {
  const book = SpreadsheetApp.getActive();
  const day = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  const file = DriveApp.getFileById(book.getId());
  const folder = file.getParents().hasNext() ? file.getParents().next() : DriveApp.getRootFolder();
  folder.createFile(file.getAs("application/pdf").setName(${js(`${v.s || "Report"} `)} + day + ".pdf"));
}`], stamp: ["Write the date when a cell changes", (v) => `/** Writes the time next to a row when column ${v.a || "A"} changes. */
function onEdit(e) {
  const cell = e.range;
  const watched = ${js((v.a || "A").toUpperCase())}, stamp = ${js((v.b || "B").toUpperCase())};
  const letter = cell.getA1Notation().replace(/\\d/g, "");
  if (letter !== watched || cell.getRow() === 1) return;
  cell.getSheet().getRange(stamp + cell.getRow()).setValue(cell.isBlank() ? "" : new Date());
}`],
};
const VBA = {
  join: ["Join all sheets into one", () => `Sub JoinSheets()
    Dim ws As Worksheet, out As Worksheet, nextRow As Long, area As Range
    Set out = Worksheets.Add(Before:=Worksheets(1))
    out.Name = "All " & Format(Now, "hhmmss")
    nextRow = 1
    For Each ws In Worksheets
        If Not ws Is out And Application.WorksheetFunction.CountA(ws.Cells) > 0 Then
            Set area = ws.UsedRange
            ' The heading row is kept only once
            If nextRow > 1 Then
                If area.Rows.Count = 1 Then GoTo NextSheet
                Set area = area.Offset(1).Resize(area.Rows.Count - 1)
            End If
            area.Copy out.Cells(nextRow, 1)
            nextRow = nextRow + area.Rows.Count
        End If
NextSheet:
    Next ws
End Sub`], split: ["Split rows into a sheet for each value", (v) => `Sub SplitByColumn()
    Dim src As Worksheet, ws As Worksheet, r As Long, last As Long, key As String
    Set src = ActiveSheet
    last = src.Cells(src.Rows.Count, ${vb(v.a)}).End(xlUp).Row
    For r = 2 To last
        key = Left(Replace(Replace(CStr(src.Cells(r, ${vb(v.a)}).Value), "/", "-"), ":", "-"), 31)
        If key = "" Then key = "Empty"
        Set ws = Nothing
        On Error Resume Next
        Set ws = Worksheets(key)
        On Error GoTo 0
        If ws Is Nothing Then
            Set ws = Worksheets.Add(After:=Worksheets(Worksheets.Count))
            ws.Name = key
            src.Rows(1).Copy ws.Rows(1)
        End If
        src.Rows(r).Copy ws.Rows(ws.Cells(ws.Rows.Count, ${vb(v.a)}).End(xlUp).Row + 1)
    Next r
End Sub`], pdf: ["Save every sheet as a PDF", () => `Sub SheetsToPdf()
    Dim ws As Worksheet
    If ThisWorkbook.Path = "" Then MsgBox "Save the workbook first.": Exit Sub
    For Each ws In ThisWorkbook.Worksheets
        If ws.Visible = xlSheetVisible Then
            ws.ExportAsFixedFormat Type:=xlTypePDF, Filename:=ThisWorkbook.Path & Application.PathSeparator & ws.Name & ".pdf"
        End If
    Next ws
End Sub`], dupes: ["Mark duplicates in a column", (v) => `Sub MarkDuplicates()
    Dim seen As Object, c As Range, last As Long
    Set seen = CreateObject("Scripting.Dictionary")
    seen.CompareMode = vbTextCompare
    last = Cells(Rows.Count, ${vb(v.a)}).End(xlUp).Row
    For Each c In Range(${vb(`${v.a}2:${v.a}`)} & last)
        If Trim(CStr(c.Value)) <> "" Then
            If seen.exists(CStr(c.Value)) Then
                c.Interior.Color = RGB(255, 199, 206)
            Else
                seen.Add CStr(c.Value), 1
            End If
        End If
    Next c
End Sub`], blank: ["Delete empty rows", () => `Sub DeleteEmptyRows()
    Dim r As Long
    With ActiveSheet
        For r = .UsedRange.Row + .UsedRange.Rows.Count - 1 To 1 Step -1
            If Application.WorksheetFunction.CountA(.Rows(r)) = 0 Then .Rows(r).Delete
        Next r
    End With
End Sub`], files: ["List the files of a folder", () => `Sub ListFiles()
    Dim folder As String, name As String, r As Long
    With Application.FileDialog(msoFileDialogFolderPicker)
        If .Show <> -1 Then Exit Sub
        folder = .SelectedItems(1) & Application.PathSeparator
    End With
    Range("A1:C1").Value = Array("File", "Size in KB", "Changed")
    r = 2
    name = Dir(folder & "*.*")
    Do While name <> ""
        Cells(r, 1).Value = name
        Cells(r, 2).Value = Round(FileLen(folder & name) / 1024, 1)
        Cells(r, 3).Value = FileDateTime(folder & name)
        r = r + 1
        name = Dir()
    Loop
    Columns("A:C").AutoFit
End Sub`],
};
const PY = {
  csv: ["Join all CSV files into one", "", (v) => `import csv
from pathlib import Path

folder = Path(${py(v.a)})
out = folder / "joined.csv"
files = sorted(p for p in folder.glob("*.csv") if p != out)
heads, rows = [], []
for path in files:
    with path.open(newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            row["source"] = path.name
            heads += [k for k in row if k is not None and k not in heads]
            rows.append(row)
with out.open("w", newline="", encoding="utf-8-sig") as f:
    w = csv.DictWriter(f, fieldnames=heads, extrasaction="ignore")
    w.writeheader()
    w.writerows(rows)
print(f"{len(rows)} rows from {len(files)} files -> {out}")`], pdf: ["Join all PDFs of a folder", "pip install pypdf", (v) => `from pathlib import Path
from pypdf import PdfWriter

folder = Path(${py(v.a)})
out = folder / "joined.pdf"
w = PdfWriter()
files = sorted(p for p in folder.glob("*.pdf") if p != out)
for path in files:
    w.append(str(path))
w.write(str(out))
print(f"{len(files)} files -> {out}")`], img: ["Make all photos smaller", "pip install pillow", (v) => `from pathlib import Path
from PIL import Image, ImageOps

folder = Path(${py(v.a)})
out = folder / "small"
out.mkdir(exist_ok=True)
SIZE = 1600  # longest side in pixels
for path in folder.iterdir():
    if path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
        continue
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im)
        im.thumbnail((SIZE, SIZE))
        if path.suffix.lower() in {".jpg", ".jpeg"}:
            im.convert("RGB").save(out / path.name, quality=85, optimize=True)
        else:
            im.save(out / path.name)
        print(path.name, im.size)`], excel: ["Excel files to CSV", "pip install openpyxl", (v) => `import csv
from pathlib import Path
from openpyxl import load_workbook

folder = Path(${py(v.a)})
for path in folder.glob("*.xlsx"):
    if path.name.startswith("~$"):
        continue
    book = load_workbook(path, read_only=True, data_only=True)
    for sheet in book.worksheets:
        out = path.with_name(f"{path.stem} - {sheet.title}.csv")
        with out.open("w", newline="", encoding="utf-8-sig") as f:
            csv.writer(f).writerows(["" if c is None else c for c in row] for row in sheet.iter_rows(values_only=True))
        print(out.name)
    book.close()`], watch: ["Do something with every new file", "", (v) => `import time
from pathlib import Path

folder = Path(${py(v.a)})

def handle(path: Path) -> None:
    print("New file:", path.name)  # put your own steps here

seen = {p.name for p in folder.iterdir()}
print("Watching", folder, "- stop with Ctrl+C")
while True:
    now = {p.name for p in folder.iterdir() if p.is_file()}
    for name in sorted(now - seen):
        path, size = folder / name, -1
        while path.exists() and path.stat().st_size != size:  # wait until it is fully written
            size = path.stat().st_size
            time.sleep(1)
        if path.exists():
            handle(path)
    seen = now
    time.sleep(2)`], dupes: ["Find files that are the same", "", (v) => `import hashlib
from collections import defaultdict
from pathlib import Path

folder = Path(${py(v.a)})
by_size = defaultdict(list)
for path in folder.rglob("*"):
    if path.is_file():
        by_size[path.stat().st_size].append(path)

def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        while block := f.read(1 << 20):
            h.update(block)
    return h.hexdigest()

same = defaultdict(list)
for group in by_size.values():
    if len(group) > 1:
        for path in group:
            same[digest(path)].append(path)
for group in same.values():
    if len(group) > 1:
        print("\\nThe same:")
        for path in group:
            print("  ", path)  # nothing is deleted`],
};
const NODE = "22", PYV = "3.13";

export const AUTOMATION = {
  "cron-expression-converter": { live: true, fields: [t("c", "Cron expression", "30 9 * * 1-5", { hint: "Five fields: minute, hour, day of month, month, weekday" }), t("n", "Command or job name", "backup")], run: (v) => {
    const c = cronOf(v.c), q = questionCron(c), s = onCalendar(c), no = "This one sets a day of the month and a weekday. That system cannot say \"either of them\" in one line, so make two jobs.", runs = nextRuns(c, new Date(), 5, false);
    return [{ title: describeCron(c), list: runs.map((d) => d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })) }, { title: "Linux crontab", text: `${c.text} /usr/local/bin/${slug(v.n)}.sh >> /var/log/${slug(v.n)}.log 2>&1` }, { title: "GitHub Actions (always UTC)", text: `on:\n  schedule:\n    - cron: "${c.text}"` }, { title: "Kubernetes CronJob", text: `spec:\n  schedule: "${c.text}"\n  timeZone: "Asia/Kolkata"` }, { title: "AWS EventBridge", text: q ? `cron(${q} *)` : no }, { title: "Quartz and Spring (Quartz style)", text: q ? `0 ${q}` : no }, { title: "Spring @Scheduled", text: `@Scheduled(cron = "0 ${c.text}", zone = "Asia/Kolkata")` }, { title: "systemd timer", text: s ? `OnCalendar=${s}` : no }, { title: "Cloudflare Workers (wrangler)", text: `"triggers": { "crons": ["${c.text}"] }` }]; } },
  "repeat-rule-generator": { live: true, fields: [t("n", "Name", "Team meeting"), { k: "d", l: "First day", t: "date", d: "2027-01-04" }, t("h", "Time", "10:00", { hint: "Empty for the whole day" }), pick("f", "Repeats", [["DAILY", "Daily"], ["WEEKLY", "Weekly"], ["MONTHLY", "Monthly"], ["YEARLY", "Yearly"]], "WEEKLY"), t("e", "Every how many", "1", { t: "num" }), ...Object.entries(WD).map(([k, l]) => yes(k, l, ["MO", "WE"].includes(k), { when: (v) => v.f === "WEEKLY" })), { ...pick("m", "On", [["day", "the same day of the month"], ["last", "the last day of the month"], ["nth", "the same weekday, such as the second Tuesday"], ["lastw", "the last such weekday"]]), when: (v) => v.f === "MONTHLY" }, t("c", "How many times", "", { t: "num", opt: true }), { k: "u", l: "Or until", t: "date", d: "", opt: true }], run: (v) => {
    if (!v.d) stop("Pick the first day."); const day = new Date(`${v.d}T00:00:00Z`), wd = Object.keys(WD)[(day.getUTCDay() + 6) % 7], r = { freq: v.f, every: int(v.e || 1, "Every how many", 1, 99), days: Object.keys(WD).filter((k) => v[k]), count: v.c ? int(v.c, "How many times", 1, 999) : 0, until: v.u || "" };
    if (v.f === "MONTHLY") { if (v.m === "last") r.monthDay = -1; else if (v.m === "nth") r.nth = [Math.min(4, Math.ceil(day.getUTCDate() / 7)), wd]; else if (v.m === "lastw") r.nth = [-1, wd]; else r.monthDay = day.getUTCDate(); }
    const rule = repeatRule(r), dates = repeatDates(v.d, r, 12); if (!dates.length) stop("No date fits this rule. Check the end date."); const h = v.h.trim() ? time(v.h)[2] : "";
    return [{ title: repeatText(r), list: dates.map((d) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })) }, { title: "Rule (RRULE)", text: `RRULE:${rule}` }, { title: "Calendar file", text: toIcs([{ day: dates[0], time: h, mins: 60, title: v.n || "Event", rule }], v.n || "Event"), file: `${slug(v.n)}.ics` }, { note: "Open the .ics file to add it to Google Calendar, Outlook or your phone." }]; } },
  "reminder-schedule-generator": { live: true, fields: [t("n", "What for", "Invoice 104"), { k: "d", l: "Start day", t: "date", d: "2027-01-04" }, long("s", "Steps", "0 Send it\n3 Check that it arrived\n7 Friendly reminder\n14 Second reminder, with the invoice again\n30 Call them", { code: false, hint: "Days after the start, then what to do" }), yes("w", "Move weekends to Monday", true), t("h", "Time", "10:00")], run: (v) => {
    if (!v.d) stop("Pick a start day."); const h = v.h.trim() ? time(v.h)[2] : "", rows = lines(v.s).map((l) => { const m = /^(\d{1,4})[\s:,-]*(.+)$/.exec(l) || stop(`"${l}" needs a number of days first, such as: 7 Friendly reminder`); const d = new Date(Date.parse(`${v.d}T00:00:00Z`) + Number(m[1]) * 864e5); if (v.w) { if (d.getUTCDay() === 6) d.setUTCDate(d.getUTCDate() + 2); if (d.getUTCDay() === 0) d.setUTCDate(d.getUTCDate() + 1); } return { after: Number(m[1]), what: m[2], day: d.toISOString().slice(0, 10), d }; }); if (!rows.length) stop("Write at least one step.");
    return [{ title: v.n, table: { head: ["Day", "Date", "What"], rows: rows.map((r) => [`+${r.after}`, r.d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }), r.what]) }, file: "reminders.csv" }, { title: "For your calendar", text: toIcs(rows.map((r) => ({ day: r.day, time: h, mins: 15, title: `${v.n}: ${r.what}`, alarm: 0 })), v.n), file: "reminders.ics" }]; } },
  "bulk-rename-script-generator": { live: true, fields: [long("l", "File names", "IMG 001.JPG\nIMG 002.JPG\nHoliday Photo.jpeg", { hint: "Paste a few names to see what happens to them" }), t("find", "Find", "IMG", { opt: true }), t("rep", "Replace with", "goa", { opt: true }), t("pre", "Put in front", "", { opt: true }), t("post", "Put at the end", "", { opt: true }), pick("space", "Spaces", [["dash", "become -"], ["under", "become _"], ["keep", "stay"]]), pick("kase", "Letters", [["keep", "stay as they are"], ["lower", "small"], ["upper", "capitals"]]), yes("num", "Add a number"), yes("only", "The number replaces the name", false, { when: (v) => v.num }), t("from", "First number", "1", { t: "num", when: (v) => v.num }), t("pad", "Digits", "3", { t: "num", when: (v) => v.num }), t("g", "Which files", "*.jpg", { hint: "* for all files of the folder" })], run: (v) => {
    const list = lines(v.l), to = renameAll(list, v), bad = to.some((x) => x[1]), g = must(v.g, "Which files"), from = int(v.from || 1, "First number", 0, 99999), pad = int(v.pad || 3, "Digits", 1, 8), sp = v.space === "dash" ? "-" : "_";
    const P = [`# Run in the folder with your files. Shows the new names only. Take away -WhatIf to rename for real.`, `$i = ${from}`, `Get-ChildItem -File -Filter ${ps(g)} | Sort-Object Name | ForEach-Object {`, `  $n = $_.BaseName`, v.find && `  $n = $n.Replace(${ps(v.find)}, ${ps(v.rep)})`, v.space !== "keep" && `  $n = $n.Trim() -replace '\\s+', '${sp}'`, v.kase !== "keep" && `  $n = $n.${v.kase === "lower" ? "ToLower" : "ToUpper"}()`, v.num && `  $n = ${v.only ? "" : "$n + '-' + "}$i.ToString('D${pad}'); $i++`, `  $new = ${ps(v.pre)} + $n + ${ps(v.post)} + $_.Extension`, `  if ($new -cne $_.Name) { Rename-Item -LiteralPath $_.FullName -NewName $new -WhatIf }`, `}`];
    const B = ["#!/usr/bin/env bash", "# Run in the folder with your files. Shows the new names only. Start with: DO=1 bash rename.sh  to rename for real.", "shopt -s nullglob nocaseglob", `i=${from}`, `for f in ${g.replace(/[^\w.*?[\]{},-]/g, "\\$&")}; do`, `  [ -f "$f" ] || continue`, `  n="\${f%.*}"; e=""; [ "$n" != "$f" ] && e=".\${f##*.}"`, v.find && `  find=${sh(v.find)}; rep=${sh(v.rep)}; n="\${n//"$find"/"$rep"}"`, v.space !== "keep" && `  n="$(printf '%s' "$n" | sed -E 's/^ +| +$//g; s/[[:space:]]+/${sp}/g')"`, v.kase !== "keep" && `  n="\${n${v.kase === "lower" ? ",," : "^^"}}"`, v.num && `  n=${v.only ? "" : '"$n"-'}"$(printf '%0${pad}d' "$i")"; i=$((i+1))`, `  new=${sh(v.pre)}"$n"${sh(v.post)}"$e"`, `  [ "$f" = "$new" ] && continue`, `  if [ -e "$new" ]; then echo "Skipped, $new exists"; continue; fi`, `  echo "$f -> $new"; [ -n "$DO" ] && mv -n -- "$f" "$new"`, "done"];
    return [{ title: "What happens to your names", table: { head: ["Now", "Then"], rows: list.map((n, i) => [n, to[i][1] ? `${to[i][0]} (twice, or not allowed)` : to[i][0]]) } }, bad && { checks: [["bad", "Some new names clash", "Two files would get the same name, or a name holds a character that is not allowed. Add a number."]] }, { title: "Windows (PowerShell)", text: P.filter(Boolean).join("\n"), file: "rename.ps1" }, { title: "Mac and Linux (bash 4 or newer)", text: B.filter(Boolean).join("\n"), file: "rename.sh" }, { note: `Both scripts first only show the new names. ${TRY}` }]; } },
  "folder-organizer-script-generator": { live: true, fields: [t("p", "Folder", "C:\\Users\\Me\\Downloads"), pick("by", "Sort files by", [["type", "kind: pictures, documents, videos"], ["ext", "file ending: jpg, pdf, mp4"], ["month", "month they were changed"]]), t("d", "Leave files newer than (days)", "0", { t: "num" })], run: (v) => {
    const p = must(v.p, "Folder"), days = int(v.d || 0, "Leave files newer than", 0, 9999), K = { Pictures: "jpg jpeg png gif webp svg heic bmp tiff", Documents: "pdf doc docx odt txt rtf md ppt pptx", Sheets: "xls xlsx csv ods", Videos: "mp4 mov mkv avi webm", Music: "mp3 wav flac m4a ogg", Archives: "zip rar 7z tar gz", Programs: "exe msi dmg apk deb" };
    const where = { type: `$dir = 'Other'; foreach ($k in $kinds.Keys) { if ($kinds[$k] -contains $_.Extension.TrimStart('.').ToLower()) { $dir = $k } }`, ext: `$dir = $_.Extension.TrimStart('.').ToLower(); if (-not $dir) { $dir = 'no-ending' }`, month: `$dir = $_.LastWriteTime.ToString('yyyy-MM')` }[v.by], pwhere = { type: `name = next((k for k, v in KINDS.items() if ext in v), "Other")`, ext: `name = ext or "no-ending"`, month: `name = datetime.fromtimestamp(path.stat().st_mtime).strftime("%Y-%m")` }[v.by];
    const P = [`# Moves the files of one folder into folders of their own. Take away -WhatIf to do it for real.`, `$folder = ${ps(p)}`, v.by === "type" && `$kinds = [ordered]@{\n${Object.entries(K).map(([k, e]) => `  ${k} = ${e.split(" ").map((x) => `'${x}'`).join(", ")}`).join("\n")}\n}`, `Get-ChildItem -LiteralPath $folder -File | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-${days}) } | ForEach-Object {`, `  ${where}`, `  $to = Join-Path $folder $dir`, `  New-Item -ItemType Directory -Path $to -Force | Out-Null`, `  $file = Join-Path $to $_.Name`, `  if (Test-Path -LiteralPath $file) { $file = Join-Path $to ($_.BaseName + '-' + (Get-Date -Format 'HHmmssfff') + $_.Extension) }`, `  Move-Item -LiteralPath $_.FullName -Destination $file -WhatIf`, `}`];
    const Y = [`import shutil, time`, `from datetime import datetime`, `from pathlib import Path`, ``, `FOLDER = Path(${py(p)})`, `REALLY = False  # change to True to move the files`, v.by === "type" && `KINDS = {\n${Object.entries(K).map(([k, e]) => `    "${k}": {${e.split(" ").map((x) => `"${x}"`).join(", ")}},`).join("\n")}\n}`, ``, `for path in sorted(FOLDER.iterdir()):`, `    if not path.is_file() or path.stat().st_mtime > time.time() - ${days} * 86400:`, `        continue`, `    ext = path.suffix.lstrip(".").lower()`, `    ${pwhere}`, `    target = FOLDER / name / path.name`, `    if target.exists():`, `        target = target.with_stem(f"{target.stem}-{int(time.time() * 1000)}")`, `    print(path.name, "->", name)`, `    if REALLY:`, `        target.parent.mkdir(exist_ok=True)`, `        shutil.move(str(path), str(target))`];
    return [{ title: "Windows (PowerShell)", text: P.filter(Boolean).join("\n"), file: "tidy.ps1" }, { title: "Any computer (Python 3.9 or newer)", text: Y.filter((x) => x !== false).join("\n"), file: "tidy.py" }, { note: "Both only show what they would do until you change the marked place. Do not use them on system folders or on a folder with programs in it." }]; } },
  "backup-script-generator": { live: true, fields: [pick("os", "Computer", [["win", "Windows"], ["nix", "Mac or Linux"]]), t("a", "Folder to back up", "C:\\Users\\Me\\Documents"), t("b", "Where to", "E:\\Backup"), pick("m", "Kind", [["zip", "A new archive each time"], ["mirror", "One copy that is kept up to date"]]), t("k", "Archives to keep", "7", { t: "num", when: (v) => v.m === "zip" }), yes("x", "Leave out node_modules, caches and .git", true)], run: (v) => {
    const a = must(v.a, "Folder to back up"), b = must(v.b, "Where to"), k = int(v.k || 7, "Archives to keep", 1, 999); if (a === b) stop("The backup needs another place than the folder itself."); let code;
    if (v.os === "win") code = v.m === "zip" ? [`$ErrorActionPreference = 'Stop'`, `$from = ${ps(a)}`, `$to = ${ps(b)}`, `New-Item -ItemType Directory -Path $to -Force | Out-Null`, `$file = Join-Path $to ('backup-' + (Get-Date -Format 'yyyy-MM-dd-HHmm') + '.zip')`, v.x ? `$temp = Join-Path $env:TEMP ('bk-' + [guid]::NewGuid())\nrobocopy $from $temp /E /XD node_modules .git .cache .next __pycache__ /NFL /NDL /NJH /NJS | Out-Null\nif ($LASTEXITCODE -ge 8) { throw "Copy failed ($LASTEXITCODE)" }\nCompress-Archive -Path (Join-Path $temp '*') -DestinationPath $file\nRemove-Item -LiteralPath $temp -Recurse -Force` : `Compress-Archive -Path (Join-Path $from '*') -DestinationPath $file`, `# Keep the newest ${k}`, `Get-ChildItem -LiteralPath $to -Filter 'backup-*.zip' | Sort-Object LastWriteTime -Descending | Select-Object -Skip ${k} | Remove-Item`, `Write-Host "Saved $file"`, `exit 0`] : [`# /MIR also deletes files in the copy that are gone from the original. /L only lists: take it away to run for real.`, `$from = ${ps(a)}`, `$to = ${ps(b)}`, `robocopy $from $to /MIR /R:2 /W:5 /L${v.x ? " /XD node_modules .git .cache .next __pycache__" : ""}`, `if ($LASTEXITCODE -ge 8) { exit 1 } else { exit 0 }`];
    else { const ex = v.x ? " --exclude=node_modules --exclude=.git --exclude=.cache --exclude=.next --exclude=__pycache__" : ""; code = v.m === "zip" ? ["#!/usr/bin/env bash", "set -euo pipefail", `from=${sh(a)}`, `to=${sh(b)}`, `mkdir -p "$to"`, `file="$to/backup-$(date +%Y-%m-%d-%H%M).tar.gz"`, `tar -czf "$file"${ex} -C "$(dirname "$from")" "$(basename "$from")"`, `tar -tzf "$file" > /dev/null  # can it be read?`, `# Keep the newest ${k}`, `ls -1t "$to"/backup-*.tar.gz | tail -n +${k + 1} | while IFS= read -r old; do rm -- "$old"; done`, `echo "Saved $file"`] : ["#!/usr/bin/env bash", "set -euo pipefail", "# --delete also removes files in the copy that are gone from the original. --dry-run only lists: take it away to run for real.", `from=${sh(a)}`, `to=${sh(b)}`, `mkdir -p "$to"`, `rsync -a --delete --dry-run --itemize-changes${ex} "$from/" "$to/"`]; }
    return [{ title: v.os === "win" ? "PowerShell" : "bash", text: code.join("\n"), file: v.os === "win" ? "backup.ps1" : "backup.sh" }, { checks: [["info", "Three copies, two kinds of storage, one of them elsewhere", "A disk in the same room does not help after a fire or theft."], ["warn", "Open a backup once a month", "A backup you never tried to restore is only a hope."]] }, { note: v.os === "win" ? "To run it each night, use the Windows Task Scheduler command generator." : "To run it each night, add a line to crontab -e, such as: 0 2 * * * /home/me/backup.sh" }]; } },
  "windows-task-scheduler-command-generator": { live: true, fields: [t("n", "Task name", "Nightly backup"), t("p", "Program or script", "C:\\Scripts\\backup.ps1"), pick("f", "Runs", [["DAILY", "every day"], ["WEEKLY", "on some weekdays"], ["MONTHLY", "every month"], ["HOURLY", "every few hours"], ["ONLOGON", "when I sign in"], ["ONSTART", "when the computer starts"]]), t("h", "At", "21:30", { when: (v) => /LY$/.test(v.f) }), ...DAY.map((d, i) => yes(d, d[0] + d.slice(1).toLowerCase(), i > 0 && i < 6, { when: (v) => v.f === "WEEKLY" })), t("e", "Every how many hours", "4", { t: "num", when: (v) => v.f === "HOURLY" }), t("m", "Day of the month", "1", { t: "num", when: (v) => v.f === "MONTHLY" }), yes("a", "Run with administrator rights")], run: (v) => {
    const name = must(v.n, "Task name").replace(/["\\/:*?<>|]/g, ""), p = must(v.p, "Program or script"); if (p.includes('"')) stop("Leave the quotation marks out of the path."); const run = /\.ps1$/i.test(p) ? `powershell.exe -NoProfile -ExecutionPolicy Bypass -File \\"${p}\\"` : /\.py$/i.test(p) ? `py.exe \\"${p}\\"` : `\\"${p}\\"`, days = DAY.filter((d) => v[d]); if (v.f === "WEEKLY" && !days.length) stop("Pick at least one weekday.");
    const cmd = [`schtasks /Create /TN "${name}" /TR "${run}" /SC ${v.f}`, v.f === "WEEKLY" && `/D ${days.join(",")}`, v.f === "MONTHLY" && `/D ${int(v.m, "Day of the month", 1, 31)}`, v.f === "HOURLY" && `/MO ${int(v.e, "Every how many hours", 1, 23)}`, /LY$/.test(v.f) && `/ST ${time(v.h)[2]}`, v.a && "/RL HIGHEST", "/F"].filter(Boolean).join(" ");
    return [{ title: "Paste into Command Prompt", text: cmd }, { title: "Afterwards", facts: [["Run it now", `schtasks /Run /TN "${name}"`], ["See when it runs", `schtasks /Query /TN "${name}" /V /FO LIST`], ["Remove it", `schtasks /Delete /TN "${name}" /F`]] }, { note: `/F writes over a task with the same name. Use cmd and not PowerShell, because the quotes differ.${v.f === "MONTHLY" && Number(v.m) > 28 ? " Months without that day are skipped." : ""}${v.a ? " Open Command Prompt as administrator for this one." : ""}` }]; } },
  "shutdown-timer-command-generator": { live: true, fields: [pick("w", "What", [["s", "Shut down"], ["r", "Restart"], ["h", "Sleep or hibernate"], ["l", "Lock the screen"]]), t("m", "In how many minutes", "60", { t: "num" })], run: (v) => {
    const m = int(v.m, "In how many minutes", 0, 9999), s = m * 60, win = { s: `shutdown /s /t ${s}`, r: `shutdown /r /t ${s}`, h: `timeout /t ${s} /nobreak & shutdown /h`, l: `timeout /t ${s} /nobreak & rundll32.exe user32.dll,LockWorkStation` }[v.w], mac = { s: `sudo shutdown -h +${m}`, r: `sudo shutdown -r +${m}`, h: `sleep ${s} && pmset sleepnow`, l: `sleep ${s} && pmset displaysleepnow` }[v.w], lin = { s: `shutdown -h +${m}`, r: `shutdown -r +${m}`, h: `sleep ${s} && systemctl suspend`, l: `sleep ${s} && loginctl lock-session` }[v.w];
    return [{ title: `At about ${new Date(Date.now() + s * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`, facts: [["Windows, to stop it", v.w === "s" || v.w === "r" ? "shutdown /a" : "Ctrl+C"], ["Mac, to stop it", v.w === "s" || v.w === "r" ? "sudo killall shutdown" : "Ctrl+C"], ["Linux, to stop it", v.w === "s" || v.w === "r" ? "shutdown -c" : "Ctrl+C"]] }, { title: "Windows (Command Prompt)", text: win }, { title: "Mac", text: mac }, { title: "Linux", text: lin }, { note: "Save your work first. Programs with open files may be closed without asking." }]; } },
  "github-actions-workflow-generator": { live: true, fields: [pick("k", "Project", [["node", "Node.js"], ["python", "Python"], ["go", "Go"], ["java", "Java with Maven"], ["docker", "Docker image"], ["pages", "Static site to GitHub Pages"]]), t("n", "Name", "CI"), t("b", "Branch", "main"), yes("push", "On a push", true), yes("pr", "On a pull request", true), yes("hand", "By hand, with a button", true), t("c", "On a schedule (cron, UTC)", "", { opt: true }), pick("pm", "Package manager", ["npm", "pnpm", "yarn"]), t("d", "Folder that holds the finished site", "dist", { when: (v) => v.k === "pages" })], run: (v) => {
    const b = must(v.b, "Branch"), on = [v.push && `  push:\n    branches: [${yml(b)}]`, v.pr && v.k !== "pages" && `  pull_request:\n    branches: [${yml(b)}]`, v.c.trim() && `  schedule:\n    - cron: "${cronOf(v.c).text}"`, v.hand && "  workflow_dispatch:"].filter(Boolean); if (!on.length) stop("Pick at least one time when it should run.");
    const pm = v.pm, set = pm === "pnpm" ? "      - uses: pnpm/action-setup@v4\n        with:\n          version: 10\n" : "", ins = { npm: "npm ci", pnpm: "pnpm install --frozen-lockfile", yarn: "yarn install --immutable" }[pm], node = `${set}      - uses: actions/setup-node@v4\n        with:\n          node-version: ${NODE}\n          cache: ${pm}\n      - run: ${ins}\n`, r = pm === "npm" ? "npm run" : pm;
    const steps = { node: `${node}      - run: ${r} lint --if-present\n      - run: ${pm} test\n      - run: ${r} build`.replace(pm === "npm" ? "§" : " --if-present", ""), python: `      - uses: actions/setup-python@v5\n        with:\n          python-version: "${PYV}"\n          cache: pip\n      - run: pip install -r requirements.txt\n      - run: pip install pytest\n      - run: pytest`, go: `      - uses: actions/setup-go@v5\n        with:\n          go-version: stable\n      - run: go vet ./...\n      - run: go test ./...\n      - run: go build ./...`, java: `      - uses: actions/setup-java@v4\n        with:\n          distribution: temurin\n          java-version: 21\n          cache: maven\n      - run: mvn --batch-mode verify`, docker: `      - uses: docker/setup-buildx-action@v3\n      - uses: docker/login-action@v3\n        if: github.event_name != 'pull_request'\n        with:\n          registry: ghcr.io\n          username: \${{ github.actor }}\n          password: \${{ secrets.GITHUB_TOKEN }}\n      - uses: docker/metadata-action@v5\n        id: meta\n        with:\n          images: ghcr.io/\${{ github.repository }}\n          tags: |\n            type=sha\n            type=raw,value=latest,enable={{is_default_branch}}\n      - uses: docker/build-push-action@v6\n        with:\n          context: .\n          push: \${{ github.event_name != 'pull_request' }}\n          tags: \${{ steps.meta.outputs.tags }}\n          cache-from: type=gha\n          cache-to: type=gha,mode=max`, pages: `${node}      - run: ${r} build\n      - uses: actions/configure-pages@v5\n      - uses: actions/upload-pages-artifact@v3\n        with:\n          path: ${yml(v.d || "dist")}\n      - id: deploy\n        uses: actions/deploy-pages@v4` }[v.k];
    const perm = { docker: "  contents: read\n  packages: write", pages: "  contents: read\n  pages: write\n  id-token: write" }[v.k] || "  contents: read";
    return [{ title: `.github/workflows/${slug(v.n)}.yml`, text: `name: ${yml(v.n || "CI")}\n\non:\n${on.join("\n")}\n\npermissions:\n${perm}\n\nconcurrency:\n  group: \${{ github.workflow }}-\${{ github.ref }}\n  cancel-in-progress: true\n\njobs:\n  ${v.k === "pages" ? "deploy" : "build"}:\n    runs-on: ubuntu-latest\n    timeout-minutes: 15\n${v.k === "pages" ? "    environment:\n      name: github-pages\n      url: ${{ steps.deploy.outputs.page_url }}\n" : ""}    steps:\n      - uses: actions/checkout@v4\n${steps}\n`, file: `${slug(v.n)}.yml` }, { note: `Save it in the repository under .github/workflows. Newer versions of the actions may be out: look at their pages before you rely on it.${v.k === "pages" ? " In the repository settings, set Pages to be built by GitHub Actions." : ""}` }]; } },
  "dockerfile-generator": { live: true, fields: [pick("k", "App", [["node", "Node.js server"], ["next", "Next.js"], ["spa", "React, Vue or Vite site (nginx)"], ["python", "Python (FastAPI or Flask)"], ["go", "Go"], ["java", "Java (Spring Boot, Maven)"], ["php", "PHP with Apache"]]), t("p", "Port", "3000", { t: "num" }), t("c", "Start file or module", "server.js", { hint: "server.js for Node, main:app for Python" })], run: (v) => {
    const p = int(v.p, "Port", 1, 65535), c = must(v.c, "Start file or module").replace(/["\\]/g, ""), D = {
      node: `FROM node:${NODE}-alpine AS deps\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci --omit=dev\n\nFROM node:${NODE}-alpine\nENV NODE_ENV=production\nWORKDIR /app\nCOPY --from=deps /app/node_modules ./node_modules\nCOPY . .\nUSER node\nEXPOSE ${p}\nHEALTHCHECK CMD wget -qO- http://127.0.0.1:${p}/ || exit 1\nCMD ["node", "${c}"]`,
      next: `# next.config needs: output: "standalone"\nFROM node:${NODE}-alpine AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:${NODE}-alpine\nENV NODE_ENV=production PORT=${p} HOSTNAME=0.0.0.0\nWORKDIR /app\nCOPY --from=build --chown=node:node /app/.next/standalone ./\nCOPY --from=build --chown=node:node /app/.next/static ./.next/static\nCOPY --from=build --chown=node:node /app/public ./public\nUSER node\nEXPOSE ${p}\nCMD ["node", "server.js"]`,
      spa: `FROM node:${NODE}-alpine AS build\nWORKDIR /app\nCOPY package.json package-lock.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginxinc/nginx-unprivileged:stable-alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\nRUN printf 'server {\\n  listen ${p};\\n  root /usr/share/nginx/html;\\n  location / { try_files $uri $uri/ /index.html; }\\n}\\n' > /etc/nginx/conf.d/default.conf\nEXPOSE ${p}`,
      python: `FROM python:${PYV}-slim\nENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nRUN useradd --system app\nUSER app\nEXPOSE ${p}\nCMD ["uvicorn", "${/:/.test(c) ? c : "main:app"}", "--host", "0.0.0.0", "--port", "${p}"]\n# Flask: CMD ["gunicorn", "-b", "0.0.0.0:${p}", "${/:/.test(c) ? c : "main:app"}"]`,
      go: `FROM golang:alpine AS build\nWORKDIR /src\nCOPY go.mod go.sum* ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /app .\n\nFROM gcr.io/distroless/static:nonroot\nCOPY --from=build /app /app\nEXPOSE ${p}\nENTRYPOINT ["/app"]`,
      java: `FROM maven:3-eclipse-temurin-21 AS build\nWORKDIR /src\nCOPY pom.xml .\nRUN mvn -q dependency:go-offline\nCOPY src ./src\nRUN mvn -q package -DskipTests\n\nFROM eclipse-temurin:21-jre-alpine\nWORKDIR /app\nCOPY --from=build /src/target/*.jar app.jar\nUSER nobody\nEXPOSE ${p}\nENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]`,
      php: `FROM php:8-apache\nRUN docker-php-ext-install pdo_mysql && a2enmod rewrite\nRUN sed -i 's/Listen 80/Listen ${p}/' /etc/apache2/ports.conf && sed -i 's/:80>/:${p}>/' /etc/apache2/sites-available/000-default.conf\nCOPY --chown=www-data:www-data . /var/www/html/\nEXPOSE ${p}` }[v.k];
    return [{ title: "Dockerfile", text: `${D}\n`, file: "Dockerfile" }, { title: ".dockerignore", text: ".git\n.env*\nnode_modules\n.next\ndist\n__pycache__\n*.log\nDockerfile\n", file: "dockerignore.txt" }, { title: "Build and run", text: `docker build -t my-app .\ndocker run --rm -p ${p}:${p} my-app` }, { note: "Never copy secrets into an image: pass them when it starts, with --env-file. Save the second file as .dockerignore." }]; } },
  "docker-compose-generator": { live: true, fields: [t("n", "App name", "shop"), t("p", "Port", "3000", { t: "num" }), pick("d", "Database", [["postgres", "PostgreSQL"], ["mysql", "MySQL"], ["mongo", "MongoDB"], ["none", "None"]]), yes("r", "Redis", true), yes("a", "Adminer to look into the database", false, { when: (v) => /sql|post/.test(v.d) }), yes("x", "Caddy with HTTPS in front"), t("h", "Your domain", "example.com", { when: (v) => v.x })], run: (v) => {
    const n = slug(v.n), p = int(v.p, "Port", 1, 65535), db = { postgres: [`  db:\n    image: postgres:17-alpine\n    restart: unless-stopped\n    environment:\n      POSTGRES_USER: ${n}\n      POSTGRES_PASSWORD: \${DB_PASSWORD}\n      POSTGRES_DB: ${n}\n    volumes:\n      - db:/var/lib/postgresql/data\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U ${n}"]\n      interval: 10s\n      retries: 5`, `postgres://${n}:\${DB_PASSWORD}@db:5432/${n}`], mysql: [`  db:\n    image: mysql:8\n    restart: unless-stopped\n    environment:\n      MYSQL_DATABASE: ${n}\n      MYSQL_USER: ${n}\n      MYSQL_PASSWORD: \${DB_PASSWORD}\n      MYSQL_RANDOM_ROOT_PASSWORD: "yes"\n    volumes:\n      - db:/var/lib/mysql\n    healthcheck:\n      test: ["CMD", "mysqladmin", "ping", "-h", "127.0.0.1"]\n      interval: 10s\n      retries: 10`, `mysql://${n}:\${DB_PASSWORD}@db:3306/${n}`], mongo: [`  db:\n    image: mongo:8\n    restart: unless-stopped\n    environment:\n      MONGO_INITDB_ROOT_USERNAME: ${n}\n      MONGO_INITDB_ROOT_PASSWORD: \${DB_PASSWORD}\n    volumes:\n      - db:/data/db\n    healthcheck:\n      test: ["CMD", "mongosh", "--quiet", "--eval", "db.adminCommand('ping')"]\n      interval: 10s\n      retries: 5`, `mongodb://${n}:\${DB_PASSWORD}@db:27017/${n}?authSource=admin`] }[v.d];
    const app = `  app:\n    build: .\n    restart: unless-stopped\n${v.x ? `    expose:\n      - "${p}"\n` : `    ports:\n      - "${p}:${p}"\n`}    environment:\n      PORT: "${p}"\n${db ? `      DATABASE_URL: ${db[1]}\n` : ""}${v.r ? "      REDIS_URL: redis://redis:6379\n" : ""}${db || v.r ? `    depends_on:\n${db ? "      db:\n        condition: service_healthy\n" : ""}${v.r ? "      redis:\n        condition: service_started\n" : ""}` : ""}`, vols = [db && "db", v.r && "redis", v.x && "caddy"].filter(Boolean);
    const text = [`services:`, app.trimEnd(), db?.[0], v.r && `  redis:\n    image: redis:7-alpine\n    restart: unless-stopped\n    volumes:\n      - redis:/data`, v.a && /sql|post/.test(v.d) && `  adminer:\n    image: adminer\n    restart: unless-stopped\n    ports:\n      - "127.0.0.1:8080:8080"`, v.x && `  caddy:\n    image: caddy:2-alpine\n    restart: unless-stopped\n    ports:\n      - "80:80"\n      - "443:443"\n    command: caddy reverse-proxy --from ${must(v.h, "Your domain").replace(/[^\w.-]/g, "")} --to app:${p}\n    volumes:\n      - caddy:/data`, vols.length && `\nvolumes:\n${vols.map((x) => `  ${x}:`).join("\n")}`].filter(Boolean).join("\n");
    return [{ title: "compose.yaml", text: `${text}\n`, file: "compose.yaml" }, db && { title: ".env", text: "DB_PASSWORD=change-this-to-a-long-password\n", file: "env.txt" }, { title: "Start and stop", text: "docker compose up -d --build\ndocker compose logs -f app\ndocker compose down" }, { note: "Save the second file as .env and keep it out of Git. The data stays in volumes: docker compose down -v would delete it." }]; } },
  "kubernetes-yaml-generator": { live: true, fields: [t("n", "Name", "shop-web"), t("i", "Image", "ghcr.io/me/shop:1.4.2"), t("s", "Namespace", "default"), t("p", "Port of the app", "3000", { t: "num" }), t("r", "Copies", "2", { t: "num" }), t("h", "Path for the health check", "/healthz"), pick("z", "Size", [["50m,128Mi,256Mi", "Small"], ["200m,256Mi,512Mi", "Middle"], ["500m,512Mi,1Gi", "Large"]], "200m,256Mi,512Mi"), yes("a", "Scale by itself up to 10 copies"), t("d", "Domain (Ingress)", "", { opt: true }), long("e", "Environment, one on each line", "LOG_LEVEL=info", { rows: 3 })], run: (v) => {
    const n = slug(v.n), ns = slug(v.s || "default"), p = int(v.p, "Port", 1, 65535), r = int(v.r, "Copies", 0, 999), [cpu, mem, max] = v.z.split(","), path = v.h.trim().startsWith("/") ? v.h.trim() : `/${v.h.trim()}`, env = lines(v.e).map((l) => { const i = l.indexOf("="); if (i < 1) stop(`"${l}" needs the form NAME=value.`); return [l.slice(0, i).trim(), l.slice(i + 1)]; }), im = must(v.i, "Image");
    const L = `    app.kubernetes.io/name: ${n}`, probe = (k, x) => `          ${k}:\n            httpGet:\n              path: ${yml(path)}\n              port: http\n${x}`;
    const dep = `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: ${n}\n  namespace: ${ns}\n  labels:\n${L}\nspec:\n${v.a ? "" : `  replicas: ${r}\n`}  selector:\n    matchLabels:\n  ${L}\n  template:\n    metadata:\n      labels:\n    ${L}\n    spec:\n      securityContext:\n        runAsNonRoot: true\n        seccompProfile:\n          type: RuntimeDefault\n      containers:\n        - name: app\n          image: ${yml(im)}\n          ports:\n            - name: http\n              containerPort: ${p}\n${env.length ? `          env:\n${env.map(([k, x]) => `            - name: ${k}\n              value: ${JSON.stringify(x)}`).join("\n")}\n` : ""}${probe("readinessProbe", "            periodSeconds: 5\n")}${probe("livenessProbe", "            initialDelaySeconds: 15\n            periodSeconds: 20\n")}          resources:\n            requests:\n              cpu: ${cpu}\n              memory: ${mem}\n            limits:\n              memory: ${max}\n          securityContext:\n            allowPrivilegeEscalation: false\n            capabilities:\n              drop: ["ALL"]`;
    const svc = `apiVersion: v1\nkind: Service\nmetadata:\n  name: ${n}\n  namespace: ${ns}\nspec:\n  selector:\n${L}\n  ports:\n    - name: http\n      port: 80\n      targetPort: http`, hpa = v.a && `apiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: ${n}\n  namespace: ${ns}\nspec:\n  scaleTargetRef:\n    apiVersion: apps/v1\n    kind: Deployment\n    name: ${n}\n  minReplicas: ${Math.max(1, r)}\n  maxReplicas: ${Math.max(10, r)}\n  metrics:\n    - type: Resource\n      resource:\n        name: cpu\n        target:\n          type: Utilization\n          averageUtilization: 70`, host = v.d.trim().replace(/[^\w.*-]/g, ""), ing = host && `apiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: ${n}\n  namespace: ${ns}\nspec:\n  ingressClassName: nginx\n  tls:\n    - hosts: [${yml(host)}]\n      secretName: ${n}-tls\n  rules:\n    - host: ${yml(host)}\n      http:\n        paths:\n          - path: /\n            pathType: Prefix\n            backend:\n              service:\n                name: ${n}\n                port:\n                  name: http`;
    return [{ title: `${n}.yaml`, text: `${[dep, svc, hpa, ing].filter(Boolean).join("\n---\n")}\n`, file: `${n}.yaml` }, { checks: [[/:latest$|^[^:]+$/.test(im.split("/").pop()) ? "warn" : "good", /:latest$|^[^:]+$/.test(im.split("/").pop()) ? "The image has no fixed version" : "The image has a fixed version", "With :latest you cannot tell what runs, and going back is hard."], [r > 1 || v.a ? "good" : "warn", r > 1 ? "More than one copy" : "Only one copy", "Two or more keep the app up while a node restarts."]] }, { title: "Use it", text: `kubectl apply -f ${n}.yaml\nkubectl -n ${ns} rollout status deploy/${n}\nkubectl -n ${ns} logs deploy/${n} -f` }, { note: "Passwords belong in a Secret, not in env values here. The image must run as a user other than root." }]; } },
  "nginx-config-generator": { live: true, fields: [t("d", "Domain", "example.com"), pick("k", "What it does", [["proxy", "Passes on to an app"], ["static", "Shows a folder of files"], ["spa", "Shows a single-page app"], ["php", "Runs PHP (php-fpm)"], ["go", "Sends visitors to another address"]]), t("u", "App address", "http://127.0.0.1:3000", { when: (v) => v.k === "proxy" }), t("r", "Folder", "/var/www/site", { when: (v) => /static|spa|php/.test(v.k) }), t("to", "New address", "https://new.example.com", { when: (v) => v.k === "go" }), yes("s", "HTTPS with Let's Encrypt", true), yes("w", "www goes to the plain domain", true), yes("g", "Compress text and keep pictures for a year", true), t("m", "Largest upload (MB)", "20", { t: "num" })], run: (v) => {
    const d = must(v.d, "Domain").toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""); if (!/^[a-z0-9.-]+$/.test(d)) stop("Write only the domain, such as example.com."); const safe = (x, name) => { const y = must(x, name); if (/[\s;{}"']/.test(y)) stop(`"${name}" must not hold spaces, quotes or ; { }.`); return y; }, m = int(v.m, "Largest upload", 1, 10000), ssl = `    ssl_certificate     /etc/letsencrypt/live/${d}/fullchain.pem;\n    ssl_certificate_key /etc/letsencrypt/live/${d}/privkey.pem;\n    include /etc/letsencrypt/options-ssl-nginx.conf;`, listen = v.s ? "    listen 443 ssl;\n    listen [::]:443 ssl;\n    http2 on;" : "    listen 80;\n    listen [::]:80;", root = /static|spa|php/.test(v.k) ? safe(v.r, "Folder") : "";
    const loc = { proxy: () => `    location / {\n        proxy_pass ${safe(v.u, "App address")};\n        proxy_http_version 1.1;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";\n        proxy_read_timeout 60s;\n    }`, static: () => "    location / {\n        try_files $uri $uri/ =404;\n    }", spa: () => "    location / {\n        try_files $uri $uri/ /index.html;\n    }", php: () => "    location / {\n        try_files $uri $uri/ /index.php?$query_string;\n    }\n    location ~ \\.php$ {\n        include snippets/fastcgi-php.conf;\n        fastcgi_pass unix:/run/php/php-fpm.sock;\n    }\n    location ~ /\\.(?!well-known) {\n        deny all;\n    }", go: () => `    return 301 ${safe(v.to, "New address").replace(/\/$/, "")}$request_uri;` }[v.k]();
    const main = `server {\n${listen}\n    server_name ${d};\n${v.s ? `${ssl}\n` : ""}${root ? `    root ${root};\n    index index.html${v.k === "php" ? " index.php" : ""};\n` : ""}${v.k === "go" ? "" : `    client_max_body_size ${m}m;\n    server_tokens off;\n    add_header X-Content-Type-Options nosniff always;\n    add_header Referrer-Policy strict-origin-when-cross-origin always;\n${v.g ? "    gzip on;\n    gzip_types text/css application/javascript application/json image/svg+xml;\n" : ""}`}\n${loc}\n${v.g && root ? "    location ~* \\.(?:jpg|jpeg|png|webp|avif|svg|ico|woff2)$ {\n        expires 1y;\n        access_log off;\n    }\n" : ""}}`;
    const extra = [v.s && `server {\n    listen 80;\n    listen [::]:80;\n    server_name ${d}${v.w ? ` www.${d}` : ""};\n    return 301 https://${d}$request_uri;\n}`, v.w && `server {\n${listen}\n    server_name www.${d};\n${v.s ? `${ssl}\n` : ""}    return 301 ${v.s ? "https" : "http"}://${d}$request_uri;\n}`].filter(Boolean);
    return [{ title: `/etc/nginx/sites-available/${d}`, text: `${[...extra, main].join("\n\n")}\n`, file: `${d}.conf` }, { title: "Turn it on", text: `${v.s ? `sudo certbot certonly --nginx -d ${d}${v.w ? ` -d www.${d}` : ""}\n` : ""}sudo ln -s /etc/nginx/sites-available/${d} /etc/nginx/sites-enabled/\nsudo nginx -t && sudo systemctl reload nginx` }, { note: "nginx -t checks the file before it is used. The line \"http2 on\" needs nginx 1.25.1 or newer: on older ones write \"listen 443 ssl http2;\"." }]; } },
  "systemd-service-generator": { live: true, fields: [t("n", "Name", "shop"), t("c", "Command, with the full path", "/usr/bin/node /srv/shop/server.js"), t("w", "Folder", "/srv/shop"), t("u", "User", "www-data"), pick("k", "Kind", [["run", "Keeps running (a server)"], ["timer", "Runs at set times"]]), t("o", "When (cron)", "0 2 * * *", { when: (v) => v.k === "timer" }), long("e", "Environment", "NODE_ENV=production", { rows: 2 })], run: (v) => {
    const n = slug(v.n), c = must(v.c, "Command"); if (!c.startsWith("/")) stop("systemd needs the full path, such as /usr/bin/node. Find it with: which node"); const env = lines(v.e).map((l) => `Environment=${JSON.stringify(l)}`).join("\n"), timer = v.k === "timer", cal = timer && onCalendar(cronOf(v.o)); if (timer && !cal) stop("Give a day of the month or a weekday, not both.");
    const svc = `[Unit]\nDescription=${v.n.replace(/\n/g, " ")}\n${timer ? "" : "After=network-online.target\nWants=network-online.target\n"}\n[Service]\nType=${timer ? "oneshot" : "simple"}\nUser=${v.u.replace(/[^\w.-]/g, "") || "nobody"}\nWorkingDirectory=${must(v.w, "Folder")}\n${env ? `${env}\n` : ""}ExecStart=${c}\n${timer ? "" : "Restart=on-failure\nRestartSec=5\n"}NoNewPrivileges=true\nPrivateTmp=true\nProtectSystem=full\n${timer ? "" : "\n[Install]\nWantedBy=multi-user.target\n"}`;
    return [{ title: `/etc/systemd/system/${n}.service`, text: svc, file: `${n}.service` }, timer && { title: `/etc/systemd/system/${n}.timer`, text: `[Unit]\nDescription=Runs ${v.n}\n\n[Timer]\nOnCalendar=${cal}\nPersistent=true\nRandomizedDelaySec=60\n\n[Install]\nWantedBy=timers.target\n`, file: `${n}.timer` }, { title: "Turn it on", text: `sudo systemctl daemon-reload\nsudo systemctl enable --now ${n}.${timer ? "timer" : "service"}\nsystemctl status ${n}.${timer ? "timer" : "service"}\njournalctl -u ${n} -f` }, timer && { note: "Persistent=true makes up for a run that was missed while the computer was off." }]; } },
  "google-apps-script-generator": { live: true, fields: [pick("k", "What it should do", Object.entries(APPS).map(([k, [l]]) => [k, l])), t("a", "First column (address, date or letter)", "", { opt: true, hint: "Empty takes a usual name: Email, Date or A" }), t("b", "Second column (name or letter)", "", { opt: true }), t("s", "Subject or title", "", { opt: true }), long("m", "Message", "", { opt: true, code: false, rows: 3 })], run: (v) => {
    const f = /function (\w+)/.exec(APPS[v.k][1](v))[1]; return [{ title: APPS[v.k][0], text: APPS[v.k][1](v), file: "script.gs" }, { title: "How to use it", list: ["Open the sheet, then Extensions and Apps Script.", "Delete what is there, paste the script and save it.", f === "onEdit" ? "It runs by itself. Nothing to start." : f === "onFormSubmit" ? "Open Triggers (the clock), add one for onFormSubmit with \"On form submit\"." : `Pick ${f} at the top and press Run. Google asks for permission once.`, f === "onEdit" || f === "onFormSubmit" ? "Try it with a row of your own." : "For every day: open Triggers (the clock), add one, time-driven, day timer."], lines: true }, { note: "Google allows about 100 emails a day for a personal account. Only write to people who expect it." }]; } },
  "excel-vba-macro-generator": { live: true, fields: [pick("k", "What it should do", Object.entries(VBA).map(([k, [l]]) => [k, l])), t("a", "Column", "A", { when: (v) => v.k === "split" || v.k === "dupes" })], run: (v) => {
    const a = (v.a || "A").trim().toUpperCase(); if (!/^[A-Z]{1,3}$/.test(a)) stop("Write the letter of a column, such as B."); return [{ title: VBA[v.k][0], text: `Option Explicit\n\n${VBA[v.k][1]({ ...v, a })}\n`, file: "macro.bas" }, { title: "How to use it", list: ["Save a copy of the workbook. A macro cannot be undone.", "Press Alt+F11, then Insert and Module, and paste it.", "Press F5 to run it, or Alt+F8 in Excel.", "To keep the macro, save the file as .xlsm."], lines: true }]; } },
  "python-automation-script-generator": { live: true, fields: [pick("k", "What it should do", Object.entries(PY).map(([k, [l]]) => [k, l])), t("a", "Folder", "C:/Users/Me/Documents/files")], run: (v) => { const [name, need, f] = PY[v.k]; return [{ title: name, text: `${f({ a: must(v.a, "Folder") })}\n`, file: `${v.k}.py` }, { title: "How to run it", text: `${need ? `${need}\n` : ""}python ${v.k}.py` }, { note: `Needs Python 3.8 or newer. ${TRY}` }]; } },
  "autohotkey-script-generator": { live: true, fields: [long("s", "Short forms", "mfg = Mit freundlichen Grüßen\naddr = 12 MG Road, Jabalpur\n;mail = me@example.com", { hint: "Type the short form and a space: Windows writes the long one" }), long("k", "Keys that open something", "Ctrl+Alt+N = notepad.exe\nWin+J = https://mail.google.com", { hint: "Ctrl, Alt, Shift, Win and a letter, then a program or address" }), yes("d", "Ctrl+Alt+D writes today's date", true), yes("t", "Ctrl+Space keeps the window on top")], run: (v) => {
    const esc = (x) => x.replaceAll("`", "``").replaceAll(";", "`;"), q = (x) => `"${x.replaceAll("`", "``").replaceAll('"', '`"')}"`, M = { ctrl: "^", alt: "!", shift: "+", win: "#" }, out = ["#Requires AutoHotkey v2.0", "#SingleInstance Force"];
    const cut = (l) => { const i = l.indexOf("="); if (i < 1 || !l.slice(i + 1).trim()) stop(`"${l}" needs the form: short = long`); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; };
    if (lines(v.s).length) out.push("", "; Short forms", ...lines(v.s).map((l) => { const [a, b] = cut(l); if (a.length > 40) stop(`"${a}" is too long for a short form.`); return `:T:${esc(a)}::${esc(b)}`; }));
    if (lines(v.k).length) out.push("", "; Keys", ...lines(v.k).map((l) => { const [a, b] = cut(l), p = a.split("+").map((x) => x.trim()), key = p.pop(), mods = p.map((x) => M[x.toLowerCase()] || stop(`"${x}" is not Ctrl, Alt, Shift or Win.`)).join(""); if (!mods) stop(`"${a}" needs Ctrl, Alt, Shift or Win.`); if (!/^([a-z0-9]|F\d{1,2})$/i.test(key)) stop(`"${key}" is not a letter, a digit or F1 to F12.`); return `${mods}${key.toLowerCase()}::Run ${q(b)}`; }));
    if (v.d) out.push("", "^!d::SendText FormatTime(, \"yyyy-MM-dd\")"); if (v.t) out.push("", "^Space::WinSetAlwaysOnTop -1, \"A\"");
    return [{ title: "shortcuts.ahk", text: `${out.join("\r\n")}\r\n`, file: "shortcuts.ahk" }, { note: "Needs AutoHotkey version 2 on Windows. Double-click the file to start it. To start it with Windows, press Win+R, type shell:startup and put a shortcut to the file there." }]; } },
  "bookmarklet-maker": { live: true, fields: [pick("k", "Start from", [["own", "My own code"], ["dark", "Dark mode on any page"], ["edit", "Edit the text of any page"], ["links", "List all links of a page"], ["clean", "Copy the address without tracking"], ["read", "Big, calm text"]], "dark"), t("n", "Name", "My button"), long("c", "JavaScript", "alert(document.title);", { when: (v) => v.k === "own" })], run: (v) => {
    const C = { dark: "const s=document.getElementById('qdark');if(s){s.remove()}else{const e=document.createElement('style');e.id='qdark';e.textContent='html{filter:invert(1) hue-rotate(180deg);background:#fff}img,video,picture,canvas{filter:invert(1) hue-rotate(180deg)}';document.head.append(e)}", edit: "document.designMode=document.designMode==='on'?'off':'on'", links: "const l=[...new Set([...document.links].map(a=>a.href))];const w=open('','_blank');w.document.title=l.length+' links';const p=w.document.createElement('pre');p.textContent=l.join('\\n');w.document.body.append(p)", clean: "const u=new URL(location.href);[...u.searchParams.keys()].forEach(k=>{if(/^(utm_|fbclid|gclid|igsh|si$|mc_|ref$)/i.test(k))u.searchParams.delete(k)});prompt('Clean address:',u.href)", read: "const e=document.createElement('style');e.textContent='p,li{font:20px/1.8 Georgia,serif!important;max-width:40em!important}';document.head.append(e)" }, src = (v.k === "own" ? must(v.c, "JavaScript") : C[v.k]).trim();
    try { new Function(src); } catch (e) { stop(`The code has a mistake: ${e.message}`); } const out = `javascript:(()=>{${/(^|[^:])\/\//m.test(src) ? src.replace(/(^|[^:"'])\/\/[^\n]*/g, "$1") : src}\n})()`.replace(/\n\s*/g, "\n"), link = `javascript:${encodeURIComponent(out.slice(11)).replace(/%20/g, " ")}`;
    return [{ title: v.n || "Bookmarklet", text: link }, { facts: [["Length", `${link.length} characters`]] }, { title: "How to use it", list: ["Copy the line above.", "Make a new bookmark in your browser (Ctrl+Shift+O, then add).", `Give it the name "${v.n || "My button"}" and paste the line as its address.`, "Open any page and click the bookmark."], lines: true }, { checks: [["warn", "Only use code you understand", "A bookmarklet can read everything on the page you click it on, passwords too. Never paste one from a stranger."]] }]; } },
  "gmail-filter-generator": { live: true, fields: [long("l", "Filters", "newsletter@shop.com | Shopping | archive\n@bank.com | Money | star\nsubject:invoice | Invoices |\nlist:github.com | GitHub | read, archive", { rows: 6, hint: "Search | label | archive, read, star, important, never spam, delete" })], run: (v) => {
    const x = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]), ACT = { archive: "shouldArchive", read: "shouldMarkAsRead", star: "shouldStar", important: "shouldAlwaysMarkAsImportant", "never spam": "shouldNeverSpam", delete: "shouldTrash" };
    const rows = lines(v.l).map((l) => { const [q, label = "", acts = ""] = l.split("|").map((s) => s.trim()); if (!q) stop(`"${l}" has no search in front.`); const a = acts.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).map((s) => [s, ACT[s] || stop(`"${s}" is not one of: ${Object.keys(ACT).join(", ")}.`)]); if (!label && !a.length) stop(`"${l}" does nothing yet: add a label or an action.`); const p = /^subject:(.+)$/i.exec(q) ? ["subject", q.slice(8)] : /^(list|has|to|larger|filename):/i.test(q) || /\s(OR|AND)\s/.test(q) ? ["hasTheWord", q] : /@|^from:/i.test(q) ? ["from", q.replace(/^from:/i, "")] : ["hasTheWord", q]; return { p, label, a }; }); if (!rows.length) stop("Write at least one filter.");
    const xml = `<?xml version='1.0' encoding='UTF-8'?>\n<feed xmlns='http://www.w3.org/2005/Atom' xmlns:apps='http://schemas.google.com/apps/2006'>\n  <title>Mail Filters</title>\n${rows.map((r) => `  <entry>\n    <category term='filter'></category>\n    <title>Mail Filter</title>\n    <content></content>\n    <apps:property name='${r.p[0]}' value='${x(r.p[1])}'/>\n${r.label ? `    <apps:property name='label' value='${x(r.label)}'/>\n` : ""}${r.a.map((k) => `    <apps:property name='${k[1]}' value='true'/>\n`).join("")}  </entry>`).join("\n")}\n</feed>\n`;
    return [{ title: `${rows.length} filters`, table: { head: ["Looks for", "Label", "Then"], rows: rows.map((r) => [`${{ from: "From", subject: "Subject", hasTheWord: "Search" }[r.p[0]]}: ${r.p[1]}`, r.label, r.a.map((k) => k[0]).join(", ")]) } }, rows.some((r) => r.a.some((k) => k[0] === "delete")) && { checks: [["warn", "A filter deletes mail", "Test it first with a label only."]] }, { title: "mailFilters.xml", text: xml, file: "mailFilters.xml" }, { note: "In Gmail on a computer: Settings, See all settings, Filters and blocked addresses, Import filters. Gmail shows the list before anything is made." }]; } },
  "bulk-whatsapp-link-generator": { live: true, fields: [t("c", "Country code", "91"), long("l", "People", "Asha, 98765 43210, Friday 10:00\nRavi, 98260 12345, Friday 11:30", { code: false, hint: "Name, number, and anything else, on one line each" }), long("m", "Message", "Hi {name}, your appointment is on {3}. Please answer YES to confirm.", { code: false, rows: 3, hint: "{name}, {2}, {3} are filled in from the line" })], run: (v) => {
    const cc = v.c.replace(/\D/g, ""), rows = lines(v.l).map((l) => { const p = l.split(/[,;\t]/).map((s) => s.trim()); let n = (p[1] || "").replace(/[^\d+]/g, ""); n = n.startsWith("+") ? n.slice(1) : n.startsWith("00") ? n.slice(2) : cc + n.replace(/^0/, ""); if (!/^\d{8,15}$/.test(n)) stop(`"${l}" has no number I can read.`); const msg = v.m.replace(/\{(name|\d)\}/gi, (_, k) => (k.toLowerCase() === "name" ? p[0] : p[Number(k) - 1]) || ""); return [p[0], `+${n}`, msg, { t: "Open chat", href: `https://wa.me/${n}?text=${encodeURIComponent(msg)}` }]; }); if (!rows.length) stop("Write at least one person.");
    return [{ title: `${rows.length} messages ready`, table: { head: ["Name", "Number", "Message", "Send"], rows }, full: rows.map((r) => [r[0], r[1], r[2], r[3].href]), file: "whatsapp-links.csv" }, { note: "Each link opens WhatsApp with the text filled in, and you press send yourself. Write only to people who agreed to it: WhatsApp blocks numbers that many people report." }]; } },
  "webhook-signature-generator": { live: true, fields: [long("b", "Body, exactly as it is sent", "{\"event\":\"paid\",\"id\":42}"), t("s", "Secret", "test_secret", { hint: "Use a test secret here, never a live one" }), pick("a", "Method", [["SHA-256", "HMAC SHA-256 (GitHub, Shopify, Razorpay)"], ["SHA-1", "HMAC SHA-1 (older)"], ["SHA-512", "HMAC SHA-512"], ["stripe", "Stripe (time and body)"]]), t("g", "Signature to compare", "", { opt: true })], run: async (v) => {
    const enc = new TextEncoder(), ts = Math.floor(Date.now() / 1000), given = v.g.trim(), stripeT = /(?:^|,)t=(\d+)/.exec(given)?.[1] || ts, data = v.a === "stripe" ? `${stripeT}.${v.b}` : v.b, key = await crypto.subtle.importKey("raw", enc.encode(must(v.s, "Secret")), { name: "HMAC", hash: v.a === "stripe" ? "SHA-256" : v.a }, false, ["sign"]), sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data))), hex = [...sig].map((b) => b.toString(16).padStart(2, "0")).join(""), b64 = btoa(String.fromCharCode(...sig)), g = v.a === "stripe" ? /v1=([0-9a-f]+)/i.exec(given)?.[1] || given : given.replace(/^sha\d+=/i, "");
    return [given && { checks: [[g.toLowerCase() === hex || g === b64 ? "good" : "bad", g.toLowerCase() === hex || g === b64 ? "The signatures match" : "The signatures do not match", g.toLowerCase() === hex || g === b64 ? "" : "Most often the body was changed on the way: a framework parsed and rebuilt the JSON. Sign the raw bytes."]] }, { title: "Signature", facts: [["Hex", hex], ["Base64", b64], ["GitHub header", v.a === "SHA-256" ? `X-Hub-Signature-256: sha256=${hex}` : ""], ["Shopify header", v.a === "SHA-256" ? `X-Shopify-Hmac-Sha256: ${b64}` : ""], ["Stripe header", v.a === "stripe" ? `Stripe-Signature: t=${stripeT},v1=${hex}` : ""]] }, { title: "Check it in Node.js", text: `import { createHmac, timingSafeEqual } from "node:crypto";\n\nexport function isGenuine(rawBody, header, secret) {\n  const want = createHmac("${(v.a === "stripe" ? "SHA-256" : v.a).toLowerCase().replace("-", "")}", secret).update(rawBody).digest("hex");\n  const got = String(header).replace(/^sha\\d+=/, "");\n  return got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));\n}` }].filter(Boolean); } },
  "git-hook-generator": { live: true, fields: [yes("l", "Run the linter before a commit", true), yes("t", "Run the tests before a push", true), yes("s", "Stop when a password or key is about to be committed", true), yes("b", "Stop commits on main", true), yes("m", "Ask for messages like feat: add login"), t("c1", "Linter", "npm run lint"), t("c2", "Tests", "npm test")], run: (v) => {
    const pre = ["#!/bin/sh", v.b && `branch="$(git symbolic-ref --short HEAD 2>/dev/null)"\ncase "$branch" in main|master) echo "No commits on $branch. Make a branch: git switch -c my-change"; exit 1;; esac`, v.s && `if git diff --cached -U0 | grep -E '^\\+' | grep -EiqI "(AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{36}|sk_live_[A-Za-z0-9]{20,}|(password|secret|api_?key)[\\"' ]*[:=][\\"' ]*[A-Za-z0-9/+_-]{16,})"; then\n  echo "This looks like a secret. Take it out, or use: git commit --no-verify"; exit 1\nfi`, v.l && `${must(v.c1, "Linter")} || exit 1`].filter(Boolean), push = v.t && `#!/bin/sh\n${must(v.c2, "Tests")} || exit 1\n`, msg = v.m && `#!/bin/sh\nif ! head -n1 "$1" | grep -Eq '^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\\([a-z0-9-]+\\))?!?: .+'; then\n  echo "Start the message with a kind, such as: feat: add login"; exit 1\nfi\n`; if (pre.length < 2 && !push && !msg) stop("Pick at least one check.");
    return [pre.length > 1 && { title: ".githooks/pre-commit", text: `${pre.join("\n")}\n`, file: "pre-commit" }, push && { title: ".githooks/pre-push", text: push, file: "pre-push" }, msg && { title: ".githooks/commit-msg", text: msg, file: "commit-msg" }, { title: "Turn them on", text: "git config core.hooksPath .githooks\nchmod +x .githooks/*" }, { note: "Everyone in the team runs the first line once after cloning. Hooks can be skipped with --no-verify, so let your build server run the same checks." }].filter(Boolean); } },
  "automation-time-saved-calculator": { live: true, fields: [t("m", "Minutes it takes by hand", "15", { t: "num" }), t("n", "How often", "5", { t: "num" }), pick("p", "Each", [["260", "working day"], ["365", "day"], ["52", "week"], ["12", "month"], ["1", "year"]], "52"), t("b", "Hours to automate it", "12", { t: "num" }), t("k", "Hours a year to look after it", "4", { t: "num" }), t("r", "What an hour is worth", "500", { t: "num" }), t("l", "Share that still needs a hand (%)", "10", { t: "num" })], run: (v) => {
    const g = (k, n) => { const x = Number(v[k]); if (!(x >= 0)) stop(`Write a number for "${n}".`); return x; }, by = (g("m", "Minutes") * g("n", "How often") * Number(v.p)) / 60, save = by * (1 - Math.min(100, g("l", "Share")) / 100) - g("k", "Hours a year"), b = g("b", "Hours to automate it"), r = g("r", "What an hour is worth"), f = (x) => x.toLocaleString("en-IN", { maximumFractionDigits: 1 });
    return [{ title: save <= 0 ? "Not worth it: looking after it eats up the gain" : b / save <= 5 ? `It pays back in ${b / save < 1 ? `${f((b / save) * 12)} months` : `${f(b / save)} years`}` : "It would take more than five years to pay back", facts: [["By hand, hours a year", f(by)], ["Saved, hours a year", f(save)], ["Saved in five years", `${f(save * 5 - b)} hours`], ["Worth in five years", f((save * 5 - b) * r)], ["Longest you should spend on it", save > 0 ? `${f(save * 5)} hours` : ""]] }, { note: "Time is not everything. Fewer mistakes and no forgotten Mondays can be reason enough, and a task that will change next month can wait." }]; } },
};
