# Ask LinksRF

Start with `get_dashboard_capabilities`. It maps questions to tools and shows which actions need LinksRF. Use `tools/list` for the current connection's exact inputs and grants. A listed report still needs an owned resource, an eligible plan, enough quota and retained evidence.

## 29 read tools by task

| Ask your assistant | Tools | How to read the answer |
| --- | --- | --- |
| What can I ask about, and how much quota is left? | `get_dashboard_capabilities`, `get_account_limits`, `get_my_ai_credit_balance` | Check plan access before a report. Pending recharge credits are separate from spendable credits. |
| What drove visits this week? | `get_dashboard_insights`, `get_workspace_summary` | Compare the daily trend, platforms, device mix, locations and leading items. The live 30-minute window overlaps history. |
| Which link or Board performed better? | `get_content_insights`, `list_links`, `list_boards` | Choose exact IDs and the same 1, 7 or 30 day window. Compare visits, engagement, estimated visitors and traffic mix. Use the previous period only when available. |
| Where are the bots and previews? | `get_link_analytics`, `get_link_evidence_context` | Separate recorded requests by class. Use the signed-in evidence screen for permitted exports. |
| What happens after someone opens a Board? | `get_board_analytics`, `get_owned_content` | Inspect attention, page reach, outcomes and aggregate transitions. Read the relevant page to suggest an improvement. |
| Which links belong to this campaign and are the tags right? | `list_folders`, `verify_link_tracking`, `prepare_campaign_draft` | Search links with `q`, match the exact short code and test source, medium, campaign and optional content. Eligibility does not start analysis or publish anything. |
| What did our campaign actually measure? | `list_campaigns`, `get_campaign_findings` | Check the observation window and data health before interpreting evidence, confidence and next actions. |
| Which sites are sending data? | `list_connected_websites`, `get_connected_website_status`, `list_website_pages` | Distinguish verification, settings, measured paths and last observation. |
| Where do visitors lose attention? | `get_website_heatmap`, `summarize_website` | Select a measured path and one device. Compare clicks, attention and scroll reach. Use the UI for the visual overlay. |
| Which paths precede a conversion? | `get_website_report`, `get_website_journeys`, `get_website_funnel` | Compare recorded paths, sessions, time buckets and ordered named steps. Filters may hide intermediate steps. Avoid attributing a motive or identifying visitors. |
| Which other assets are active? | `list_bio_pages`, `list_custom_domains`, `list_funnels` | Check Bio publication, domain status and funnel inventory. Use the Bio ID with `get_content_insights`. |
| How big is the public catalog? | `get_platform_stats` | Rounded public totals only. Keep them separate from personal workspace counts. |

## Nine starter prompts in the local bridge

Choose `weekly_review`, `compare_content`, `traffic_quality`, `website_attention`, `visitor_paths`, `board_readers`, `organic_link_check`, `campaign_review` or `workspace_check` in clients with prompt support. Retrieving a prompt makes no account call. Report requests can consume analytics allowance.

## Approval requests on the hosted server

These 13 tools are conditional on enabled OAuth writes and matching scopes. They prepare a proposed change for a separate signed-in owner decision. A local read-only token cannot use them.

| Task | Proposal tools |
| --- | --- |
| Create a tracked link with an alias, edit or archive a link | `request_create_link`, `request_update_link`, `request_archive_owned_link` |
| Draft a Board, update metadata or edit text | `request_create_board_draft`, `request_update_board_metadata`, `request_update_board_text` |
| Manage Board visibility, publication and archival | `request_set_board_visibility`, `request_publish_board`, `request_archive_board` |
| Connect, verify, enable or remove a website | `request_connect_website`, `request_verify_website`, `request_set_website_enabled`, `request_remove_website` |

## Opportunities still outside these tools

| Area | Useful next tasks | What needs to be in place |
| --- | --- | --- |
| Organic social | Preview a channel-specific post, request publication, read receipts and reconcile uncertain outcomes | Destination binding, exact media revision and caption, explicit approval, duplicate protection and platform readback |
| Campaigns | Save a validated draft, compare two runs and schedule analysis | Ownership, quota preview and a reviewable action |
| Links | Compare aliases in bulk, move folders, edit tracking, generate QR exports | Preview conflicts, bound the batch and confirm changes |
| Content | Edit Bio pages, schedule Boards, manage catalogs, bookmarks, funnel steps and media | Resource-specific permissions, version checks and a change preview |
| Analytics | Compare periods across assets, cohort retention, catalog and funnel analytics, scheduled summaries | Canonical definitions, bounded queries, privacy controls and delivery consent |
| Website controls | Manage exclusions, inspect coverage gaps and request a reviewed export | Saved restrictions, feature consent, retention and separate export authorization |
| Collaboration | Review team resources, invitation states, delegated access and integrations | Team roles and audit log. Keep credentials, billing decisions and final approvals in the first-party UI. |
