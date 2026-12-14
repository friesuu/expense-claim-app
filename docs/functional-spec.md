# Expense Claim Functional Spec

## 1. Problem and users

Currently, expense claims are done manually: staff send the details by chat, and someone copies them into a spreadsheet. An app is needed to automate this and to prevent human mistakes, like forgetting to log a claim or a claim getting lost. Other problems are managers being able to approve their own claims, rejected claims having no reason, and spreadsheet totals being a few cents off.

**Users:** a company's staff, managers and the manager's senior

**Staff:**
- Can see their own claims
- Make a claim
- Save a draft of their claim
- Filter their claims by status → Sample staff, managers and expense types

**Managers:**
- Can see their own claims
- Make a claim
- Save a draft of their claim
- Filter their claims
- Approve staff's claims but not their own

**Manager's senior:**
- Approve manager's claims

## 2. What's included and what's not

### Included
- Expense claim logging/request
- Claim search by filters
- Claim approval and rejection
- Three screens: a list, a form and a details page
- Saving claims and editing/fixing them later
- Field checking to include at least a title and at least one expense before saving and sending
- Expense lock while it waits for a manager
- Fixing rejected claims
- Multiple expenses per claim, each with a type

### Not included
- No real login
- No receipt uploads
- No emails
- No real payments
- No tax
- No reports
- More than one currency

## 3. Screens

### Claim list
- Users can add a claim
- See their existing claims
- Filter claims by status
- Managers can see claims from staff that need to be approved

### Claim form
- Enter details like title and expenses with their type
- Edit claim
- Buttons to save draft and send
- Only the owner of each claim can use it
- Claims can be fixed after rejection

### Claim details
- Check claim details
- Check claim status
- Managers can approve or reject a claim with a reason

## 4. Claim steps

1. Determine claim title, expenses and expense type
2. Insert claim request details into the claim form
3. Save draft or send claim
4. Claim locked
5. Manager accepts or rejects
6. If rejected, the claim can be fixed by the claim owner
7. Back to manager to reject or accept
8. Check claim details

```mermaid
flowchart TD
  A["Owner enters the details"] --> B["Draft: owner creates or saves"]
  B -->|Save draft, finish later| B
  B --> C["Owner sends the claim"]
  C --> D{"Has a title and at least one expense?"}
  D -->|No: show error| B
  D -->|Yes| E["Submitted: locked, waiting for a manager"]
  E --> F{"Manager approves? (not the claim's owner)"}
  F -->|Yes| G["Approved: can't be changed"]
  F -->|No: rejected with reason| H["Rejected: owner sees the reason"]
  H -->|Owner fixes the claim; sending again clears the old decision and reason| B
```

## 5. Rules and error messages

### Rules
1. Managers cannot approve or reject their own claims
2. Each claim has to have at least a title AND one expense
3. Each expense needs a date, type, description and amount, each with their own rule
4. A rejection by the manager needs to have a reason
5. Each owner can only see their own claims. Managers can see their own and sent claims
6. A claim will be locked once it is sent
7. An approved claim cannot be changed
8. A claim can only be edited by its owner
9. A draft can be saved without a title or an expense
10. The owner can see the rejection reason
11. The server works in RM and no other currency

### Messages
- "Cannot approve own claim"
- "Please include title" / "Please include expense" / "Please include title and expense" before sending
- "Please include type/description/amount"
- "Please include a reason"
- "Cannot change, wait for manager"
- "Claim approved, no changes can be made to a claim once it is accepted"
- "Expense date cannot be in the future"
- "Expense date cannot be empty"

## 6. How to check it works

**Rule 1:** When Staff A uses the app, they see only their own claims. When Manager M uses it, they also see other people's sent claims, but not other people's drafts.

**Rule 2:** When the owner saves a claim with no title and no expenses, it's saved as a draft.

**Rule 3:** When Staff B tries to edit or send Staff A's draft, it's blocked with "Only the person who made this claim can change or send it."

**Rule 4:** When the owner sends a claim with no title, it's blocked with "Add a title before sending." When the owner sends a claim with no expenses, it's blocked with "Add at least one expense before sending."

**Rule 5:** When an expense has no description, it can't be saved, and "Add a description." appears beside the field. Same goes for type, amount and date.

**Rule 6:** When the owner picks an expense type that's no longer used, it's blocked with "This expense type is no longer used. Choose another type."

**Rule 7:** When the expense date is tomorrow, it's blocked with "The date can't be in the future." When the date is today, it's allowed.

**Rule 8:** The amount box doesn't accept more than 2 decimal places. When RM0.00 or RM10.555 is sent directly through the API, it's blocked. RM0.01 is allowed.

**Rule 9:** When the owner tries to edit a claim that's waiting for a manager, it's blocked with "This claim is waiting for a manager and can't be edited."

**Rule 10:** When Manager M tries to approve or reject their own sent claim, it's blocked with "You can't approve or reject your own claim."

**Rule 11:** When a manager rejects with an empty reason, it's blocked with "Enter a reason for rejecting this claim." When the claim is rejected with a reason, the owner can see that reason.

**Rule 12:** When the owner fixes a rejected claim and sends it again, its status is Submitted and the old reason no longer shows.

**Rule 13:** When anyone tries to edit an approved claim, it's blocked with "This claim has been approved and can't be changed."

**Rule 14:** When a claim has expenses of RM10.10 and RM20.20, the total shows RM30.30.

## 7. Open questions

- Unclear who can accept or reject a manager's claim
- Unclear if the system shows everyone's claims or just each owner's claims
- Can we use cards instead of screens?
- Unclear how many roles are needed to build this app. Staff and manager are listed, but it seems to need a higher position like admin/finance
- Unsure if fixing a claim after rejection uses the same form or if a different form needs to be created


## 8. Phase 2 Changes

Rules carry on from Rule 11 in §5, starting at Rule 12. Each rule is marked (new) or (changed). A changed rule says which earlier line it replaces and why.

### Login

**Rule 12 (changed):** Users log in with their email and password. Only active users can log in. Letter case matters in emails, so `Thierry@x.com` and `thierry@x.com` are different emails.
- Replaces: §2 Not included, "No real login"
- Why: the app has to know who each user really is before it can check what they're allowed to do.

**Rule 13 (new):** There's no sign-up screen and no "forgot password". New accounts can't be created from the login page.

**Rule 14 (new):** A password has at least 12 characters. The server stores only an argon2 hash of it, never the password itself.

**Rule 15 (new):** A wrong email and a wrong password show the same message, "Email or password is wrong", so nobody can find out which emails exist.

**Rule 16 (new):** After 5 wrong passwords, the account is locked for 15 minutes. A correct password resets the count. The 15 minutes starts from the 5th wrong try and password attempts during locked don't count. A locked account trying to log in sees "Account locked. Incorrect password entered 5 times. Wait for 15 minutes" on the login page.

**Rule 17 (new):** A login lasts 8 hours. After that, the user has to log in again.

**Rule 18 (new):** Logging out ends the login, so it can't be used again.

**Rule 19 (new):** When a user is made inactive, their next request is blocked, even if they're still logged in.

**Rule 20 (new):** The sample data has users with made-up names, each with their own test password: at least 2 staff, 2 managers and 1 inactive user.

### Roles

**Rule 21 (new):** Every request needs a login. A request without one is blocked with "Please log in".

**Rule 22 (changed):** The server gets the user from the login. The "Use as" box and the x-user-id header are removed.
- Replaces: the "Use as" box and the x-user-id header
- Why: anyone could pick any user in the box or send any header, so they proved nothing about who was asking.

**Rule 23 (new):** Only managers can approve, reject and see the monthly report. When staff try, even through the API, it's blocked with "You can't do this".

**Rule 24 (new):** When staff ask for someone else's claim, they get "Claim not found", so they can't tell whether it exists.

**Rule 25 (new):** Screens hide the buttons a user can't use. Hiding buttons only changes what people see; the server is what really stops them.

### Claim history

**Rule 26 (new):** Every action on a claim adds a row to its history: created, saved, sent, approved and rejected. Each change saved to a claim counts, such as changing the title, adding an expense or removing an expense. Each row records who did it, when, what they did, the status before and after, and the rejection reason when there is one.

**Rule 27 (new):** The history is shown on the claim details page, newest first. Users see the history only of claims they can see.

**Rule 28 (new):** Nobody can edit or delete the history, even through the API.

**Rule 29 (new):** If the history row can't be saved, the claim change fails too. A claim never changes without a history row.

**Rule 30 (changed):** Sending a claim again clears the old decision and reason from the claim, but the history keeps them.
- Replaces: §6 Rule 12, "the old reason no longer shows"
- Why: the old decision and reason are now kept in the history, so they still show there.

### Monthly report

**Rule 31 (changed):** Managers can see a monthly report of approved claims.
- Replaces: §2 Not included, "No reports"
- Why: managers need monthly totals without copying claims into a spreadsheet.

**Rule 32 (new):** The report has approved claims only, picked by the month they were approved, in Malaysia time.

**Rule 33 (new):** The report has two tables: by expense type and by staff member. Each row has a count and a total, with a grand total at the bottom.

**Rule 34 (new):** Totals are exact to the cent, the two grand totals match, and the server does all the adding.

**Rule 35 (new):** An empty month shows "No approved claims this month".

**Rule 36 (new):** The report can be exported to Excel, with amounts as numbers with 2 decimal places.

### Claim list

**Rule 37 (changed):** The claim list shows 20 claims per page, newest first, with a search by title. The search works together with the status filter. The server does the paging and the search.
- Replaces: §3 Claim list (all claims on one page, filtered by status only)
- Why: with many claims, one long page makes it hard to find a claim.

**Rule 38 (new):** The sample data has at least 60 claims over 3 months.

### New messages
1. "Please log in"
2. "Email or password is wrong"
3. "Account locked. Incorrect password entered 5 times. Wait for 15 minutes"
4. "Account token expired. Please sign in again to continue"
5. "Inactive user. Unable to send any request"
6. "You can't do this"
7. "Claim not found"
8. "No approved claims this month"

### Open Questions
1. What does a locked account see? 
- The login page shows "Account locked. Incorrect password entered 5 times. Wait for 15 minutes". They can't log in until the 15 minutes are over, so they can't do anything else in the app
2. Does a wrong password during the lock count? And does the 15 minutes start from the 5th wrong try?
- No. Password field will be locked when on lock count and the 15 minutes will start from the 5th wrong try
3. What counts as "saved" in the history? Changing the title? Adding or removing an expense? 
- Every action, changing the title, adding and removing expenses or basically anything done by the claim
4. When do the 8 hours start? From login, or extended each time the user does something? 
- From login
5. Does letter case matter in emails? 
- yes