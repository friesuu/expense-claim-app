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