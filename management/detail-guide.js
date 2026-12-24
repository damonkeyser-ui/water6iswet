/* Explanations shared by master dashboard detail dialogs. */
(function(){
  const guides={
    'reliability':['How consistently the API serves requests successfully and promptly.','Review success rate, errors, response times and request volume together.','Process-local metrics reset on restart and exclude browser, network and edge failures.','Investigate sustained errors or slow responses before changing capacity.'],
    'availability':['Whether the service responded during the observed checks.','Compare failed checks with the number of checks and recent incidents.','A successful check does not guarantee every feature works.','Inspect failing checks and test the affected feature.'],
    'capacity guidance':['Estimated resource headroom based on the current process and configured plan.','Sustained pressure together with slower responses may justify an upgrade.','A short spike or incomplete plan settings can mislead.','Confirm the hosting plan and sustained resource use before upgrading.'],
    'registered users':['Total registered accounts recorded by the service.','Compare growth with active and verified accounts.','Registration alone does not imply a paid subscription.','Review signup and verification metrics for context.'],
    'new accounts · 60m':['Accounts created in the last 60 minutes.','Compare with normal signup volume and active accounts.','A spike can be legitimate or automated.','Review rejected logins and rate limits if the increase is unexpected.'],
    'active accounts · 60m':['Distinct signed-in accounts observed in the last hour.','Compare with request volume and recent activity.','Anonymous use is excluded and check-ins may be delayed.','Review traffic and signup trends for context.'],
    'missing coordinates':['Listings without usable map coordinates.','These listings may not appear at the correct map position.','Coordinates can be present but inaccurate.','Check the physical address and update the pin in the listing editor.'],
    'no contact':['Listings without a phone number or website.','These records may be difficult to verify or contact.','A contact field can be present but out of date.','Check a public business source and update the listing.'],
    'possible duplicates':['Listings with matching names and cities.','Review each candidate against its address and contact information.','Similar names can belong to separate branches.','Open the candidates and confirm before removing any listing.'],
    'response p95':['Approximate 95th-percentile API response time.','Compare with the 750 ms warning threshold and request volume.','Process-local samples exclude browser and edge time.','Inspect slow endpoints before changing capacity.'],
    'server errors':['HTTP 5xx responses observed by this API process.','Compare errors with total requests and the success target.','Counts reset on restart and exclude errors outside this process.','Inspect failing endpoints and recent deployments.'],
    'new accounts':['Accounts created in the selected period.','Compare equal-length periods to see signup changes.','Registration alone does not confirm email verification or payment.','Check the signup funnel if registrations rise but activation does not.'],
    'active accounts':['Distinct signed-in accounts with recorded activity in the period.','Compare active accounts with registrations and retention.','Activity depends on signed-in check-ins and may omit anonymous use.','Review audience and device sections for context.'],
    'map actions':['Recorded interactions with map features.','A person can generate several actions.','This is an action count, not a visitor count.','Inspect the map breakdown to see which actions changed.'],
    'b-leaf clicks':['Recorded outbound clicks to B-Leaf.','Compare placements and periods to see where interest comes from.','Clicks do not establish purchases or unique visitors.','Review placement results before changing the promotion.'],
    'pin opens':['Times a listing card was opened.','Higher counts indicate more recorded interest in map listings.','Repeated opens can come from the same person.','Check listing rankings for concentrated activity.'],
    'directions':['Recorded direction requests from listing cards.','Compare with pin opens to understand follow-through.','A request does not confirm a physical visit.','Check listing addresses when requests are unusual.'],
    'website clicks':['Recorded outbound website clicks from shop cards.','Compare with pin opens and other interactions.','A click does not confirm a successful page load or purchase.','Review the destination links for high-traffic listings.'],
    'phone taps':['Recorded taps on shop phone links.','Compare with pin opens to assess contact interest.','A tap does not confirm a completed call.','Review listing contact details if taps are low or links are missing.'],
    'day 1 return':['Share of eligible accounts seen again on the day after registration.','Compare cohorts with enough time to return.','Small cohorts make percentages volatile; only tracked sign-ins count.','Review the number of eligible accounts before acting.'],
    'day 7 return':['Share of eligible accounts seen again seven days after registration.','Compare eligible cohorts over time.','Recent signups are not yet eligible and anonymous activity is excluded.','Check cohort size and onboarding activity.'],
    'api success · 60m':['Share of recent API responses without a server error.','The reliability target is 99.9% success.','Process-local samples reset on restart; client and edge failures are excluded.','Review server errors and slow endpoints if success falls below target.'],
    'error budget used':['Server errors divided by the allowed errors at a 99.9% success target.','Above 100% means the observed window exceeded its budget.','Low request volume makes the percentage unstable.','Review error endpoints and recent incidents before making changes.'],
    'p95 latency':['Approximate response time below which 95% of sampled API requests completed.','Higher values indicate a slower tail of requests.','This covers the current API process and is not end-to-end page speed.','Review slow endpoints; investigate sustained values above 750 ms.'],
    'server errors · 60m':['HTTP 5xx responses in the last 60 minutes.','Compare with request volume to judge impact.','Process-local counts reset on restart.','Inspect failing endpoints and recent deployments.'],
    'api requests':['Requests seen by the API process.','Compare volume with latency, errors and capacity.','This is process-local and excludes traffic served at the edge.','Review sustained load before upgrading a plan.'],
    'api requests · 60m':['Requests seen by this API process in the last hour.','Use with error rate and p95 latency to assess load.','Counts reset on restart and exclude edge traffic.','Review sustained trends before upgrading.'],
    'activated':['Observed subscription activations during the period.','Compare with registrations and cancellations.','Only transitions recorded after tracking began are included.','Check the billing provider before making revenue decisions.'],
    'canceled':['Observed subscription cancellations during the period.','Compare with the starting active subscription count.','A cancellation event may differ from an expired entitlement.','Review billing status and cancellation reasons where available.'],
    'cancellation ratio':['Cancellations divided by the first daily active subscription sample.','Use the baseline count when comparing periods.','New subscriptions may also cancel during the period; a missing baseline prevents calculation.','Review billing transitions and sample coverage.'],
    'searches':['Completed map searches grouped by result count.','Compare zero-result and limited-result searches with total volume.','Search text is not stored in these aggregates.','Review category gaps for listings that may need research.'],
    'no results':['Searches returning zero matching listings.','A high share can indicate gaps in coverage or filters.','The aggregate does not reveal the search terms.','Review category-level gaps and map coverage.'],
    '1–5 results':['Searches returning one to five listings.','A growing share may indicate limited coverage.','Filters and location can affect result counts.','Review category gaps before adding listings.'],
    'favourites saved':['Favourites added during the selected period.','Compare additions with visits and removals.','Repeated save and remove actions can count separately.','Review collection changes for context.'],
    'visits marked':['Visits added to profiles during the selected period.','Compare with map actions and current visits.','A self-marked visit does not verify physical presence.','Review collection changes for context.'],
    'current favourites':['Number of favourites currently stored across profiles.','This is a current total, useful alongside additions and removals.','It is not a count of unique people or places.','Review collection changes for trends.'],
    'current visits':['Number of visits currently stored across profiles.','Compare with newly marked and removed visits.','These are self-reported and may be removed later.','Review collection changes for trends.'],
    'open reports':['Support reports currently marked open.','Prioritize unresolved reports by category and age.','This is a current inbox count.','Open the report inbox to resolve issues.'],
    'reports received':['Support reports received during the period.','Compare incoming reports with resolved reports.','Counts do not measure severity.','Review report categories and the inbox.'],
    'resolved':['Support reports closed during the period.','Compare with incoming reports and current backlog.','A closed report may have been received earlier.','Review open reports for remaining work.'],
    'map listings':['Total current map listings in the quality snapshot.','Review issue counts to prioritize incomplete records.','A complete record is not independently verified.','Inspect listings and confirm details with public sources.'],
    'missing address':['Listings without a recorded street address.','Prioritize records users cannot locate.','An address field can be present but inaccurate.','Check the official business source and update or remove the listing.'],
    'rejected logins':['Rejected sign-in attempts, including unverified accounts.','Compare with successful and rate-limited sign-ins.','Rejected attempts alone do not prove an attack.','Review security signals if rejection rates rise.'],
    'rate-limited logins':['Sign-in attempts blocked by the rate limiter.','Repeated blocks can signal heavy or automated attempts.','Shared networks and legitimate retries can also trigger limits.','Review security activity and legitimate login issues.'],
    'successful logins':['Successful sign-in responses recorded in the period.','Compare with rejected and rate-limited attempts.','One account may sign in more than once.','Review security activity for unusual changes.'],
    'current period':['Value for the selected reporting period.','Compare with the preceding equal-length period.','Earlier tracking may be incomplete.','Inspect the daily values before interpreting a change.'],
    'previous period':['Value for the preceding equal-length period.','Use it as the comparison baseline.','Earlier tracking may be incomplete.','Check the date range and daily samples.'],
    'change':['Percentage change between selected and previous periods.','A zero or incomplete baseline prevents a meaningful percentage.','Small counts can produce large percentage changes.','Compare the underlying counts and dates.']
  };
  function get(label,detail='',section=''){
    const key=String(label||'').trim().toLowerCase();
    if(guides[key])return guides[key];
    if(/api requests|registered users|new accounts|active accounts|response p95|server errors/.test(key)){
      const base=Object.keys(guides).find(k=>key.startsWith(k));if(base)return guides[base];
    }
    if(/actions|clicks|accounts|changes|no results/.test(String(detail).toLowerCase()))
      return ['Recorded '+String(detail||'activity')+' for '+label+'.','Compare the underlying counts and selected period.','Counts may include repeat activity and depend on tracking coverage.','Use the related section to inspect the source measurements.'];
    return ['The displayed value for '+label+(section?' in '+section:'')+'.','Read it alongside the selected period and related metrics.','This view may contain only recorded samples; missing data is not a zero.','Review the source section and confirm the measurement before acting.'];
  }
  function render(host,label,detail,section){
    if(!document.getElementById('w6-detail-guide-style')){
      const style=document.createElement('style');style.id='w6-detail-guide-style';
      style.textContent='.w6-detail-guide{display:grid;gap:8px;margin:14px 0;padding:12px;border:1px solid #304237;border-radius:12px;background:#142019;color:#e8f0e9}.w6-detail-guide div{display:grid;gap:3px}.w6-detail-guide strong{font:700 13px/1.4 system-ui;color:#a8edbc}.w6-detail-guide p{margin:0!important;font:13px/1.5 system-ui;color:#c0d0c4}.w6-detail-guide div:nth-child(3) strong{color:#ffb59d}';
      document.head.append(style);
    }
    const [definition,interpretation,caution,action]=get(label,detail,section);
    const box=document.createElement('section');box.className='w6-detail-guide';
    for(const [title,text] of [['What this measures',definition],['How to interpret it',interpretation],['⚠️ Limits and warnings',caution],['Suggested next step',action]]){
      const row=document.createElement('div'),h=document.createElement('strong'),p=document.createElement('p');
      h.textContent=title;p.textContent=text;row.append(h,p);box.append(row);
    }
    host.append(box);
  }
  window.W6DetailGuide={get,render};
})();
