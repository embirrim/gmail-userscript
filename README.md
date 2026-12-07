# Gmail: move new sent threads to inbox

A Google Apps Script that moves emails you send into your inbox when they start a new thread. Replies, calendar RSVPs and Google "via" notifications (such as Drive shares) are left alone.

## Setup

1. Go to [script.google.com](https://script.google.com) while signed in to the Gmail account you want this to run on, and click **New project**.
2. Replace the contents of `Code.gs` with the contents of [`Code.js`](Code.js), then save (Ctrl+S). Optionally, rename the project.
3. Choose `moveSentToInbox` in the function dropdown on the toolbar and click **Run**. When Google asks, grant access to Gmail. This first manual run is what authorizes the script.
4. Open **Triggers** (the clock icon in the left sidebar), then click **Add Trigger** and set:
   - Function to run: `moveSentToInbox`
   - Deployment: `Head`
   - Event source: `Time-driven`
   - Type of time-based trigger: `Minutes timer`
   - Minute interval: `Every minute`

   Click **Save**.

From then on, a new email you send should show up in your inbox within about a minute.

## Updating

Paste the new `Code.js` contents over `Code.gs` and save. The trigger picks up the change automatically. If the new code needs extra permissions, run `moveSentToInbox` manually once more to re-authorize. Otherwise the trigger will fail.

## Excluding recipients

Add an address or domain to `EXCLUDED_RECIPIENTS` at the top of the script. Mail sent to it won't be moved.