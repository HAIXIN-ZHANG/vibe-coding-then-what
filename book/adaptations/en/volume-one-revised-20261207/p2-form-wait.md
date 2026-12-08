# I’ve Fixed My Email Address. Does That Last Press Still Count?

Saturday’s class starts at ten. You use the keyboard to make your way to the enrolment form. You finish typing your email address, press Tab to move focus to “Confirm enrolment”, then press Enter. A little patch of red lights up at the top of the old page. Focus stays on the button. You know something hasn’t worked. You have no idea where it’s hiding.

Try this fictional form without relying on that patch of red. You can take it round once on the keyboard yourself. The email field needs a label the screen reader can read, associated with the field. When the example text disappears as you type, the name stays. Put the correction in words. You can attach it to the field using `aria-describedby`. If custom validation has actually found an error, mark the field with `aria-invalid="true"`. Now a screen reader has an explanation to give when the student comes back to the field. Clear the error state when the student fixes it. Keep the label. [W3C WAI on associating descriptions](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA1) · [W3C WAI on marking fields after a validation error](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21)

If several fields have a problem, you can list the errors at the top and let each one take the student to its field. After validation fails, move focus to the summary or to the first field that needs work. Pick one route that’s easy to follow. Spare the person at the bottom of the page a vague “There’s a problem” followed by a trip back to the start of the queue.

## Walk through a correction and a retry

Change the form and have Lin take the same route. He has typed the first part of his email address and the @. The domain is missing. He tabs to “Confirm enrolment” and presses Enter. The form sends no write request and returns focus to the email field. The half-finished address is still there, with “Please complete the address after @” beside it. He fills in the missing part and presses Tab to move focus back to “Confirm enrolment”. Then he presses Enter. This time his first enrolment request goes out. The page has checked the input, and the service still has to check the format, his identity, the available places and his permission. That’s where the current evidence lives. Once he has corrected the email address, the message beside it can go. Use the existing status region nearby to show submission progress. If focus is still in that area, let Lin find “Submitting” there. Keep him in the area while the button is unavailable.

The email address has been fixed and the request has gone out. The reply never comes. There’s nothing to gain from putting the error under Email again. Last time there was something Lin could correct. He can check every letter of the address this time and still learn nothing new about the class list. Change the status to “We can’t confirm your enrolment yet” and give him “Check this enrolment” in the same part of the form. Keep the email address and the Saturday session so he can tell which request he’s checking. If you replace the control that held focus, make sure he can get to the lookup from that part of the form. If he has already moved on to the course description, leave him there. Show “You’re enrolled” when the lookup finds the same saved, active enrolment, then let him check it in My Enrolments. If the lookup gets no reply either, leave the result unconfirmed. A retry makes sense when the service can confirm the previous attempt had no effect, or when it supports a safe retry of the same operation. Greying out a button can prevent an extra press on this page. It has no say over another window.

There are three things worth watching on that trip. Where is focus now? Is the input still there? What can the next action actually do? In a static mock-up the button can look quite tidy in all three states.

## Leave Lin’s form where it is

Take another sheet. The email address is right first time. The school gives a definite reply that this attempt didn’t go through. There was a place when Lin filled in the form. By the time he sent it, someone had taken the last one. He filled everything in rather neatly, and the page clears the form and asks him to start again. Will another copy of the same address get a chair into the room?

Keep the information he got right. Near the chosen session, say “Saturday morning is full” and give him a way to choose another session if one is available. Sunday afternoon is a new decision. Show it to Lin and let him confirm it. The confirmation he gave for Saturday tells you nothing about his Sunday. If there aren’t any other sessions, give him a way to finish here. A permanently disabled Next button is often just a way to save the bad news for another screen.

Suppose the service says “Enrolment saved”. If the page leaves Lin at the submit button at the bottom of the form, he might think it didn’t work until he scrolls up and catches sight of a patch of green. Put the result and the session he can look up near the place where he submitted. Give him a link to My Enrolments. He’ll know when it’s safe to close the page. If he lands on a separate confirmation page, the next place his keyboard takes him needs to be on that page. The button that held focus has gone.

Put the same student in each of the four situations in Table 9-1. Read what the page actually says, then see where the keyboard takes you and what’s still in the form. It’s a great deal to ask of one button labelled Retry. Walk through the missing domain and the missing reply again. The first Enter sends no enrolment request. After the correction, the second sends one. If no reply comes back, the next press should send a lookup. The enrolment request count stays at one. Both presses of Tab moved focus. Neither pressed Confirm for Lin.

| What we know about this attempt | Next step with the keyboard | What stays on the page |
| --- | --- | --- |
| The email address is incomplete, so nothing has been sent | Return to the email field to complete it | Original input and the specific error |
| The attempt definitely failed. Saturday is full. | Choose another session or finish | Entered details, original session and the message that it’s full |
| The request went out and its outcome is unknown | Check the operation from the same area | Entered details, chosen session and unconfirmed status |
| The enrolment is confirmed saved | View My Enrolments | Confirmed result and its session |

*Table 9-1. What you know about this attempt tells you where to go next.*

## The answer that took its time

Waiting can give you another kind of mix-up. Search for “photography”, then change it to “woodwork”. The woodwork results arrive first. Photography comes back later. If each reply replaces the list as it arrives, your field will say woodwork and your cards will be about photography. Lay those slips down in the order they arrived. The last one to arrive simply took longer.

Give each search a sequence number when you send it and keep track of the one the page is waiting for now. Say photography was 11 and woodwork was 12. When 12 comes back, show woodwork. When 11 comes in, leave the current list alone. If you also cache results, check that 11 won’t replace a newer result for the same query. Comparing the search words can be misleading too. Search for photography, woodwork and photography again, and the first photography response may already be out of date. You can leave the old list up while the new search runs. Label it so the reader knows which search it answers. A failed query can leave the screen blank. That tells you very little about whether the courses exist.

Lin sends a classmate the woodwork link and goes Back to photography. The woodwork results are already back and can be kept for later. Right now he wants the course in his address bar. He opens another window to compare the two. If he enrols on the left, will the one on the right know?

[Back to Both Switches Are On. Which One Does the Button Listen To?](./p2-component-state.md)
