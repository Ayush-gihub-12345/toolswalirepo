// Letters, forms and plans to fill in. A field is written [like this]; "\n" starts a new line.
import { rows } from "./make.js";

export const TEMPLATE_GROUPS = { job: "Work and jobs", biz: "Business", money: "Money and bills", home: "Home and renting", school: "School and college", life: "Personal and family", plan: "Plans and checklists" };

const BODY = {
  letter: (to, subject, text) => `[Your name]\n[Your address]\n[Date]\n\n${to}\n\nSubject: ${subject}\n\nDear [Recipient name],\n\n${text}\n\nYours sincerely,\n[Your name]\n[Phone or email]`,
  form: (title, fields) => `${title}\n\n${fields.map((f) => `${f}: [${f}]`).join("\n")}\n\nSignature: ______________\nDate: ______________`,
  list: (title, items) => `${title}\nName: [Name]    Date: [Date]\n\n${items.map((x) => `☐ ${x}`).join("\n")}\n\nNotes: [Notes]`,
};

// group | name | subject | the letter
const LETTERS = `
job|Job application letter|Application for [Job title]|I am applying for the post of [Job title] at [Company]. I have [Years] years of experience in [Field], and my strengths are [Skills]. My résumé is attached and I would welcome an interview.
job|Resignation letter|Resignation from [Job title]|Please accept my resignation from the post of [Job title]. My last working day will be [Last day], in line with my notice period. Thank you for the opportunities I have had here. I will help hand over my work.
job|Leave application|Leave from [Start date] to [End date]|I request leave from [Start date] to [End date] because of [Reason]. [Colleague] has agreed to cover my work. I will be reachable on [Phone or email] for anything urgent.
job|Sick leave application|Sick leave|I am unwell with [Illness] and cannot attend work from [Start date]. I expect to return on [Return date]. I can provide a medical certificate if needed.
job|Salary increase request|Request for a salary review|I have worked as [Job title] since [Start date]. Since then I have [Achievements]. Based on this and on pay for similar roles, I request a review of my salary to [Requested salary].
job|Work from home request|Request to work from home|I request to work from home on [Days] starting [Start date]. My work on [Duties] can be done remotely, and I will be available during [Hours].
job|Experience certificate request|Request for an experience certificate|I worked as [Job title] from [Start date] to [End date]. Please issue an experience certificate stating my role and period of service.
job|Relieving letter request|Request for a relieving letter|My last working day was [Last day]. I have completed the handover and returned company property. Please issue my relieving letter and final settlement details.
job|Interview thank you letter|Thank you for the interview|Thank you for meeting me on [Interview date] about the [Job title] role. I enjoyed hearing about [Topic]. I remain very interested and can send anything else you need.
job|Job offer acceptance letter|Acceptance of offer|I am pleased to accept the offer of [Job title] at [Company] with a salary of [Salary], starting on [Start date]. Please let me know what documents to bring.
job|Job offer decline letter|Offer for [Job title]|Thank you for offering me the post of [Job title]. After careful thought I have decided not to accept because [Reason]. I wish the team well.
job|Recommendation letter|Recommendation for [Candidate name]|I have known [Candidate name] for [Years] years as their [Relationship]. They are [Qualities] and did well at [Achievement]. I recommend them without reservation for [Role].
job|Internship request letter|Request for an internship|I am a student of [Course] at [College]. I request an internship in [Department] from [Start date] to [End date] to learn about [Topic].
job|Promotion request letter|Request to be considered for [Role]|I would like to be considered for the role of [Role]. In my current post I have [Achievements]. I have also learned [Skills] that the new role needs.
job|Complaint to HR|Workplace concern|I wish to report a concern about [Issue] that happened on [Date] at [Place]. The people involved were [People]. I would like this looked into and request a meeting.
biz|Business proposal letter|Proposal: [Project name]|We propose to [What you will do] for [Client]. The work will take [Duration] and cost [Price]. You will gain [Benefits]. We would be glad to discuss this.
biz|Quotation letter|Quotation [Number]|Thank you for your enquiry. We quote [Price] for [Goods or service]. Delivery is [Delivery time] and this quotation is valid until [Valid until].
biz|Purchase order letter|Purchase order [Number]|Please supply [Quantity] of [Item] at [Unit price] each, to be delivered to [Delivery address] by [Date]. Payment terms: [Terms].
biz|Payment reminder letter|Overdue invoice [Number]|Our invoice [Number] for [Amount], due on [Due date], is not yet paid. Please pay by [New date]. If you have already paid, thank you, and please ignore this.
biz|Final payment notice|Final notice for invoice [Number]|Despite earlier reminders, [Amount] is still unpaid. Unless we receive it by [Final date], we will have to stop supply and consider further action.
biz|Complaint letter to a company|Complaint about [Product or service]|I bought [Product or service] on [Date] for [Amount]. The problem is [Problem]. Please [Refund, repair or replace] within 14 days.
biz|Refund request letter|Refund for order [Order number]|I request a refund of [Amount] for order [Order number], because [Reason]. Please send it to the payment method I used.
biz|Apology letter to a customer|Our apology|We are sorry that [Problem] happened on [Date]. We have [Action taken]. To make it right we are offering [Offer].
biz|Welcome letter to a new client|Welcome to [Company]|Thank you for choosing [Company]. Your contact is [Contact person]. The next step is [Next step] on [Date].
biz|Price increase notice|Change in our prices|From [Date] the price of [Product or service] will change from [Old price] to [New price] because of [Reason]. Orders placed before that date keep the old price.
biz|Partnership proposal letter|A possible partnership|[Your company] and [Their company] both serve [Audience]. We suggest working together on [Idea], which would give you [Their benefit].
biz|Appointment request letter|Request for a meeting|I would like to meet you to discuss [Topic]. Would [Date and time] at [Place] suit you? If not, please suggest another time.
biz|Meeting cancellation letter|Cancellation of our meeting on [Date]|I am sorry that I must cancel our meeting on [Date] because of [Reason]. May we move it to [New date]?
biz|Supplier enquiry letter|Enquiry about [Product]|Please send us your prices, minimum order and delivery time for [Product]. We expect to order about [Quantity] each [Period].
money|Bank account closure letter|Closure of account [Account number]|Please close my account [Account number] at [Branch] and transfer the balance to [Other account]. I return the unused cheques and card.
money|Bank statement request letter|Statement for account [Account number]|Please send the statement of account [Account number] from [Start date] to [End date] to [Address or email].
money|Cheque book request letter|New cheque book|Please issue a cheque book for account [Account number] and send it to my registered address.
money|Cheque stop payment letter|Stop payment of cheque [Cheque number]|Please stop payment of cheque [Cheque number] dated [Date] for [Amount] drawn on account [Account number], because [Reason].
money|Disputed charge letter|Disputed transaction on [Date]|I do not recognise the charge of [Amount] on [Date] from [Merchant] on account ending [Last four digits]. Please investigate and reverse it.
money|Loan closure request letter|Foreclosure of loan [Loan number]|I wish to repay loan [Loan number] in full. Please give me the amount due on [Date] and issue a no-dues certificate after payment.
money|Insurance claim letter|Claim on policy [Policy number]|On [Date] [What happened] occurred at [Place]. I claim [Amount] under policy [Policy number]. Receipts and photos are enclosed.
money|Fee waiver request letter|Request to waive [Fee name]|I request that the [Fee name] of [Amount] charged on [Date] be waived because [Reason]. I have been a customer since [Year].
money|Payment plan request letter|Request to pay in instalments|I owe [Amount] on [Reference] and cannot pay it at once because [Reason]. I propose [Instalment amount] a month from [Start date].
home|Rent increase notice|New rent from [Date]|The rent for [Property address] will change from [Old rent] to [New rent] from [Date]. All other terms stay the same.
home|Notice to vacate from a tenant|Notice to leave [Property address]|I give notice that I will leave [Property address] on [Move-out date]. Please arrange an inspection and return my deposit of [Deposit] to [Account].
home|Deposit return request|Return of my deposit|I moved out of [Property address] on [Date] and left it in good condition. Please return my deposit of [Deposit] by [Date].
home|Repair request to a landlord|Repairs needed at [Property address]|Since [Date] there has been a problem with [Problem]. Please arrange a repair. I am at home on [Times].
home|Noise complaint letter|Noise from [Address]|Loud [Kind of noise] has been coming from [Address] on [Dates and times]. I would be grateful if it could stop after [Time].
home|Address change letter|Change of address|From [Date] my address changes from [Old address] to [New address]. Please update your records for [Account or reference].
home|Utility connection request|New [Service] connection|I request a [Service] connection at [Property address] from [Date]. Proof of identity and address are enclosed.
home|Meter reading complaint|Wrong bill for meter [Meter number]|My bill dated [Date] shows [Units billed] but the meter [Meter number] reads [Actual reading]. Please correct the bill.
school|School leave application|Leave for [Student name]|My child [Student name] of class [Class] cannot attend from [Start date] to [End date] because of [Reason]. Kindly grant leave.
school|Transfer certificate request|Transfer certificate|Please issue a transfer certificate for [Student name], class [Class], admission number [Number], as we are moving to [Place].
school|Scholarship application letter|Application for [Scholarship name]|I am a student of [Course] with marks of [Marks]. My family income is [Income]. The scholarship would help me to [Goal].
school|Bonafide certificate request|Bonafide certificate|Please issue a bonafide certificate for [Student name], roll number [Roll number], needed for [Purpose].
school|Fee concession request|Request for fee concession|Because of [Reason], it is hard for us to pay the full fee for [Student name] of class [Class]. We request a concession of [Amount].
school|Admission enquiry letter|Admission to [Course]|Please tell me the eligibility, fees, last date and documents for [Course] for the year [Year].
school|Re-evaluation request letter|Re-evaluation of [Subject]|I request re-evaluation of my [Subject] paper from the [Exam name] exam, roll number [Roll number]. I received [Marks] and expected more.
school|College recommendation request|Recommendation for my application|I am applying to [College] for [Course] and would be grateful for a recommendation from you by [Deadline]. I studied [Subject] with you in [Year].
life|Invitation letter for a visa|Invitation for [Guest name]|I invite [Guest name], passport number [Passport number], to stay with me at [Address] from [Start date] to [End date]. I will [Support offered].
life|Permission letter for a child to travel|Consent to travel|I give permission for my child [Child name] to travel with [Adult name] to [Place] from [Start date] to [End date].
life|Authorization letter|Authorization of [Person name]|I authorize [Person name], identity number [ID number], to [Task] on my behalf on [Date]. Their signature is attested below.
life|Thank you letter|Thank you|I wanted to thank you for [What they did]. It meant a lot because [Reason].
life|Condolence letter|With deepest sympathy|I was very sorry to hear about [Name]. I remember [Memory]. I am here if you need anything, especially [Offer].
life|Congratulations letter|Congratulations|Congratulations on [Achievement]! Your [Quality] has really paid off. I wish you every success in [Next thing].
life|Invitation to a celebration|You are invited|Please join us for [Occasion] on [Date] at [Time], at [Venue]. Let us know by [RSVP date] if you can come.
life|Character certificate letter|Character of [Person name]|I have known [Person name] for [Years] years. To my knowledge they are of good character and [Qualities].
life|Police complaint for a lost item|Loss of [Item]|I lost my [Item] on [Date] near [Place]. Its details are [Details]. Please record this complaint and give me a copy.
life|Request for public information|Request for information|Under the applicable right to information law, please give me the following: [Information wanted], for the period [Period]. The fee of [Fee] is enclosed.
`;
// group | name | fields
const FORMS = `
money|Invoice|Invoice number,Invoice date,From,Bill to,Item,Quantity,Unit price,Tax,Total due,Pay by
money|Cash receipt|Receipt number,Date,Received from,Amount,Amount in words,For,Payment method,Received by
money|Rent receipt|Receipt number,Date,Tenant,Landlord,Property address,Rent period,Amount,Payment method
money|Salary slip|Employee name,Employee ID,Month,Basic pay,Allowances,Deductions,Net pay,Bank account
money|Expense claim form|Name,Department,Date of expense,Description,Category,Amount,Receipt attached,Approved by
money|Petty cash voucher|Voucher number,Date,Paid to,Purpose,Amount,Approved by
money|Donation receipt|Receipt number,Date,Donor,Organisation,Amount,Purpose,Payment method
money|Delivery challan|Challan number,Date,Consignor,Consignee,Goods,Quantity,Vehicle number,Received by
money|Credit note|Credit note number,Date,Customer,Original invoice,Reason,Amount
money|Estimate|Estimate number,Date,Customer,Work described,Materials,Labour,Total,Valid until
biz|Purchase requisition form|Requested by,Department,Item,Quantity,Estimated cost,Needed by,Reason
biz|Visitor register entry|Date,Visitor name,Company,Person visited,Time in,Time out,Purpose
biz|Meeting minutes|Meeting title,Date,Present,Apologies,Decisions,Actions and owners,Next meeting
biz|Incident report|Date and time,Place,Reported by,What happened,Injuries,Action taken,Follow-up
biz|Customer feedback form|Name,Date,Product or service,Rating out of 5,What went well,What to improve
biz|Job order card|Job number,Date,Customer,Item,Fault reported,Work done,Parts used,Charge
biz|Employee onboarding form|Full name,Start date,Job title,Manager,Address,Emergency contact,Bank details,Equipment issued
biz|Leave request form|Name,Employee ID,Leave type,From,To,Days,Cover,Approved by
biz|Timesheet|Name,Week beginning,Monday hours,Tuesday hours,Wednesday hours,Thursday hours,Friday hours,Total hours
biz|Exit interview form|Name,Job title,Last day,Reason for leaving,What worked well,What should change
home|Rental agreement summary|Landlord,Tenant,Property address,Start date,End date,Monthly rent,Deposit,Notice period,Rules
home|Property inspection report|Address,Date,Inspector,Walls and ceilings,Floors,Plumbing,Electrics,Appliances,Keys handed over
home|Home inventory list|Room,Item,Brand,Serial number,Purchase date,Value,Photo reference
home|Household budget sheet|Month,Income,Rent or mortgage,Food,Transport,Bills,School,Savings,Left over
school|Attendance sheet|Class,Subject,Teacher,Month,Students present,Students absent
school|Lesson plan|Subject,Class,Topic,Objectives,Materials,Activities,Assessment,Homework
school|Lab report|Title,Aim,Apparatus,Method,Observations,Calculations,Result,Precautions
school|Book report|Title,Author,Main characters,Summary,Favourite part,What I learned
school|Study timetable|Student,Week,Monday,Tuesday,Wednesday,Thursday,Friday,Weekend
life|Emergency contact card|Name,Blood group,Allergies,Medicines,Doctor,Contact one,Contact two
life|Medication schedule|Patient,Medicine,Dose,Morning,Afternoon,Night,Start date,End date
life|Pet care sheet|Pet name,Species,Food and times,Medicines,Vet,Habits,Emergency contact
life|Travel itinerary|Traveller,Destination,Departure,Return,Flights or trains,Hotel,Places to visit,Emergency number
life|Event budget sheet|Event,Date,Venue,Food,Decoration,Invitations,Gifts,Total
life|Wedding guest entry|Family,Contact,Number of guests,Invitation sent,Reply,Stay needed
`;
// group | name | things to tick off
const LISTS = `
plan|Daily planner|Top task,Second task,Third task,Calls to make,Messages to answer,Exercise,Water,Plan tomorrow
plan|Weekly review|Wins this week,Unfinished tasks,Lessons,Priorities next week,Appointments,Money check
plan|Project kickoff checklist|Goal agreed,Scope written,Owner named,Budget approved,Dates set,Risks listed,Team told,First meeting booked
plan|Project handover checklist|Documents shared,Access given,Open issues listed,Contacts introduced,Next actions agreed
plan|Website launch checklist|Links checked,Forms tested,Mobile checked,Titles and descriptions,HTTPS on,Backup made,Analytics added,404 page works
plan|Software release checklist|Tests pass,Version number set,Change notes written,Backup taken,Rollback plan ready,Monitoring watched
plan|Event planning checklist|Date fixed,Venue booked,Guest list,Invitations,Food ordered,Sound and lights,Photographer,Thank you notes
plan|Wedding checklist|Budget,Venue,Caterer,Clothes,Invitations,Photographer,Flowers,Music,Transport
plan|Moving house checklist|Notice given,Movers booked,Boxes packed,Meters read,Address changed,Keys returned,New locks,Utilities on
plan|Travel packing list|Passport or ID,Tickets,Money and cards,Chargers,Medicines,Clothes,Toiletries,Travel insurance
plan|Camping checklist|Tent,Sleeping bags,Torch,Stove and fuel,Water,First aid kit,Map,Rubbish bags
plan|Baby hospital bag|Hospital papers,Comfortable clothes,Toiletries,Baby clothes,Blanket,Nappies,Phone charger,Car seat
plan|New employee checklist|Contract signed,Accounts created,Equipment issued,Safety briefing,Buddy named,First week plan
plan|Office closing checklist|Windows shut,Lights off,Printers off,Server room locked,Alarm set
plan|Kitchen cleaning checklist|Surfaces,Stove,Sink,Fridge shelves,Floor,Bins,Cloths washed
plan|Car service checklist|Engine oil,Coolant,Brake fluid,Tyre pressure,Tyre tread,Lights,Wipers,Battery
plan|Home safety checklist|Smoke alarm,Extinguisher,Gas leak check,Electric cords,Medicines locked,Emergency numbers
plan|Exam preparation checklist|Syllabus read,Notes made,Past papers,Weak topics,Sleep,Admit card,Pens and calculator
plan|Interview preparation checklist|Research the company,Read the job description,Examples ready,Questions to ask,Clothes,Route and time
plan|Data backup checklist|Files listed,Copy on a second drive,Copy off site,Restore tested,Schedule set
plan|Personal cyber safety checklist|Password manager,Two-step sign-in,Updates on,Backups,Screen lock,Old accounts closed,Check privacy settings
plan|Server hardening checklist|Updates applied,Unused services off,SSH keys only,Firewall on,Logging on,Backups tested,Admin accounts reviewed
plan|Phishing check list|Sender address,Unexpected urgency,Links hovered,Attachments,Request for passwords or money,Verified by another route
`;

export const TEMPLATES = [
  ...rows(LETTERS).map(([group, name, subject, text]) => ({ group, name, type: "letter", body: BODY.letter("[Recipient name and address]", subject, text) })),
  ...rows(FORMS).map(([group, name, fields]) => ({ group, name, type: "form", body: BODY.form(name.toUpperCase(), fields.split(",")) })),
  ...rows(LISTS).map(([group, name, items]) => ({ group, name, type: "list", body: BODY.list(name.toUpperCase(), items.split(",")) })),
];
export const fieldsOf = (body) => [...new Set([...body.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]))];
export const fill = (body, values) => body.replace(/\[([^\]]+)\]/g, (all, k) => values[k]?.trim() || all);
