// Signing papers, and getting a photograph or signature into the size a form asks for.
import { rows } from "./make.js";

// Forms and exams usually ask for a photograph and a signature of a set size. These are the sizes commonly asked for;
// every page says to check the current notice, because the numbers do change.
// id | what it is for | photo px | photo KB | signature px | signature KB | where
export const FORM_SPECS = rows(`
ssc|SSC exams (CGL, CHSL, MTS, GD)|200x230|20-50|140x60|10-20|India
upsc|UPSC Civil Services|350x350|20-300|350x350|20-300|India
ibps|IBPS bank exams|200x230|20-50|140x60|10-20|India
sbi|SBI recruitment|200x230|20-50|140x60|10-20|India
rrb|Railway (RRB) exams|320x240|20-50|160x80|10-20|India
neet|NEET UG|200x230|10-200|140x60|4-30|India
jee|JEE Main|200x230|10-200|140x60|4-30|India
cuet|CUET UG and PG|200x230|10-200|140x60|4-30|India
gate|GATE|240x320|5-200|150x350|5-200|India
cat|CAT (IIM)|1200x1200|80-1000|80x35|10-80|India
clat|CLAT|200x230|20-500|140x60|10-100|India
nda|NDA and NA|350x350|20-300|350x350|20-300|India
afcat|AFCAT|200x230|10-50|140x60|10-20|India
capf|CAPF and CISF|200x230|20-50|140x60|10-20|India
police|State police recruitment|200x230|20-50|140x60|10-20|India
tet|CTET and state teacher eligibility tests|200x230|20-50|140x60|10-20|India
net|UGC NET|200x230|10-200|140x60|4-30|India
icai|ICAI (CA) exams|200x230|20-50|140x60|10-20|India
icsi|ICSI (CS) exams|200x230|20-50|140x60|10-20|India
passport-in|Indian passport application|350x350|20-300|350x350|20-300|India
pan|PAN card application|213x213|20-50|213x75|10-20|India
aadhaar|Aadhaar update forms|200x230|20-50|140x60|10-20|India
voter|Voter ID (Form 6)|200x230|20-100|140x60|10-20|India
driving-in|Driving licence (Sarathi)|200x230|20-50|140x60|10-20|India
scholarship|National Scholarship Portal|200x230|20-200|140x60|10-50|India
epfo|EPFO forms|200x230|20-100|140x60|10-20|India
rpsc|RPSC (Rajasthan)|200x230|20-50|140x60|10-20|India
mpsc|MPSC (Maharashtra)|200x230|20-50|140x60|10-20|India
bpsc|BPSC (Bihar)|200x230|20-50|140x60|10-20|India
uppsc|UPPSC (Uttar Pradesh)|200x230|20-50|140x60|10-20|India
wbpsc|WBPSC (West Bengal)|200x230|20-50|140x60|10-20|India
tnpsc|TNPSC (Tamil Nadu)|200x230|20-50|140x60|10-20|India
kpsc|KPSC (Karnataka)|200x230|20-50|140x60|10-20|India
appsc|APPSC (Andhra Pradesh)|200x230|20-50|140x60|10-20|India
tspsc|TSPSC (Telangana)|200x230|20-50|140x60|10-20|India
gpsc|GPSC (Gujarat)|200x230|20-50|140x60|10-20|India
hpsc|HPSC (Haryana)|200x230|20-50|140x60|10-20|India
pspcl|Punjab state recruitment|200x230|20-50|140x60|10-20|India
dsssb|DSSSB (Delhi)|200x230|20-50|140x60|10-20|India
kvs|KVS and NVS|200x230|20-50|140x60|10-20|India
isro|ISRO recruitment|200x230|20-50|140x60|10-20|India
drdo|DRDO and CEPTAM|200x230|20-50|140x60|10-20|India
ntpc|NTPC and PSU recruitment|200x230|20-50|140x60|10-20|India
`).map(([id, name, photoPx, photoKb, signPx, signKb, where]) => ({ id, name, photoPx, photoKb, signPx, signKb, where }));

// Photograph sizes accepted for identity documents around the world. name | mm | px at 300 dpi | head height
export const PHOTO_SIZES = rows(`
Passport (India, 2 × 2 in)|51x51|600x600|65-70% of the height
Passport (United States)|51x51|600x600|50-69% of the height
Passport (United Kingdom)|35x45|413x531|29-34 mm chin to crown
Passport (Schengen and EU)|35x45|413x531|32-36 mm chin to crown
Passport (Canada)|50x70|591x827|31-36 mm chin to crown
Passport (Australia)|35x45|413x531|32-36 mm chin to crown
Passport (China)|33x48|390x567|28-33 mm chin to crown
Passport (Japan)|35x45|413x531|32-36 mm chin to crown
Visa (United States, DS-160)|51x51|600x600|50-69% of the height
Visa (Schengen)|35x45|413x531|32-36 mm chin to crown
OCI card|51x51|600x600|Face filling most of the frame
PAN card photo|25x35|295x413|Face centred
Aadhaar enrolment photo|35x45|413x531|Face centred
Stamp size photo|20x25|236x295|Face centred
Postcard size photo|102x152|1205x1795|Not applicable
Passport size (Indian studio, 35 × 45)|35x45|413x531|Face centred
Indian driving licence|35x45|413x531|Face centred
`).map(([name, mm, px, head]) => ({ name, mm, px, head }));

// The ways of signing a PDF offered here. id | name | what it does
export const SIGN_TOOLS = rows(`
sign-pdf|Sign a PDF|Draw, type or upload your signature and place it on any page.
request-signature|Signature request sheet|Make a cover sheet that says who must sign where, to send with a PDF.
signature-maker|Signature maker|Draw a signature and save it as a see-through PNG.
signature-from-photo|Signature from a photo|Photograph a signature on paper and get a clean see-through PNG.
initials-maker|Initials stamp maker|Turn your initials into a neat stamp for marking each page.
date-stamp|Date stamp for PDFs|Put today's date, or any date you choose, onto a page of a PDF.
company-stamp|Company stamp maker|Make a round stamp with your company name and town.
fill-and-sign|Fill in and sign a form|Type into the blank spaces of a form and add your signature.
witness-block|Witness and attestation block|Add lines for a witness name, signature and date.
sign-every-page|Sign every page|Put the same signature on every page of a PDF.
flatten-signature|Flatten a signed PDF|Fix the signature into the page so it cannot be moved.
check-signature-fields|Signature field checker|See which signature and form fields a PDF already has.
`).map(([id, name, about]) => ({ id, name, about }));

/** The width and height written as "200x230". */
export const sizeOf = (text) => { const [w, h] = String(text).split("x").map(Number); return { w, h }; };
export const kbRange = (text) => { const [low, high] = String(text).split("-").map(Number); return { low, high: high ?? low }; };
