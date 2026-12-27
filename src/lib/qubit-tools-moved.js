// Kinds of tool that have gone, and the kind each of their addresses now leads to. The old address keeps working: it
// moves, for good, so a link or a search result from before does not land on "not found".
//
// "What is a .pdf file?" and its 193 brothers answered one question each in a paragraph. The printable paper came as one
// page for every ruling crossed with every paper size, 325 of them, which is a list where a single tool with a few
// choices should have been. Neither was a tool, so both kinds are gone and their addresses lead to the nearest kind
// that is still here.
const FILE_TYPE_PAGES = `
pdf-file docx-file doc-file xlsx-file xls-file pptx-file csv-file txt-file rtf-file odt-file epub-file mobi-file
azw3-file jpg-file jpeg-file png-file gif-file webp-file avif-file svg-file bmp-file tiff-file heic-file raw-file
psd-file ai-file eps-file indd-file xd-file fig-file sketch-file mp3-file wav-file flac-file aac-file m4a-file
ogg-file opus-file wma-file mid-file mp4-file mkv-file mov-file avi-file webm-file flv-file wmv-file m3u8-file
srt-file vtt-file ass-file zip-file rar-file 7z-file tar-file gz-file tgz-file iso-file dmg-file exe-file msi-file
apk-file app-file deb-file rpm-file bat-file cmd-file ps1-file sh-file vbs-file js-file ts-file py-file java-file
c-file cpp-file cs-file go-file rs-file php-file rb-file swift-file kt-file sql-file html-file css-file json-file
xml-file yaml-file yml-file toml-file ini-file env-file log-file db-file sqlite-file bak-file tmp-file dat-file
bin-file dll-file sys-file reg-file lnk-file torrent-file ics-file vcf-file dxf-file dwg-file stl-file obj-file
fbx-file gltf-file glb-file step-file 3mf-file gcode-file ttf-file otf-file woff2-file ipynb-file md-file rproj-file
sav-file crdownload-file part-file abw-file zabw-file djvu-file hwp-file hwpx-file lwp-file sdw-file wpd-file wps-file
pages-file dot-file dotx-file docm-file rst-file tex-file odp-file ods-file odg-file key-file numbers-file pps-file
ppsx-file potx-file xlsm-file xltx-file tsv-file fb2-file lit-file pdb-file lrf-file cbz-file cbr-file bz2-file
xz-file zst-file lz4-file cab-file arj-file lha-file wim-file vhd-file squashfs-file emf-file wmf-file cdr-file
afdesign-file afphoto-file psb-file dds-file tga-file exr-file hdr-file jfif-file jp2-file ico-file cur-file woff-file
eot-file pfb-file fon-file dwt-file dxb-file iges-file sat-file skp-file blend-file ply-file amf-file
`;
const PAPER_PAGES = `
1-mm-graph-paper-a4 1-mm-graph-paper-a5 1-mm-graph-paper-a3 1-mm-graph-paper-letter 1-mm-graph-paper-legal
2-mm-graph-paper-a4 2-mm-graph-paper-a5 2-mm-graph-paper-a3 2-mm-graph-paper-letter 2-mm-graph-paper-legal
4-mm-graph-paper-a4 4-mm-graph-paper-a5 4-mm-graph-paper-a3 4-mm-graph-paper-letter 4-mm-graph-paper-legal
5-mm-graph-paper-a4 5-mm-graph-paper-a5 5-mm-graph-paper-a3 5-mm-graph-paper-letter 5-mm-graph-paper-legal
6-mm-graph-paper-a4 6-mm-graph-paper-a5 6-mm-graph-paper-a3 6-mm-graph-paper-letter 6-mm-graph-paper-legal
7-mm-graph-paper-a4 7-mm-graph-paper-a5 7-mm-graph-paper-a3 7-mm-graph-paper-letter 7-mm-graph-paper-legal
8-mm-graph-paper-a4 8-mm-graph-paper-a5 8-mm-graph-paper-a3 8-mm-graph-paper-letter 8-mm-graph-paper-legal
10-mm-graph-paper-a4 10-mm-graph-paper-a5 10-mm-graph-paper-a3 10-mm-graph-paper-letter 10-mm-graph-paper-legal
12-mm-graph-paper-a4 12-mm-graph-paper-a5 12-mm-graph-paper-a3 12-mm-graph-paper-letter 12-mm-graph-paper-legal
15-mm-graph-paper-a4 15-mm-graph-paper-a5 15-mm-graph-paper-a3 15-mm-graph-paper-letter 15-mm-graph-paper-legal
20-mm-graph-paper-a4 20-mm-graph-paper-a5 20-mm-graph-paper-a3 20-mm-graph-paper-letter 20-mm-graph-paper-legal
25-mm-graph-paper-a4 25-mm-graph-paper-a5 25-mm-graph-paper-a3 25-mm-graph-paper-letter 25-mm-graph-paper-legal
3-mm-dot-grid-paper-a4 3-mm-dot-grid-paper-a5 3-mm-dot-grid-paper-a3 3-mm-dot-grid-paper-letter
3-mm-dot-grid-paper-legal 4-mm-dot-grid-paper-a4 4-mm-dot-grid-paper-a5 4-mm-dot-grid-paper-a3
4-mm-dot-grid-paper-letter 4-mm-dot-grid-paper-legal 5-mm-dot-grid-paper-a4 5-mm-dot-grid-paper-a5
5-mm-dot-grid-paper-a3 5-mm-dot-grid-paper-letter 5-mm-dot-grid-paper-legal 6-mm-dot-grid-paper-a4
6-mm-dot-grid-paper-a5 6-mm-dot-grid-paper-a3 6-mm-dot-grid-paper-letter 6-mm-dot-grid-paper-legal
7-mm-dot-grid-paper-a4 7-mm-dot-grid-paper-a5 7-mm-dot-grid-paper-a3 7-mm-dot-grid-paper-letter
7-mm-dot-grid-paper-legal 8-mm-dot-grid-paper-a4 8-mm-dot-grid-paper-a5 8-mm-dot-grid-paper-a3
8-mm-dot-grid-paper-letter 8-mm-dot-grid-paper-legal 10-mm-dot-grid-paper-a4 10-mm-dot-grid-paper-a5
10-mm-dot-grid-paper-a3 10-mm-dot-grid-paper-letter 10-mm-dot-grid-paper-legal 5-mm-lined-paper-a4 5-mm-lined-paper-a5
5-mm-lined-paper-a3 5-mm-lined-paper-letter 5-mm-lined-paper-legal 6-mm-lined-paper-a4 6-mm-lined-paper-a5
6-mm-lined-paper-a3 6-mm-lined-paper-letter 6-mm-lined-paper-legal 7-mm-lined-paper-a4 7-mm-lined-paper-a5
7-mm-lined-paper-a3 7-mm-lined-paper-letter 7-mm-lined-paper-legal 8-mm-lined-paper-a4 8-mm-lined-paper-a5
8-mm-lined-paper-a3 8-mm-lined-paper-letter 8-mm-lined-paper-legal 9-mm-lined-paper-a4 9-mm-lined-paper-a5
9-mm-lined-paper-a3 9-mm-lined-paper-letter 9-mm-lined-paper-legal 10-mm-lined-paper-a4 10-mm-lined-paper-a5
10-mm-lined-paper-a3 10-mm-lined-paper-letter 10-mm-lined-paper-legal 12-mm-lined-paper-a4 12-mm-lined-paper-a5
12-mm-lined-paper-a3 12-mm-lined-paper-letter 12-mm-lined-paper-legal 15-mm-lined-paper-a4 15-mm-lined-paper-a5
15-mm-lined-paper-a3 15-mm-lined-paper-letter 15-mm-lined-paper-legal 4-mm-isometric-paper-a4 4-mm-isometric-paper-a5
4-mm-isometric-paper-a3 4-mm-isometric-paper-letter 4-mm-isometric-paper-legal 5-mm-isometric-paper-a4
5-mm-isometric-paper-a5 5-mm-isometric-paper-a3 5-mm-isometric-paper-letter 5-mm-isometric-paper-legal
6-mm-isometric-paper-a4 6-mm-isometric-paper-a5 6-mm-isometric-paper-a3 6-mm-isometric-paper-letter
6-mm-isometric-paper-legal 8-mm-isometric-paper-a4 8-mm-isometric-paper-a5 8-mm-isometric-paper-a3
8-mm-isometric-paper-letter 8-mm-isometric-paper-legal 10-mm-isometric-paper-a4 10-mm-isometric-paper-a5
10-mm-isometric-paper-a3 10-mm-isometric-paper-letter 10-mm-isometric-paper-legal 15-mm-isometric-paper-a4
15-mm-isometric-paper-a5 15-mm-isometric-paper-a3 15-mm-isometric-paper-letter 15-mm-isometric-paper-legal
20-mm-isometric-paper-a4 20-mm-isometric-paper-a5 20-mm-isometric-paper-a3 20-mm-isometric-paper-letter
20-mm-isometric-paper-legal 5-mm-isometric-dot-paper-a4 5-mm-isometric-dot-paper-a5 5-mm-isometric-dot-paper-a3
5-mm-isometric-dot-paper-letter 5-mm-isometric-dot-paper-legal 8-mm-isometric-dot-paper-a4 8-mm-isometric-dot-paper-a5
8-mm-isometric-dot-paper-a3 8-mm-isometric-dot-paper-letter 8-mm-isometric-dot-paper-legal
10-mm-isometric-dot-paper-a4 10-mm-isometric-dot-paper-a5 10-mm-isometric-dot-paper-a3
10-mm-isometric-dot-paper-letter 10-mm-isometric-dot-paper-legal 15-mm-isometric-dot-paper-a4
15-mm-isometric-dot-paper-a5 15-mm-isometric-dot-paper-a3 15-mm-isometric-dot-paper-letter
15-mm-isometric-dot-paper-legal 4-mm-hexagonal-paper-a4 4-mm-hexagonal-paper-a5 4-mm-hexagonal-paper-a3
4-mm-hexagonal-paper-letter 4-mm-hexagonal-paper-legal 5-mm-hexagonal-paper-a4 5-mm-hexagonal-paper-a5
5-mm-hexagonal-paper-a3 5-mm-hexagonal-paper-letter 5-mm-hexagonal-paper-legal 6-mm-hexagonal-paper-a4
6-mm-hexagonal-paper-a5 6-mm-hexagonal-paper-a3 6-mm-hexagonal-paper-letter 6-mm-hexagonal-paper-legal
8-mm-hexagonal-paper-a4 8-mm-hexagonal-paper-a5 8-mm-hexagonal-paper-a3 8-mm-hexagonal-paper-letter
8-mm-hexagonal-paper-legal 10-mm-hexagonal-paper-a4 10-mm-hexagonal-paper-a5 10-mm-hexagonal-paper-a3
10-mm-hexagonal-paper-letter 10-mm-hexagonal-paper-legal 12-mm-hexagonal-paper-a4 12-mm-hexagonal-paper-a5
12-mm-hexagonal-paper-a3 12-mm-hexagonal-paper-letter 12-mm-hexagonal-paper-legal 15-mm-hexagonal-paper-a4
15-mm-hexagonal-paper-a5 15-mm-hexagonal-paper-a3 15-mm-hexagonal-paper-letter 15-mm-hexagonal-paper-legal
1-mm-engineering-squared-paper-with-bold-lines-a4 1-mm-engineering-squared-paper-with-bold-lines-a5
1-mm-engineering-squared-paper-with-bold-lines-a3 1-mm-engineering-squared-paper-with-bold-lines-letter
1-mm-engineering-squared-paper-with-bold-lines-legal 2-mm-engineering-squared-paper-with-bold-lines-a4
2-mm-engineering-squared-paper-with-bold-lines-a5 2-mm-engineering-squared-paper-with-bold-lines-a3
2-mm-engineering-squared-paper-with-bold-lines-letter 2-mm-engineering-squared-paper-with-bold-lines-legal
5-mm-engineering-squared-paper-with-bold-lines-a4 5-mm-engineering-squared-paper-with-bold-lines-a5
5-mm-engineering-squared-paper-with-bold-lines-a3 5-mm-engineering-squared-paper-with-bold-lines-letter
5-mm-engineering-squared-paper-with-bold-lines-legal 6-mm-cornell-note-paper-a4 6-mm-cornell-note-paper-a5
6-mm-cornell-note-paper-a3 6-mm-cornell-note-paper-letter 6-mm-cornell-note-paper-legal 7-mm-cornell-note-paper-a4
7-mm-cornell-note-paper-a5 7-mm-cornell-note-paper-a3 7-mm-cornell-note-paper-letter 7-mm-cornell-note-paper-legal
8-mm-cornell-note-paper-a4 8-mm-cornell-note-paper-a5 8-mm-cornell-note-paper-a3 8-mm-cornell-note-paper-letter
8-mm-cornell-note-paper-legal 6-mm-music-staff-paper-a4 6-mm-music-staff-paper-a5 6-mm-music-staff-paper-a3
6-mm-music-staff-paper-letter 6-mm-music-staff-paper-legal 8-mm-music-staff-paper-a4 8-mm-music-staff-paper-a5
8-mm-music-staff-paper-a3 8-mm-music-staff-paper-letter 8-mm-music-staff-paper-legal 10-mm-music-staff-paper-a4
10-mm-music-staff-paper-a5 10-mm-music-staff-paper-a3 10-mm-music-staff-paper-letter 10-mm-music-staff-paper-legal
6-mm-calligraphy-slant-guide-paper-a4 6-mm-calligraphy-slant-guide-paper-a5 6-mm-calligraphy-slant-guide-paper-a3
6-mm-calligraphy-slant-guide-paper-letter 6-mm-calligraphy-slant-guide-paper-legal
8-mm-calligraphy-slant-guide-paper-a4 8-mm-calligraphy-slant-guide-paper-a5 8-mm-calligraphy-slant-guide-paper-a3
8-mm-calligraphy-slant-guide-paper-letter 8-mm-calligraphy-slant-guide-paper-legal
10-mm-calligraphy-slant-guide-paper-a4 10-mm-calligraphy-slant-guide-paper-a5 10-mm-calligraphy-slant-guide-paper-a3
10-mm-calligraphy-slant-guide-paper-letter 10-mm-calligraphy-slant-guide-paper-legal
12-mm-calligraphy-slant-guide-paper-a4 12-mm-calligraphy-slant-guide-paper-a5 12-mm-calligraphy-slant-guide-paper-a3
12-mm-calligraphy-slant-guide-paper-letter 12-mm-calligraphy-slant-guide-paper-legal
8-mm-four-line-handwriting-paper-a4 8-mm-four-line-handwriting-paper-a5 8-mm-four-line-handwriting-paper-a3
8-mm-four-line-handwriting-paper-letter 8-mm-four-line-handwriting-paper-legal 10-mm-four-line-handwriting-paper-a4
10-mm-four-line-handwriting-paper-a5 10-mm-four-line-handwriting-paper-a3 10-mm-four-line-handwriting-paper-letter
10-mm-four-line-handwriting-paper-legal 12-mm-four-line-handwriting-paper-a4 12-mm-four-line-handwriting-paper-a5
12-mm-four-line-handwriting-paper-a3 12-mm-four-line-handwriting-paper-letter 12-mm-four-line-handwriting-paper-legal
15-mm-four-line-handwriting-paper-a4 15-mm-four-line-handwriting-paper-a5 15-mm-four-line-handwriting-paper-a3
15-mm-four-line-handwriting-paper-letter 15-mm-four-line-handwriting-paper-legal 5-mm-polar-graph-paper-a4
5-mm-polar-graph-paper-a5 5-mm-polar-graph-paper-a3 5-mm-polar-graph-paper-letter 5-mm-polar-graph-paper-legal
10-mm-polar-graph-paper-a4 10-mm-polar-graph-paper-a5 10-mm-polar-graph-paper-a3 10-mm-polar-graph-paper-letter
10-mm-polar-graph-paper-legal 15-mm-polar-graph-paper-a4 15-mm-polar-graph-paper-a5 15-mm-polar-graph-paper-a3
15-mm-polar-graph-paper-letter 15-mm-polar-graph-paper-legal
`;


// The spur gear drawings were the same drawing 1646 times over, with the module and the tooth count filled in: every
// module crossed with every count from 10 to 100, and then more counts added just to reach a round number of tools. One
// maker with those two as boxes covers all of them, and the gaps between them as well.
const GEAR_PAGES = `
spur-gear-module-0-5-10-teeth spur-gear-module-0-5-11-teeth spur-gear-module-0-5-12-teeth
spur-gear-module-0-5-13-teeth spur-gear-module-0-5-14-teeth spur-gear-module-0-5-15-teeth
spur-gear-module-0-5-16-teeth spur-gear-module-0-5-17-teeth spur-gear-module-0-5-18-teeth
spur-gear-module-0-5-19-teeth spur-gear-module-0-5-20-teeth spur-gear-module-0-5-21-teeth
spur-gear-module-0-5-22-teeth spur-gear-module-0-5-23-teeth spur-gear-module-0-5-24-teeth
spur-gear-module-0-5-25-teeth spur-gear-module-0-5-26-teeth spur-gear-module-0-5-27-teeth
spur-gear-module-0-5-28-teeth spur-gear-module-0-5-29-teeth spur-gear-module-0-5-30-teeth
spur-gear-module-0-5-31-teeth spur-gear-module-0-5-32-teeth spur-gear-module-0-5-33-teeth
spur-gear-module-0-5-34-teeth spur-gear-module-0-5-35-teeth spur-gear-module-0-5-36-teeth
spur-gear-module-0-5-37-teeth spur-gear-module-0-5-38-teeth spur-gear-module-0-5-39-teeth
spur-gear-module-0-5-40-teeth spur-gear-module-0-5-41-teeth spur-gear-module-0-5-42-teeth
spur-gear-module-0-5-43-teeth spur-gear-module-0-5-44-teeth spur-gear-module-0-5-45-teeth
spur-gear-module-0-5-46-teeth spur-gear-module-0-5-47-teeth spur-gear-module-0-5-48-teeth
spur-gear-module-0-5-49-teeth spur-gear-module-0-5-50-teeth spur-gear-module-0-5-51-teeth
spur-gear-module-0-5-52-teeth spur-gear-module-0-5-53-teeth spur-gear-module-0-5-54-teeth
spur-gear-module-0-5-55-teeth spur-gear-module-0-5-56-teeth spur-gear-module-0-5-57-teeth
spur-gear-module-0-5-58-teeth spur-gear-module-0-5-59-teeth spur-gear-module-0-5-60-teeth
spur-gear-module-0-5-61-teeth spur-gear-module-0-5-62-teeth spur-gear-module-0-5-63-teeth
spur-gear-module-0-5-64-teeth spur-gear-module-0-5-65-teeth spur-gear-module-0-5-66-teeth
spur-gear-module-0-5-67-teeth spur-gear-module-0-5-68-teeth spur-gear-module-0-5-69-teeth
spur-gear-module-0-5-70-teeth spur-gear-module-0-5-71-teeth spur-gear-module-0-5-72-teeth
spur-gear-module-0-5-73-teeth spur-gear-module-0-5-74-teeth spur-gear-module-0-5-75-teeth
spur-gear-module-0-5-76-teeth spur-gear-module-0-5-77-teeth spur-gear-module-0-5-78-teeth
spur-gear-module-0-5-79-teeth spur-gear-module-0-5-80-teeth spur-gear-module-0-5-81-teeth
spur-gear-module-0-5-82-teeth spur-gear-module-0-5-83-teeth spur-gear-module-0-5-84-teeth
spur-gear-module-0-5-85-teeth spur-gear-module-0-5-86-teeth spur-gear-module-0-5-87-teeth
spur-gear-module-0-5-88-teeth spur-gear-module-0-5-89-teeth spur-gear-module-0-5-90-teeth
spur-gear-module-0-5-91-teeth spur-gear-module-0-5-92-teeth spur-gear-module-0-5-93-teeth
spur-gear-module-0-5-94-teeth spur-gear-module-0-5-95-teeth spur-gear-module-0-5-96-teeth
spur-gear-module-0-5-97-teeth spur-gear-module-0-5-98-teeth spur-gear-module-0-5-99-teeth
spur-gear-module-0-5-100-teeth spur-gear-module-0-8-10-teeth spur-gear-module-0-8-11-teeth
spur-gear-module-0-8-12-teeth spur-gear-module-0-8-13-teeth spur-gear-module-0-8-14-teeth
spur-gear-module-0-8-15-teeth spur-gear-module-0-8-16-teeth spur-gear-module-0-8-17-teeth
spur-gear-module-0-8-18-teeth spur-gear-module-0-8-19-teeth spur-gear-module-0-8-20-teeth
spur-gear-module-0-8-21-teeth spur-gear-module-0-8-22-teeth spur-gear-module-0-8-23-teeth
spur-gear-module-0-8-24-teeth spur-gear-module-0-8-25-teeth spur-gear-module-0-8-26-teeth
spur-gear-module-0-8-27-teeth spur-gear-module-0-8-28-teeth spur-gear-module-0-8-29-teeth
spur-gear-module-0-8-30-teeth spur-gear-module-0-8-31-teeth spur-gear-module-0-8-32-teeth
spur-gear-module-0-8-33-teeth spur-gear-module-0-8-34-teeth spur-gear-module-0-8-35-teeth
spur-gear-module-0-8-36-teeth spur-gear-module-0-8-37-teeth spur-gear-module-0-8-38-teeth
spur-gear-module-0-8-39-teeth spur-gear-module-0-8-40-teeth spur-gear-module-0-8-41-teeth
spur-gear-module-0-8-42-teeth spur-gear-module-0-8-43-teeth spur-gear-module-0-8-44-teeth
spur-gear-module-0-8-45-teeth spur-gear-module-0-8-46-teeth spur-gear-module-0-8-47-teeth
spur-gear-module-0-8-48-teeth spur-gear-module-0-8-49-teeth spur-gear-module-0-8-50-teeth
spur-gear-module-0-8-51-teeth spur-gear-module-0-8-52-teeth spur-gear-module-0-8-53-teeth
spur-gear-module-0-8-54-teeth spur-gear-module-0-8-55-teeth spur-gear-module-0-8-56-teeth
spur-gear-module-0-8-57-teeth spur-gear-module-0-8-58-teeth spur-gear-module-0-8-59-teeth
spur-gear-module-0-8-60-teeth spur-gear-module-0-8-61-teeth spur-gear-module-0-8-62-teeth
spur-gear-module-0-8-63-teeth spur-gear-module-0-8-64-teeth spur-gear-module-0-8-65-teeth
spur-gear-module-0-8-66-teeth spur-gear-module-0-8-67-teeth spur-gear-module-0-8-68-teeth
spur-gear-module-0-8-69-teeth spur-gear-module-0-8-70-teeth spur-gear-module-0-8-71-teeth
spur-gear-module-0-8-72-teeth spur-gear-module-0-8-73-teeth spur-gear-module-0-8-74-teeth
spur-gear-module-0-8-75-teeth spur-gear-module-0-8-76-teeth spur-gear-module-0-8-77-teeth
spur-gear-module-0-8-78-teeth spur-gear-module-0-8-79-teeth spur-gear-module-0-8-80-teeth
spur-gear-module-0-8-81-teeth spur-gear-module-0-8-82-teeth spur-gear-module-0-8-83-teeth
spur-gear-module-0-8-84-teeth spur-gear-module-0-8-85-teeth spur-gear-module-0-8-86-teeth
spur-gear-module-0-8-87-teeth spur-gear-module-0-8-88-teeth spur-gear-module-0-8-89-teeth
spur-gear-module-0-8-90-teeth spur-gear-module-0-8-91-teeth spur-gear-module-0-8-92-teeth
spur-gear-module-0-8-93-teeth spur-gear-module-0-8-94-teeth spur-gear-module-0-8-95-teeth
spur-gear-module-0-8-96-teeth spur-gear-module-0-8-97-teeth spur-gear-module-0-8-98-teeth
spur-gear-module-0-8-99-teeth spur-gear-module-0-8-100-teeth spur-gear-module-1-10-teeth spur-gear-module-1-11-teeth
spur-gear-module-1-12-teeth spur-gear-module-1-13-teeth spur-gear-module-1-14-teeth spur-gear-module-1-15-teeth
spur-gear-module-1-16-teeth spur-gear-module-1-17-teeth spur-gear-module-1-18-teeth spur-gear-module-1-19-teeth
spur-gear-module-1-20-teeth spur-gear-module-1-21-teeth spur-gear-module-1-22-teeth spur-gear-module-1-23-teeth
spur-gear-module-1-24-teeth spur-gear-module-1-25-teeth spur-gear-module-1-26-teeth spur-gear-module-1-27-teeth
spur-gear-module-1-28-teeth spur-gear-module-1-29-teeth spur-gear-module-1-30-teeth spur-gear-module-1-31-teeth
spur-gear-module-1-32-teeth spur-gear-module-1-33-teeth spur-gear-module-1-34-teeth spur-gear-module-1-35-teeth
spur-gear-module-1-36-teeth spur-gear-module-1-37-teeth spur-gear-module-1-38-teeth spur-gear-module-1-39-teeth
spur-gear-module-1-40-teeth spur-gear-module-1-41-teeth spur-gear-module-1-42-teeth spur-gear-module-1-43-teeth
spur-gear-module-1-44-teeth spur-gear-module-1-45-teeth spur-gear-module-1-46-teeth spur-gear-module-1-47-teeth
spur-gear-module-1-48-teeth spur-gear-module-1-49-teeth spur-gear-module-1-50-teeth spur-gear-module-1-51-teeth
spur-gear-module-1-52-teeth spur-gear-module-1-53-teeth spur-gear-module-1-54-teeth spur-gear-module-1-55-teeth
spur-gear-module-1-56-teeth spur-gear-module-1-57-teeth spur-gear-module-1-58-teeth spur-gear-module-1-59-teeth
spur-gear-module-1-60-teeth spur-gear-module-1-61-teeth spur-gear-module-1-62-teeth spur-gear-module-1-63-teeth
spur-gear-module-1-64-teeth spur-gear-module-1-65-teeth spur-gear-module-1-66-teeth spur-gear-module-1-67-teeth
spur-gear-module-1-68-teeth spur-gear-module-1-69-teeth spur-gear-module-1-70-teeth spur-gear-module-1-71-teeth
spur-gear-module-1-72-teeth spur-gear-module-1-73-teeth spur-gear-module-1-74-teeth spur-gear-module-1-75-teeth
spur-gear-module-1-76-teeth spur-gear-module-1-77-teeth spur-gear-module-1-78-teeth spur-gear-module-1-79-teeth
spur-gear-module-1-80-teeth spur-gear-module-1-81-teeth spur-gear-module-1-82-teeth spur-gear-module-1-83-teeth
spur-gear-module-1-84-teeth spur-gear-module-1-85-teeth spur-gear-module-1-86-teeth spur-gear-module-1-87-teeth
spur-gear-module-1-88-teeth spur-gear-module-1-89-teeth spur-gear-module-1-90-teeth spur-gear-module-1-91-teeth
spur-gear-module-1-92-teeth spur-gear-module-1-93-teeth spur-gear-module-1-94-teeth spur-gear-module-1-95-teeth
spur-gear-module-1-96-teeth spur-gear-module-1-97-teeth spur-gear-module-1-98-teeth spur-gear-module-1-99-teeth
spur-gear-module-1-100-teeth spur-gear-module-1-25-10-teeth spur-gear-module-1-25-11-teeth
spur-gear-module-1-25-12-teeth spur-gear-module-1-25-13-teeth spur-gear-module-1-25-14-teeth
spur-gear-module-1-25-15-teeth spur-gear-module-1-25-16-teeth spur-gear-module-1-25-17-teeth
spur-gear-module-1-25-18-teeth spur-gear-module-1-25-19-teeth spur-gear-module-1-25-20-teeth
spur-gear-module-1-25-21-teeth spur-gear-module-1-25-22-teeth spur-gear-module-1-25-23-teeth
spur-gear-module-1-25-24-teeth spur-gear-module-1-25-25-teeth spur-gear-module-1-25-26-teeth
spur-gear-module-1-25-27-teeth spur-gear-module-1-25-28-teeth spur-gear-module-1-25-29-teeth
spur-gear-module-1-25-30-teeth spur-gear-module-1-25-31-teeth spur-gear-module-1-25-32-teeth
spur-gear-module-1-25-33-teeth spur-gear-module-1-25-34-teeth spur-gear-module-1-25-35-teeth
spur-gear-module-1-25-36-teeth spur-gear-module-1-25-37-teeth spur-gear-module-1-25-38-teeth
spur-gear-module-1-25-39-teeth spur-gear-module-1-25-40-teeth spur-gear-module-1-25-41-teeth
spur-gear-module-1-25-42-teeth spur-gear-module-1-25-43-teeth spur-gear-module-1-25-44-teeth
spur-gear-module-1-25-45-teeth spur-gear-module-1-25-46-teeth spur-gear-module-1-25-47-teeth
spur-gear-module-1-25-48-teeth spur-gear-module-1-25-49-teeth spur-gear-module-1-25-50-teeth
spur-gear-module-1-25-51-teeth spur-gear-module-1-25-52-teeth spur-gear-module-1-25-53-teeth
spur-gear-module-1-25-54-teeth spur-gear-module-1-25-55-teeth spur-gear-module-1-25-56-teeth
spur-gear-module-1-25-57-teeth spur-gear-module-1-25-58-teeth spur-gear-module-1-25-59-teeth
spur-gear-module-1-25-60-teeth spur-gear-module-1-25-61-teeth spur-gear-module-1-25-62-teeth
spur-gear-module-1-25-63-teeth spur-gear-module-1-25-64-teeth spur-gear-module-1-25-65-teeth
spur-gear-module-1-25-66-teeth spur-gear-module-1-25-67-teeth spur-gear-module-1-25-68-teeth
spur-gear-module-1-25-69-teeth spur-gear-module-1-25-70-teeth spur-gear-module-1-25-71-teeth
spur-gear-module-1-25-72-teeth spur-gear-module-1-25-73-teeth spur-gear-module-1-25-74-teeth
spur-gear-module-1-25-75-teeth spur-gear-module-1-25-76-teeth spur-gear-module-1-25-77-teeth
spur-gear-module-1-25-78-teeth spur-gear-module-1-25-79-teeth spur-gear-module-1-25-80-teeth
spur-gear-module-1-25-81-teeth spur-gear-module-1-25-82-teeth spur-gear-module-1-25-83-teeth
spur-gear-module-1-25-84-teeth spur-gear-module-1-25-85-teeth spur-gear-module-1-25-86-teeth
spur-gear-module-1-25-87-teeth spur-gear-module-1-25-88-teeth spur-gear-module-1-25-89-teeth
spur-gear-module-1-25-90-teeth spur-gear-module-1-25-91-teeth spur-gear-module-1-25-92-teeth
spur-gear-module-1-25-93-teeth spur-gear-module-1-25-94-teeth spur-gear-module-1-25-95-teeth
spur-gear-module-1-25-96-teeth spur-gear-module-1-25-97-teeth spur-gear-module-1-25-98-teeth
spur-gear-module-1-25-99-teeth spur-gear-module-1-25-100-teeth spur-gear-module-1-5-10-teeth
spur-gear-module-1-5-11-teeth spur-gear-module-1-5-12-teeth spur-gear-module-1-5-13-teeth
spur-gear-module-1-5-14-teeth spur-gear-module-1-5-15-teeth spur-gear-module-1-5-16-teeth
spur-gear-module-1-5-17-teeth spur-gear-module-1-5-18-teeth spur-gear-module-1-5-19-teeth
spur-gear-module-1-5-20-teeth spur-gear-module-1-5-21-teeth spur-gear-module-1-5-22-teeth
spur-gear-module-1-5-23-teeth spur-gear-module-1-5-24-teeth spur-gear-module-1-5-25-teeth
spur-gear-module-1-5-26-teeth spur-gear-module-1-5-27-teeth spur-gear-module-1-5-28-teeth
spur-gear-module-1-5-29-teeth spur-gear-module-1-5-30-teeth spur-gear-module-1-5-31-teeth
spur-gear-module-1-5-32-teeth spur-gear-module-1-5-33-teeth spur-gear-module-1-5-34-teeth
spur-gear-module-1-5-35-teeth spur-gear-module-1-5-36-teeth spur-gear-module-1-5-37-teeth
spur-gear-module-1-5-38-teeth spur-gear-module-1-5-39-teeth spur-gear-module-1-5-40-teeth
spur-gear-module-1-5-41-teeth spur-gear-module-1-5-42-teeth spur-gear-module-1-5-43-teeth
spur-gear-module-1-5-44-teeth spur-gear-module-1-5-45-teeth spur-gear-module-1-5-46-teeth
spur-gear-module-1-5-47-teeth spur-gear-module-1-5-48-teeth spur-gear-module-1-5-49-teeth
spur-gear-module-1-5-50-teeth spur-gear-module-1-5-51-teeth spur-gear-module-1-5-52-teeth
spur-gear-module-1-5-53-teeth spur-gear-module-1-5-54-teeth spur-gear-module-1-5-55-teeth
spur-gear-module-1-5-56-teeth spur-gear-module-1-5-57-teeth spur-gear-module-1-5-58-teeth
spur-gear-module-1-5-59-teeth spur-gear-module-1-5-60-teeth spur-gear-module-1-5-61-teeth
spur-gear-module-1-5-62-teeth spur-gear-module-1-5-63-teeth spur-gear-module-1-5-64-teeth
spur-gear-module-1-5-65-teeth spur-gear-module-1-5-66-teeth spur-gear-module-1-5-67-teeth
spur-gear-module-1-5-68-teeth spur-gear-module-1-5-69-teeth spur-gear-module-1-5-70-teeth
spur-gear-module-1-5-71-teeth spur-gear-module-1-5-72-teeth spur-gear-module-1-5-73-teeth
spur-gear-module-1-5-74-teeth spur-gear-module-1-5-75-teeth spur-gear-module-1-5-76-teeth
spur-gear-module-1-5-77-teeth spur-gear-module-1-5-78-teeth spur-gear-module-1-5-79-teeth
spur-gear-module-1-5-80-teeth spur-gear-module-1-5-81-teeth spur-gear-module-1-5-82-teeth
spur-gear-module-1-5-83-teeth spur-gear-module-1-5-84-teeth spur-gear-module-1-5-85-teeth
spur-gear-module-1-5-86-teeth spur-gear-module-1-5-87-teeth spur-gear-module-1-5-88-teeth
spur-gear-module-1-5-89-teeth spur-gear-module-1-5-90-teeth spur-gear-module-1-5-91-teeth
spur-gear-module-1-5-92-teeth spur-gear-module-1-5-93-teeth spur-gear-module-1-5-94-teeth
spur-gear-module-1-5-95-teeth spur-gear-module-1-5-96-teeth spur-gear-module-1-5-97-teeth
spur-gear-module-1-5-98-teeth spur-gear-module-1-5-99-teeth spur-gear-module-1-5-100-teeth spur-gear-module-2-10-teeth
spur-gear-module-2-11-teeth spur-gear-module-2-12-teeth spur-gear-module-2-13-teeth spur-gear-module-2-14-teeth
spur-gear-module-2-15-teeth spur-gear-module-2-16-teeth spur-gear-module-2-17-teeth spur-gear-module-2-18-teeth
spur-gear-module-2-19-teeth spur-gear-module-2-20-teeth spur-gear-module-2-21-teeth spur-gear-module-2-22-teeth
spur-gear-module-2-23-teeth spur-gear-module-2-24-teeth spur-gear-module-2-25-teeth spur-gear-module-2-26-teeth
spur-gear-module-2-27-teeth spur-gear-module-2-28-teeth spur-gear-module-2-29-teeth spur-gear-module-2-30-teeth
spur-gear-module-2-31-teeth spur-gear-module-2-32-teeth spur-gear-module-2-33-teeth spur-gear-module-2-34-teeth
spur-gear-module-2-35-teeth spur-gear-module-2-36-teeth spur-gear-module-2-37-teeth spur-gear-module-2-38-teeth
spur-gear-module-2-39-teeth spur-gear-module-2-40-teeth spur-gear-module-2-41-teeth spur-gear-module-2-42-teeth
spur-gear-module-2-43-teeth spur-gear-module-2-44-teeth spur-gear-module-2-45-teeth spur-gear-module-2-46-teeth
spur-gear-module-2-47-teeth spur-gear-module-2-48-teeth spur-gear-module-2-49-teeth spur-gear-module-2-50-teeth
spur-gear-module-2-51-teeth spur-gear-module-2-52-teeth spur-gear-module-2-53-teeth spur-gear-module-2-54-teeth
spur-gear-module-2-55-teeth spur-gear-module-2-56-teeth spur-gear-module-2-57-teeth spur-gear-module-2-58-teeth
spur-gear-module-2-59-teeth spur-gear-module-2-60-teeth spur-gear-module-2-61-teeth spur-gear-module-2-62-teeth
spur-gear-module-2-63-teeth spur-gear-module-2-64-teeth spur-gear-module-2-65-teeth spur-gear-module-2-66-teeth
spur-gear-module-2-67-teeth spur-gear-module-2-68-teeth spur-gear-module-2-69-teeth spur-gear-module-2-70-teeth
spur-gear-module-2-71-teeth spur-gear-module-2-72-teeth spur-gear-module-2-73-teeth spur-gear-module-2-74-teeth
spur-gear-module-2-75-teeth spur-gear-module-2-76-teeth spur-gear-module-2-77-teeth spur-gear-module-2-78-teeth
spur-gear-module-2-79-teeth spur-gear-module-2-80-teeth spur-gear-module-2-81-teeth spur-gear-module-2-82-teeth
spur-gear-module-2-83-teeth spur-gear-module-2-84-teeth spur-gear-module-2-85-teeth spur-gear-module-2-86-teeth
spur-gear-module-2-87-teeth spur-gear-module-2-88-teeth spur-gear-module-2-89-teeth spur-gear-module-2-90-teeth
spur-gear-module-2-91-teeth spur-gear-module-2-92-teeth spur-gear-module-2-93-teeth spur-gear-module-2-94-teeth
spur-gear-module-2-95-teeth spur-gear-module-2-96-teeth spur-gear-module-2-97-teeth spur-gear-module-2-98-teeth
spur-gear-module-2-99-teeth spur-gear-module-2-100-teeth spur-gear-module-2-5-10-teeth spur-gear-module-2-5-11-teeth
spur-gear-module-2-5-12-teeth spur-gear-module-2-5-13-teeth spur-gear-module-2-5-14-teeth
spur-gear-module-2-5-15-teeth spur-gear-module-2-5-16-teeth spur-gear-module-2-5-17-teeth
spur-gear-module-2-5-18-teeth spur-gear-module-2-5-19-teeth spur-gear-module-2-5-20-teeth
spur-gear-module-2-5-21-teeth spur-gear-module-2-5-22-teeth spur-gear-module-2-5-23-teeth
spur-gear-module-2-5-24-teeth spur-gear-module-2-5-25-teeth spur-gear-module-2-5-26-teeth
spur-gear-module-2-5-27-teeth spur-gear-module-2-5-28-teeth spur-gear-module-2-5-29-teeth
spur-gear-module-2-5-30-teeth spur-gear-module-2-5-31-teeth spur-gear-module-2-5-32-teeth
spur-gear-module-2-5-33-teeth spur-gear-module-2-5-34-teeth spur-gear-module-2-5-35-teeth
spur-gear-module-2-5-36-teeth spur-gear-module-2-5-37-teeth spur-gear-module-2-5-38-teeth
spur-gear-module-2-5-39-teeth spur-gear-module-2-5-40-teeth spur-gear-module-2-5-41-teeth
spur-gear-module-2-5-42-teeth spur-gear-module-2-5-43-teeth spur-gear-module-2-5-44-teeth
spur-gear-module-2-5-45-teeth spur-gear-module-2-5-46-teeth spur-gear-module-2-5-47-teeth
spur-gear-module-2-5-48-teeth spur-gear-module-2-5-49-teeth spur-gear-module-2-5-50-teeth
spur-gear-module-2-5-51-teeth spur-gear-module-2-5-52-teeth spur-gear-module-2-5-53-teeth
spur-gear-module-2-5-54-teeth spur-gear-module-2-5-55-teeth spur-gear-module-2-5-56-teeth
spur-gear-module-2-5-57-teeth spur-gear-module-2-5-58-teeth spur-gear-module-2-5-59-teeth
spur-gear-module-2-5-60-teeth spur-gear-module-2-5-61-teeth spur-gear-module-2-5-62-teeth
spur-gear-module-2-5-63-teeth spur-gear-module-2-5-64-teeth spur-gear-module-2-5-65-teeth
spur-gear-module-2-5-66-teeth spur-gear-module-2-5-67-teeth spur-gear-module-2-5-68-teeth
spur-gear-module-2-5-69-teeth spur-gear-module-2-5-70-teeth spur-gear-module-2-5-71-teeth
spur-gear-module-2-5-72-teeth spur-gear-module-2-5-73-teeth spur-gear-module-2-5-74-teeth
spur-gear-module-2-5-75-teeth spur-gear-module-2-5-76-teeth spur-gear-module-2-5-77-teeth
spur-gear-module-2-5-78-teeth spur-gear-module-2-5-79-teeth spur-gear-module-2-5-80-teeth
spur-gear-module-2-5-81-teeth spur-gear-module-2-5-82-teeth spur-gear-module-2-5-83-teeth
spur-gear-module-2-5-84-teeth spur-gear-module-2-5-85-teeth spur-gear-module-2-5-86-teeth
spur-gear-module-2-5-87-teeth spur-gear-module-2-5-88-teeth spur-gear-module-2-5-89-teeth
spur-gear-module-2-5-90-teeth spur-gear-module-2-5-91-teeth spur-gear-module-2-5-92-teeth
spur-gear-module-2-5-93-teeth spur-gear-module-2-5-94-teeth spur-gear-module-2-5-95-teeth
spur-gear-module-2-5-96-teeth spur-gear-module-2-5-97-teeth spur-gear-module-2-5-98-teeth
spur-gear-module-2-5-99-teeth spur-gear-module-2-5-100-teeth spur-gear-module-3-10-teeth spur-gear-module-3-11-teeth
spur-gear-module-3-12-teeth spur-gear-module-3-13-teeth spur-gear-module-3-14-teeth spur-gear-module-3-15-teeth
spur-gear-module-3-16-teeth spur-gear-module-3-17-teeth spur-gear-module-3-18-teeth spur-gear-module-3-19-teeth
spur-gear-module-3-20-teeth spur-gear-module-3-21-teeth spur-gear-module-3-22-teeth spur-gear-module-3-23-teeth
spur-gear-module-3-24-teeth spur-gear-module-3-25-teeth spur-gear-module-3-26-teeth spur-gear-module-3-27-teeth
spur-gear-module-3-28-teeth spur-gear-module-3-29-teeth spur-gear-module-3-30-teeth spur-gear-module-3-31-teeth
spur-gear-module-3-32-teeth spur-gear-module-3-33-teeth spur-gear-module-3-34-teeth spur-gear-module-3-35-teeth
spur-gear-module-3-36-teeth spur-gear-module-3-37-teeth spur-gear-module-3-38-teeth spur-gear-module-3-39-teeth
spur-gear-module-3-40-teeth spur-gear-module-3-41-teeth spur-gear-module-3-42-teeth spur-gear-module-3-43-teeth
spur-gear-module-3-44-teeth spur-gear-module-3-45-teeth spur-gear-module-3-46-teeth spur-gear-module-3-47-teeth
spur-gear-module-3-48-teeth spur-gear-module-3-49-teeth spur-gear-module-3-50-teeth spur-gear-module-3-51-teeth
spur-gear-module-3-52-teeth spur-gear-module-3-53-teeth spur-gear-module-3-54-teeth spur-gear-module-3-55-teeth
spur-gear-module-3-56-teeth spur-gear-module-3-57-teeth spur-gear-module-3-58-teeth spur-gear-module-3-59-teeth
spur-gear-module-3-60-teeth spur-gear-module-3-61-teeth spur-gear-module-3-62-teeth spur-gear-module-3-63-teeth
spur-gear-module-3-64-teeth spur-gear-module-3-65-teeth spur-gear-module-3-66-teeth spur-gear-module-3-67-teeth
spur-gear-module-3-68-teeth spur-gear-module-3-69-teeth spur-gear-module-3-70-teeth spur-gear-module-3-71-teeth
spur-gear-module-3-72-teeth spur-gear-module-3-73-teeth spur-gear-module-3-74-teeth spur-gear-module-3-75-teeth
spur-gear-module-3-76-teeth spur-gear-module-3-77-teeth spur-gear-module-3-78-teeth spur-gear-module-3-79-teeth
spur-gear-module-3-80-teeth spur-gear-module-3-81-teeth spur-gear-module-3-82-teeth spur-gear-module-3-83-teeth
spur-gear-module-3-84-teeth spur-gear-module-3-85-teeth spur-gear-module-3-86-teeth spur-gear-module-3-87-teeth
spur-gear-module-3-88-teeth spur-gear-module-3-89-teeth spur-gear-module-3-90-teeth spur-gear-module-3-91-teeth
spur-gear-module-3-92-teeth spur-gear-module-3-93-teeth spur-gear-module-3-94-teeth spur-gear-module-3-95-teeth
spur-gear-module-3-96-teeth spur-gear-module-3-97-teeth spur-gear-module-3-98-teeth spur-gear-module-3-99-teeth
spur-gear-module-3-100-teeth spur-gear-module-4-10-teeth spur-gear-module-4-11-teeth spur-gear-module-4-12-teeth
spur-gear-module-4-13-teeth spur-gear-module-4-14-teeth spur-gear-module-4-15-teeth spur-gear-module-4-16-teeth
spur-gear-module-4-17-teeth spur-gear-module-4-18-teeth spur-gear-module-4-19-teeth spur-gear-module-4-20-teeth
spur-gear-module-4-21-teeth spur-gear-module-4-22-teeth spur-gear-module-4-23-teeth spur-gear-module-4-24-teeth
spur-gear-module-4-25-teeth spur-gear-module-4-26-teeth spur-gear-module-4-27-teeth spur-gear-module-4-28-teeth
spur-gear-module-4-29-teeth spur-gear-module-4-30-teeth spur-gear-module-4-31-teeth spur-gear-module-4-32-teeth
spur-gear-module-4-33-teeth spur-gear-module-4-34-teeth spur-gear-module-4-35-teeth spur-gear-module-4-36-teeth
spur-gear-module-4-37-teeth spur-gear-module-4-38-teeth spur-gear-module-4-39-teeth spur-gear-module-4-40-teeth
spur-gear-module-4-41-teeth spur-gear-module-4-42-teeth spur-gear-module-4-43-teeth spur-gear-module-4-44-teeth
spur-gear-module-4-45-teeth spur-gear-module-4-46-teeth spur-gear-module-4-47-teeth spur-gear-module-4-48-teeth
spur-gear-module-4-49-teeth spur-gear-module-4-50-teeth spur-gear-module-4-51-teeth spur-gear-module-4-52-teeth
spur-gear-module-4-53-teeth spur-gear-module-4-54-teeth spur-gear-module-4-55-teeth spur-gear-module-4-56-teeth
spur-gear-module-4-57-teeth spur-gear-module-4-58-teeth spur-gear-module-4-59-teeth spur-gear-module-4-60-teeth
spur-gear-module-4-61-teeth spur-gear-module-4-62-teeth spur-gear-module-4-63-teeth spur-gear-module-4-64-teeth
spur-gear-module-4-65-teeth spur-gear-module-4-66-teeth spur-gear-module-4-67-teeth spur-gear-module-4-68-teeth
spur-gear-module-4-69-teeth spur-gear-module-4-70-teeth spur-gear-module-4-71-teeth spur-gear-module-4-72-teeth
spur-gear-module-4-73-teeth spur-gear-module-4-74-teeth spur-gear-module-4-75-teeth spur-gear-module-4-76-teeth
spur-gear-module-4-77-teeth spur-gear-module-4-78-teeth spur-gear-module-4-79-teeth spur-gear-module-4-80-teeth
spur-gear-module-4-81-teeth spur-gear-module-4-82-teeth spur-gear-module-4-83-teeth spur-gear-module-4-84-teeth
spur-gear-module-4-85-teeth spur-gear-module-4-86-teeth spur-gear-module-4-87-teeth spur-gear-module-4-88-teeth
spur-gear-module-4-89-teeth spur-gear-module-4-90-teeth spur-gear-module-4-91-teeth spur-gear-module-4-92-teeth
spur-gear-module-4-93-teeth spur-gear-module-4-94-teeth spur-gear-module-4-95-teeth spur-gear-module-4-96-teeth
spur-gear-module-4-97-teeth spur-gear-module-4-98-teeth spur-gear-module-4-99-teeth spur-gear-module-4-100-teeth
spur-gear-module-5-10-teeth spur-gear-module-5-11-teeth spur-gear-module-5-12-teeth spur-gear-module-5-13-teeth
spur-gear-module-5-14-teeth spur-gear-module-5-15-teeth spur-gear-module-5-16-teeth spur-gear-module-5-17-teeth
spur-gear-module-5-18-teeth spur-gear-module-5-19-teeth spur-gear-module-5-20-teeth spur-gear-module-5-21-teeth
spur-gear-module-5-22-teeth spur-gear-module-5-23-teeth spur-gear-module-5-24-teeth spur-gear-module-5-25-teeth
spur-gear-module-5-26-teeth spur-gear-module-5-27-teeth spur-gear-module-5-28-teeth spur-gear-module-5-29-teeth
spur-gear-module-5-30-teeth spur-gear-module-5-31-teeth spur-gear-module-5-32-teeth spur-gear-module-5-33-teeth
spur-gear-module-5-34-teeth spur-gear-module-5-35-teeth spur-gear-module-5-36-teeth spur-gear-module-5-37-teeth
spur-gear-module-5-38-teeth spur-gear-module-5-39-teeth spur-gear-module-5-40-teeth spur-gear-module-5-41-teeth
spur-gear-module-5-42-teeth spur-gear-module-5-43-teeth spur-gear-module-5-44-teeth spur-gear-module-5-45-teeth
spur-gear-module-5-46-teeth spur-gear-module-5-47-teeth spur-gear-module-5-48-teeth spur-gear-module-5-49-teeth
spur-gear-module-5-50-teeth spur-gear-module-5-51-teeth spur-gear-module-5-52-teeth spur-gear-module-5-53-teeth
spur-gear-module-5-54-teeth spur-gear-module-5-55-teeth spur-gear-module-5-56-teeth spur-gear-module-5-57-teeth
spur-gear-module-5-58-teeth spur-gear-module-5-59-teeth spur-gear-module-5-60-teeth spur-gear-module-5-61-teeth
spur-gear-module-5-62-teeth spur-gear-module-5-63-teeth spur-gear-module-5-64-teeth spur-gear-module-5-65-teeth
spur-gear-module-5-66-teeth spur-gear-module-5-67-teeth spur-gear-module-5-68-teeth spur-gear-module-5-69-teeth
spur-gear-module-5-70-teeth spur-gear-module-5-71-teeth spur-gear-module-5-72-teeth spur-gear-module-5-73-teeth
spur-gear-module-5-74-teeth spur-gear-module-5-75-teeth spur-gear-module-5-76-teeth spur-gear-module-5-77-teeth
spur-gear-module-5-78-teeth spur-gear-module-5-79-teeth spur-gear-module-5-80-teeth spur-gear-module-5-81-teeth
spur-gear-module-5-82-teeth spur-gear-module-5-83-teeth spur-gear-module-5-84-teeth spur-gear-module-5-85-teeth
spur-gear-module-5-86-teeth spur-gear-module-5-87-teeth spur-gear-module-5-88-teeth spur-gear-module-5-89-teeth
spur-gear-module-5-90-teeth spur-gear-module-5-91-teeth spur-gear-module-5-92-teeth spur-gear-module-5-93-teeth
spur-gear-module-5-94-teeth spur-gear-module-5-95-teeth spur-gear-module-5-96-teeth spur-gear-module-5-97-teeth
spur-gear-module-5-98-teeth spur-gear-module-5-99-teeth spur-gear-module-5-100-teeth spur-gear-module-6-10-teeth
spur-gear-module-6-11-teeth spur-gear-module-6-12-teeth spur-gear-module-6-13-teeth spur-gear-module-6-14-teeth
spur-gear-module-6-15-teeth spur-gear-module-6-16-teeth spur-gear-module-6-17-teeth spur-gear-module-6-18-teeth
spur-gear-module-6-19-teeth spur-gear-module-6-20-teeth spur-gear-module-6-21-teeth spur-gear-module-6-22-teeth
spur-gear-module-6-23-teeth spur-gear-module-6-24-teeth spur-gear-module-6-25-teeth spur-gear-module-6-26-teeth
spur-gear-module-6-27-teeth spur-gear-module-6-28-teeth spur-gear-module-6-29-teeth spur-gear-module-6-30-teeth
spur-gear-module-6-31-teeth spur-gear-module-6-32-teeth spur-gear-module-6-33-teeth spur-gear-module-6-34-teeth
spur-gear-module-6-35-teeth spur-gear-module-6-36-teeth spur-gear-module-6-37-teeth spur-gear-module-6-38-teeth
spur-gear-module-6-39-teeth spur-gear-module-6-40-teeth spur-gear-module-6-41-teeth spur-gear-module-6-42-teeth
spur-gear-module-6-43-teeth spur-gear-module-6-44-teeth spur-gear-module-6-45-teeth spur-gear-module-6-46-teeth
spur-gear-module-6-47-teeth spur-gear-module-6-48-teeth spur-gear-module-6-49-teeth spur-gear-module-6-50-teeth
spur-gear-module-6-51-teeth spur-gear-module-6-52-teeth spur-gear-module-6-53-teeth spur-gear-module-6-54-teeth
spur-gear-module-6-55-teeth spur-gear-module-6-56-teeth spur-gear-module-6-57-teeth spur-gear-module-6-58-teeth
spur-gear-module-6-59-teeth spur-gear-module-6-60-teeth spur-gear-module-6-61-teeth spur-gear-module-6-62-teeth
spur-gear-module-6-63-teeth spur-gear-module-6-64-teeth spur-gear-module-6-65-teeth spur-gear-module-6-66-teeth
spur-gear-module-6-67-teeth spur-gear-module-6-68-teeth spur-gear-module-6-69-teeth spur-gear-module-6-70-teeth
spur-gear-module-6-71-teeth spur-gear-module-6-72-teeth spur-gear-module-6-73-teeth spur-gear-module-6-74-teeth
spur-gear-module-6-75-teeth spur-gear-module-6-76-teeth spur-gear-module-6-77-teeth spur-gear-module-6-78-teeth
spur-gear-module-6-79-teeth spur-gear-module-6-80-teeth spur-gear-module-6-81-teeth spur-gear-module-6-82-teeth
spur-gear-module-6-83-teeth spur-gear-module-6-84-teeth spur-gear-module-6-85-teeth spur-gear-module-6-86-teeth
spur-gear-module-6-87-teeth spur-gear-module-6-88-teeth spur-gear-module-6-89-teeth spur-gear-module-6-90-teeth
spur-gear-module-6-91-teeth spur-gear-module-6-92-teeth spur-gear-module-6-93-teeth spur-gear-module-6-94-teeth
spur-gear-module-6-95-teeth spur-gear-module-6-96-teeth spur-gear-module-6-97-teeth spur-gear-module-6-98-teeth
spur-gear-module-6-99-teeth spur-gear-module-6-100-teeth spur-gear-module-8-10-teeth spur-gear-module-8-11-teeth
spur-gear-module-8-12-teeth spur-gear-module-8-13-teeth spur-gear-module-8-14-teeth spur-gear-module-8-15-teeth
spur-gear-module-8-16-teeth spur-gear-module-8-17-teeth spur-gear-module-8-18-teeth spur-gear-module-8-19-teeth
spur-gear-module-8-20-teeth spur-gear-module-8-21-teeth spur-gear-module-8-22-teeth spur-gear-module-8-23-teeth
spur-gear-module-8-24-teeth spur-gear-module-8-25-teeth spur-gear-module-8-26-teeth spur-gear-module-8-27-teeth
spur-gear-module-8-28-teeth spur-gear-module-8-29-teeth spur-gear-module-8-30-teeth spur-gear-module-8-31-teeth
spur-gear-module-8-32-teeth spur-gear-module-8-33-teeth spur-gear-module-8-34-teeth spur-gear-module-8-35-teeth
spur-gear-module-8-36-teeth spur-gear-module-8-37-teeth spur-gear-module-8-38-teeth spur-gear-module-8-39-teeth
spur-gear-module-8-40-teeth spur-gear-module-8-41-teeth spur-gear-module-8-42-teeth spur-gear-module-8-43-teeth
spur-gear-module-8-44-teeth spur-gear-module-8-45-teeth spur-gear-module-8-46-teeth spur-gear-module-8-47-teeth
spur-gear-module-8-48-teeth spur-gear-module-8-49-teeth spur-gear-module-8-50-teeth spur-gear-module-8-51-teeth
spur-gear-module-8-52-teeth spur-gear-module-8-53-teeth spur-gear-module-8-54-teeth spur-gear-module-8-55-teeth
spur-gear-module-8-56-teeth spur-gear-module-8-57-teeth spur-gear-module-8-58-teeth spur-gear-module-8-59-teeth
spur-gear-module-8-60-teeth spur-gear-module-8-61-teeth spur-gear-module-8-62-teeth spur-gear-module-8-63-teeth
spur-gear-module-8-64-teeth spur-gear-module-8-65-teeth spur-gear-module-8-66-teeth spur-gear-module-8-67-teeth
spur-gear-module-8-68-teeth spur-gear-module-8-69-teeth spur-gear-module-8-70-teeth spur-gear-module-8-71-teeth
spur-gear-module-8-72-teeth spur-gear-module-8-73-teeth spur-gear-module-8-74-teeth spur-gear-module-8-75-teeth
spur-gear-module-8-76-teeth spur-gear-module-8-77-teeth spur-gear-module-8-78-teeth spur-gear-module-8-79-teeth
spur-gear-module-8-80-teeth spur-gear-module-8-81-teeth spur-gear-module-8-82-teeth spur-gear-module-8-83-teeth
spur-gear-module-8-84-teeth spur-gear-module-8-85-teeth spur-gear-module-8-86-teeth spur-gear-module-8-87-teeth
spur-gear-module-8-88-teeth spur-gear-module-8-89-teeth spur-gear-module-8-90-teeth spur-gear-module-8-91-teeth
spur-gear-module-8-92-teeth spur-gear-module-8-93-teeth spur-gear-module-8-94-teeth spur-gear-module-8-95-teeth
spur-gear-module-8-96-teeth spur-gear-module-8-97-teeth spur-gear-module-8-98-teeth spur-gear-module-8-99-teeth
spur-gear-module-8-100-teeth spur-gear-module-10-10-teeth spur-gear-module-10-11-teeth spur-gear-module-10-12-teeth
spur-gear-module-10-13-teeth spur-gear-module-10-14-teeth spur-gear-module-10-15-teeth spur-gear-module-10-16-teeth
spur-gear-module-10-17-teeth spur-gear-module-10-18-teeth spur-gear-module-10-19-teeth spur-gear-module-10-20-teeth
spur-gear-module-10-21-teeth spur-gear-module-10-22-teeth spur-gear-module-10-23-teeth spur-gear-module-10-24-teeth
spur-gear-module-10-25-teeth spur-gear-module-10-26-teeth spur-gear-module-10-27-teeth spur-gear-module-10-28-teeth
spur-gear-module-10-29-teeth spur-gear-module-10-30-teeth spur-gear-module-10-31-teeth spur-gear-module-10-32-teeth
spur-gear-module-10-33-teeth spur-gear-module-10-34-teeth spur-gear-module-10-35-teeth spur-gear-module-10-36-teeth
spur-gear-module-10-37-teeth spur-gear-module-10-38-teeth spur-gear-module-10-39-teeth spur-gear-module-10-40-teeth
spur-gear-module-10-41-teeth spur-gear-module-10-42-teeth spur-gear-module-10-43-teeth spur-gear-module-10-44-teeth
spur-gear-module-10-45-teeth spur-gear-module-10-46-teeth spur-gear-module-10-47-teeth spur-gear-module-10-48-teeth
spur-gear-module-10-49-teeth spur-gear-module-10-50-teeth spur-gear-module-10-51-teeth spur-gear-module-10-52-teeth
spur-gear-module-10-53-teeth spur-gear-module-10-54-teeth spur-gear-module-10-55-teeth spur-gear-module-10-56-teeth
spur-gear-module-10-57-teeth spur-gear-module-10-58-teeth spur-gear-module-10-59-teeth spur-gear-module-10-60-teeth
spur-gear-module-10-61-teeth spur-gear-module-10-62-teeth spur-gear-module-10-63-teeth spur-gear-module-10-64-teeth
spur-gear-module-10-65-teeth spur-gear-module-10-66-teeth spur-gear-module-10-67-teeth spur-gear-module-10-68-teeth
spur-gear-module-10-69-teeth spur-gear-module-10-70-teeth spur-gear-module-10-71-teeth spur-gear-module-10-72-teeth
spur-gear-module-10-73-teeth spur-gear-module-10-74-teeth spur-gear-module-10-75-teeth spur-gear-module-10-76-teeth
spur-gear-module-10-77-teeth spur-gear-module-10-78-teeth spur-gear-module-10-79-teeth spur-gear-module-10-80-teeth
spur-gear-module-10-81-teeth spur-gear-module-10-82-teeth spur-gear-module-10-83-teeth spur-gear-module-10-84-teeth
spur-gear-module-10-85-teeth spur-gear-module-10-86-teeth spur-gear-module-10-87-teeth spur-gear-module-10-88-teeth
spur-gear-module-10-89-teeth spur-gear-module-10-90-teeth spur-gear-module-10-91-teeth spur-gear-module-10-92-teeth
spur-gear-module-10-93-teeth spur-gear-module-10-94-teeth spur-gear-module-10-95-teeth spur-gear-module-10-96-teeth
spur-gear-module-10-97-teeth spur-gear-module-10-98-teeth spur-gear-module-10-99-teeth spur-gear-module-10-100-teeth
spur-gear-module-1-101-teeth spur-gear-module-1-5-101-teeth spur-gear-module-2-101-teeth
spur-gear-module-2-5-101-teeth spur-gear-module-3-101-teeth spur-gear-module-4-101-teeth spur-gear-module-5-101-teeth
spur-gear-module-1-102-teeth spur-gear-module-1-5-102-teeth spur-gear-module-2-102-teeth
spur-gear-module-2-5-102-teeth spur-gear-module-3-102-teeth spur-gear-module-4-102-teeth spur-gear-module-5-102-teeth
spur-gear-module-1-103-teeth spur-gear-module-1-5-103-teeth spur-gear-module-2-103-teeth
spur-gear-module-2-5-103-teeth spur-gear-module-3-103-teeth spur-gear-module-4-103-teeth spur-gear-module-5-103-teeth
spur-gear-module-1-104-teeth spur-gear-module-1-5-104-teeth spur-gear-module-2-104-teeth
spur-gear-module-2-5-104-teeth spur-gear-module-3-104-teeth spur-gear-module-4-104-teeth spur-gear-module-5-104-teeth
spur-gear-module-1-105-teeth spur-gear-module-1-5-105-teeth spur-gear-module-2-105-teeth
spur-gear-module-2-5-105-teeth spur-gear-module-3-105-teeth spur-gear-module-4-105-teeth spur-gear-module-5-105-teeth
spur-gear-module-1-106-teeth spur-gear-module-1-5-106-teeth spur-gear-module-2-106-teeth
spur-gear-module-2-5-106-teeth spur-gear-module-3-106-teeth spur-gear-module-4-106-teeth spur-gear-module-5-106-teeth
spur-gear-module-1-107-teeth spur-gear-module-1-5-107-teeth spur-gear-module-2-107-teeth
spur-gear-module-2-5-107-teeth spur-gear-module-3-107-teeth spur-gear-module-4-107-teeth spur-gear-module-5-107-teeth
spur-gear-module-1-108-teeth spur-gear-module-1-5-108-teeth spur-gear-module-2-108-teeth
spur-gear-module-2-5-108-teeth spur-gear-module-3-108-teeth spur-gear-module-4-108-teeth spur-gear-module-5-108-teeth
spur-gear-module-1-109-teeth spur-gear-module-1-5-109-teeth spur-gear-module-2-109-teeth
spur-gear-module-2-5-109-teeth spur-gear-module-3-109-teeth spur-gear-module-4-109-teeth spur-gear-module-5-109-teeth
spur-gear-module-1-110-teeth spur-gear-module-1-5-110-teeth spur-gear-module-2-110-teeth
spur-gear-module-2-5-110-teeth spur-gear-module-3-110-teeth spur-gear-module-4-110-teeth spur-gear-module-5-110-teeth
spur-gear-module-1-111-teeth spur-gear-module-1-5-111-teeth spur-gear-module-2-111-teeth
spur-gear-module-2-5-111-teeth spur-gear-module-3-111-teeth spur-gear-module-4-111-teeth spur-gear-module-5-111-teeth
spur-gear-module-1-112-teeth spur-gear-module-1-5-112-teeth spur-gear-module-2-112-teeth
spur-gear-module-2-5-112-teeth spur-gear-module-3-112-teeth spur-gear-module-4-112-teeth spur-gear-module-5-112-teeth
spur-gear-module-1-113-teeth spur-gear-module-1-5-113-teeth spur-gear-module-2-113-teeth
spur-gear-module-2-5-113-teeth spur-gear-module-3-113-teeth spur-gear-module-4-113-teeth spur-gear-module-5-113-teeth
spur-gear-module-1-114-teeth spur-gear-module-1-5-114-teeth spur-gear-module-2-114-teeth
spur-gear-module-2-5-114-teeth spur-gear-module-3-114-teeth spur-gear-module-4-114-teeth spur-gear-module-5-114-teeth
spur-gear-module-1-115-teeth spur-gear-module-1-5-115-teeth spur-gear-module-2-115-teeth
spur-gear-module-2-5-115-teeth spur-gear-module-3-115-teeth spur-gear-module-4-115-teeth spur-gear-module-5-115-teeth
spur-gear-module-1-116-teeth spur-gear-module-1-5-116-teeth spur-gear-module-2-116-teeth
spur-gear-module-2-5-116-teeth spur-gear-module-3-116-teeth spur-gear-module-4-116-teeth spur-gear-module-5-116-teeth
spur-gear-module-1-117-teeth spur-gear-module-1-5-117-teeth spur-gear-module-2-117-teeth
spur-gear-module-2-5-117-teeth spur-gear-module-3-117-teeth spur-gear-module-4-117-teeth spur-gear-module-5-117-teeth
spur-gear-module-1-118-teeth spur-gear-module-1-5-118-teeth spur-gear-module-2-118-teeth
spur-gear-module-2-5-118-teeth spur-gear-module-3-118-teeth spur-gear-module-4-118-teeth spur-gear-module-5-118-teeth
spur-gear-module-1-119-teeth spur-gear-module-1-5-119-teeth spur-gear-module-2-119-teeth
spur-gear-module-2-5-119-teeth spur-gear-module-3-119-teeth spur-gear-module-4-119-teeth spur-gear-module-5-119-teeth
spur-gear-module-1-120-teeth spur-gear-module-1-5-120-teeth spur-gear-module-2-120-teeth
spur-gear-module-2-5-120-teeth spur-gear-module-3-120-teeth spur-gear-module-4-120-teeth spur-gear-module-5-120-teeth
spur-gear-module-1-121-teeth spur-gear-module-1-5-121-teeth spur-gear-module-2-121-teeth
spur-gear-module-2-5-121-teeth spur-gear-module-3-121-teeth spur-gear-module-4-121-teeth spur-gear-module-5-121-teeth
spur-gear-module-1-122-teeth spur-gear-module-1-5-122-teeth spur-gear-module-2-122-teeth
spur-gear-module-2-5-122-teeth spur-gear-module-3-122-teeth spur-gear-module-4-122-teeth spur-gear-module-5-122-teeth
spur-gear-module-1-123-teeth spur-gear-module-1-5-123-teeth spur-gear-module-2-123-teeth
spur-gear-module-2-5-123-teeth spur-gear-module-3-123-teeth spur-gear-module-4-123-teeth spur-gear-module-5-123-teeth
spur-gear-module-1-124-teeth spur-gear-module-1-5-124-teeth spur-gear-module-2-124-teeth
spur-gear-module-2-5-124-teeth spur-gear-module-3-124-teeth spur-gear-module-4-124-teeth spur-gear-module-5-124-teeth
spur-gear-module-1-125-teeth spur-gear-module-1-5-125-teeth spur-gear-module-2-125-teeth
spur-gear-module-2-5-125-teeth spur-gear-module-3-125-teeth spur-gear-module-4-125-teeth spur-gear-module-5-125-teeth
spur-gear-module-1-126-teeth spur-gear-module-1-5-126-teeth spur-gear-module-2-126-teeth
spur-gear-module-2-5-126-teeth spur-gear-module-3-126-teeth spur-gear-module-4-126-teeth spur-gear-module-5-126-teeth
spur-gear-module-1-127-teeth spur-gear-module-1-5-127-teeth spur-gear-module-2-127-teeth
spur-gear-module-2-5-127-teeth spur-gear-module-3-127-teeth spur-gear-module-4-127-teeth spur-gear-module-5-127-teeth
spur-gear-module-1-128-teeth spur-gear-module-1-5-128-teeth spur-gear-module-2-128-teeth
spur-gear-module-2-5-128-teeth spur-gear-module-3-128-teeth spur-gear-module-4-128-teeth spur-gear-module-5-128-teeth
spur-gear-module-1-129-teeth spur-gear-module-1-5-129-teeth spur-gear-module-2-129-teeth
spur-gear-module-2-5-129-teeth spur-gear-module-3-129-teeth spur-gear-module-4-129-teeth spur-gear-module-5-129-teeth
spur-gear-module-1-130-teeth spur-gear-module-1-5-130-teeth spur-gear-module-2-130-teeth
spur-gear-module-2-5-130-teeth spur-gear-module-3-130-teeth spur-gear-module-4-130-teeth spur-gear-module-5-130-teeth
spur-gear-module-1-131-teeth spur-gear-module-1-5-131-teeth spur-gear-module-2-131-teeth
spur-gear-module-2-5-131-teeth spur-gear-module-3-131-teeth spur-gear-module-4-131-teeth spur-gear-module-5-131-teeth
spur-gear-module-1-132-teeth spur-gear-module-1-5-132-teeth spur-gear-module-2-132-teeth
spur-gear-module-2-5-132-teeth spur-gear-module-3-132-teeth spur-gear-module-4-132-teeth spur-gear-module-5-132-teeth
spur-gear-module-1-133-teeth spur-gear-module-1-5-133-teeth spur-gear-module-2-133-teeth
spur-gear-module-2-5-133-teeth spur-gear-module-3-133-teeth spur-gear-module-4-133-teeth spur-gear-module-5-133-teeth
spur-gear-module-1-134-teeth spur-gear-module-1-5-134-teeth spur-gear-module-2-134-teeth
spur-gear-module-2-5-134-teeth spur-gear-module-3-134-teeth spur-gear-module-4-134-teeth spur-gear-module-5-134-teeth
spur-gear-module-1-135-teeth spur-gear-module-1-5-135-teeth spur-gear-module-2-135-teeth
spur-gear-module-2-5-135-teeth spur-gear-module-3-135-teeth spur-gear-module-4-135-teeth spur-gear-module-5-135-teeth
spur-gear-module-1-136-teeth spur-gear-module-1-5-136-teeth spur-gear-module-2-136-teeth
spur-gear-module-2-5-136-teeth spur-gear-module-3-136-teeth spur-gear-module-4-136-teeth spur-gear-module-5-136-teeth
spur-gear-module-1-137-teeth spur-gear-module-1-5-137-teeth spur-gear-module-2-137-teeth
spur-gear-module-2-5-137-teeth spur-gear-module-3-137-teeth spur-gear-module-4-137-teeth spur-gear-module-5-137-teeth
spur-gear-module-1-138-teeth spur-gear-module-1-5-138-teeth spur-gear-module-2-138-teeth
spur-gear-module-2-5-138-teeth spur-gear-module-3-138-teeth spur-gear-module-4-138-teeth spur-gear-module-5-138-teeth
spur-gear-module-1-139-teeth spur-gear-module-1-5-139-teeth spur-gear-module-2-139-teeth
spur-gear-module-2-5-139-teeth spur-gear-module-3-139-teeth spur-gear-module-4-139-teeth spur-gear-module-5-139-teeth
spur-gear-module-1-140-teeth spur-gear-module-1-5-140-teeth spur-gear-module-2-140-teeth
spur-gear-module-2-5-140-teeth spur-gear-module-3-140-teeth spur-gear-module-4-140-teeth spur-gear-module-5-140-teeth
spur-gear-module-1-141-teeth spur-gear-module-1-5-141-teeth spur-gear-module-2-141-teeth
spur-gear-module-2-5-141-teeth spur-gear-module-3-141-teeth spur-gear-module-4-141-teeth spur-gear-module-5-141-teeth
spur-gear-module-1-142-teeth spur-gear-module-1-5-142-teeth spur-gear-module-2-142-teeth
spur-gear-module-2-5-142-teeth spur-gear-module-3-142-teeth spur-gear-module-4-142-teeth spur-gear-module-5-142-teeth
spur-gear-module-1-143-teeth spur-gear-module-1-5-143-teeth spur-gear-module-2-143-teeth
spur-gear-module-2-5-143-teeth spur-gear-module-3-143-teeth spur-gear-module-4-143-teeth spur-gear-module-5-143-teeth
spur-gear-module-1-144-teeth spur-gear-module-1-5-144-teeth spur-gear-module-2-144-teeth
spur-gear-module-2-5-144-teeth spur-gear-module-3-144-teeth spur-gear-module-4-144-teeth spur-gear-module-5-144-teeth
spur-gear-module-1-145-teeth spur-gear-module-1-5-145-teeth spur-gear-module-2-145-teeth
spur-gear-module-2-5-145-teeth spur-gear-module-3-145-teeth spur-gear-module-4-145-teeth spur-gear-module-5-145-teeth
spur-gear-module-1-146-teeth spur-gear-module-1-5-146-teeth spur-gear-module-2-146-teeth
spur-gear-module-2-5-146-teeth spur-gear-module-3-146-teeth spur-gear-module-4-146-teeth spur-gear-module-5-146-teeth
spur-gear-module-1-147-teeth spur-gear-module-1-5-147-teeth spur-gear-module-2-147-teeth
spur-gear-module-2-5-147-teeth spur-gear-module-3-147-teeth spur-gear-module-4-147-teeth spur-gear-module-5-147-teeth
spur-gear-module-1-148-teeth spur-gear-module-1-5-148-teeth spur-gear-module-2-148-teeth
spur-gear-module-2-5-148-teeth spur-gear-module-3-148-teeth spur-gear-module-4-148-teeth spur-gear-module-5-148-teeth
spur-gear-module-1-149-teeth spur-gear-module-1-5-149-teeth spur-gear-module-2-149-teeth
spur-gear-module-2-5-149-teeth spur-gear-module-3-149-teeth spur-gear-module-4-149-teeth spur-gear-module-5-149-teeth
spur-gear-module-1-150-teeth spur-gear-module-1-5-150-teeth spur-gear-module-2-150-teeth
spur-gear-module-2-5-150-teeth spur-gear-module-3-150-teeth spur-gear-module-4-150-teeth spur-gear-module-5-150-teeth
spur-gear-module-1-151-teeth spur-gear-module-1-5-151-teeth spur-gear-module-2-151-teeth
spur-gear-module-2-5-151-teeth spur-gear-module-3-151-teeth spur-gear-module-4-151-teeth spur-gear-module-5-151-teeth
spur-gear-module-1-152-teeth spur-gear-module-1-5-152-teeth spur-gear-module-2-152-teeth
spur-gear-module-2-5-152-teeth spur-gear-module-3-152-teeth spur-gear-module-4-152-teeth spur-gear-module-5-152-teeth
spur-gear-module-1-153-teeth spur-gear-module-1-5-153-teeth spur-gear-module-2-153-teeth
spur-gear-module-2-5-153-teeth spur-gear-module-3-153-teeth spur-gear-module-4-153-teeth spur-gear-module-5-153-teeth
spur-gear-module-1-154-teeth spur-gear-module-1-5-154-teeth spur-gear-module-2-154-teeth
spur-gear-module-2-5-154-teeth spur-gear-module-3-154-teeth spur-gear-module-4-154-teeth spur-gear-module-5-154-teeth
spur-gear-module-1-155-teeth spur-gear-module-1-5-155-teeth spur-gear-module-2-155-teeth
spur-gear-module-2-5-155-teeth spur-gear-module-3-155-teeth spur-gear-module-4-155-teeth spur-gear-module-5-155-teeth
spur-gear-module-1-156-teeth spur-gear-module-1-5-156-teeth spur-gear-module-2-156-teeth
spur-gear-module-2-5-156-teeth spur-gear-module-3-156-teeth spur-gear-module-4-156-teeth spur-gear-module-5-156-teeth
spur-gear-module-1-157-teeth spur-gear-module-1-5-157-teeth spur-gear-module-2-157-teeth
spur-gear-module-2-5-157-teeth spur-gear-module-3-157-teeth spur-gear-module-4-157-teeth spur-gear-module-5-157-teeth
spur-gear-module-1-158-teeth spur-gear-module-1-5-158-teeth spur-gear-module-2-158-teeth
spur-gear-module-2-5-158-teeth spur-gear-module-3-158-teeth spur-gear-module-4-158-teeth spur-gear-module-5-158-teeth
spur-gear-module-1-159-teeth spur-gear-module-1-5-159-teeth spur-gear-module-2-159-teeth
spur-gear-module-2-5-159-teeth spur-gear-module-3-159-teeth spur-gear-module-4-159-teeth spur-gear-module-5-159-teeth
spur-gear-module-1-160-teeth spur-gear-module-1-5-160-teeth spur-gear-module-2-160-teeth
spur-gear-module-2-5-160-teeth spur-gear-module-3-160-teeth spur-gear-module-4-160-teeth spur-gear-module-5-160-teeth
spur-gear-module-1-161-teeth spur-gear-module-1-5-161-teeth spur-gear-module-2-161-teeth
spur-gear-module-2-5-161-teeth spur-gear-module-3-161-teeth spur-gear-module-4-161-teeth spur-gear-module-5-161-teeth
spur-gear-module-1-162-teeth spur-gear-module-1-5-162-teeth spur-gear-module-2-162-teeth
spur-gear-module-2-5-162-teeth spur-gear-module-3-162-teeth spur-gear-module-4-162-teeth spur-gear-module-5-162-teeth
spur-gear-module-1-163-teeth spur-gear-module-1-5-163-teeth spur-gear-module-2-163-teeth
spur-gear-module-2-5-163-teeth spur-gear-module-3-163-teeth spur-gear-module-4-163-teeth spur-gear-module-5-163-teeth
spur-gear-module-1-164-teeth spur-gear-module-1-5-164-teeth spur-gear-module-2-164-teeth
spur-gear-module-2-5-164-teeth spur-gear-module-3-164-teeth spur-gear-module-4-164-teeth spur-gear-module-5-164-teeth
spur-gear-module-1-165-teeth spur-gear-module-1-5-165-teeth spur-gear-module-2-165-teeth
spur-gear-module-2-5-165-teeth spur-gear-module-3-165-teeth spur-gear-module-4-165-teeth spur-gear-module-5-165-teeth
spur-gear-module-1-166-teeth spur-gear-module-1-5-166-teeth spur-gear-module-2-166-teeth
spur-gear-module-2-5-166-teeth spur-gear-module-3-166-teeth spur-gear-module-4-166-teeth spur-gear-module-5-166-teeth
spur-gear-module-1-167-teeth
`;


// The worksheets were 848 pages for two makers that already existed: every times table, every divisor, every addend and
// so on as its own page, and a tracing sheet for every letter. maths-worksheet-maker and handwriting-sheet-maker make
// all of them and more, so the pages lead there.
const WORKSHEET_MATHS = `
2-times-table-worksheet 3-times-table-worksheet 4-times-table-worksheet 5-times-table-worksheet
6-times-table-worksheet 7-times-table-worksheet 8-times-table-worksheet 9-times-table-worksheet
10-times-table-worksheet 11-times-table-worksheet 12-times-table-worksheet 13-times-table-worksheet
14-times-table-worksheet 15-times-table-worksheet 16-times-table-worksheet 17-times-table-worksheet
18-times-table-worksheet 19-times-table-worksheet 20-times-table-worksheet 21-times-table-worksheet
22-times-table-worksheet 23-times-table-worksheet 24-times-table-worksheet 25-times-table-worksheet
26-times-table-worksheet 27-times-table-worksheet 28-times-table-worksheet 29-times-table-worksheet
30-times-table-worksheet 31-times-table-worksheet 32-times-table-worksheet 33-times-table-worksheet
34-times-table-worksheet 35-times-table-worksheet 36-times-table-worksheet 37-times-table-worksheet
38-times-table-worksheet 39-times-table-worksheet 40-times-table-worksheet 41-times-table-worksheet
42-times-table-worksheet 43-times-table-worksheet 44-times-table-worksheet 45-times-table-worksheet
46-times-table-worksheet 47-times-table-worksheet 48-times-table-worksheet 49-times-table-worksheet
50-times-table-worksheet 51-times-table-worksheet 52-times-table-worksheet 53-times-table-worksheet
54-times-table-worksheet 55-times-table-worksheet 56-times-table-worksheet 57-times-table-worksheet
58-times-table-worksheet 59-times-table-worksheet 60-times-table-worksheet 61-times-table-worksheet
62-times-table-worksheet 63-times-table-worksheet 64-times-table-worksheet 65-times-table-worksheet
66-times-table-worksheet 67-times-table-worksheet 68-times-table-worksheet 69-times-table-worksheet
70-times-table-worksheet 71-times-table-worksheet 72-times-table-worksheet 73-times-table-worksheet
74-times-table-worksheet 75-times-table-worksheet 76-times-table-worksheet 77-times-table-worksheet
78-times-table-worksheet 79-times-table-worksheet 80-times-table-worksheet 81-times-table-worksheet
82-times-table-worksheet 83-times-table-worksheet 84-times-table-worksheet 85-times-table-worksheet
86-times-table-worksheet 87-times-table-worksheet 88-times-table-worksheet 89-times-table-worksheet
90-times-table-worksheet 91-times-table-worksheet 92-times-table-worksheet 93-times-table-worksheet
94-times-table-worksheet 95-times-table-worksheet 96-times-table-worksheet 97-times-table-worksheet
98-times-table-worksheet 99-times-table-worksheet 100-times-table-worksheet divide-by-2-worksheet
divide-by-3-worksheet divide-by-4-worksheet divide-by-5-worksheet divide-by-6-worksheet divide-by-7-worksheet
divide-by-8-worksheet divide-by-9-worksheet divide-by-10-worksheet divide-by-11-worksheet divide-by-12-worksheet
divide-by-13-worksheet divide-by-14-worksheet divide-by-15-worksheet divide-by-16-worksheet divide-by-17-worksheet
divide-by-18-worksheet divide-by-19-worksheet divide-by-20-worksheet divide-by-21-worksheet divide-by-22-worksheet
divide-by-23-worksheet divide-by-24-worksheet divide-by-25-worksheet divide-by-26-worksheet divide-by-27-worksheet
divide-by-28-worksheet divide-by-29-worksheet divide-by-30-worksheet divide-by-31-worksheet divide-by-32-worksheet
divide-by-33-worksheet divide-by-34-worksheet divide-by-35-worksheet divide-by-36-worksheet divide-by-37-worksheet
divide-by-38-worksheet divide-by-39-worksheet divide-by-40-worksheet divide-by-41-worksheet divide-by-42-worksheet
divide-by-43-worksheet divide-by-44-worksheet divide-by-45-worksheet divide-by-46-worksheet divide-by-47-worksheet
divide-by-48-worksheet divide-by-49-worksheet divide-by-50-worksheet divide-by-51-worksheet divide-by-52-worksheet
divide-by-53-worksheet divide-by-54-worksheet divide-by-55-worksheet divide-by-56-worksheet divide-by-57-worksheet
divide-by-58-worksheet divide-by-59-worksheet divide-by-60-worksheet divide-by-61-worksheet divide-by-62-worksheet
divide-by-63-worksheet divide-by-64-worksheet divide-by-65-worksheet divide-by-66-worksheet divide-by-67-worksheet
divide-by-68-worksheet divide-by-69-worksheet divide-by-70-worksheet divide-by-71-worksheet divide-by-72-worksheet
divide-by-73-worksheet divide-by-74-worksheet divide-by-75-worksheet divide-by-76-worksheet divide-by-77-worksheet
divide-by-78-worksheet divide-by-79-worksheet divide-by-80-worksheet divide-by-81-worksheet divide-by-82-worksheet
divide-by-83-worksheet divide-by-84-worksheet divide-by-85-worksheet divide-by-86-worksheet divide-by-87-worksheet
divide-by-88-worksheet divide-by-89-worksheet divide-by-90-worksheet divide-by-91-worksheet divide-by-92-worksheet
divide-by-93-worksheet divide-by-94-worksheet divide-by-95-worksheet divide-by-96-worksheet divide-by-97-worksheet
divide-by-98-worksheet divide-by-99-worksheet divide-by-100-worksheet adding-1-worksheet adding-2-worksheet
adding-3-worksheet adding-4-worksheet adding-5-worksheet adding-6-worksheet adding-7-worksheet adding-8-worksheet
adding-9-worksheet adding-10-worksheet adding-11-worksheet adding-12-worksheet adding-13-worksheet adding-14-worksheet
adding-15-worksheet adding-16-worksheet adding-17-worksheet adding-18-worksheet adding-19-worksheet
adding-20-worksheet adding-21-worksheet adding-22-worksheet adding-23-worksheet adding-24-worksheet
adding-25-worksheet adding-26-worksheet adding-27-worksheet adding-28-worksheet adding-29-worksheet
adding-30-worksheet adding-31-worksheet adding-32-worksheet adding-33-worksheet adding-34-worksheet
adding-35-worksheet adding-36-worksheet adding-37-worksheet adding-38-worksheet adding-39-worksheet
adding-40-worksheet adding-41-worksheet adding-42-worksheet adding-43-worksheet adding-44-worksheet
adding-45-worksheet adding-46-worksheet adding-47-worksheet adding-48-worksheet adding-49-worksheet
adding-50-worksheet adding-51-worksheet adding-52-worksheet adding-53-worksheet adding-54-worksheet
adding-55-worksheet adding-56-worksheet adding-57-worksheet adding-58-worksheet adding-59-worksheet
adding-60-worksheet adding-61-worksheet adding-62-worksheet adding-63-worksheet adding-64-worksheet
adding-65-worksheet adding-66-worksheet adding-67-worksheet adding-68-worksheet adding-69-worksheet
adding-70-worksheet adding-71-worksheet adding-72-worksheet adding-73-worksheet adding-74-worksheet
adding-75-worksheet adding-76-worksheet adding-77-worksheet adding-78-worksheet adding-79-worksheet
adding-80-worksheet adding-81-worksheet adding-82-worksheet adding-83-worksheet adding-84-worksheet
adding-85-worksheet adding-86-worksheet adding-87-worksheet adding-88-worksheet adding-89-worksheet
adding-90-worksheet adding-91-worksheet adding-92-worksheet adding-93-worksheet adding-94-worksheet
adding-95-worksheet adding-96-worksheet adding-97-worksheet adding-98-worksheet adding-99-worksheet
adding-100-worksheet subtracting-1-worksheet subtracting-2-worksheet subtracting-3-worksheet subtracting-4-worksheet
subtracting-5-worksheet subtracting-6-worksheet subtracting-7-worksheet subtracting-8-worksheet
subtracting-9-worksheet subtracting-10-worksheet subtracting-11-worksheet subtracting-12-worksheet
subtracting-13-worksheet subtracting-14-worksheet subtracting-15-worksheet subtracting-16-worksheet
subtracting-17-worksheet subtracting-18-worksheet subtracting-19-worksheet subtracting-20-worksheet
subtracting-21-worksheet subtracting-22-worksheet subtracting-23-worksheet subtracting-24-worksheet
subtracting-25-worksheet subtracting-26-worksheet subtracting-27-worksheet subtracting-28-worksheet
subtracting-29-worksheet subtracting-30-worksheet subtracting-31-worksheet subtracting-32-worksheet
subtracting-33-worksheet subtracting-34-worksheet subtracting-35-worksheet subtracting-36-worksheet
subtracting-37-worksheet subtracting-38-worksheet subtracting-39-worksheet subtracting-40-worksheet
subtracting-41-worksheet subtracting-42-worksheet subtracting-43-worksheet subtracting-44-worksheet
subtracting-45-worksheet subtracting-46-worksheet subtracting-47-worksheet subtracting-48-worksheet
subtracting-49-worksheet subtracting-50-worksheet subtracting-51-worksheet subtracting-52-worksheet
subtracting-53-worksheet subtracting-54-worksheet subtracting-55-worksheet subtracting-56-worksheet
subtracting-57-worksheet subtracting-58-worksheet subtracting-59-worksheet subtracting-60-worksheet
subtracting-61-worksheet subtracting-62-worksheet subtracting-63-worksheet subtracting-64-worksheet
subtracting-65-worksheet subtracting-66-worksheet subtracting-67-worksheet subtracting-68-worksheet
subtracting-69-worksheet subtracting-70-worksheet subtracting-71-worksheet subtracting-72-worksheet
subtracting-73-worksheet subtracting-74-worksheet subtracting-75-worksheet subtracting-76-worksheet
subtracting-77-worksheet subtracting-78-worksheet subtracting-79-worksheet subtracting-80-worksheet
subtracting-81-worksheet subtracting-82-worksheet subtracting-83-worksheet subtracting-84-worksheet
subtracting-85-worksheet subtracting-86-worksheet subtracting-87-worksheet subtracting-88-worksheet
subtracting-89-worksheet subtracting-90-worksheet subtracting-91-worksheet subtracting-92-worksheet
subtracting-93-worksheet subtracting-94-worksheet subtracting-95-worksheet subtracting-96-worksheet
subtracting-97-worksheet subtracting-98-worksheet subtracting-99-worksheet subtracting-100-worksheet
1-digit-addition-worksheet 1-digit-addition-worksheet-with-carrying 1-digit-addition-worksheet-without-carrying
2-digit-addition-worksheet 2-digit-addition-worksheet-with-carrying 2-digit-addition-worksheet-without-carrying
3-digit-addition-worksheet 3-digit-addition-worksheet-with-carrying 3-digit-addition-worksheet-without-carrying
4-digit-addition-worksheet 4-digit-addition-worksheet-with-carrying 4-digit-addition-worksheet-without-carrying
5-digit-addition-worksheet 5-digit-addition-worksheet-with-carrying 5-digit-addition-worksheet-without-carrying
6-digit-addition-worksheet 6-digit-addition-worksheet-with-carrying 6-digit-addition-worksheet-without-carrying
1-digit-subtraction-worksheet 1-digit-subtraction-worksheet-with-borrowing
1-digit-subtraction-worksheet-without-borrowing 2-digit-subtraction-worksheet
2-digit-subtraction-worksheet-with-borrowing 2-digit-subtraction-worksheet-without-borrowing
3-digit-subtraction-worksheet 3-digit-subtraction-worksheet-with-borrowing
3-digit-subtraction-worksheet-without-borrowing 4-digit-subtraction-worksheet
4-digit-subtraction-worksheet-with-borrowing 4-digit-subtraction-worksheet-without-borrowing
5-digit-subtraction-worksheet 5-digit-subtraction-worksheet-with-borrowing
5-digit-subtraction-worksheet-without-borrowing 6-digit-subtraction-worksheet
6-digit-subtraction-worksheet-with-borrowing 6-digit-subtraction-worksheet-without-borrowing
1-digit-by-1-digit-multiplication-worksheet 1-digit-by-2-digit-multiplication-worksheet
1-digit-by-3-digit-multiplication-worksheet 2-digit-by-1-digit-multiplication-worksheet
2-digit-by-2-digit-multiplication-worksheet 2-digit-by-3-digit-multiplication-worksheet
3-digit-by-1-digit-multiplication-worksheet 3-digit-by-2-digit-multiplication-worksheet
3-digit-by-3-digit-multiplication-worksheet 4-digit-by-1-digit-multiplication-worksheet
4-digit-by-2-digit-multiplication-worksheet 4-digit-by-3-digit-multiplication-worksheet
2-digit-by-1-digit-division-worksheet 2-digit-by-2-digit-division-worksheet 3-digit-by-1-digit-division-worksheet
3-digit-by-2-digit-division-worksheet 4-digit-by-1-digit-division-worksheet 4-digit-by-2-digit-division-worksheet
5-digit-by-1-digit-division-worksheet 5-digit-by-2-digit-division-worksheet
adding-fractions-worksheet-same-denominators adding-fractions-worksheet-different-denominators
subtracting-fractions-worksheet-same-denominators subtracting-fractions-worksheet-different-denominators
multiplying-fractions-worksheet-same-denominators multiplying-fractions-worksheet-different-denominators
dividing-fractions-worksheet-same-denominators dividing-fractions-worksheet-different-denominators
find-1-of-a-number-worksheet find-2-of-a-number-worksheet find-3-of-a-number-worksheet find-4-of-a-number-worksheet
find-5-of-a-number-worksheet find-6-of-a-number-worksheet find-7-of-a-number-worksheet find-8-of-a-number-worksheet
find-9-of-a-number-worksheet find-10-of-a-number-worksheet find-11-of-a-number-worksheet find-12-of-a-number-worksheet
find-13-of-a-number-worksheet find-14-of-a-number-worksheet find-15-of-a-number-worksheet
find-16-of-a-number-worksheet find-17-of-a-number-worksheet find-18-of-a-number-worksheet
find-19-of-a-number-worksheet find-20-of-a-number-worksheet find-21-of-a-number-worksheet
find-22-of-a-number-worksheet find-23-of-a-number-worksheet find-24-of-a-number-worksheet
find-25-of-a-number-worksheet find-26-of-a-number-worksheet find-27-of-a-number-worksheet
find-28-of-a-number-worksheet find-29-of-a-number-worksheet find-30-of-a-number-worksheet
find-31-of-a-number-worksheet find-32-of-a-number-worksheet find-33-of-a-number-worksheet
find-34-of-a-number-worksheet find-35-of-a-number-worksheet find-36-of-a-number-worksheet
find-37-of-a-number-worksheet find-38-of-a-number-worksheet find-39-of-a-number-worksheet
find-40-of-a-number-worksheet find-41-of-a-number-worksheet find-42-of-a-number-worksheet
find-43-of-a-number-worksheet find-44-of-a-number-worksheet find-45-of-a-number-worksheet
find-46-of-a-number-worksheet find-47-of-a-number-worksheet find-48-of-a-number-worksheet
find-49-of-a-number-worksheet find-50-of-a-number-worksheet find-51-of-a-number-worksheet
find-52-of-a-number-worksheet find-53-of-a-number-worksheet find-54-of-a-number-worksheet
find-55-of-a-number-worksheet find-56-of-a-number-worksheet find-57-of-a-number-worksheet
find-58-of-a-number-worksheet find-59-of-a-number-worksheet find-60-of-a-number-worksheet
find-61-of-a-number-worksheet find-62-of-a-number-worksheet find-63-of-a-number-worksheet
find-64-of-a-number-worksheet find-65-of-a-number-worksheet find-66-of-a-number-worksheet
find-67-of-a-number-worksheet find-68-of-a-number-worksheet find-69-of-a-number-worksheet
find-70-of-a-number-worksheet find-71-of-a-number-worksheet find-72-of-a-number-worksheet
find-73-of-a-number-worksheet find-74-of-a-number-worksheet find-75-of-a-number-worksheet
find-76-of-a-number-worksheet find-77-of-a-number-worksheet find-78-of-a-number-worksheet
find-79-of-a-number-worksheet find-80-of-a-number-worksheet find-81-of-a-number-worksheet
find-82-of-a-number-worksheet find-83-of-a-number-worksheet find-84-of-a-number-worksheet
find-85-of-a-number-worksheet find-86-of-a-number-worksheet find-87-of-a-number-worksheet
find-88-of-a-number-worksheet find-89-of-a-number-worksheet find-90-of-a-number-worksheet
find-91-of-a-number-worksheet find-92-of-a-number-worksheet find-93-of-a-number-worksheet
find-94-of-a-number-worksheet find-95-of-a-number-worksheet find-96-of-a-number-worksheet
find-97-of-a-number-worksheet find-98-of-a-number-worksheet find-99-of-a-number-worksheet
adding-decimals-worksheet-1-decimal-place adding-decimals-worksheet-2-decimal-places
adding-decimals-worksheet-3-decimal-places adding-negative-numbers-worksheet-up-to-10
adding-negative-numbers-worksheet-up-to-20 adding-negative-numbers-worksheet-up-to-50
adding-negative-numbers-worksheet-up-to-100 subtracting-decimals-worksheet-1-decimal-place
subtracting-decimals-worksheet-2-decimal-places subtracting-decimals-worksheet-3-decimal-places
subtracting-negative-numbers-worksheet-up-to-10 subtracting-negative-numbers-worksheet-up-to-20
subtracting-negative-numbers-worksheet-up-to-50 subtracting-negative-numbers-worksheet-up-to-100
multiplying-decimals-worksheet-1-decimal-place multiplying-decimals-worksheet-2-decimal-places
multiplying-decimals-worksheet-3-decimal-places multiplying-negative-numbers-worksheet-up-to-10
multiplying-negative-numbers-worksheet-up-to-20 multiplying-negative-numbers-worksheet-up-to-50
multiplying-negative-numbers-worksheet-up-to-100 square-numbers-worksheet-up-to-10 square-numbers-worksheet-up-to-12
square-numbers-worksheet-up-to-20 square-numbers-worksheet-up-to-30 square-numbers-worksheet-up-to-50
square-numbers-worksheet-up-to-100 square-roots-worksheet-up-to-10 square-roots-worksheet-up-to-12
square-roots-worksheet-up-to-20 square-roots-worksheet-up-to-30 square-roots-worksheet-up-to-50
square-roots-worksheet-up-to-100 cube-numbers-worksheet-up-to-10 cube-numbers-worksheet-up-to-12
cube-numbers-worksheet-up-to-20 cube-numbers-worksheet-up-to-30 cube-numbers-worksheet-up-to-50
cube-numbers-worksheet-up-to-100 order-of-operations-worksheet one-step-equations-worksheet
two-step-equations-worksheet both-sides-equations-worksheet missing-number-addition-worksheet-up-to-10
missing-number-addition-worksheet-up-to-20 missing-number-addition-worksheet-up-to-50
missing-number-addition-worksheet-up-to-100 missing-number-subtraction-worksheet-up-to-10
missing-number-subtraction-worksheet-up-to-20 missing-number-subtraction-worksheet-up-to-50
missing-number-subtraction-worksheet-up-to-100 missing-number-multiplication-worksheet-up-to-10
missing-number-multiplication-worksheet-up-to-20 missing-number-multiplication-worksheet-up-to-50
missing-number-multiplication-worksheet-up-to-100 compare-1-digit-numbers-worksheet compare-2-digit-numbers-worksheet
compare-3-digit-numbers-worksheet compare-4-digit-numbers-worksheet compare-5-digit-numbers-worksheet
compare-6-digit-numbers-worksheet compare-7-digit-numbers-worksheet rounding-to-the-nearest-10-worksheet
rounding-to-the-nearest-100-worksheet rounding-to-the-nearest-1000-worksheet rounding-to-the-nearest-10000-worksheet
counting-in-2s-worksheet counting-in-3s-worksheet counting-in-4s-worksheet counting-in-5s-worksheet
counting-in-6s-worksheet counting-in-7s-worksheet counting-in-8s-worksheet counting-in-9s-worksheet
counting-in-10s-worksheet counting-in-11s-worksheet counting-in-12s-worksheet counting-in-13s-worksheet
counting-in-14s-worksheet counting-in-15s-worksheet counting-in-16s-worksheet counting-in-17s-worksheet
counting-in-18s-worksheet counting-in-19s-worksheet counting-in-20s-worksheet counting-in-21s-worksheet
counting-in-22s-worksheet counting-in-23s-worksheet counting-in-24s-worksheet counting-in-25s-worksheet
counting-in-26s-worksheet counting-in-27s-worksheet counting-in-28s-worksheet counting-in-29s-worksheet
counting-in-30s-worksheet counting-in-31s-worksheet counting-in-32s-worksheet counting-in-33s-worksheet
counting-in-34s-worksheet counting-in-35s-worksheet counting-in-36s-worksheet counting-in-37s-worksheet
counting-in-38s-worksheet counting-in-39s-worksheet counting-in-40s-worksheet counting-in-41s-worksheet
counting-in-42s-worksheet counting-in-43s-worksheet counting-in-44s-worksheet counting-in-45s-worksheet
counting-in-46s-worksheet counting-in-47s-worksheet counting-in-48s-worksheet counting-in-49s-worksheet
counting-in-50s-worksheet counting-in-51s-worksheet counting-in-52s-worksheet counting-in-53s-worksheet
counting-in-54s-worksheet counting-in-55s-worksheet counting-in-56s-worksheet counting-in-57s-worksheet
counting-in-58s-worksheet counting-in-59s-worksheet counting-in-60s-worksheet counting-in-61s-worksheet
counting-in-62s-worksheet counting-in-63s-worksheet counting-in-64s-worksheet counting-in-65s-worksheet
counting-in-66s-worksheet counting-in-67s-worksheet counting-in-68s-worksheet counting-in-69s-worksheet
counting-in-70s-worksheet counting-in-71s-worksheet counting-in-72s-worksheet counting-in-73s-worksheet
counting-in-74s-worksheet counting-in-75s-worksheet counting-in-76s-worksheet counting-in-77s-worksheet
counting-in-78s-worksheet counting-in-79s-worksheet counting-in-80s-worksheet counting-in-81s-worksheet
counting-in-82s-worksheet counting-in-83s-worksheet counting-in-84s-worksheet counting-in-85s-worksheet
counting-in-86s-worksheet counting-in-87s-worksheet counting-in-88s-worksheet counting-in-89s-worksheet
counting-in-90s-worksheet counting-in-91s-worksheet counting-in-92s-worksheet counting-in-93s-worksheet
counting-in-94s-worksheet counting-in-95s-worksheet counting-in-96s-worksheet counting-in-97s-worksheet
counting-in-98s-worksheet counting-in-99s-worksheet counting-in-100s-worksheet
`;
const WORKSHEET_HAND = `
capital-a-letter-tracing-sheet small-a-letter-tracing-sheet capital-b-letter-tracing-sheet
small-b-letter-tracing-sheet capital-c-letter-tracing-sheet small-c-letter-tracing-sheet
capital-d-letter-tracing-sheet small-d-letter-tracing-sheet capital-e-letter-tracing-sheet
small-e-letter-tracing-sheet capital-f-letter-tracing-sheet small-f-letter-tracing-sheet
capital-g-letter-tracing-sheet small-g-letter-tracing-sheet capital-h-letter-tracing-sheet
small-h-letter-tracing-sheet capital-i-letter-tracing-sheet small-i-letter-tracing-sheet
capital-j-letter-tracing-sheet small-j-letter-tracing-sheet capital-k-letter-tracing-sheet
small-k-letter-tracing-sheet capital-l-letter-tracing-sheet small-l-letter-tracing-sheet
capital-m-letter-tracing-sheet small-m-letter-tracing-sheet capital-n-letter-tracing-sheet
small-n-letter-tracing-sheet capital-o-letter-tracing-sheet small-o-letter-tracing-sheet
capital-p-letter-tracing-sheet small-p-letter-tracing-sheet capital-q-letter-tracing-sheet
small-q-letter-tracing-sheet capital-r-letter-tracing-sheet small-r-letter-tracing-sheet
capital-s-letter-tracing-sheet small-s-letter-tracing-sheet capital-t-letter-tracing-sheet
small-t-letter-tracing-sheet capital-u-letter-tracing-sheet small-u-letter-tracing-sheet
capital-v-letter-tracing-sheet small-v-letter-tracing-sheet capital-w-letter-tracing-sheet
small-w-letter-tracing-sheet capital-x-letter-tracing-sheet small-x-letter-tracing-sheet
capital-y-letter-tracing-sheet small-y-letter-tracing-sheet capital-z-letter-tracing-sheet
small-z-letter-tracing-sheet number-0-tracing-sheet number-1-tracing-sheet number-2-tracing-sheet
number-3-tracing-sheet number-4-tracing-sheet number-5-tracing-sheet number-6-tracing-sheet number-7-tracing-sheet
number-8-tracing-sheet number-9-tracing-sheet number-10-tracing-sheet number-11-tracing-sheet number-12-tracing-sheet
number-13-tracing-sheet number-14-tracing-sheet number-15-tracing-sheet number-16-tracing-sheet
number-17-tracing-sheet number-18-tracing-sheet number-19-tracing-sheet number-20-tracing-sheet
hindi-letter-1-tracing-sheet hindi-letter-2-tracing-sheet hindi-letter-3-tracing-sheet hindi-letter-4-tracing-sheet
hindi-letter-5-tracing-sheet hindi-letter-6-tracing-sheet hindi-letter-7-tracing-sheet hindi-letter-8-tracing-sheet
hindi-letter-9-tracing-sheet hindi-letter-10-tracing-sheet hindi-letter-11-tracing-sheet hindi-letter-12-tracing-sheet
hindi-letter-13-tracing-sheet hindi-letter-14-tracing-sheet hindi-letter-15-tracing-sheet
hindi-letter-16-tracing-sheet hindi-letter-17-tracing-sheet hindi-letter-18-tracing-sheet
hindi-letter-19-tracing-sheet hindi-letter-20-tracing-sheet hindi-letter-21-tracing-sheet
hindi-letter-22-tracing-sheet hindi-letter-23-tracing-sheet hindi-letter-24-tracing-sheet
hindi-letter-25-tracing-sheet hindi-letter-26-tracing-sheet hindi-letter-27-tracing-sheet
hindi-letter-28-tracing-sheet hindi-letter-29-tracing-sheet hindi-letter-30-tracing-sheet
hindi-letter-31-tracing-sheet hindi-letter-32-tracing-sheet hindi-letter-33-tracing-sheet
hindi-letter-34-tracing-sheet hindi-letter-35-tracing-sheet hindi-letter-36-tracing-sheet
hindi-letter-37-tracing-sheet hindi-letter-38-tracing-sheet hindi-letter-39-tracing-sheet
hindi-letter-40-tracing-sheet hindi-letter-41-tracing-sheet hindi-letter-42-tracing-sheet
hindi-letter-43-tracing-sheet hindi-letter-44-tracing-sheet hindi-letter-45-tracing-sheet
hindi-letter-46-tracing-sheet hindi-letter-47-tracing-sheet hindi-letter-48-tracing-sheet
hindi-letter-49-tracing-sheet
`;

// One page per month per year from 2024 to 2060, and a year page with all twelve on it: 481 addresses holding two
// numbers between them. printable-calendar-maker is the same sheet with the two numbers chosen on the page.
const MONTH_NAMES = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const CALENDAR_PAGES = () => {
  const out = [];
  for (let y = 2024; y <= 2060; y++) {
    out.push(`${y}-year-calendar-to-print`);
    for (const m of MONTH_NAMES) out.push(`${m}-${y}-calendar-to-print`);
  }
  return out;
};

export const MOVED = {
  ...Object.fromEntries(WORKSHEET_MATHS.trim().split(/\s+/).map((id) => [id, "maths-worksheet-maker"])),
  ...Object.fromEntries(WORKSHEET_HAND.trim().split(/\s+/).map((id) => [id, "handwriting-sheet-maker"])),
  worksheets: "maths-worksheet-maker",
  ...Object.fromEntries(GEAR_PAGES.trim().split(/\s+/).map((id) => [id, "gear-drawing-maker"])),
  ...Object.fromEntries(FILE_TYPE_PAGES.trim().split(/\s+/).map((id) => [id, "files"])),
  ...Object.fromEntries(PAPER_PAGES.trim().split(/\s+/).map((id) => [id, "graph-paper-maker"])),
  "file-types": "files",
  "printable-paper": "graph-paper-maker",
  // The developer section went out as /forge for one afternoon on dev before it was named plainly.
  forge: "developer-tools",
  ...Object.fromEntries(CALENDAR_PAGES().map((id) => [id, "printable-calendar-maker"])),
  "printable-calendars": "printable-calendar-maker",
};

/** The kind an old address now leads to, or null. */
export const movedTo = (id) => (Object.hasOwn(MOVED, id) ? MOVED[id] : null);
