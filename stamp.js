// Shared by index.html and merchant.html: stamp & legal agreements
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SL={pending:'Pending',verification:'Under verification',correction:'Correction needed',stamp_generated:'Stamp generated',ready:'Ready / out for delivery',completed:'Completed',cancelled:'Cancelled'};
const STEPS=['pending','verification','stamp_generated','ready','completed'];
const DT=[['rental','🏠','Rental Agreement (11-Month)'],['affidavit','📝','Affidavit (Name/Address/Gap)'],['sale','🤝','Sale / General Agreement'],['poa','⚖️','Power of Attorney'],['loan','💰','Loan / Promissory Note'],['blank','📄','Blank e-Stamp Paper']];
const STATES=['Tamil Nadu','Andhra Pradesh','Karnataka','Maharashtra','Kerala','Telangana','Delhi'];
const DEN=[20,50,100,500];
const RF=[['Owner (Landlord)',[['o_name','Full name'],['o_father',"Father's / Husband's name"],['o_age','Age'],['o_addr','Permanent address'],['o_id','Aadhaar / PAN']]],
['Tenant',[['t_name','Full name'],['t_father',"Father's / Husband's name"],['t_age','Age'],['t_addr','Permanent address'],['t_cur','Current address'],['t_id','Aadhaar / PAN']]],
['Property',[['p_addr','Rented property address'],['p_type','Type (1BHK / 2BHK / 3BHK / Shop)'],['p_fix','Fixtures & fittings (fans, lights, AC, geyser, keys)']]],
['Rent & terms',[['rent','Monthly rent (₹)','number'],['due','Rent due date (day of month)'],['dep','Security deposit / advance (₹)','number'],['mode','Payment mode (UPI / Bank / Cheque)'],['start','Lease start date','date'],['months','Duration (months)','number'],['hike','Annual rent hike %','number'],['notice','Notice period (months)','number'],['resp','Utility / painting responsibility']]],
['Witnesses (optional)',[['w1','Witness 1 name & address'],['w2','Witness 2 name & address']]]];
const OF={affidavit:[['stmt','Affidavit statement text','area']],sale:[['stmt','Agreement details (item / property, price, terms)','area']],poa:[['principal','Principal full name & address'],['agent','Agent full name & address'],['powers','Powers granted','area']],loan:[['amount','Loan amount (₹)','number'],['interest','Interest % per year','number'],['tenure','Tenure (months)','number']],blank:[]};
function agreementHTML(o){
  const d=o.details||{},v=k=>E(d[k]||'__________'),dt=new Date(o.created_at||Date.now()).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
  return `<div style="background:#fff;color:#111;padding:22px;font:14px/1.65 Georgia,serif;border-radius:10px">
<h2 style="text-align:center;margin:0 0 4px">RENTAL AGREEMENT</h2><div style="text-align:center;font-size:12px">(On ${E(o.state)} e-Stamp paper of ₹${E(o.denomination)})</div>
<p>This Rental Agreement is made on <b>${dt}</b> at ${E(o.state)} between:</p>
<p><b>${v('o_name')}</b>, ${v('o_father')}, aged ${v('o_age')} years, residing at ${v('o_addr')}, ID: ${v('o_id')} (the <b>“OWNER / LANDLORD”</b>)</p><p style="text-align:center">AND</p>
<p><b>${v('t_name')}</b>, ${v('t_father')}, aged ${v('t_age')} years, permanent address ${v('t_addr')}, current address ${v('t_cur')}, ID: ${v('t_id')} (the <b>“TENANT”</b>).</p>
<p>The Owner lets the ${v('p_type')} situated at <b>${v('p_addr')}</b> (the “Premises”) to the Tenant on these terms:</p>
<ol><li>The tenancy begins on <b>${v('start')}</b> for <b>${v('months')}</b> months.</li>
<li>Monthly rent is <b>₹${v('rent')}</b>, payable by the ${v('due')} of each month through ${v('mode')}.</li>
<li>The Tenant has paid an interest-free security deposit of <b>₹${v('dep')}</b>, refundable on vacating after adjusting any dues.</li>
<li>Rent increases by <b>${v('hike')}%</b> every year.</li>
<li>Either party may end this agreement with <b>${v('notice')}</b> month(s) written notice.</li>
<li>Utilities and painting: ${v('resp')}.</li>
<li>Fixtures and fittings handed over: ${v('p_fix')}.</li>
<li>The Tenant shall use the Premises only for lawful purposes and shall not sublet it.</li></ol>
<p>IN WITNESS WHEREOF the parties have signed on the date first written above.</p>
<div style="display:flex;justify-content:space-between;margin-top:36px"><div>__________________<br>OWNER</div><div>__________________<br>TENANT</div></div>
<p style="margin-top:22px"><b>Witnesses:</b><br>1. ${v('w1')}<br>2. ${v('w2')}</p></div>`;
}
