# Test accounts

Six logins for user testing, one per kind of person who uses the site. All of them use the password **`password123`**. They exist only on a local database, never in production.

## Set up

- Ensure the Docker service is up and running, and that you have been added to the Docker group (so you can run Docker commands without `sudo`)
  - ex. WSL = `sudo apt install docker`
  - `sudo systemctl enable --now docker`
  - `usermod -aG docker $USER`
  - `newgrp docker` to initialize the new changes
  - restart Docker if necessary

```bash
pnpm supabase:start      # local Supabase must be running
pnpm db:migrate          # tables, if this is a fresh database
pnpm db:seed --sample    # optional: sample initiatives and the Resource library
pnpm db:seed:test        # the six test accounts and their initiatives
pnpm dev
```

- Run `pnpm db:seed:test` again any time. It adds anything missing and puts the six passwords back to `password123`.
- Run `pnpm db:seed:test --reset` between testing rounds. It puts the four test initiatives and the test notifications back to their starting state. It does not undo names or contributions testers added to other initiatives, or changes made in admin Settings.
- The script refuses to run unless the database and Supabase are on localhost.
- The Operator's Resource library task needs the sample data from `pnpm db:seed --sample`.

## The accounts

| Archetype     | Name           | Email              | Role                          |
| ------------- | -------------- | ------------------ | ----------------------------- |
| The Neighbour | Noor Haddad    | noor@example.com   | Project Supporter             |
| The Starter   | Elias Moreau   | elias@example.com  | Organizer                     |
| The Operator  | Tomás Ferreira | tomas@example.com  | Organizer                     |
| The Steward   | Harper Quinn   | harper@example.com | SCIS Site Admin               |
| The Commuter  | Zoe Armitage   | zoe@example.com    | Project Supporter, on a phone |
| The Newcomer  | Amara Osei     | amara@example.com  | Project Supporter             |

Initiatives that come with them:

| Initiative                 | Owner | State                                                                     |
| -------------------------- | ----- | ------------------------------------------------------------------------- |
| View Royal Gear Library    | Elias | Early Interest, 48 of 50 names                                            |
| Gorge Makerspace           | Tomás | Active and Operating, 4 contributions totalling $1,165, one update posted |
| Fairfield Sewing Library   | Tomás | Proposal waiting for admin review                                         |
| Hillside Bike Repair Stand | Elias | Proposal waiting for admin review                                         |

## What is different in local testing

- Emails do not go out. Read them in Mailpit at http://127.0.0.1:54324.
- Offers (volunteer, donation, champion) show as Pending on the dashboard of the person who made them. There is no screen yet where an organizer reviews them. If you notice that, report it as a finding.

## The six archetypes

For each task, write down what you did, what you expected, what actually happened, and a severity (blocker, annoying or cosmetic).

### 1A. The Neighbour: Noor Haddad (Project Supporter)

You are a resident who wants to help something good happen nearby, in under five minutes, probably on your phone.

1. Before logging in, browse **Initiatives** as a stranger would. Use the map and the list, and try the type and stage filters. Open the View Royal Gear Library. Is it clear what it is and what stage it is at?
2. Add your name to support it. Did the form ask for anything that felt unnecessary?
3. Contribute to the Gorge Makerspace. Change the amount, switch to monthly, and submit.
4. Use "Other ways to help" on an initiative page to offer to volunteer or donate a tool.
5. Log in as Noor and open your dashboard. Can you find what you have backed, your contributions and receipts, your offers and any saved initiatives? (Save one first.)

Judge: could your least technical relative do steps 1 to 3 without help?

#### 1B. The Commuter: Zoe Armitage (Project Supporter, on a phone)

You use the site on your phone, usually one-handed on a bus.

Set up: use a real phone, or Chrome DevTools device mode (Ctrl+Shift+M) at about 375 by 812. For a real phone, the developer runs `pnpm dev -H 0.0.0.0` and you open `http://<their computer's address>:3000` on the same Wi-Fi. If the page loads but nothing responds, say so and switch to device mode.

1. Before logging in, browse **Initiatives** as a stranger would. Use the map and the list, and try the type and stage filters. Open the View Royal Gear Library. Is it clear what it is and what stage it is at?
2. Log in as Zoe on the phone. Did the right keyboards appear for email and postal code?
3. Add your name to support it. Did the form ask for anything that felt unnecessary?
4. Use "Other ways to help" on an initiative page to offer to volunteer or donate a tool.
5. Rotate to landscape. Then throttle the network to Slow 4G in DevTools and reload **Initiatives**. Is it still usable?
6. Log in as Zoe and open your dashboard. Can you find what you have backed, your contributions and receipts, your offers and any saved initiatives? (Save one first.)

Judge: could you do all of this one-handed, on a bus, with a patchy connection? What feels right for mobile? What could be improved?

#### 1C. The Newcomer: Amara Osei (Project Supporter)

You have just heard about SCIS from a friend and know nothing about it. You are not in a hurry, and you read everything.

1. Open the home page. Within 30 seconds, can you say what SCIS does and what you can do here?
2. Read **How It Works** and **About**. Are the four stages clear? Did any word or phrase need explaining?
3. From the **Explore** menu, open **Events** and **Membership**. Is it clear what is on offer and what to do next?
4. Open **Contact**, read the FAQ, and send a message with the form. Did the page confirm that it was sent?
5. Log in as Amara and open your **Profile** page (`/profile`). Change your name or postal code, save, and check the change stuck.
6. Browse **Initiatives** as a newcomer would. Use the map and the list, and try the type and stage filters. Open the View Royal Gear Library. Is it clear what it is and what stage it is at?
7. Add your name to support it. Did the form ask for anything that felt unnecessary?
8. Contribute to the Gorge Makerspace. Change the amount, switch to monthly, and submit.
9. Use "Other ways to help" on an initiative page to offer to volunteer or donate a tool.
10. Log in as Amara and open your dashboard. Can you find what you have backed, your contributions and receipts, your offers and any saved initiatives? (Save one first.)

Judge: after five minutes, could you explain SCIS to a friend, and would you know what to do first? Could you also explain the backing process to a friend?

### 2. The Starter: Elias Moreau (Organizer, new initiative)

You started the View Royal Gear Library. You are two names short of asking to advance, and the supporter count is your proof to venues and partners.

1. Log in as Elias. From your dashboard and the Organizer area, can you immediately tell how your initiative is doing and what has to happen next?
2. Post an update to your supporters on the initiative's manage page.
3. You also have the Hillside Bike Repair Stand waiting for review. Is it clear what "pending" means and when you will hear back?
4. When the library reaches 50 names (a Neighbour or Commuter tester adds two), request stage advancement. Was it obvious when and how?
5. Open **Start**, log in if asked, and propose a second initiative as if you had a brand-new idea.

Judge: at any point, were you unsure what the stages mean or what SCIS review involves?

### 3. The Operator: Tomás Ferreira (Organizer, existing organization)

You run the open Gorge Makerspace. You are busy, and the platform should give you reach and relief, not another chore.

1. Log in as Tomás and open the Gorge Makerspace manage page. Does the status tell you what you need?
2. Review the contributions and export them as CSV. Could you use these numbers for a board meeting?
3. Post an update, then open your public page in a private window as a visitor would. Does it represent your organization well?
4. Open the **Resources** library and search and filter for something that would help you run your space. Was the filtering useful?
5. You also proposed the Fairfield Sewing Library. Can you tell where it stands?

Judge: does this feel like a weekly check-in or a daily obligation?

### 4. The Steward: Harper Quinn (SCIS Site Admin)

You are SCIS staff with limited hours. You need trustworthy queues and no surprises.

1. Log in as Harper and open **Admin**. The overview tiles for proposals, advancement requests and live initiatives link to the matching sections. Do the numbers match what you find?
2. Under **Initiatives**, review the two proposals. Approve one and reject the other. Confirm the approved one appears in Browse at Early Interest, and that its owner sees a notification.
3. When an advancement request arrives (coordinate with a Starter tester), verify it and decide. Did you have enough information on screen to decide fairly?
4. Under **Resources**, add a resource, then confirm it shows up on the public Resources page.
5. In **Settings**, change a stage threshold. Check that the Start page, initiative pages and the organizer's progress reflect it.
6. Look at **Users**, **Contributions** and **Requests**. Is anything confusing or missing?

Judge: could you clear these queues in ten minutes with confidence?

Afterwards run `pnpm db:seed:test --reset` to start again.

## Reporting back

For each task: what you did, what you expected, what actually happened, and a severity (blocker, annoying or cosmetic). Finish with the one change that would most improve the platform for your archetype.
