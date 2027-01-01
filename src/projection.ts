import { TOOL_NAMES, checkedUuid, CONTENT_NOTICE, type ToolName } from './tools.js';

type Data = Record<string, unknown>;
const object = (value: unknown): Data => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid remote result');
  return value as Data;
};
const text = (value: unknown, limit = 8000): string => typeof value === 'string' ? value.slice(0, limit) : '';
const count = (value: unknown): number => {
  if (!Number.isSafeInteger(value) || Number(value) < 0) throw new Error('Invalid remote count');
  return Number(value);
};
function safeUrl(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2048) return '';
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return '';
    url.search = ''; url.hash = '';
    return url.toString();
  } catch { return ''; }
}
function contentSummary(value: unknown, kind: 'link' | 'board'): Data {
  const row = object(value);
  return kind === 'link'
    ? { id: text(row.id, 36), shortCode: text(row.shortCode, 50), description: text(row.description, 8000), destination: safeUrl(row.destination), public: row.public === true, createdAt: text(row.createdAt, 50) }
    : { id: text(row.id, 36), title: text(row.title, 255), published: row.published === true, visibility: text(row.visibility, 30), pageCount: count(row.pageCount), createdAt: text(row.createdAt, 50) };
}

function campaignCode(value: unknown): string {
  if (typeof value !== 'string' || !/^[A-Z][A-Z0-9_]{0,63}$/.test(value)) throw new Error('Invalid campaign state');
  return value;
}

function campaignTime(value: unknown): string | null {
  if (value == null) return null;
  if (typeof value !== 'string' || value.length > 50 || !/^\d{4}-\d{2}-\d{2}T/.test(value)
    || !Number.isFinite(Date.parse(value))) throw new Error('Invalid campaign timestamp');
  return value;
}

function campaignSummary(value: unknown): Data {
  const row = object(value);
  const id = checkedUuid(row.id);
  return { id, name: text(row.name, 180), status: campaignCode(row.status), dataHealth: campaignCode(row.dataHealth),
    windowStart: campaignTime(row.windowStart), windowEnd: campaignTime(row.windowEnd),
    lastAnalyzedAt: campaignTime(row.lastAnalyzedAt), nextAnalysisAt: campaignTime(row.nextAnalysisAt),
    reviewUrl: '/dashboard/intelligence/' + id };
}

function campaignFinding(value: unknown): Data {
  const row = object(value);
  return { title: text(row.title, 300), summary: text(row.summary, 1200), evidence: text(row.evidence, 1200),
    nextAction: text(row.nextAction, 1000), status: campaignCode(row.status), confidence: campaignCode(row.confidence),
    firstObservedAt: campaignTime(row.firstObservedAt), lastObservedAt: campaignTime(row.lastObservedAt) };
}

const reportFields = new Set((
  'historical realtime rangeKey granularity windowMinutes reportingTimeZone windowStart windowEnd uniqueVisitors outboundClicks activeEntries ' +
  'requestsCaptured humanLedRequests highConfidenceRequests botViews automatedRequests uncertainRequests technicalClientRequests ' +
  'topPlatforms topLocations topItems location kind linkVisits uniqueViews bucketStart overview engagement timeline trafficClassMix ' +
  'previousPeriod userAverage totalTrackedViews realVisitors realVisitorRate qualifiedHumans qualifiedHumanRate previewFetches previewFetchRate ' +
  'botAutomationHits botAutomationRate suspiciousHits suspiciousRate jsVerifiedSessions jsVerifiedRate trafficQualityScore trafficQualityLabel ' +
  'topSource topLocation topDevice humanLedViews visible30sPlus visible60sPlus interactionBackedSessions ctaOutboundSessions averageVisibleMs ' +
  'averageDwellMs visibleTimeBuckets totalViews date insights body ' +
  'window summary pages sources devices locations reach actions visualClicks elements elementAttention elementCoverage attentionBuckets ' +
  'versionStatus trafficQuality qualityAvailable conversions behaviorSignals signals frustration history series segments coverage measurement ' +
  'limits steps funnel ordering orderingUncertainty truncated hasData warnings timezone endExclusive retentionDays configured measured items ' +
  'total totalElements hasMore limit device country locale locales journeys experience lastReceivedAt notice generatedAt conversionCoverage ' +
  'timelineCoverage stages eventLimit ambiguousSessionsExcluded evidence configuredLimit measuredLimit measuredTotalPaths measuredTruncated ' +
  'evidenceFindings outputLimits truncatedCollections rowsPerCollection nestedLevels note pathTruncated ' +
  'views sessions clicks depth max_depth attention_seconds attention_ms threshold element count days from to bucket source pageVersion ' +
  'label step goal visits visitors pageViews qualifiedSessions engagedSessions engagementRate deepReadSessions deepReadRate returningVisitors ' +
  'returningVisitorRate activeTimeMs averageActiveSeconds averageMaxScrollPercent interactions blockExposures progressedSessions progressionRate ' +
  'outcomes linkClicks ctaClicks funnelEntries downloads shares copies imageOpens page attentionTimeMs reachRate sessionRate ' +
  'rageClicks deadClicks formStarts formSubmits conversionEvents conversionMetrics timelineConversionEvents missingConversionTimelineEvents ' +
  'coverageKnown completeness clicksRepresented clicksAggregatedAsOther clickDetailCoveragePercent visitsWithClicks last_received_at ' +
  'confirmedSamePageSessions crossPageProvisionalSessions provisionalSessions timelineCoverageUnknownVisits legacyProvenanceSessions ' +
  'model asOf modeledViews legacyUnknownViews ms name title description finding value key rate percentage reason status ' +
  'requestedRange appliedRange collectionEnabled interpretation humanDefinition measurementCoverage'
).split(' '));

// Apply the same allowlist at every depth. Never spread upstream objects into MCP.
function aggregate(input: unknown, depth = 0): unknown {
  if (depth > 8) return undefined;
  if (input == null || typeof input === 'boolean' || typeof input === 'number' && Number.isFinite(input)) return input;
  if (typeof input === 'string') return text(input, 2000);
  if (Array.isArray(input)) {
    if (input.length > 100) throw new Error('Oversized report');
    return input.map(value => aggregate(value,depth+1));
  }
  const result: Data = {};
  for (const [key, value] of Object.entries(object(input))) {
    if (['path','journey','fromStep','toStep'].includes(key) && typeof value === 'string') {
      if (!/[?#\x00-\x1f]/.test(value)) result[key] = text(value,2000);
    } else if (reportFields.has(key)) result[key] = aggregate(value, depth+1);
  }
  return result;
}

function account(input: unknown): Data {
  const data = object(input);
  const result: Data = {scope:'owner_only'};
  for (const key of ['planCode','planName','includedResetsAt','linksResetsAt','analyticsResetsAt','note']) {
    if (typeof data[key] === 'string') result[key] = text(data[key],350);
  }
  for (const key of ['subscriptionActive','exportAccess','humanVsBotAccess','aiAnalystAccess']) {
    if (typeof data[key] === 'boolean') result[key] = data[key];
  }
  for (const key of ['linksUsed','linksLimit','linksRemaining','boardsUsed','boardsLimit','boardsRemaining','funnelsUsed','funnelsLimit',
    'funnelsRemaining','bioPagesUsed','bioPagesLimit','bioPagesRemaining','analyticsUsedToday','analyticsDailyLimit','analyticsRemainingToday','analyticsHistoryDays']) {
    if (Number.isSafeInteger(data[key])) result[key] = data[key];
  }
  if (data.entitlements) result.entitlements = Object.fromEntries(Object.entries(object(data.entitlements)).filter(
    ([key,value]) => typeof value === 'boolean' && /^(ADVANCED_ANALYTICS|can(?:Use|Create|Access|Export|Remove)[A-Za-z]{1,50})$/.test(key)));
  return result;
}

function libraryRow(name: ToolName, input: unknown): Data {
  const row = object(input);
  if (name === 'list_bio_pages') {
    if (typeof row.id !== 'string' || !/^\d{1,20}$/.test(row.id)) throw new Error('Invalid Bio ID');
    return {id:row.id,handle:text(row.handle,100),published:row.published === true};
  }
  const id = checkedUuid(row.id);
  if (name === 'list_custom_domains') return {id,hostname:text(row.hostname,253),status:campaignCode(row.status),defaultDomain:row.defaultDomain === true};
  if (name === 'list_folders') return {id,name:text(row.name,255),depth:count(row.depth)};
  return {id,title:text(row.title,255),updatedAt:text(row.updatedAt,50),published:row.published === true};
}

// A second allowlist prevents accidental upstream additions (raw events, identities,
// credentials or operational fields) from becoming part of the public bridge contract.
export function projectResult(name: ToolName, value: unknown, args: Data = {}): Data {
  const data = object(value);
  if (name === 'get_dashboard_capabilities') {
    if (!Array.isArray(data.areas) || data.areas.length > 40) throw new Error('Invalid guide');
    return {scope:'owner_only', account:account(data.account), availability:text(data.availability,500), approvalRequests:[],
      areas:data.areas.map(item => {
        const area = object(item);
        if (!Array.isArray(area.readTools) || typeof area.page !== 'string' || !/^\/(?:dashboard|settings|explore)(?:\/[a-z-]+)*$/.test(area.page)) throw new Error('Invalid dashboard area');
        return {area:text(area.area,80),page:area.page,questions:text(area.questions,600),openInLinksRF:text(area.openInLinksRF,350),
          readTools:area.readTools.filter(entry => TOOL_NAMES.includes(entry as ToolName))};
      }),contentSafety:CONTENT_NOTICE};
  }
  if (name === 'get_content_insights' || name === 'get_dashboard_insights') {
    if (data.scope !== 'owner_only_aggregate') throw new Error('Invalid analytics scope');
    const item = name === 'get_content_insights';
    if (item && (data.id !== args.id || data.kind !== args.kind)) throw new Error('Unexpected content');
    const fields = item ? ['requestedRange','appliedRange','overview','engagement','timeline','trafficClassMix','sources','devices',
      'locations','insights','previousPeriod','userAverage','measurement'] : ['requestedRange','historical','realtime','measurement'];
    const report = Object.fromEntries(Object.entries(data).filter(([key]) => fields.includes(key)));
    return {...object(aggregate(report)),scope:'owner_only_aggregate',contentSafety:CONTENT_NOTICE,
      ...(item ? {kind:args.kind,id:args.id} : {reviewUrl:'/dashboard?tab=analytics'})};
  }
  if (name === 'get_account_limits') return account(data);
  if (['list_custom_domains','list_folders','list_bio_pages','list_funnels'].includes(name)) {
    if (!Array.isArray(data.items) || data.items.length > 100 || data.page !== (args.page ?? 1) || data.pageSize !== (args.pageSize ?? 20)) throw new Error('Invalid library page');
    return {items:data.items.map(item => libraryRow(name,item)),page:count(data.page),pageSize:count(data.pageSize),
      totalElements:count(data.totalElements),totalPages:count(data.totalPages),hasNext:data.hasNext === true,contentSafety:CONTENT_NOTICE};
  }
  if (name === 'verify_link_tracking') {
    const id = checkedUuid(args.id);
    if (checkedUuid(data.id) !== id || data.scope !== 'stored_configuration_only' || !Array.isArray(data.mismatches)
      || data.mismatches.some(k => typeof k !== 'string' || !['utm_source','utm_medium','utm_campaign','utm_content'].includes(k))
      || data.matches !== (data.mismatches.length === 0) || typeof data.public !== 'boolean') throw new Error('Invalid tracking result');
    return {id,matches:data.matches,mismatches:data.mismatches,scope:'stored_configuration_only',public:data.public};
  }
  if (name === 'get_link_evidence_context') {
    const id = checkedUuid(args.id);
    if (checkedUuid(object(data.analytics).id) !== id) throw new Error('Invalid evidence result');
    return {analytics:projectResult('get_link_analytics',data.analytics,args),scope:'owner_only',
      evidencePage:'/dashboard/analytics/'+id+'/evidence?kind=link&range=30d',exportPolicy:'Review supported exports and retained history in LinksRF.'};
  }
  if (name === 'get_board_analytics' || name.includes('website') && !['list_connected_websites','get_connected_website_status'].includes(name)) {
    const id = checkedUuid(args.id);
    const board = name === 'get_board_analytics';
    if (checkedUuid(board ? data.id : data.siteId) !== id || data.scope !== 'owner_only_aggregate') throw new Error('Invalid report scope');
    return {...object(aggregate(data)), ...(board ? {id} : {siteId:id, reviewUrl:'/dashboard/websites/'+id}),
      scope:'owner_only_aggregate',contentSafety:CONTENT_NOTICE};
  }
  if (name === 'prepare_campaign_draft') {
    const linkId = checkedUuid(data.linkId);
    if (linkId !== checkedUuid(args.linkId) || data.objectiveType !== 'TRAFFIC_QUALITY' || data.assetType !== 'LINK'
      || data.role !== 'PRIMARY' || typeof data.eligible !== 'boolean' || data.savesDraft !== false || data.publishes !== false)
      throw new Error('Invalid campaign preview');
    const reviewUrl = data.eligible ? '/dashboard/intelligence/new?linkId=' + linkId : null;
    if (data.reviewUrl !== reviewUrl) throw new Error('Invalid campaign review path');
    return { linkId, objectiveType: 'TRAFFIC_QUALITY', assetType: 'LINK', role: 'PRIMARY', eligible: data.eligible,
      reviewUrl, savesDraft: false, publishes: false };
  }
  if (name === 'list_campaigns') {
    const page = count(data.page), pageSize = count(data.pageSize);
    if (data.scope !== 'owner_only' || !Array.isArray(data.items) || data.items.length > pageSize
      || page !== (args.page ?? 1) || pageSize !== (args.pageSize ?? 20) || typeof data.hasNext !== 'boolean')
      throw new Error('Invalid campaign page');
    return { items: data.items.map(campaignSummary), page, pageSize, totalElements: count(data.totalElements),
      totalPages: count(data.totalPages), hasNext: data.hasNext, scope: 'owner_only', contentSafety: CONTENT_NOTICE };
  }
  if (name === 'get_campaign_findings') {
    const id = checkedUuid(data.id);
    if (id !== checkedUuid(args.id) || data.scope !== 'owner_only' || !Array.isArray(data.findings) || data.findings.length > 30)
      throw new Error('Invalid campaign findings');
    return { id, findings: data.findings.map(campaignFinding), reviewUrl: '/dashboard/intelligence/' + id,
      scope: 'owner_only', contentSafety: CONTENT_NOTICE, note: 'Stored findings describe available evidence. Outcomes remain uncertain.' };
  }
  if (name === 'list_connected_websites') {
    if (!Array.isArray(data.sites) || data.sites.length > 50) throw new Error('Invalid website list');
    return { sites: data.sites.map(website), limit: 50, scope: 'owner_only', note: 'A past observation does not establish current tracker health or valid visitor consent.' };
  }
  if (name === 'get_connected_website_status') return website(data);
  if (name === 'get_my_ai_credit_balance') {
    const output: Data = { scope: 'owner_only', rechargePage: '/dashboard/ai-credits#recharge', note: 'Processing credits are not yet spendable. No purchase or payment is initiated.' };
    for (const key of ['totalRemaining', 'includedRemaining', 'processingRechargeCredits']) {
      if (data[key] != null) {
        if (!Number.isSafeInteger(data[key]) || Number(data[key]) < -1) throw new Error('Invalid credit balance');
        output[key] = data[key];
      }
    }
    if (typeof data.planCode === 'string') output.planCode = text(data.planCode, 40);
    if (typeof data.includedResetsAt === 'string') output.includedResetsAt = text(data.includedResetsAt, 50);
    return output;
  }
  if (name === 'list_links' || name === 'list_boards') {
    if (!Array.isArray(data.items) || data.items.length > 100) throw new Error('Invalid remote page');
    return { items: data.items.map(item => contentSummary(item, name === 'list_links' ? 'link' : 'board')),
      page: count(data.page), pageSize: count(data.pageSize), totalElements: count(data.totalElements), totalPages: count(data.totalPages), hasNext: data.hasNext === true, contentSafety: CONTENT_NOTICE };
  }
  if (name === 'get_owned_content') {
    if (data.kind === 'link') return { kind: 'link', id: text(data.id, 36), shortCode: text(data.shortCode, 50), description: text(data.description), destination: safeUrl(data.destination), contentSafety: CONTENT_NOTICE };
    if (data.kind !== 'board' || !Array.isArray(data.text) || data.text.length > 500) throw new Error('Invalid remote content');
    let remaining = 32_000;
    const lines = data.text.map(line => { const output = text(line, Math.max(0, Math.min(4000, remaining))); remaining -= output.length; return output; }).filter(Boolean);
    return { kind: 'board', id: text(data.id, 36), title: text(data.title, 255), pageTitle: text(data.pageTitle, 255), page: count(data.page), pageCount: count(data.pageCount), text: lines, truncated: data.truncated === true || remaining <= 0, contentSafety: CONTENT_NOTICE };
  }
  if (name === 'get_workspace_summary') return { activeLinks: count(data.activeLinks), activeBoards: count(data.activeBoards), scope: 'owner_only' };
  if (name === 'get_platform_stats') {
    const bucket = (value: unknown) => {
      if (value === '<100') return value;
      if (typeof value !== 'string' || !/^[1-9]\d{2,14}\+$/.test(value) || Number(value.slice(0, -1)) % 100 !== 0) throw new Error('Invalid public total');
      return value;
    };
    return { publicLinks: bucket(data.publicLinks), publicDiscoverableBoards: bucket(data.publicDiscoverableBoards), scope: 'public_catalog_only', precision: 'rounded_down_to_100' };
  }
  const classes = new Set(['human', 'likely_human', 'probable_human', 'qualified_human', 'preview', 'preview_fetch', 'bot', 'verified_bot', 'automated', 'suspicious', 'raw_hit', 'unclassified']);
  const categories = Object.fromEntries(Object.entries(object(data.trafficCategories)).filter(([key]) => classes.has(key)).map(([key, value]) => [key, count(value)]));
  const dailyEntries = Object.entries(object(data.dailyRequests));
  if (dailyEntries.length > 31 || dailyEntries.some(([key]) => !/^\d{4}-\d{2}-\d{2}$/.test(key))) throw new Error('Invalid analytics window');
  const total = count(data.recordedRequests);
  if (Object.values(categories).reduce((sum, value) => sum + value, 0) !== total
    || dailyEntries.reduce((sum, [, value]) => sum + count(value), 0) !== total) throw new Error('Inconsistent analytics totals');
  return { id: text(data.id, 36), windowStart: text(data.windowStart, 50), windowEnd: text(data.windowEnd, 50), recordedRequests: count(data.recordedRequests), trafficCategories: categories,
    dailyRequests: Object.fromEntries(dailyEntries.map(([key, value]) => [key, count(value)])), measurement: 'Recorded requests are not unique people or verified conversions.', scope: 'owner_only_aggregate' };
}

function website(value: unknown): Data {
  const data = object(value);
  const states = ['awaiting_domain_verification', 'tracking_disabled', 'awaiting_first_observation', 'telemetry_observed'];
  if (typeof data.siteId !== 'string' || !/^[a-f0-9-]{36}$/i.test(data.siteId)
    || typeof data.hostname !== 'string' || data.hostname.length > 253 || !/^[a-z0-9.-]+\.[a-z0-9-]+$/i.test(data.hostname)
    || !states.includes(String(data.status))) throw new Error('Invalid website state');
  const lastObservedAt = data.lastObservedAt == null ? null : text(data.lastObservedAt, 50);
  if (lastObservedAt !== null && !Number.isFinite(Date.parse(lastObservedAt))) throw new Error('Invalid observation timestamp');
  return { siteId: data.siteId, hostname: data.hostname, verified: data.verified === true, enabled: data.enabled === true,
    status: data.status, lastObservedAt, settingsUrl: '/settings/domains', scope: 'owner_only' };
}
