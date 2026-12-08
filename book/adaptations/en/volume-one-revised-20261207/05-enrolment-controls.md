# Can I Still Check the Time After Pressing Enrol?

Take the route we just drew and try it on two existing pages. Say you find “Weekend Photography” on the course list. You’re free on Saturday, depending on the time. There’s one button under the name. It says “Enrol”. You think about it for a moment, then press it. Up come the details. Ten in the morning. You take out your phone to check the calendar. When you look back, there’s another “Enrol” under the time.

Can you press this one for a look too?

We’re still using the fictional course site. Suppose you’re signed in, you haven’t enrolled on this course and there’s just one Saturday session. Pressing the button on the list opened the details. Pressing the one in front of you will send an enrolment request. The first button was happy to let you look around. The second looks exactly the same and makes up its mind rather faster.

## One button. Who chooses what it does?

Open the code for the two pages and you might find that the developers used the very same button component. A component is a piece of an interface that’s ready to use elsewhere. This one looks after where the label goes and what the button looks like when you press it. Whoever puts it on a page supplies the label and decides what happens next.

The person building the list thought this was where students began to enrol, on the way to looking at the course. The person building the details thought students had seen the time and were ready to decide. Both wrote “Enrol”. Both tried their own page and saw it do what they intended. It was the person using both pages who had to guess on the second one. The first action opens an address, so it can be a link. The second submits a choice, so it can be a form’s submit button. They can share a style. HTML gives each a role of its own. A link with an `href` opens an address. A `<button type="submit">` in a form starts a submission. With native controls a screen reader can distinguish the two. The enrolment flow still gets to decide which reply is enough to say “You’re enrolled”. [WHATWG HTML on links](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-a-element) · [WHATWG HTML on form buttons](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element)

Try it on two sheets of paper. On the first, write “Weekend Photography” and “View course”. Leave the other sheet face down. If someone asks what the link will do, you can probably tell them they can look at the course and leave whenever they like. Turn over the second sheet. It says “Weekend Photography, Saturday at 10 am” and “Confirm enrolment”. If you haven’t finished checking your calendar, you might let that button wait a moment.

Now check those guesses against what we’ve agreed the page will do. “View course” opens the details for this course. You could sit there for half an hour and send no enrolment request. Press “Confirm enrolment” once and the page sends one request for this session. You’ve made your decision. While the request is out, the page can tell you it’s waiting. Once the service confirms your name is on that session’s list, the page can say you’re enrolled. Lin can use the reference left on the page to check the session in My Enrolments. If the reply never comes, the page can tell him the result still needs checking. It can’t send another confirmation on his behalf.

## Two tickets with the same name

Give Lin a slightly more complicated Saturday. Another teacher is running a course called “Weekend Photography” too. The two cards can have exactly the same `title`. Open the details and one is at the beach in the morning. The other is in a classroom in the afternoon. How should the page remember which one Lin chose? A tempting shortcut is to save “first card” when he clicks, then take the first course from the list when the details open. Swap the two cards on paper and pass “first card” to the details. Now you’re in the afternoon class. Write down the ID of the card Lin actually clicked. Swap the cards again and the details still open the morning course. The API sent the same two records. What changed was how we remembered his choice.

That’s why the identifier turns up before the sessions. The first search response has just two fields. The page shows “Weekend Photography” from `title` so people can recognise it, and uses the `id` of `c-17` to find it again. The start time, available sessions and places left aren’t in that result. Take the selected card’s course ID with you. The details can use it to load that course and its available sessions. If the service says the course has been withdrawn, let Lin go back and choose again. Taking the first course that happens to be left would fill the gap on the screen. It would fill in a decision Lin never made as well.

Now move the morning session to the afternoon at short notice. The details said ten when Lin opened them. His calendar has no room at two. The session ID can stay the same. When he submits, also send the start time he saw, or the version that identifies that schedule. When the service handles the enrolment, it checks the schedule he confirmed. On paper, call the ten o’clock schedule revision 12 and the two o’clock schedule revision 13. Both slips still have the same session ID. Lin sends back revision 12. When the service sees 13 during enrolment, it shows him the new time and leaves the chair alone. If two suits him after all, he can confirm that time for himself. A snapshot on yesterday’s page can’t say whether there’s still a chair free. Keep “You chose this session” and “The service has put you on this session’s list” separate in the design. The button has no reason to know more than the classroom does.

The two courses can open the right details every time and still give a reader too little to choose from. There are two reasonable ways forward. If the list is there for quick searches, keep both results and let Lin use the details to tell them apart. If the school wants people to choose right there on the list, ask whoever supplies the course information for a field such as the teacher or location. Whoever writes the card shouldn’t have to find a plausible teacher for every course called “Weekend Photography”.

## Check the two actions together

Put both entry points in the design notes for enrolment and name someone who looks after that part of the flow. Both follow the same agreement. Before pressing anything, a student can tell whether they’re going to look or sending a request. People reusing the button also need to know what the list can promise with a course ID and title. It can take someone to the correct details. If a future list can load reliable session information, give students a chance to see which session they’re choosing before they get “Confirm enrolment”.

Start the check with an account that hasn’t enrolled. Open the beach course from the list, read the time and go back. Check enrolments the usual way. The list is unchanged. If you can watch the network, this trip should have sent only read requests. Open the same course again and have Lin check the session before confirming. This time there should be one enrolment request for his choice. The network record can show the application was sent. Wait for the actual outcome, then check in My Enrolments that it’s the beach session. If the page only says the request was received, keep checking. Two teams pressing their own button in isolation would miss the path Lin actually took. Leave Table 6-1 with both entry points for whoever looks after the flow. They can walk it again next time somebody wants to save a step on the list.

| What Lin is doing | What to check outside the button |
| --- | --- |
| Looking up the time from the list, then going back | The details are for the same course and the roll hasn’t changed |
| The same session moves from revision 12 to 13 | The old confirmation no longer goes through. Show the new time and leave the seat free |
| Confirming the schedule he sees | Find the corresponding request. Once there’s evidence it saved, check the session in My Enrolments |

*Table 6-1. Walk each entry, then change one session time and see what happens.*

A few lines of text across the two pages now make it clear when Lin is making a decision. The corners of the button stayed just as round the whole time. The sample goes to the second school, where someone points to the colour behind “Confirm enrolment” and asks a different question.

[Back to The School Wants One Fewer Click](./p2-one-less-click.md)
