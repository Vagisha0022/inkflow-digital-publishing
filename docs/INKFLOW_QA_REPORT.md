# InkFlow end-to-end QA report

## Summary

The production workflows exercised on 2 January 2027 passed, with the observations and coverage limits below. This is a manual black-box report for the tested scenarios, not a claim of complete application coverage.

- Site: [InkFlow on Netlify](https://inkflow-digital-publishing.netlify.app/)
- Scope: Reader, Author, Editor and Publisher dashboards through the public UI.
- The account holder signed in for each role. Session persistence was checked by refreshing the page.
- Source code, database contents and server logs were outside the test scope.

## Reader

| Test case | Steps performed | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| Browse articles | Open Explore Articles | Published articles appear | Three articles appeared | PASS |
| Search and clear | Search for Remote Work, then clear | Matching results appear and clearing restores the list | Both behaved as expected | PASS |
| Read article | Open The Rise of Remote Work | Article details appear | Article opened | PASS |
| Like and view likes | Like the article, open Liked Articles | Count increases and article appears in liked list | Count changed from 0 to 1 and the article appeared | PASS |
| Bookmark | Bookmark the article and open Bookmarks | Article appears in bookmarks | Article appeared | PASS |
| Refresh session | Refresh the page after liking and bookmarking | Session and selections persist | Session and selections remained | PASS |
| Comment | Submit a comment on the article | Comment appears | Test comment appeared | PASS |
| Unlike and remove bookmark | Unlike the article and remove its bookmark | Like is removed and bookmarks show an empty state | Count returned to 0 and bookmark list was empty | PASS |
| Profile | Open My Profile | Account details appear | Name and email appeared | PASS |

## Author

| Test case | Steps performed | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| Dashboard and profile | Open dashboard, My Articles and profile | Relevant account and article information appears | Overview, statuses and profile appeared | PASS |
| Idea discovery | Enter Digital literacy in education in AI Studio | Ideas appear and can be selected | Five ideas appeared and Use This Idea prefilled the title | PASS |
| Writing assistance | Generate titles and writing suggestions | Suggestions can be reviewed and selected | Multiple options appeared | PASS |
| Draft and submit | Create a QA article, save, edit and submit | Draft is saved and submitted for review | Draft saved and status changed to submitted | PASS |
| Revise and resubmit | Open revision feedback, edit content and resubmit | Feedback is visible and article returns to review | Feedback appeared and resubmission succeeded | PASS |

## Editor

| Test case | Steps performed | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| Review queue | Open dashboard and submitted articles, view QA article | Submitted article is visible | Article appeared and opened | PASS |
| Start review | Start reviewing the QA article | Status changes to under review | UNDER_REVIEW appeared | PASS |
| Request revision | Enter feedback and request revision | Article moves to revision requested | Status and feedback appeared | PASS |
| Approve revised article | Reopen resubmitted article, review and approve | Revised content appears and article becomes approved | Revised example was visible and APPROVED appeared | PASS |
| Other lists | Open Pending Review and Rejected Articles | Lists or empty states render | Empty pending state and existing rejected list rendered | PASS |

## Publisher

| Test case | Steps performed | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- |
| Dashboard and approved list | Open dashboard and approved articles | Counts and approved article appear | Dashboard loaded and QA article was listed | PASS |
| Schedule and reschedule | Schedule the approved article, then change its time | Scheduled article shows the updated time | Both actions succeeded | PASS |
| Past-time validation | Attempt to schedule in the past | UI rejects past dates | Future-date validation message appeared | PASS |
| Publish before scheduled time | Select Publish Now before the scheduled time | Application enforces the scheduled time | Message said the future-scheduled article could not be published yet | PASS |
| Automatic publication | Wait until the scheduled time and revisit lists | Article moves to Published Articles | Scheduled list emptied and QA article showed PUBLISHED with a timestamp | PASS |
| Rejected list and profile | Open rejected articles and My Profile | Details render | Existing rejection details and profile appeared | PASS |

## Observations and limits

- The reader welcome banner remained visible across tabs. This is a minor presentation observation.
- An older rejected article lacked recorded reviewer or reason information in the editor view.
- AI writing assistance offered multiple choices as intended. One suggestion interpreted “QA” as “Q&A”, a content-quality observation.
- Publish Now was visible before the scheduled time, but the attempted action was rejected with an explanatory message.
- No visible 401 errors were observed during the completed scenarios. Network traffic was not independently traced.
- Separate rejection actions, draft/comment deletion, logout and long-duration session expiry were not tested. Login was performed by the account holder.
- The production test article was published and the test comment remained. The test like and bookmark were removed.
- Backend internals, database state and automated test coverage were not assessed.
