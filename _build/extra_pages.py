"""Hand-written pages rendered by gen_pages.py. Placeholders: {M_START} {M_PHONE} {M_GBP} {M_PARTNER} {OFFERS} {EMAIL}."""

CALC = r"""
<p class="crumbs"><a href="/">Home</a> › Free tools › Missed-call cost calculator</p>
<h1>What are missed calls costing your business?</h1>
<p class="lede">Most owners know they miss calls while they're on a job. Few have put a number on it. Enter your own numbers below; nothing is sent anywhere.</p>
<div class="card">
<form id="calc" onsubmit="return false">
<label for="calls">Calls you miss in a typical week</label><input id="calls" type="number" inputmode="numeric" min="0" max="500" value="5">
<label for="newp">Of those, how many are new customers? (%)</label><input id="newp" type="number" inputmode="numeric" min="0" max="100" value="50">
<label for="win">If you'd answered, how often would you win the job? (%)</label><input id="win" type="number" inputmode="numeric" min="0" max="100" value="40">
<label for="val">Average value of a job ($)</label><input id="val" type="number" inputmode="numeric" min="0" max="100000" value="350">
</form>
<p style="margin-top:20px">Estimated work you could be losing each month:</p>
<p class="result" id="out" role="status" aria-live="polite">$1,516</p>
<p class="fine" id="detail"></p>
</div>
<p class="fine">This is a rough estimate from the numbers you entered (a month counted as 4.33 weeks), not a promise of what any service will win back.</p>

<h2>What to do about it</h2>
<ol class="steps">
<li><b>Look at your call log</b> for last week and count the missed calls you never returned. That's your real first number.</li>
<li><b>Turn on voicemail and a text-back</b> if your phone plan has one, so callers know you'll get back to them.</li>
<li><b>Call back fast.</b> People who can't reach you often call the next business on the list.</li>
<li><b>Or let Phone Desk answer.</b> My AI receptionist picks up calls you forward to it, takes the name, number, address and job, and sends you the summary.</li>
</ol>
{OFFERS}
<script>
(function(){
  function n(id){var v=parseFloat(document.getElementById(id).value);return isFinite(v)&&v>0?v:0}
  function fmt(x){return "$"+Math.round(x).toLocaleString("en-US")}
  function run(){
    var calls=n("calls"),newp=Math.min(n("newp"),100)/100,win=Math.min(n("win"),100)/100,val=n("val");
    var jobs=calls*4.33*newp*win, lost=jobs*val;
    document.getElementById("out").textContent=fmt(lost);
    document.getElementById("detail").textContent="About "+jobs.toFixed(1)+" jobs a month ("+fmt(lost*12)+" a year).";
  }
  document.getElementById("calc").addEventListener("input",run);run();
})();
</script>
"""

CALC_FAQ = [
    ("How do I work out how many calls I miss?", "Open your phone's recent calls list and count the missed calls from numbers you didn't call back last week. Do it for two or three weeks to get a fair average."),
    ("What is Phone Desk?", "An AI receptionist from Nolan Day Studio that answers calls you forward to it when you can't pick up, takes the caller's details and job, and sends you a summary. The founding price is $197 a month with setup included for the first 3 businesses."),
]

PARTNERS = """
<p class="crumbs"><a href="/">Home</a> › Referral partners</p>
<h1>Know a business that needs a website? Get $50.</h1>
<p class="lede">If you work with small business owners (accounting, insurance, printing, signs, photography, coaching, real estate), you hear "our website is a mess" or "we don't have one" all the time. Send them my way. <b>When they become a paying client, I send you $50</b> by Venmo or Cash App.</p>
<div class="ctas"><a class="btn" href="{M_PARTNER}">Become a referral partner</a></div>

<h2>How it works</h2>
<ol class="steps">
<li><b>Introduce us by email.</b> Send one email to the owner and to {EMAIL} saying who they are. Ask them first; I only contact people who expect to hear from me.</li>
<li><b>I build them a free preview.</b> They see their new site before they pay anything, so there's no risk to your relationship with them.</li>
<li><b>You get $50</b> once they've paid me at least $300: the one-time Essential site, or their third month on a $99-a-month plan.</li>
</ol>

<h2>A message you can forward</h2>
<p>Copy this, change the names, and send it. It takes about ten seconds.</p>
<div class="card copybox">
<p id="fwd">Hey [name], you mentioned your website. A guy I know in Morton, Nolan Day, builds them for small businesses. He makes a free preview of your actual site first, so you see it before you spend anything. It's $99 a month with nothing down, or $300 one time. Want me to connect you two by email?</p>
<button class="btn ghost" type="button" id="fwdbtn">Copy the message</button>
</div>
<p class="fine">Tell them you'd get a thank-you from me if they sign up. People appreciate knowing.</p>
<script>
(function(){var b=document.getElementById("fwdbtn");if(!b)return;b.addEventListener("click",function(){var t=document.getElementById("fwd").textContent;function done(){b.textContent="Copied";setTimeout(function(){b.textContent="Copy the message"},1800)}
if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){})}else{var r=document.createRange();r.selectNodeContents(document.getElementById("fwd"));var s=getSelection();s.removeAllRanges();s.addRange(r)}})})();
</script>

<h2>What your clients get</h2>
<ul class="checks">
<li>Starter Site: $0 down and $99 a month, or $300 one time, live the same day they say yes</li>
<li>Custom sites from $750 to $1,500 one time</li>
<li>Phone Desk, an AI receptionist for missed calls, from $197 a month</li>
<li>A free preview first, everything by email, and plain-language pricing</li>
</ul>

<h2>The fine print</h2>
<ul class="checks">
<li>One $50 payment per new client you introduce, paid within 7 days of qualifying.</li>
<li>The business has to be new to me (not already talking with me).</li>
<li>No limit on how many businesses you refer.</li>
<li>Please don't add my email to lists or send me contacts who haven't agreed to it.</li>
</ul>
"""

PARTNER_FAQ = [
    ("How much do referral partners earn?", "$50 for each new client you introduce, once that client has paid Nolan Day Studio at least $300."),
    ("How is the referral paid?", "By Venmo or Cash App within 7 days of the client qualifying."),
]

COST = """
<p class="crumbs"><a href="/">Home</a> › Guides › Website cost</p>
<h1>How much does a small business website cost in 2026?</h1>
<p class="lede">Short answer: anywhere from about $15 a month if you build it yourself to many thousands of dollars from an agency. Here's what you actually get at each level, so you can pick what fits.</p>

<h2>The four usual options</h2>
<div class="tablewrap"><table>
<tr><th>Option</th><th>Typical cost</th><th>Good for</th><th>Watch out for</th></tr>
<tr><td>Do it yourself (website builder)</td><td>Roughly $15 to $50 a month for the plan, plus your time</td><td>Owners who enjoy tinkering and have evenings free</td><td>It takes longer than expected, and many DIY sites never get finished</td></tr>
<tr><td>Freelancer</td><td>Often $500 to $5,000 one time</td><td>A custom site with one person to talk to</td><td>Who hosts it and makes changes after launch</td></tr>
<tr><td>Agency</td><td>Often $3,000 to $15,000 or more</td><td>Larger businesses with big content needs</td><td>Long timelines and paying for meetings</td></tr>
<tr><td>Monthly website service</td><td>Often $50 to $300 a month</td><td>Owners who want it handled with no big upfront bill</td><td>Contract length and whether you keep the domain</td></tr>
</table></div>
<p class="fine">Ranges are typical prices seen across the US market, not quotes. Always ask what's included.</p>

<h2>Costs people forget</h2>
<ul class="checks">
<li><b>Domain name:</b> usually $15 to $20 a year. Make sure it's registered in your name.</li>
<li><b>Hosting:</b> sometimes free, sometimes $10 to $30 a month.</li>
<li><b>Changes after launch:</b> ask how much a new photo or price update costs before you sign.</li>
<li><b>Your time:</b> gathering photos, services and prices takes an hour or two whatever you choose.</li>
</ul>

<h2>Questions to ask any web designer</h2>
<ol class="steps">
<li>Will I own the domain and the content?</li>
<li>Can I see a preview or a sample before I pay?</li>
<li>What does a small change cost after launch?</li>
<li>Is there a contract, and how do I cancel?</li>
<li>Will it work well on phones? (Ask to see one on your own phone.)</li>
</ol>

<h2>What I charge</h2>
<p>I'm Nolan, a web designer in Morton, IL. My prices are on the page so you don't have to ask: a Starter Site is <b>$0 down and $99 a month</b>, or $300 one time to own it. Custom sites are $750, and modeled 3D sites $1,250 to $1,500. You see a free preview before paying anything.</p>
{OFFERS}
"""

COST_FAQ = [
    ("How much does a basic small business website cost?", "A basic one-page site usually costs somewhere between a few hundred and a couple of thousand dollars one time, or a monthly fee if you use a website service. At Nolan Day Studio it's $300 one time, or $0 down and $99 a month."),
    ("Do I need to pay for a domain?", "Usually yes, about $15 to $20 a year, and it should be registered in your business's name."),
]

GBP = """
<p class="crumbs"><a href="/">Home</a> › Guides › Google Business Profile</p>
<h1>How to set up your Google Business Profile (free, step by step)</h1>
<p class="lede">Your Google Business Profile is the box with your hours, reviews and call button that shows up when people search for you or "<i>your service</i> near me". It's free, and it's often the first thing a customer sees.</p>

<h2>Before you start</h2>
<ul class="checks">
<li>A Google account you'll keep (use a business email if you have one)</li>
<li>Your exact business name, as it appears on your sign, truck or cards</li>
<li>Your phone number, hours and the towns you serve</li>
<li>5 to 10 real photos: your work, your team, your vehicle or storefront</li>
</ul>

<h2>Step by step</h2>
<ol class="steps">
<li><b>Go to google.com/business</b> and sign in with your Google account.</li>
<li><b>Enter your business name.</b> If Google finds an existing listing, claim it instead of making a new one.</li>
<li><b>Pick your main category</b>, like "Plumber" or "House cleaning service". It matters more than almost anything else, so pick the closest match.</li>
<li><b>Add your location.</b> If customers come to you, add your address. If you go to them, choose a service area and hide your home address.</li>
<li><b>Add your phone number and website.</b> No website yet? You can add one later.</li>
<li><b>Verify.</b> Google will offer one or more ways to confirm you're real, such as a short video, a phone or email code, or a postcard. Follow its steps; the options vary by business.</li>
<li><b>Fill in everything else:</b> hours, services with short descriptions, a plain description of what you do, and your photos.</li>
<li><b>Get your review link</b> from the profile ("Ask for reviews") and send it to happy customers after each job.</li>
</ol>

<h2>Mistakes that hurt</h2>
<ul class="checks">
<li><b>Stuffing keywords into your name</b> ("Bob's Plumbing Best Plumber Peoria"). It breaks Google's rules and can get the profile suspended.</li>
<li><b>Hours that are wrong</b>, especially on holidays. Customers notice.</li>
<li><b>Buying or writing fake reviews.</b> It's against Google's rules and against the law in the US. Just ask real customers.</li>
<li><b>No photos.</b> Profiles with real photos look more trustworthy.</li>
</ul>

<h2>Want it done for you?</h2>
<p>The Google listing fix-up is <b>$149 one time</b>: I clean up your hours, categories, services, photos and description, and give you a review link and QR code to share. It's included free with every Starter Site.</p>
<div class="ctas"><a class="btn" href="{M_GBP}">Ask about the fix-up</a><a class="btn ghost" href="{M_START}">Get a free website preview</a></div>
"""

GBP_FAQ = [
    ("Is a Google Business Profile free?", "Yes. Creating and managing a Google Business Profile is free."),
    ("Can I hide my home address?", "Yes. If you travel to customers, set it up as a service-area business and hide your address."),
    ("How do I get more Google reviews?", "Copy your review link from the profile and send it to happy customers after each job. Never buy or write reviews."),
]

SCORE = r"""
<p class="crumbs"><a href="/">Home</a> › Free tools › Google listing score</p>
<h1>Score your Google listing in two minutes</h1>
<p class="lede">Open your business on Google in another tab, then tap yes or no on twelve questions. You get a score out of 100 and the three fixes worth doing first. <b>Nothing you tap is sent anywhere.</b></p>

<form id="gls" class="gls" onsubmit="return false" aria-label="Google listing check">
<ol id="glsq" class="glsq"></ol>
</form>

<div class="card glsout" id="glsout" role="status" aria-live="polite">
<p class="glsleft" id="glsleft">12 questions left</p>
<div id="glsres" hidden>
<p class="fine" style="margin:0">Your listing scores</p>
<p class="result"><span id="glsnum">0</span><small> / 100</small></p>
<div class="glsbar" aria-hidden="true"><i id="glsfill"></i></div>
<p id="glsband"></p>
<div id="glsfixwrap"><h3>Fix these first</h3>
<ol class="steps" id="glsfix"></ol></div>
<div class="ctas"><a class="btn" id="glsmail" href="{M_GBP}">Email me my score for a free fix list</a></div>
<p class="fine">The button opens an email with your score and the items you missed. Add your business name and town, send it, and I'll look at your real listing and write back what I'd change, in plain words. Free, no call.</p>
</div>
</div>
<p class="fine">The points are my own judgment of what helps a customer choose you. They are not Google's formula, and no score can promise a ranking.</p>

<h2>Want it done for you?</h2>
<p>The Google listing fix-up is <b>$149 one time</b>: hours, categories, services, photos and description cleaned up, plus a review link and QR code to share. It's included free with every Starter Site.</p>
<div class="ctas"><a class="btn ghost" href="{M_GBP}">Ask about the fix-up</a><a class="btn ghost" href="/guides/google-business-profile-setup/">Read the free setup guide</a></div>
{OFFERS}
<script>
(function(){
  var Q=[
    ["own",15,"Can you sign in and edit your listing?","Claim it: search your business name on Google, tap \"Own this business?\" and follow the steps. Until you do, anyone can suggest changes to it."],
    ["cat",15,"Is the main category the closest match to the work you most want?","Change the primary category to the one that names your main job, like \"Plumber\" or \"Auto body shop\". Put the others as extra categories."],
    ["phone",10,"Is the phone number right, and does someone answer it?","Fix the number, then call it from another phone. A wrong or dead number loses the customer on the spot."],
    ["hours",8,"Are the hours right, including the next holiday?","Update regular hours and add holiday hours. Google shows a warning when holiday hours are missing."],
    ["svc",8,"Are your services listed, each with a short description?","Add each service with one or two plain sentences: what it is and who it's for."],
    ["photos",8,"Are there at least ten real photos, with one added in the last three months?","Add photos of finished work, your truck or storefront and your team. Phone photos are fine. Add a few each month."],
    ["area",7,"Is your address or service area set the way you actually work?","If customers come to you, show the address. If you go to them, set the towns you serve and hide a home address."],
    ["site",7,"Does the website button go to a working page of your own?","Link your own site, not a Facebook page or a directory. If the link is broken or missing, people stop there."],
    ["recent",7,"Has a customer left a review in the last three months?","Copy your review link from the listing and text it to your next few happy customers the day you finish the job. Ask everyone, and never offer anything in return."],
    ["name",5,"Is the name exactly what's on your sign or truck, with no extra words?","Remove added words like the town or \"best\". Extra keywords break Google's rules and can get a listing suspended."],
    ["desc",5,"Does the description say what you do and where, in plain words?","Write three or four sentences a customer would understand: the work, the towns, how to reach you."],
    ["reply",5,"Have you replied to your reviews, good and bad?","Reply to each one in a sentence or two. Thank the good ones by name. Answer a bad one calmly and offer to fix it."]
  ];
  var ol=document.getElementById("glsq"),ans={};
  Q.forEach(function(q,i){
    var li=document.createElement("li");
    li.innerHTML='<fieldset><legend>'+q[2]+'</legend><div class="glsyn"><label><input type="radio" name="'+q[0]+'" value="1"><span>Yes</span></label><label><input type="radio" name="'+q[0]+'" value="0"><span>No or not sure</span></label></div></fieldset>';
    ol.appendChild(li);
  });
  var base=document.getElementById("glsmail").getAttribute("href").split("?")[0];
  function run(){
    var done=0,score=0,miss=[];
    Q.forEach(function(q){if(q[0] in ans){done++;if(ans[q[0]])score+=q[1];else miss.push(q)}});
    var left=Q.length-done,l=document.getElementById("glsleft"),r=document.getElementById("glsres"),o=document.getElementById("glsout"),was=o.className.indexOf("done")>-1;
    o.className="card glsout"+(left?"":" done");
    if(left){l.hidden=false;r.hidden=true;l.textContent=left+(left===1?" question left":" questions left");return}
    l.hidden=true;r.hidden=false;
    document.getElementById("glsnum").textContent=score;
    document.getElementById("glsfill").style.width=score+"%";
    document.getElementById("glsband").textContent=score>=90?"That's a well-kept listing. Keep adding photos and asking for reviews.":score>=70?"Solid, with a few gaps a customer would notice.":score>=45?"Customers can find you, but the listing is leaving doubts. The fixes below are quick.":"This listing is costing you calls. Start at the top of the list below.";
    var fx=document.getElementById("glsfix");fx.innerHTML="";
    miss.slice(0,3).forEach(function(q){var li=document.createElement("li");li.textContent=q[3];fx.appendChild(li)});
    document.getElementById("glsfixwrap").hidden=!miss.length;
    var body="Business name: \nTown: \n\nMy Google listing score: "+score+" / 100\nWhat I answered no to:\n"+(miss.length?miss.map(function(q){return "- "+q[2]}).join("\n"):"- nothing")+"\n\n(from seo-tools-google-listing-score)";
    if(!was&&o.scrollIntoView){o.scrollIntoView({block:"start",behavior:window.matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
    document.getElementById("glsmail").setAttribute("href",base+"?subject="+encodeURIComponent("My Google listing score: "+score)+"&body="+encodeURIComponent(body));
  }
  ol.addEventListener("change",function(e){var t=e.target;if(t&&t.name){ans[t.name]=t.value==="1";run()}});
})();
</script>
"""

SCORE_FAQ = [
    ("Is the Google listing score free?", "Yes. The check runs in your browser and nothing you tap is sent anywhere. If you email your score, Nolan Day Studio writes back a free fix list for your listing."),
    ("Does a higher score mean I rank higher on Google?", "No one can promise that. The score measures whether your listing gives a customer what they need to choose you: the right category, a working number, correct hours, photos and recent reviews."),
    ("Can I offer a discount for a Google review?", "No. Google's rules do not allow payment, discounts or free goods in exchange for a review. Ask every customer, and offer nothing in return."),
]

HOLIDAY = """
<p class="crumbs"><a href="/">Home</a> › Guides › Holiday hours on Google</p>
<h1>How to set holiday hours on your Google listing</h1>
<p class="lede">Around a holiday, Google puts a warning on business listings that haven't confirmed their hours: "Hours might differ". Customers read that as "they might be closed" and call someone else. <b>The fix is free and takes about a minute.</b></p>

<h2>Check yours first</h2>
<p>Search your own business name on Google. Look at the hours line. If you see "Hours might differ" or "Holiday hours" in a different color, Google is telling customers it isn't sure you're open.</p>

<h2>Set them, step by step</h2>
<ol class="steps">
<li><b>Sign in</b> to the Google account that manages your business, then search your business name on Google or open the Google Maps app.</li>
<li><b>Tap "Edit profile"</b>, then <b>"Hours"</b>.</li>
<li><b>Find "Holiday hours"</b> (Google also calls them special hours). It lists the holidays coming up.</li>
<li><b>For each one, choose Closed or enter the hours you'll be open.</b> If your hours that day are the same as normal, confirm them anyway. Confirming is what removes the warning.</li>
<li><b>Save.</b> Changes usually show within minutes, though Google reviews some edits and that can take longer.</li>
</ol>

<h2>The days people forget</h2>
<ul class="checks">
<li>Christmas Eve and New Year's Eve, when many shops close early</li>
<li>The day after Thanksgiving and the day after Christmas</li>
<li>Monday holidays like Memorial Day and Labor Day</li>
<li>Days you close for your own reasons: a vacation week, a trade show, a family event. Add those as special hours too.</li>
</ul>

<h2>Match it everywhere</h2>
<p>If your Facebook page, your website and your voicemail say three different things, customers trust none of them. When you change holiday hours on Google, change them in the other places the same day.</p>

<h2>While you're in there</h2>
<p>Holiday hours are one of twelve things I check on a Google listing. The free score takes two minutes and tells you which three to fix first.</p>
<div class="ctas"><a class="btn" href="/tools/google-listing-score/">Score my Google listing</a><a class="btn ghost" href="{M_GBP}">Have it done for me, $149</a></div>
"""

HOLIDAY_FAQ = [
    ("Why does my Google listing say hours might differ?", "Google shows that note around holidays on listings that have not confirmed holiday hours. Setting or confirming your hours for that day removes it."),
    ("Does it cost anything to set holiday hours on Google?", "No. Editing your Google Business Profile, including holiday hours, is free."),
    ("Do I have to set holiday hours if I'm open as usual?", "Yes, confirm them. Google can't tell whether you're open, so it warns customers until you say so."),
]

PAGES = [
    ("/tools/missed-call-calculator/", "Missed-Call Cost Calculator for Small Businesses · Nolan Day Studio",
     "Free calculator: see roughly how much work missed calls may be costing your business each month, from your own numbers.", CALC_FAQ, CALC),
    ("/tools/google-listing-score/", "Free Google Listing Score for Small Businesses · Nolan Day Studio",
     "Free two-minute check: answer twelve yes or no questions about your Google Business Profile and get a score out of 100 with the three fixes to do first.", SCORE_FAQ, SCORE),
    ("/refer/", "Referral Partners: Earn $50 per Client · Nolan Day Studio",
     "Refer a small business that needs a website. When they become a paying client, Nolan Day Studio sends you $50 by Venmo or Cash App.", PARTNER_FAQ, PARTNERS),
    ("/guides/website-cost-small-business/", "How Much Does a Small Business Website Cost in 2026? · Nolan Day Studio",
     "Honest 2026 guide to small business website costs: DIY builders, freelancers, agencies and monthly services, plus hidden costs and questions to ask.", COST_FAQ, COST),
    ("/guides/google-holiday-hours/", "How to Set Holiday Hours on Your Google Listing (Free Guide)",
     "Step-by-step guide to setting holiday hours on your Google Business Profile so customers stop seeing the 'Hours might differ' warning.", HOLIDAY_FAQ, HOLIDAY),
    ("/guides/google-business-profile-setup/", "How to Set Up a Google Business Profile, Step by Step (Free Guide)",
     "Free step-by-step guide to creating and verifying your Google Business Profile, choosing categories, hiding your address and getting real reviews.", GBP_FAQ, GBP),
]
