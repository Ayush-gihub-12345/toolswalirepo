// The productivity calculators: their fields and how each answer is worked out. FormulaTool.jsx draws the form and the result.
export default {
  "timesheet-hours-calculator": {
    ...{"name":"Timesheet hours calculator","inputs":[{"id":"days","label":"One line per day: start-end break (24-hour)","type":"textarea","placeholder":"09:00-17:30 30\n09:15-17:45 45\n08:30-16:00 30","required":true,"rows":6},{"id":"rate","label":"Hourly rate (optional)","type":"number","placeholder":"18","required":false}],"output":{"type":"key-value","summary":"You worked **{TotalTime}** ({DecimalHours}) over {DaysCounted} days."}},
    calc(inputs) {
      const pm=(t)=>{const x=String(t).match(/^(\d{1,2}):(\d{2})$/);if(!x)return null;const h=+x[1],n=+x[2];return h>23||n>59?null:h*60+n;};
      const fh=(m)=>Math.floor(m/60)+' h '+String(Math.round(m%60)).padStart(2,'0')+' min';
      const lines=String(inputs.days||'').split('\n').map((l)=>l.trim()).filter(Boolean);
      if(!lines.length)return {'Error':'Add one line per day, like 09:00-17:30 30 (start, end, break in minutes).'};
      let total=0;
      for(let i=0;i<lines.length;i++){
        const m=lines[i].match(/^(\d{1,2}:\d{2})\s*(?:-|–|to)\s*(\d{1,2}:\d{2})(?:\s+(\d+))?$/i);
        if(!m)return {'Error':'Line '+(i+1)+' should look like 09:00-17:30 30.'};
        const a=pm(m[1]),b=pm(m[2]);
        if(a===null||b===null)return {'Error':'Line '+(i+1)+' has a time that is not valid. Use 00:00 to 23:59.'};
        let d=b-a;if(d<0)d+=1440;
        d-=Number(m[3]||0);
        if(d<0)return {'Error':'The break on line '+(i+1)+' is longer than the shift.'};
        total+=d;
      }
      const rate=Number(inputs.rate)||0;
      return {'Days Counted':String(lines.length),'Total Time':fh(total),'Decimal Hours':(total/60).toFixed(2)+' h','Average Per Day':fh(total/lines.length),'Pay At Your Rate':rate>0?(total/60*rate).toFixed(2):'Add an hourly rate to see pay'};
    },
  },
  "time-block-planner": {
    ...{"name":"Time block planner","inputs":[{"id":"tasks","label":"One task per line, ending with minutes","type":"textarea","placeholder":"Write report 90\nReply to emails 30\nPlan next week 45","required":true,"rows":6},{"id":"start","label":"Start time (24-hour)","type":"text","placeholder":"09:00","required":true},{"id":"gap","label":"Break between blocks (minutes)","type":"number","placeholder":"10","required":false}],"output":{"type":"key-value","summary":"Your plan finishes at **{FinishTime}**, with {TaskTime} of task time."}},
    calc(inputs) {
      const x=String(inputs.start||'').trim().match(/^(\d{1,2}):(\d{2})$/);
      if(!x||+x[1]>23||+x[2]>59)return {'Error':'Enter the start time as HH:MM, like 09:00.'};
      const lines=String(inputs.tasks||'').split('\n').map((l)=>l.trim()).filter(Boolean);
      if(!lines.length)return {'Error':'Add one task per line, ending with the minutes, like Write report 90.'};
      const gap=Math.max(0,Number(inputs.gap)||0);
      const clock=(m)=>{const t=((m%1440)+1440)%1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')+(m>=1440?' (next day)':'');};
      let cur=+x[1]*60+ +x[2],work=0;
      const out={};
      for(let i=0;i<lines.length;i++){
        const m=lines[i].match(/^(.*\S)\s+(\d+)$/);
        if(!m||+m[2]<1)return {'Error':'Line '+(i+1)+' should end with the minutes, like Write report 90.'};
        const end=cur+ +m[2];
        out['Block '+(i+1)]=clock(cur)+' - '+clock(end)+'  '+m[1]+' ('+m[2]+' min)';
        work+=+m[2];
        cur=end+gap;
      }
      const last=cur-gap;
      out['Finish Time']=clock(last);
      out['Task Time']=Math.floor(work/60)+' h '+String(work%60).padStart(2,'0')+' min';
      out['Break Time']=Math.floor(gap*(lines.length-1)/60)+' h '+String(gap*(lines.length-1)%60).padStart(2,'0')+' min';
      return out;
    },
  },
  "meeting-cost-calculator": {
    ...{"name":"Meeting cost calculator","inputs":[{"id":"people","label":"Number of attendees","type":"number","placeholder":"8","required":true},{"id":"rate","label":"Average hourly cost per person","type":"number","placeholder":"45","required":true,"suffix":"/h"},{"id":"minutes","label":"Meeting length (minutes)","type":"number","placeholder":"60","required":true,"suffix":"min"},{"id":"perWeek","label":"Times it happens per week (optional)","type":"number","placeholder":"1","required":false}],"output":{"type":"key-value","summary":"This meeting costs about **{CostOfThisMeeting}** in people time, in the same currency as your hourly cost."}},
    calc(inputs) {
      const n=Number(inputs.people),r=Number(inputs.rate),m=Number(inputs.minutes),w=Number(inputs.perWeek)||0;
      if(!(n>0)||!(r>=0)||!(m>0))return {'Error':'Enter the number of people, an hourly cost and the meeting length.'};
      const fmt=(v)=>v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
      const cost=n*r*m/60;
      return {'Cost Of This Meeting':fmt(cost),'Cost Per Minute':fmt(n*r/60),'People Hours Used':(n*m/60).toFixed(2)+' h','Cost Per Year If Repeated':w>0?fmt(cost*w*52):'Enter how often it happens'};
    },
  },
  "task-estimate-calculator": {
    ...{"name":"Task estimate calculator (PERT)","inputs":[{"id":"best","label":"Best case (hours)","type":"number","placeholder":"4","required":true,"suffix":"h"},{"id":"likely","label":"Most likely (hours)","type":"number","placeholder":"6","required":true,"suffix":"h"},{"id":"worst","label":"Worst case (hours)","type":"number","placeholder":"14","required":true,"suffix":"h"}],"output":{"type":"key-value","summary":"Plan for about **{ExpectedTime}**, and promise **{SafeEstimate95}** if you need to be nearly certain."}},
    calc(inputs) {
      const o=Number(inputs.best),m=Number(inputs.likely),p=Number(inputs.worst);
      if(!(o>0)||!(m>0)||!(p>0))return {'Error':'Enter all three estimates as numbers above zero.'};
      if(!(o<=m&&m<=p))return {'Error':'Best case must be the smallest, then most likely, then worst case.'};
      const e=(o+4*m+p)/6,sd=(p-o)/6;
      const f=(v)=>v.toFixed(1)+' h';
      return {'Expected Time':f(e),'Standard Deviation':f(sd),'Likely Range (68%)':f(Math.max(0,e-sd))+' to '+f(e+sd),'Safe Estimate (95%)':f(e+2*sd)};
    },
  },
  "working-days-calculator": {
    ...{"name":"Working days calculator","inputs":[{"id":"start","label":"Start date (YYYY-MM-DD)","type":"text","placeholder":"2026-12-01","required":true},{"id":"end","label":"End date (YYYY-MM-DD)","type":"text","placeholder":"2026-12-31","required":true},{"id":"includeEnd","label":"Count the end date","type":"select","required":true,"options":["Yes","No"]},{"id":"weekend","label":"Weekend days","type":"select","required":true,"options":["Saturday and Sunday","Friday and Saturday","Sunday only","No weekend (count every day)"]},{"id":"holidays","label":"Holidays to skip (optional, YYYY-MM-DD, one per line)","type":"textarea","placeholder":"2026-12-25\n2026-12-26","required":false,"rows":3}],"output":{"type":"key-value","summary":"There are **{WorkingDays}** working days in that period ({TotalDays} calendar days)."}},
    calc(inputs) {
      const pd=(s)=>{const m=String(s||'').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3]?d:null;};
      const key=(d)=>d.toISOString().slice(0,10);
      const nice=(d)=>d.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
      const WEEKENDS={'Saturday and Sunday':[6,0],'Friday and Saturday':[5,6],'Sunday only':[0],'No weekend (count every day)':[]};
      const weekend=WEEKENDS[inputs.weekend]||[6,0];
      const holidays=new Set(String(inputs.holidays||'').split(/[\s,;]+/).filter(Boolean));
      const isWeekend=(d)=>weekend.includes(d.getUTCDay());
      
      const a=pd(inputs.start),b=pd(inputs.end);
      if(!a||!b)return {'Error':'Enter both dates as YYYY-MM-DD, like 2026-12-01.'};
      if(b<a)return {'Error':'The end date must not be before the start date.'};
      if((b-a)/86400000>366*30)return {'Error':'Please keep the range under 30 years.'};
      const last=new Date(b);if(inputs.includeEnd==='No')last.setUTCDate(last.getUTCDate()-1);
      let work=0,wk=0,hol=0,total=0;
      for(let d=new Date(a);d<=last;d.setUTCDate(d.getUTCDate()+1)){
        total++;
        if(isWeekend(d))wk++;
        else if(holidays.has(key(d)))hol++;
        else work++;
      }
      return {'Working Days':String(work),'Total Days':String(total),'Weekend Days':String(wk),'Holidays Skipped':String(hol),'Span':Math.floor(total/7)+' weeks '+(total%7)+' days'};
    },
  },
  "project-deadline-calculator": {
    ...{"name":"Project deadline calculator","inputs":[{"id":"start","label":"Start date (YYYY-MM-DD)","type":"text","placeholder":"2026-12-07","required":true},{"id":"days","label":"Working days needed","type":"number","placeholder":"15","required":true,"suffix":"days"},{"id":"countStart","label":"Count the start day as day 1","type":"select","required":true,"options":["No","Yes"]},{"id":"weekend","label":"Weekend days","type":"select","required":true,"options":["Saturday and Sunday","Friday and Saturday","Sunday only","No weekend (count every day)"]},{"id":"holidays","label":"Holidays to skip (optional, YYYY-MM-DD, one per line)","type":"textarea","placeholder":"2026-12-25","required":false,"rows":3}],"output":{"type":"key-value","summary":"The deadline is **{Deadline}**, {CalendarDays} calendar days from the start."}},
    calc(inputs) {
      const pd=(s)=>{const m=String(s||'').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3]?d:null;};
      const key=(d)=>d.toISOString().slice(0,10);
      const nice=(d)=>d.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
      const WEEKENDS={'Saturday and Sunday':[6,0],'Friday and Saturday':[5,6],'Sunday only':[0],'No weekend (count every day)':[]};
      const weekend=WEEKENDS[inputs.weekend]||[6,0];
      const holidays=new Set(String(inputs.holidays||'').split(/[\s,;]+/).filter(Boolean));
      const isWeekend=(d)=>weekend.includes(d.getUTCDay());
      
      const a=pd(inputs.start),n=Math.floor(Number(inputs.days));
      if(!a)return {'Error':'Enter the start date as YYYY-MM-DD, like 2026-12-07.'};
      if(!(n>=0)||n>5000)return {'Error':'Enter the working days needed, from 0 to 5000.'};
      const isWork=(d)=>!isWeekend(d)&&!holidays.has(key(d));
      const d=new Date(a);
      let counted=0,skippedW=0,skippedH=0;
      if(inputs.countStart==='Yes'&&isWork(d))counted=1;
      if(weekend.length===7)return {'Error':'Every day is a weekend.'};
      while(counted<n){
        d.setUTCDate(d.getUTCDate()+1);
        if(isWeekend(d))skippedW++;
        else if(holidays.has(key(d)))skippedH++;
        else counted++;
      }
      return {'Deadline':nice(d),'Calendar Days':String(Math.round((d-a)/86400000)),'Weekend Days Skipped':String(skippedW),'Holidays Skipped':String(skippedH)};
    },
  },
  "speaking-time-calculator": {
    ...{"name":"Speaking time calculator","inputs":[{"id":"words","label":"Words in your script","type":"number","placeholder":"1300","required":true,"suffix":"words"},{"id":"pace","label":"Speaking pace","type":"select","required":true,"options":["Slow (110 words per minute)","Normal (130 words per minute)","Fast (160 words per minute)"]},{"id":"pause","label":"Extra time for pauses and slides (%)","type":"number","placeholder":"10","required":false,"suffix":"%"}],"output":{"type":"key-value","summary":"Your script takes about **{WithPauses}** to deliver, including pauses."}},
    calc(inputs) {
      const w=Number(inputs.words);
      if(!(w>0))return {'Error':'Enter the number of words in your script.'};
      const wpm=parseFloat((String(inputs.pace).match(/(\d+) words/)||[0,130])[1]);
      const extra=Math.max(0,Number(inputs.pause)||0)/100;
      const mm=(min)=>{const s=Math.round(min*60);return Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s';};
      const base=w/wpm;
      return {'Speaking Time':mm(base),'With Pauses':mm(base*(1+extra)),'Pace Used':wpm+' words per minute','Words For 5 Minutes':String(Math.round(5*wpm/(1+extra))),'Words For 10 Minutes':String(Math.round(10*wpm/(1+extra)))};
    },
  },
  "rice-score-calculator": {
    ...{"name":"RICE score calculator","inputs":[{"id":"reach","label":"Reach (people or events per period)","type":"number","placeholder":"2000","required":true},{"id":"impact","label":"Impact per person","type":"select","required":true,"options":["3 - Massive","2 - High","1 - Medium","0.5 - Low","0.25 - Minimal"]},{"id":"confidence","label":"Confidence","type":"select","required":true,"options":["100%","80%","50%"]},{"id":"effort","label":"Effort (person-months)","type":"number","placeholder":"2","required":true,"suffix":"pm"}],"output":{"type":"key-value","summary":"This idea scores **{RICEScore}**. Score your other ideas the same way and do the highest first."}},
    calc(inputs) {
      const r=Number(inputs.reach),i=parseFloat(inputs.impact)||1,c=(parseFloat(inputs.confidence)||100)/100,e=Number(inputs.effort);
      if(!(r>=0)||!(e>0))return {'Error':'Enter reach (0 or more) and effort above zero.'};
      const score=r*i*c/e;
      return {'RICE Score':score.toLocaleString('en-US',{maximumFractionDigits:1}),'Reach Times Impact':(r*i).toLocaleString('en-US'),'After Confidence':(r*i*c).toLocaleString('en-US',{maximumFractionDigits:1}),'Per Person-Month':score.toLocaleString('en-US',{maximumFractionDigits:1})};
    },
  },
  "ice-score-calculator": {
    ...{"name":"ICE score calculator","inputs":[{"id":"impact","label":"Impact (1 to 10)","type":"number","placeholder":"8","required":true},{"id":"confidence","label":"Confidence (1 to 10)","type":"number","placeholder":"6","required":true},{"id":"ease","label":"Ease (1 to 10)","type":"number","placeholder":"7","required":true}],"output":{"type":"key-value","summary":"This idea has an ICE score of **{ICEScore}** out of 1,000."}},
    calc(inputs) {
      const i=Number(inputs.impact),c=Number(inputs.confidence),e=Number(inputs.ease);
      for(const v of [i,c,e]){if(!(v>=1&&v<=10))return {'Error':'Each score must be between 1 and 10.'};}
      const p=i*c*e;
      return {'ICE Score':String(Math.round(p*100)/100),'Average Score':((i+c+e)/3).toFixed(1),'Percent Of Maximum':(p/10).toFixed(1)+'%'};
    },
  },
  "weekly-time-budget-calculator": {
    ...{"name":"Weekly time budget calculator","inputs":[{"id":"sleep","label":"Sleep per night (hours)","type":"number","placeholder":"7.5","required":true,"suffix":"h"},{"id":"work","label":"Work per week (hours)","type":"number","placeholder":"40","required":true,"suffix":"h"},{"id":"commute","label":"Commuting per week (hours)","type":"number","placeholder":"5","required":false,"suffix":"h"},{"id":"chores","label":"Meals, chores and errands per week (hours)","type":"number","placeholder":"18","required":false,"suffix":"h"},{"id":"other","label":"Other fixed commitments per week (hours)","type":"number","placeholder":"6","required":false,"suffix":"h"}],"output":{"type":"key-value","summary":"You have about **{FreeHoursPerWeek}** of free time a week ({FreeHoursPerDay} a day)."}},
    calc(inputs) {
      const sleep=Number(inputs.sleep)*7,work=Number(inputs.work)||0,commute=Number(inputs.commute)||0,chores=Number(inputs.chores)||0,other=Number(inputs.other)||0;
      if(!(Number(inputs.sleep)>=0)||sleep>168)return {'Error':'Enter sleep as hours per night, up to 24.'};
      const used=sleep+work+commute+chores+other;
      if(used>168)return {'Error':'Those add up to '+used.toFixed(1)+' hours, which is more than the 168 in a week. Reduce one of them.'};
      const free=168-used;
      return {'Hours Committed':used.toFixed(1)+' h','Free Hours Per Week':free.toFixed(1)+' h','Free Hours Per Day':(free/7).toFixed(1)+' h','Share Of The Week Free':(free/168*100).toFixed(1)+'%','Sleep Per Week':sleep.toFixed(1)+' h'};
    },
  },
  "sprint-capacity-calculator": {
    ...{"name":"Sprint capacity calculator","inputs":[{"id":"members","label":"Team members","type":"number","placeholder":"6","required":true},{"id":"days","label":"Working days in the sprint","type":"number","placeholder":"10","required":true,"suffix":"days"},{"id":"hours","label":"Hours per person per day","type":"number","placeholder":"8","required":true,"suffix":"h"},{"id":"off","label":"Total days off across the team (holidays, leave)","type":"number","placeholder":"4","required":false,"suffix":"days"},{"id":"focus","label":"Focus factor (share of time on sprint work)","type":"number","placeholder":"70","required":true,"suffix":"%"}],"output":{"type":"key-value","summary":"Plan for about **{SprintCapacity}** of sprint work for the whole team."}},
    calc(inputs) {
      const n=Number(inputs.members),d=Number(inputs.days),h=Number(inputs.hours),off=Number(inputs.off)||0,f=Number(inputs.focus)/100;
      if(!(n>0)||!(d>0)||!(h>0))return {'Error':'Enter team size, sprint days and hours per day.'};
      if(!(f>0&&f<=1))return {'Error':'The focus factor must be between 1 and 100 percent.'};
      const pd=n*d-off;
      if(pd<=0)return {'Error':'Days off are as many as the days available.'};
      return {'Person Days Available':String(Math.round(pd*10)/10),'Raw Hours':String(Math.round(pd*h)),'Sprint Capacity':String(Math.round(pd*h*f))+' h','Capacity Per Person':String(Math.round(pd*h*f/n))+' h'};
    },
  },
  "email-time-cost-calculator": {
    ...{"name":"Email time cost calculator","inputs":[{"id":"emails","label":"Emails you handle per day","type":"number","placeholder":"60","required":true},{"id":"minutes","label":"Average minutes per email (read and reply)","type":"number","placeholder":"2","required":true,"suffix":"min"},{"id":"days","label":"Working days per year","type":"number","placeholder":"230","required":true,"suffix":"days"},{"id":"rate","label":"Value of an hour of your time (optional)","type":"number","placeholder":"30","required":false}],"output":{"type":"key-value","summary":"You spend about **{HoursPerYear}** a year on email, roughly {Full8HourWorkdaysPerYear} full workdays."}},
    calc(inputs) {
      const e=Number(inputs.emails),m=Number(inputs.minutes),d=Number(inputs.days),r=Number(inputs.rate)||0;
      if(!(e>0)||!(m>0)||!(d>0)||d>366)return {'Error':'Enter emails per day, minutes per email and working days per year (up to 366).'};
      const perDay=e*m/60;
      const year=perDay*d;
      return {'Hours Per Day':perDay.toFixed(1)+' h','Hours Per Week':(perDay*5).toFixed(1)+' h','Hours Per Year':Math.round(year).toLocaleString('en-US')+' h','Full 8 Hour Workdays Per Year':(year/8).toFixed(0),'Value Of That Time':r>0?(year*r).toLocaleString('en-US',{maximumFractionDigits:0}):'Add an hourly value to see it'};
    },
  },
  "time-value-calculator": {
    ...{"name":"What is my time worth","inputs":[{"id":"income","label":"Yearly income before tax","type":"number","placeholder":"60000","required":true},{"id":"hours","label":"Hours you work per week","type":"number","placeholder":"40","required":true,"suffix":"h"},{"id":"weeks","label":"Weeks you work per year","type":"number","placeholder":"48","required":true,"suffix":"weeks"},{"id":"task","label":"Hours the task would take you","type":"number","placeholder":"4","required":true,"suffix":"h"},{"id":"price","label":"Price to have someone else do it","type":"number","placeholder":"80","required":true}],"output":{"type":"key-value","summary":"Your time is worth about **{YourHourlyValue}** an hour. {Verdict}"}},
    calc(inputs) {
      const inc=Number(inputs.income),h=Number(inputs.hours),w=Number(inputs.weeks),t=Number(inputs.task),p=Number(inputs.price);
      if(!(inc>0)||!(h>0)||!(w>0)||w>52||!(t>0)||!(p>=0))return {'Error':'Enter income, hours per week, weeks per year (up to 52), task hours and a price.'};
      const rate=inc/(h*w);
      const mine=rate*t;
      const money=(v)=>v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
      const verdict=p<mine?'Paying is cheaper than your time here. Worth considering if the time is truly yours to use.':p>mine?'Doing it yourself costs less than paying, in time value alone.':'It costs the same either way.';
      return {'Your Hourly Value':money(rate),'Value Of Your Task Time':money(mine),'Price To Outsource':money(p),'Difference':money(Math.abs(mine-p))+(p<mine?' saved by paying':' saved by doing it'),'Verdict':verdict};
    },
  },
  "project-progress-forecaster": {
    ...{"name":"Project progress forecaster","inputs":[{"id":"total","label":"Total tasks in the project","type":"number","placeholder":"60","required":true},{"id":"done","label":"Tasks finished so far","type":"number","placeholder":"18","required":true},{"id":"start","label":"Start date (YYYY-MM-DD)","type":"text","placeholder":"2026-11-01","required":true},{"id":"asOf","label":"As of date (blank = today)","type":"text","placeholder":"2026-12-01","required":false},{"id":"deadline","label":"Deadline (optional, YYYY-MM-DD)","type":"text","placeholder":"2026-12-31","required":false}],"output":{"type":"key-value","summary":"Forecast finish: **{ForecastFinish}**."}},
    calc(inputs) {
      const pd=(s)=>{const m=String(s||'').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);if(!m)return null;const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));return d.getUTCMonth()===+m[2]-1&&d.getUTCDate()===+m[3]?d:null;};
      const nice=(d)=>d.toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
      const total=Number(inputs.total),done=Number(inputs.done);
      const start=pd(inputs.start);
      if(!(total>0)||!(done>=0)||done>total)return {'Error':'Enter the total tasks and a finished count between 0 and the total.'};
      if(!start)return {'Error':'Enter the start date as YYYY-MM-DD.'};
      let asOf;
      if(String(inputs.asOf||'').trim()){asOf=pd(inputs.asOf);if(!asOf)return {'Error':'Enter the as of date as YYYY-MM-DD, or leave it blank.'};}
      else{const n=new Date();asOf=new Date(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate()));}
      const elapsed=Math.round((asOf-start)/86400000);
      if(elapsed<1)return {'Error':'The as of date must be at least one day after the start date.'};
      const pct=(done/total*100).toFixed(1)+'%';
      if(done>=total)return {'Progress':pct,'Status':'Finished. All tasks are done.','Forecast Finish':'Already finished'};
      if(done===0)return {'Progress':pct,'Status':'No tasks are finished yet, so a pace cannot be worked out.','Forecast Finish':'Finish one task to get a forecast'};
      const rate=done/elapsed;
      const need=Math.ceil((total-done)/rate);
      const finish=new Date(asOf);finish.setUTCDate(finish.getUTCDate()+need);
      const out={'Progress':pct,'Pace':rate.toFixed(2)+' tasks per day ('+(rate*7).toFixed(1)+' per week)','Days Still Needed':String(need),'Forecast Finish':nice(finish)};
      const dl=String(inputs.deadline||'').trim()?pd(inputs.deadline):null;
      if(String(inputs.deadline||'').trim()&&!dl)return {'Error':'Enter the deadline as YYYY-MM-DD, or leave it blank.'};
      if(dl){const diff=Math.round((dl-finish)/86400000);out['Against Deadline']=diff>=0?'On track, '+diff+' days to spare':'Behind by '+(-diff)+' days at this pace';out['Pace Needed For Deadline']=Math.max(0,dl-asOf)>0?((total-done)/((dl-asOf)/86400000)).toFixed(2)+' tasks per day':'The deadline has passed';}
      return out;
    },
  },
  "focus-hours-calculator": {
    ...{"name":"Focus hours calculator","inputs":[{"id":"day","label":"Length of your workday (hours)","type":"number","placeholder":"8","required":true,"suffix":"h"},{"id":"meetings","label":"Meetings per day (hours)","type":"number","placeholder":"2.5","required":true,"suffix":"h"},{"id":"admin","label":"Email, chat and admin per day (hours)","type":"number","placeholder":"1.5","required":true,"suffix":"h"},{"id":"breaks","label":"Breaks and lunch per day (minutes)","type":"number","placeholder":"60","required":true,"suffix":"min"},{"id":"days","label":"Working days per week","type":"number","placeholder":"5","required":true,"suffix":"days"}],"output":{"type":"key-value","summary":"You have about **{FocusTimePerDay}** of focus time a day, {ShareOfTheWorkday} of the workday."}},
    calc(inputs) {
      const day=Number(inputs.day),meet=Number(inputs.meetings)||0,admin=Number(inputs.admin)||0,brk=(Number(inputs.breaks)||0)/60,days=Number(inputs.days);
      if(!(day>0)||day>24||!(days>0)||days>7)return {'Error':'Enter a workday of up to 24 hours and 1 to 7 working days a week.'};
      const used=meet+admin+brk;
      const focus=day-used;
      if(focus<0)return {'Error':'Meetings, admin and breaks add up to '+used.toFixed(1)+' hours, more than the '+day+' hour day.'};
      const fh=(h)=>Math.floor(h)+' h '+String(Math.round((h%1)*60)).padStart(2,'0')+' min';
      return {'Focus Time Per Day':fh(focus),'Focus Time Per Week':focus*days>0?fh(focus*days):'0 h','Share Of The Workday':(focus/day*100).toFixed(0)+'%','Meetings Plus Admin':fh(meet+admin)};
    },
  },
};
