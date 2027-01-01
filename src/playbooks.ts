// Static starting questions. Fetching a prompt never touches the upstream account.
export const playbooks = [
  ['weekly_review', 'What drove visits this week?',
    'Use get_dashboard_insights for 7 days. Explain trends, leading items, traffic mix and devices. Keep the overlapping 30-minute window separate. Suggest one measurable follow-up.'],
  ['compare_content', 'Which two items should I compare?',
    'Ask me for the two links, Boards or Bios. Resolve exact IDs using the appropriate list tools. Use get_content_insights with the same window. Compare tracked views, qualified traffic and engagement, mention missing data, and avoid claiming causation.'],
  ['traffic_quality', 'Did automated visits distort reach?',
    'Ask for the link and date range, use list_links, get_content_insights and get_link_analytics, and distinguish request counts, preview fetches, bots and estimated human reach. Explain any different metric definitions.'],
  ['website_attention', 'Where do visitors lose attention?',
    'Use list_connected_websites and list_website_pages. Confirm a measured path and device. Read get_website_heatmap and compare scroll reach, element clicks and attention. Describe evidence gaps and give one testable hypothesis.'],
  ['visitor_paths', 'Which paths lead toward conversion?',
    'Select an owned website, then use get_website_journeys and get_website_report. Ask for known event names before using get_website_funnel. Compare ordered counts and flag filters and incomplete sequences. Do not identify individual visitors.'],
  ['board_readers', 'Which Board pages keep readers engaged?',
    'Use list_boards to resolve a Board, get_board_analytics for page reach, attention and transitions, then get_owned_content for the relevant page. Identify one improvement backed by the measurements.'],
  ['organic_link_check', 'Is my campaign link ready for review?',
    'Ask for a short code and expected campaign labels. Match the exact list_links result, use get_owned_content, verify_link_tracking and prepare_campaign_draft. Report each failed or unavailable check separately. No publication, approval or spend.'],
  ['campaign_review', 'What did my campaign measure?',
    'Use list_campaigns and get_campaign_findings for a selected run. Report timing, data health, evidence and uncertainty. Separate stored recommendations from observed outcomes.'],
  ['workspace_check', 'What is published and what can I still use?',
    'Use get_dashboard_capabilities, get_workspace_summary, get_account_limits and get_my_ai_credit_balance. Offer inventory checks using list_folders, list_custom_domains, list_bio_pages and list_funnels. Separate pending credits from spendable credits.']
] as const;
