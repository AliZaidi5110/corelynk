import { createHash } from 'node:crypto';
import { mkdir, cp, readFile, writeFile } from 'node:fs/promises';
import { company, services, industries, process as steps, faq, articles } from './content/site.mjs';

const stylesheetVersion = createHash('sha256').update(await readFile(new URL('./public/site.css', import.meta.url))).digest('hex').slice(0, 12);
const base = new URL(process.env.SITE_URL || 'https://corelynkcommunications.com').href.replace(/\/$/, '');
const basePath = new URL(base).pathname.replace(/\/$/, '');
const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const href = (path, label, className = '') => `<a class="${className}" href="${path}">${label}</a>`;
const quote = href('/contact', 'Get a free quote <span aria-hidden="true">↗</span>', 'button');
const telephone = href('tel:' + company.phone, company.displayPhone);
const email = href('mailto:' + company.email, company.email);
const heading = (category, title, description) => `<section class="page-head"><div class="wrap"><p class="eyebrow">${category}</p><h1>${title}</h1><p>${description}</p></div></section>`;
const cards = (items, path) => `<div class="cards">${items.map(([slug, title, description], index) => `<a class="card" href="/${path}/${slug}"><span class="icon" aria-hidden="true">${['⌁','↗','◫','◎','◇','▤','↔','◈'][index % 8]}</span><h3>${title}</h3><p>${description}</p><span class="card-link">Explore <span aria-hidden="true">↗</span></span></a>`).join('')}</div>`;
const block = (title, body, className = '') => `<section class="section ${className}"><div class="wrap"><h2>${title}</h2>${body}</div></section>`;
const cta = block('Let’s talk about your campaign', `<p>Tell us what you need covered, when you need it and how you measure success.</p>${quote}`, 'cta');
const workflow = `<ol class="steps">${steps.map((step) => `<li>${step}</li>`).join('')}</ol>`;
const faqList = `<div class="faq">${faq.map(([q,a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
const faqSchema = {'@type':'FAQPage',mainEntity:faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))};
const pages = new Map();
const page = (path, title, description, body, schema = [], index = true) => pages.set(path, {title, description, body, schema, index});

page('/', 'UK Contact Centre Outsourcing | Corelynk', 'Corelynk Communications provides UK-facing customer support, appointment setting and outbound sales from Faisalabad, Pakistan.', `
<section class="hero"><div class="wrap hero-grid"><div><p class="eyebrow"><span class="dot"></span> Faisalabad, Pakistan · UK-facing operations</p><h1>Your UK customer connection, <em>based in Pakistan.</em></h1><p class="hero-copy">Outsource customer support, lead generation and appointment setting to a contact centre that works around your UK hours.</p><div class="actions">${quote}${href('/services','View services','button secondary')}</div></div>
<div class="hero-art hero-brand" aria-hidden="true"><div class="hero-gridlines"></div><div class="hero-orbit"></div><img class="hero-logo" src="/corelynk-mark.png" alt="" width="1188" height="1324" fetchpriority="high"><span class="signal signal-uk"><i></i> UK campaigns</span><span class="signal signal-pk"><i></i> Faisalabad team</span></div></div></section>
<div class="trust"><div class="wrap"><span>✓ &nbsp; UK shift coverage</span><span>✓ &nbsp; Quality monitoring</span><span>✓ &nbsp; Transparent reporting</span></div></div>
${block('Contact centre services', '<p class="intro">Build the right team for your customer and sales operations.</p>' + cards(services.slice(0,3),'services') + href('/services','See all services ↗','text-link'))}
${block('Why Corelynk?', '<div class="feature-grid"><div><h3>Prepared for UK conversations</h3><p>Training covers UK terminology, call etiquette and your own scripts.</p></div><div><h3>Capacity that grows with you</h3><p>Start with a pilot and add coverage when quality and volume support it.</p></div><div><h3>Visibility into delivery</h3><p>Agree call monitoring, access controls and reporting before launch.</p></div></div>', 'wash')}
<section class="section cta" aria-label="Quote"><div class="wrap"><figure style="margin:0 auto;text-align:center"><blockquote style="margin:0 auto 1rem;max-width:27ch;font-family:Manrope,system-ui,sans-serif;font-size:clamp(1.65rem,4vw,2.85rem);font-weight:800;line-height:1.22;letter-spacing:-.035em">Build the skill.<br>The opportunity finds the prepared.</blockquote></figure></div></section>
${block('Industries we can support', '<div class="tags">'+industries.map(([slug,title])=>href('/industries/'+slug,title)).join('')+'</div>')}
${block('How we work',workflow,'wash')}
<section class="section"><div class="wrap pilot"><div><p class="eyebrow">Campaign planning</p><h2>What to bring to your first call</h2><p>Share what you want the team to handle and we’ll use it to shape the pilot.</p>${quote}</div><ul><li><strong>Coverage</strong><span>Your UK hours, channels and expected volume.</span></li><li><strong>Workflow</strong><span>Your CRM, scripts and escalation rules.</span></li><li><strong>Success measures</strong><span>The service levels or sales outcomes you want to track.</span></li></ul></div></section>
${block('Frequently asked questions',faqList)}
${cta}`, [faqSchema]);

page('/about','About Corelynk | Faisalabad Contact Centre','Learn about Corelynk Communications and how its Faisalabad team approaches UK contact centre delivery.',
 heading('About','Corelynk Communications','A Faisalabad contact centre for UK-facing customer and sales operations.') +
 block('Our mission','<p>Give businesses clear coverage, consistent customer conversations and practical reporting from a team based in Pakistan.</p>') +
 block('How we train and work','<p>Campaign training brings together product knowledge, UK customer communication, role-play and review of sample calls. We agree quality criteria and feedback routines during onboarding.</p>','wash') + cta);
page('/services','Contact Centre Services | Corelynk','Explore UK-facing inbound support, outbound lead generation, appointment setting and dedicated contact centre teams.',heading('Services','Contact centre services','Choose the support you need, from handling customer enquiries to building a dedicated team.')+block('Explore our services',cards(services,'services'))+cta);
for (const [slug,title,description,kpis] of services) {
  page('/services/'+slug, title.length > 47 ? title : title+' | Corelynk',description,
    heading('Services',title,description) +
    block('How delivery works','<p>We agree call or queue ownership, escalation points and the feedback your team needs before the pilot begins.</p>'+workflow) +
    block('What we can measure',`<p>${kpis}.</p><details><summary>Can we set campaign-specific targets?</summary><p>Yes. We agree the baseline and the review schedule during discovery.</p></details>`,'wash')+
    block('Related services',cards(services.filter(([id])=>id!==slug).slice(0,3),'services'))+cta,
    [{'@type':'Service',name:title,description,areaServed:'United Kingdom',provider:{'@id':base+'/#company'}}]);
}
page('/industries','Industries We Support | Corelynk','See how contact centre support can work for UK utilities and telecoms.',heading('Industries','Support for your sector','Shape coverage around the conversations your customers and prospects need.')+block('Explore industries',cards(industries,'industries'))+cta);
for(const [slug,title,description] of industries) page('/industries/'+slug,title+' Contact Centre Support | Corelynk',description,
  heading('Industries',title+' contact centre support',description)+block('Plan your coverage','<p>During discovery, we map common questions, handover points, systems access and what agents need to record.</p>'+href('/services','Explore contact centre services ↗','text-link'))+cta);
page('/why-outsource-to-pakistan','Why Outsource to Pakistan? | Corelynk','Explore UK shift overlap, talent, pilot planning and cost considerations when outsourcing contact centre operations to Pakistan.',
 heading('Outsourcing','Why outsource to Pakistan?','Plan UK-facing coverage with a Faisalabad-based team.')+
 block('Hours, skills and costs','<div class="feature-grid"><div><h3>UK shift overlap</h3><p>Set coverage around UK business hours and agree clock-change handling up front.</p></div><div><h3>English-language recruitment</h3><p>Assess spoken English and campaign knowledge through role-play before assigning agents.</p></div><div><h3>Clear cost comparisons</h3><p>Compare staffing, technology, training, quality monitoring and management costs in your quote.</p></div></div>')+cta);
page('/case-studies','Case Studies | Corelynk','Ask Corelynk about the delivery approach and metrics for a proposed contact centre pilot.',heading('Case studies','Campaign case studies','We’ll share case studies here when they’re available for publication.')+cta);
page('/blog','Contact Centre Insights | Corelynk','Practical articles about contact centre outsourcing, campaign pilots and B2B appointment setting.',heading('Blog','Contact centre insights','Practical guidance for planning outsourced customer and sales operations.')+block('Latest articles',cards(articles.map(([slug,title,body])=>[slug,title,body.split('. ')[0]+'.']),'blog')));
for (const [slug,title,body] of articles) page('/blog/'+slug,title,body.split('. ')[0]+'.',
 heading('Blog',title,'Corelynk Communications')+block('Planning your campaign','<article><p>'+body+'</p></article>')+cta,[{'@type':'Article',headline:title,author:{'@id':base+'/#company'}}]);

const enquiry = (career = false) => {
  const subject = career ? 'Careers enquiry' : 'Quote request';
  const description = career
    ? 'Email your CV and tell us your city, English level, experience and UK-shift availability.'
    : 'Email us with your company name, service needed, target market and expected volume.';
  return '<p>' + description + '</p>' +
    href('mailto:' + company.email + '?subject=' + encodeURIComponent(subject),
      career ? 'Email your application' : 'Email for a quote', 'button');
};
const address = `<address>${company.address}</address>`;
const map = 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(company.address);
page('/contact','Get a Free Quote | Corelynk Communications','Contact Corelynk Communications in Faisalabad for a quote on UK-facing customer support, sales or appointment setting.',
 heading('Contact','Get a free quote','Tell us about your campaign and the coverage you need.')+
 block('Tell us what you need',`<div class="contact-grid"><div>${enquiry()}</div><aside class="contact-card"><h3>Contact details</h3><p>${telephone}</p><p>${email}</p>${address}<p>${href(map,'Get directions ↗','text-link')}</p></aside></div>`));
page('/careers','UK Shift Contact Centre Careers | Corelynk','Register your interest in UK-shift contact centre opportunities with Corelynk Communications in Faisalabad.',
 heading('Careers','Build your contact centre career','Register your interest in UK-shift customer support and sales work in Faisalabad.')+
 block('Working with Corelynk','<p>Campaign training covers customer communication, product knowledge and role-play. Shift schedules and role terms are discussed during recruitment.</p><p>There are currently no published vacancies. You can still register your interest for future opportunities.</p>')+
 block('Register your interest',href('/apply','Apply Now','button'),'wash'));
const applicationForm = `<form aria-label="Job application" id="job-application" action="mailto:hr@corelynkcommunications.com" method="post" enctype="text/plain">

<div class="field-grid">
<label>Full name <input name="Full name" autocomplete="name" maxlength="120" required></label>
<label>Email address <input name="email" type="email" autocomplete="email" maxlength="254" required></label>
<label>Phone number <input name="Phone number" type="tel" autocomplete="tel" maxlength="40"></label>
<label>City <input name="City" autocomplete="address-level2" maxlength="120" required></label>
<label>Role of interest <input name="Role of interest" maxlength="120" required></label>
<label>Available for UK shifts? <select name="UK shift availability" required><option value="">Select availability</option><option>Yes</option><option>No</option><option>Let’s discuss</option></select></label>
<label class="wide">Relevant experience <textarea name="Relevant experience" rows="5" maxlength="800"></textarea></label>
</div>
<p>EmailJS processes your submission and delivers it to Corelynk HR. Leave out ID numbers, bank details and other sensitive information. See our <a href="/privacy-policy">privacy notice</a>.</p>
<button class="button" type="submit">Submit application</button>
<p id="application-status" role="status" aria-live="polite"></p>
<noscript><p>Without JavaScript, the form opens your email app. Press Send there to submit.</p></noscript>
</form>
<script>
const applicationForm = document.getElementById('job-application');
const applicationStatus = document.getElementById('application-status');
const submitApplication = applicationForm.querySelector('button[type="submit"]');

applicationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submitApplication.disabled) return;

  const fields = new FormData(applicationForm);
  const message = Array.from(fields, ([name, value]) => name + ': ' + value).join(String.fromCharCode(10));
  submitApplication.disabled = true;
  applicationStatus.textContent = 'Sending your application…';

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        service_id: 'service_qycag2t',
        template_id: 'template_envir3e',
        user_id: 'CC6IpSTNYCfHLFZq2',
        template_params: {
          name: fields.get('Full name'),
          email: fields.get('email'),
          time: new Date().toISOString(),
          message
        }
      })
    });
    if (!response.ok) throw new Error('EmailJS rejected the request');
    applicationForm.reset();
    applicationStatus.textContent = 'Your application was sent. Thank you for applying.';
  } catch {
    applicationStatus.textContent = 'We could not confirm delivery. Your details are still in the form. Try again or email HR using the link below.';
  } finally {
    submitApplication.disabled = false;
  }
});
</script>
<p>Prefer email? Contact <a href="mailto:hr@corelynkcommunications.com">hr@corelynkcommunications.com</a>.</p>`;
page('/apply','Apply Now | Corelynk Communications','Register your interest in working with Corelynk Communications.',
 heading('Careers','Apply now','Complete the form below to send your details to Corelynk HR.')+
 block('Your application',applicationForm,'wash'));
page('/privacy-policy','Privacy Notice | Corelynk','How Corelynk uses information from business enquiries and careers submissions.',
 heading('Website information','Privacy notice','How we handle details you send to Corelynk.')+block('Enquiries and recruitment','<p>Corelynk Communications uses the contact, business and application details you provide to respond to enquiries and consider expressions of interest. Our hosting and email providers may process the information needed to deliver these messages. The job application form uses EmailJS to send the submitted details to Corelynk HR. Our team handles submissions in Pakistan.</p><p>Please avoid sending identity documents or financial details through the website. For information about retention, access, corrections or deletion, email '+email+'.</p>'));
page('/data-protection','Data Protection | Corelynk','Contact Corelynk Communications about campaign data handling or personal information.',
 heading('Website information','Data protection','For campaign data handling enquiries, contact our Faisalabad office.')+block('Discuss your campaign requirements','<p>Talk to us about data access, retention, operating locations and escalation requirements before agreeing campaign scope.</p><p>'+email+'</p>'));
page('/cookie-policy','Cookie Notice | Corelynk','Information about cookies and spam protection on the Corelynk website.',
 heading('Website information','Cookie notice','This website has no advertising or analytics trackers.')+block('Form protection','<p>The website does not set analytics or advertising cookies. Contact links open your email app.</p>'));
page('/terms','Website Terms | Corelynk','Information on service enquiries and quotes from Corelynk Communications.',
 heading('Website information','Website terms','Service descriptions are provided to help you plan an enquiry.')+block('Quotes and campaign agreements','<p>Campaign scope, pricing, staffing and service levels are agreed separately in writing.</p>'));
page('/404','Page not found | Corelynk','This page could not be found.',heading('404','Page not found','Check the address or return to the homepage.')+block('Find your way back',href('/','Go to homepage','button')),[],false);
page('/500','Temporary problem | Corelynk','A temporary problem prevented this request.',heading('Website error','Something went wrong','Try again shortly or contact Corelynk by email.')+block('Email Corelynk',email),[],false);

const navItems = [['/about','About'],['/services','Services'],['/industries','Industries'],['/careers','Careers'],['/apply','Apply Now']];
const logo = '<img class="brand-logo" src="/corelynk-mark.png" alt="" width="1188" height="1324"><span><strong>corelynk</strong><small>COMMUNICATIONS</small></span>';
const org = {'@type':['Organization','ProfessionalService'],'@id':base+'/#company',name:company.name,url:base,telephone:company.phone,email:company.email,address:{'@type':'PostalAddress',streetAddress:company.streetAddress,addressLocality:'Faisalabad',addressCountry:'PK'}};
const slugLabel = (segment) => segment.replaceAll('-', ' ').replace(/^./,(letter)=>letter.toUpperCase());
function layout(path, item) {
  const url = base + (path==='/'?'/':path);
  const parts = path.split('/').filter(Boolean);
  const trails = parts.map((part,index)=>({url:'/'+parts.slice(0,index+1).join('/'),label:slugLabel(part)}));
  const breadcrumbs = trails.length && item.index ? `<nav class="wrap crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${trails.map(({url,label},index)=>' / '+(index===trails.length-1?`<span aria-current="page">${label}</span>`:href(url,label))).join('')}</nav>` : '';
  const graph = [org,{'@type':'WebSite',name:company.name,url:base},...item.schema];
  if(breadcrumbs) graph.push({'@type':'BreadcrumbList',itemListElement:[{url:'/',label:'Home'},...trails].map(({url,label},index)=>({'@type':'ListItem',position:index+1,name:label,item:base+url}))});
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(item.title)}</title><meta name="description" content="${escape(item.description)}"><link rel="canonical" href="${url}"><link rel="alternate" hreflang="en-GB" href="${url}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(item.title)}"><meta property="og:description" content="${escape(item.description)}"><meta property="og:url" content="${url}"><meta name="twitter:card" content="summary">${item.index?'':'<meta name="robots" content="noindex">'}<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap"><link rel="icon" href="/corelynk-mark.png" type="image/png"><link rel="stylesheet" href="/site.css?v=${stylesheetVersion}"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script><script src="/site.js" defer></script></head>
<body><a href="#main" class="skip">Skip to content</a><header class="header"><div class="wrap nav-row">${href('/',logo,'brand')}<button class="menu" type="button" aria-controls="navigation" aria-expanded="false" hidden>Menu</button><nav id="navigation" aria-label="Main navigation">${navItems.map(([link,label])=>`<a href="${link}" ${path===link?'aria-current="page"':''}>${label}</a>`).join('')}${quote}</nav></div></header><main id="main">${item.body}${breadcrumbs}</main><footer><div class="wrap footer-grid"><div>${href('/',logo,'brand')}<p>${company.tagline}.</p></div><div><h2>Explore</h2>${[...navItems,['/why-outsource-to-pakistan','Why Pakistan'],['/blog','Blog'],['/case-studies','Case studies']].map(([link,label])=>href(link,label)).join('')}</div><div><h2>Contact</h2>${telephone}${email}${address}</div></div><div class="wrap footer-bottom"><span>© ${new Date().getUTCFullYear()} ${company.name}</span><div>${[['privacy-policy','Privacy'],['terms','Terms'],['cookie-policy','Cookies'],['data-protection','Data protection']].map(([slug,label])=>href('/'+slug,label)).join('')}<a href="#main">Back to top ↑</a></div></div></footer></body></html>`;
}
await mkdir('dist',{recursive:true});
await cp('public','dist',{recursive:true});
const logoBytes = await readFile(new URL('./content/corelynk-mark.png.base64', import.meta.url), 'utf8');
await writeFile('dist/corelynk-mark.png', Buffer.from(logoBytes.replace(/\s/g, ''), 'base64'));
for(const [path,item] of pages) {
  const target = path==='/'?'dist/index.html':'dist'+path+'.html';
  await mkdir(target.slice(0,target.lastIndexOf('/')),{recursive:true});
  await writeFile(target, layout(path, item).replace(/(href|src)="\/(?!\/)/g, '$1="' + basePath + '/'));
}
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...pages].filter(([,item])=>item.index).map(([path])=>'<url><loc>'+base+path+'</loc></url>').join('')+'</urlset>');
await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');
console.log('Generated '+pages.size+' pages.');
