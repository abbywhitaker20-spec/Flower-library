# Flower Library: Roadmap

Each milestone ends with something you can open in a browser (double-click `index.html`) and test.

## Milestone 1: Add a flower and see its card
The smallest version that works.

- [x] A page with a text box for the flower name and an "Add" button
- [x] Name is required: blank names are not accepted
- [x] Each added flower appears as a card on the page
- [x] Cards use a simple card style (border, spacing, shadow)

**Test it:** Open the page, add "Rose" and "Lavender", and see two cards. Try adding a blank name and confirm nothing happens. Refreshing the page clears everything (saving comes later).

## Milestone 2: Full flower details
- [x] The form has all the other fields: scientific name, language meanings, medicinal purposes, folk/lore meanings, color, where it can be found
- [x] Only the name is required; every other field is optional
- [x] Each card shows the fields that were filled in and leaves out the empty ones

**Test it:** Add one flower with every field filled in and one with only a name. Confirm the first card shows everything and the second card shows just the name.

## Milestone 3: Entries stay saved
- [x] Flowers are saved in the browser as you add them
- [x] Saved flowers reappear as cards when the page is reopened

**Test it:** Add three flowers, close the browser tab, reopen the page, and confirm all three cards are still there.

## Milestone 4: Search and filter
- [x] A search box above the cards
- [x] Typing a word shows only the cards that match in the name or any other field
- [x] Matching ignores capital letters ("Love" finds "love")
- [x] Clearing the box shows all cards again
- [x] A friendly message appears when nothing matches

**Test it:** With several flowers saved, type "love" and confirm only flowers with that word in any field remain. Type a word that matches nothing and confirm the message appears. Clear the box and confirm every card returns.

## Milestone 5: Edit a flower
- [x] Each flower gets a unique ID behind the scenes (flowers you saved earlier get one automatically, so nothing is lost)
- [x] Each card has an Edit button
- [x] Clicking Edit fills the form at the top with that flower's details and scrolls the page up to it
- [x] The form's button changes to "Save changes" and a Cancel button appears
- [x] Saving updates that flower's card, and the change is still there after a refresh
- [x] The name is still required when saving changes
- [x] Cancel puts the form back to adding a new flower without changing anything

**Test it:** Add a flower, scroll down the page, and click Edit on its card. Confirm the page scrolls up and the form shows its details. Change the color, click Save changes, and confirm the card updates. Refresh and confirm the change stayed. Click Edit again and Cancel, and confirm nothing changed. Edit a flower, clear its name, and confirm it won't save.

## Milestone 6: Delete with confirmation in the card
- [x] Each card has a Delete button
- [x] Clicking Delete turns that card into "Delete this flower?" with **Yes, delete** and **Cancel** buttons
- [x] Yes, delete removes the flower, and it stays gone after a refresh
- [x] Cancel returns the card to normal
- [x] Only one card asks for confirmation at a time
- [x] Deleting the flower you are currently editing resets the form
- [x] The search box still filters the cards after a delete

**Test it:** Click Delete on a card and confirm it asks first. Click Cancel and confirm the card returns to normal. Click Delete on one card, then Delete on a different card, and confirm only the second is asking. Confirm a delete, refresh, and check it's gone. Start editing a flower, delete that same flower, and confirm the form goes back to adding a new one.

## Later
Visual polish (details still to be planned), photos, tag picking, and filter by color (see `plan.md`).
