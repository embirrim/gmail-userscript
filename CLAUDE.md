# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Gmail: move new sent threads to inbox

Google Apps Script that runs on a work Google Workspace account. When I start a new email chain, it moves that thread into my inbox, so I don't have to open the sent email and click "Move to Inbox" myself.

## How it works

- `moveSentToInbox()` runs on a **time-driven trigger every minute**. Apps Script has no "on send" trigger.
- It searches `in:sent -in:inbox` for mail sent **since the last run**, with a 60s overlap. The last-run timestamp is stored in `PropertiesService.getUserProperties()` under the key `lastRun`.
- It deliberately **doesn't use a Gmail label** to mark processed threads. I didn't want an extra label showing on every email. A side effect: if I archive a new email within about 1 minute of sending it, it may come back once.
- `thread.moveToInbox()` is the real "Move to Inbox" action.

## What gets moved

Only threads where all of the following are true:

1. **The thread has exactly one message**, meaning a new chain started by me. Replies to existing threads are left alone.
2. **The From address is really mine** (`isFromMe`, compared against `Session.getActiveUser().getEmail()`). This excludes emails Google sends on my behalf, such as Drive/Docs/Sheets/Slides share notifications. Those come from `drive-shares-dm-noreply@google.com` with my name plus "(via Google Slides)" in the display name. They arrive in multiple languages, so filtering on the subject doesn't work.
3. **It isn't a calendar email** (`isCalendarEmail`): no `text/calendar` MIME part. This catches Accept/Decline RSVPs, which *are* sent from my real address. Search also skips `label:calendar-notifications`, a label set by an existing Gmail filter of mine.
4. **No recipient is on the exclusion list** (`EXCLUDED_RECIPIENTS`, checked both in the search query via `-to:` and in To/Cc via `isToExcluded`). Currently:
   - `coupahost.com`: Coupa expense approval replies (sent from my address to Coupa's approvals address).

## Adding a new exclusion

- Excluding by recipient: add the address or domain to `EXCLUDED_RECIPIENTS`.
- Google-generated "via" emails are already covered by `isFromMe`.
- For anything else, add a small `isXxx(message)` helper and include it in the condition in `moveSentToInbox`. Prefer robust signals (headers, sender, MIME type) over subject text, because subjects are localized.

## Deployment notes

- Code lives in a single file (`Code.js`), tracked in Git. Changes are copied into the Apps Script editor manually; there's no sync tooling.
- After changes that need new OAuth scopes, run the function once manually in the editor to re-authorize, or the trigger will fail.
- Keep the function name `moveSentToInbox`, because the trigger points to it.

## Preferences

- Keep the script small and readable. I know JavaScript, so there's no need for heavy comments.
- No visible side effects in Gmail (no labels, no extra emails).