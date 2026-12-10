# What Is This Page Connected To?

The course list is on screen. Search works. So does the button. You pick a course, press Enrol, and get a cheerful “You’re enrolled.” You could call it a day.

Then someone closes the page, opens it again, and finds their enrolment has vanished. Another person sees no confirmation, presses twice, and ends up on the list twice. A third has a question. “How come I could open that handout? I don’t have access to the course. All I did was change the address.” All three problems turned up on the same page. Follow the work that starts there and you’ll have a better idea where each one might have gone wrong.

We’ll use a fictional course site. It has a page in the browser, an application service, and a database. The service writes the enrolment records to the database.

## What did someone come here to do?

It’s Friday afternoon. The teacher is about to lock up. She still has to copy down tomorrow’s names so she knows how many chairs to put out in the morning. Picture a friend holding up their phone to show you the lovely new button they’ve made for the school’s enrolment page. Once they’ve shown you how it works, there’s a question you might ask. “Where will the teacher find my name tomorrow?” Now here she is with a sheet of paper, waiting for a name to copy.

At home, Lin finds tomorrow’s course. He’d like to put his phone away and tell his family he’ll be out in the morning. Let’s give him a good run first. He presses Enrol and the page gives him a reference, R17. He closes the browser. Next morning he signs in, opens My Enrolments, and finds R17 with the name of the course beside it. The enrolment passes this test when Lin comes back and finds it again. If R17 lived in the little message beside the button, the program would now have a fairly ordinary problem. Last night’s witness has gone home.

Have the teacher sign in with her own account and open the class list. There’s Lin. The service can use the same record to show Lin his own enrolment and give the teacher the list she’s allowed to see. Each gets enough to do what they came for. A student who hasn’t enrolled can still recognise the course by its name. If she can see R17 on her own page as well, we have some more checking to do. One successful trip with Lin’s account would never tell us whether the program handed out his confirmation to everyone.

For this weekend, each course has just one session. Saying which course you’ve enrolled in is enough to say where you’re going. Students can enrol in courses they’re eligible for, each can hold at most one active enrolment per course, and they can look it up again. Give the same course two sessions and the record will have to say which one. There’s no payment or waiting list in this example. The teacher has her list and Lin knows whether to leave the house tomorrow. That will do for now.

## Draw just enough to follow the request

There are a few course cards on Lin’s phone. He can pick a course and enrol from here. To see where the teacher’s list comes from, we’ll need to look a little further than the screen. Figure 1-1 follows the page, the application service, and the database.

![Three boxes from top to bottom show the page in the browser, the application service, and the database. Downwards, the page sends an HTTP request and the service checks permissions and enrolment rules before operating on the database. The database stores and retrieves enrolments. Results travel upwards, from the database to the service and then back to the page, which shows the feedback.](./figures/browser-service-database-en.svg)

*Figure 1-1. A request goes from the page to the service. The service applies permissions and enrolment rules, talks to the database, and sends the result back.*

When Lin searches, the browser sends an HTTP request. The service looks for courses and sends back what it finds. Pressing Enrol sends a different request. The service checks who’s asking and whether they can enrol before deciding whether to write a record. Next morning, My Enrolments sends another request, this time to read the records Lin is allowed to see. On his side these things happen hours apart. On the service side, each action arrives as a separate request. What each can read or change depends on what it came to do. If Lin uses a different computer in the morning, that browser has neither last night’s page nor its success message. The service can still retrieve R17 if it recognises him after sign-in and finds the right course. To be able to close the page and come back later, we need both a place to save the record and an authorised way to read it again.

In the diagram, the arrows pointing down carry the HTTP request and the database operation. The arrows pointing up bring back the results, first from the database to the service and then from the service to the page. One ordinary application can organise all three boxes. A full-stack framework can handle the front end and the server, and the code can all live in one repository. When Lin closes his browser page, the service still has to answer the teacher. Putting the files beside each other doesn’t make the running code stop together. A site can also generate HTML on the server or fetch some content from a cache. The diagram follows these three requests after the page is already open. We can leave the rest of the site off the paper.

## Boundaries · who gets to decide?

When the teacher opens her list, the service needs to know who she is and which course she’s allowed to manage. Lin has signed in too. His own enrolment is all he needs to see. The student page might leave the class-list link off altogether. If a request for the list reaches the service, it still has to ask whether this person can see it. The same applies to a handout. Showing a course title and handing over a file take separate decisions. The browser knows what to draw. The permission check that actually controls access belongs on a trusted side of the boundary, such as the server.

Suppose the student who hasn’t enrolled hears about R17 from Lin. She still can’t look up his record. R17 helps the teacher find a particular line on her list. Permission to see that line doesn’t travel with the number. Lin might never receive R17 and still be able to ask, “Which course have I enrolled in?” The service can start with his identity. Knowing the number doesn’t give you the right to look, and forgetting it doesn’t stop you from checking.

The Enrol button has a useful job of its own. After Lin presses it, the browser can grey it out so his finger knows the press registered. The tab next door hasn’t seen him press anything. It can send its own request. To enforce the one-active-enrolment rule, the two requests have to be treated as attempts by the same person to enrol in the same course. A database constraint can protect that rule if the team has made “same person”, “same course” and “active” precise enough to check. A button that asks you to wait and a database that prevents a second record give you two different assurances.

Now there’s somewhere to start with each of those opening problems. If the record vanishes when you come back, follow the write and the later lookup. If there are two active enrolments, look at how the service writes and which rules the database enforces. If the wrong account can open the handout, find the part that actually hands over the file. That’ll get you further than deciding whose side of the code to blame.

## State · what do we know so far?

Let’s do Friday’s enrolment again. Lin presses Enrol and the service saves R17. While the success response is on its way back, his phone loses its connection. The spinner eventually stops. He has no reference number. Look at the teacher’s list at the same moment and his name is already there. Can Lin tell from his phone that he missed out?

Figure 1-2 follows that moment on both sides. The service is one step ahead of what the page can confirm.

![The browser is on the left, the application service and database on the right. The browser submits the enrolment and waits. The service receives the request, passes the checks and saves R17. It sends a success response, which is lost on the way. The wait ends with the browser still unable to confirm the result, while R17 is already on the class list.](./figures/enrolment-response-lost-en.svg)

*Figure 1-2. The success reply is lost on the way back. R17 is on the teacher’s list, and the browser still shows an unconfirmed result.*

Start at “Record saved” on the right. Follow “Success reply lost in transit” across to “No reply received” on the left. There you are on the list, and nobody’s told you. Table 1-1 puts the three kinds of evidence next to each other.

| State | What are we asking in this example? | How to check |
| --- | --- | --- |
| Page input | Which course has Lin selected? | The selection the page is holding |
| Request progress | Is the browser still waiting? Did it get a reply? | What the browser observed for this request |
| Enrolment record | Does Lin currently have an active enrolment for this course? | The record the service retrieves after checking permissions |

*Table 1-1. The page’s selection, the progress of the request, and the enrolment record each have their own way to be checked.*

Lin can choose a course and still change his mind. He presses the button and the browser starts waiting. Once the service has saved the record, the browser has a chance of receiving confirmation. On a good day those moments are so close together that they can look like one. The lost connection pulls them apart. Set a variable on the page to `true` and you can turn it green on the spot. The teacher’s sheet of paper will depend on what the service has actually recorded.

The page could say, “We can’t confirm your enrolment yet. Once you’re back online, check My Enrolments.” Lin understands that and knows where to go. A plain “Something went wrong” might send him back to the button. What happens if he submits again depends on how the service handles a repeated request. A button that’s no longer grey can take another press. The class list is where to check whether Lin has a place.

## Timing · when can we say it’s done?

As the teacher copies down the names, a new line appears. The service has to check eligibility and apply the enrolment rules, then save the active record, before it has grounds to give her that line. Suppose the page tells Lin he can go to bed as soon as he presses the button and tries to save later. The teacher can still leave with one person missing from her list. On this path, the application confirms enrolment after the save succeeds.

Change just one thing on the teacher’s side. She usually opens the list and copies the names. Now the school adds an export, and the file takes time to generate. She can be told the request has been accepted and come back for the download. That wait is for a file. Lin already has an active enrolment. The teacher can see that someone has taken the job on, and still has nothing she can take into the classroom.

HTTP `202 Accepted` says a request has been accepted for processing and the work is still to be completed. Whether it succeeds is a later question. The service can point the teacher to a place to check progress. If generation fails, that’s where she can find out whether to try again or use the original list page. Give “Request accepted” and “Ready to download” their own moments. The status code describes the current response. The teacher needs somewhere to look when the download is ready.

Even with the download in hand, there’s one more thing she can check. If the program collected the names before R17 was saved, Lin won’t be in the file. She can read the time the list was taken and check the live page for later enrolments. When the file was finished and when those names were gathered can be two different times. Put both where she can see them before she starts setting out chairs.

Follow these two jobs and the arrows begin to take an order. Enrolment waits for the record to be saved. The teacher can close the page while the export runs in the background, then come back for the file. She’s spared the wait in front of an open window. Someone still has to make the file, and she needs a place to look if they can’t.

## Dependencies · who feels it when something stops?

On Saturday morning, Lin has already found R17. Suppose the school has added a reminder email and his inbox is empty. Is the chair still his? That depends on what the school counts as a completed enrolment. In this weekend class the teacher goes by the active enrolment on her list. The email can arrive late or be sent again. Even if Lin gets three copies, he still only needs one chair.

Now let the database write go wrong. If the service knows the write failed, it can say this attempt didn’t go through. If it loses the connection while waiting for the database and can’t tell how far the write got, the result is still unconfirmed. A silent mail service leaves a list you can check. A silent database during the write leaves the record itself to be checked. Make both display “Enrolment failed” and Lin has very little to go on when it’s time to leave home.

The school could choose to hold a seat and have the student confirm it through a link in an email. The teacher would then need to see which names have active enrolments, which are waiting for confirmation, and how long to hold those seats. The email has taken on a new job in the enrolment rules. That’s a good reason to walk through what Lin and the teacher can see all over again.

## Which design fits this Saturday?

If she teaches one class a week, the teacher can open her list and copy it. A late export won’t stop her doing that. Suppose next term the school opens booking for everyone at the same time. The same diagram now has to answer some new questions. How many simultaneous requests can the service take? Who gets the last chair? Can someone who’s had the page open for ages tell what they’re waiting for?

“We made enrolment faster” is worth taking apart. The time between Lin pressing the button and seeing a result is the latency of one operation. How many enrolments the system can complete over the first stretch of opening time is throughput. Reliability includes keeping the promises we already made when things get busy, such as giving the last chair to just one person. To make sense of those results, record how much work was coming in and which step you measured. A quick response on a quiet afternoon tells you very little about where the line will form on opening day.

For our example, one application service and one database are enough to follow Lin’s request through to the list. When the circumstances change, find the step that’s holding things up before deciding what to add. Say the teacher’s list takes a long time to open. Is she waiting for the first names to arrive? Or has the browser received the list and is still drawing it? The first question takes you towards the service and its query timings. The second takes you back to the page. If the last-seat race left two active records in the database, a quicker list just lets the teacher see a wrong number sooner. And if you move the export to the background, work out who can check its progress and who picks up a failed job. It’s easy to draw another box. On Friday night someone needs to know where to look when it breaks.

## Give each diagram a question to answer

Go back to Lin and the second press. His first enrolment, R17, is on the list. Its response was lost, so he tries again. This time the service sees an active enrolment and refuses to add another. If the page turns “We didn’t add another record” into “You aren’t enrolled”, it has got the answer wrong. Before sending the request, the page has one set of facts. After a refusal it has more, and may still have to find out whether Lin already has a place. Figure 1-3 shows what the page can do next.

![The page goes from before submission to awaiting the result. Three branches follow. An active enrolment is confirmed, so the page says the student is enrolled. This request is rejected, so the page explains why. The enrolment is still unknown, so the page shows “Unconfirmed” and offers a way to check.](./figures/enrolment-page-states-en.svg)

*Figure 1-3. The page explains why this request was rejected. If the student’s current enrolment is unclear, it offers a way to check.*

If an authorised reply confirms that Lin has active enrolment R17, the page can show him that record. If all it knows is that the new submission was refused, it can look for an existing enrolment. If the lookup still can’t establish his status, the page keeps it unconfirmed. All the information going back to Lin is about his own enrolment. Telling him he’s on the list doesn’t mean handing him the whole list.

Put the three diagrams next to each other. The first helps you find where an enrolment is saved. The second shows where the response disappears. The third gives you something to ask whoever is writing the page. What does a student see after a refusal? What do they see if the lookup yields no answer? Move to a different diagram and the boxes and arrows can mean something different. Start with the question each picture is there to answer.

## Take the diagram with you when you ask AI

Ask AI to add course enrolment and it may get a page running very quickly. Then give it the slightly less entertaining part of the brief. The teacher needs the list before she locks up, and Lin needs to find his enrolment again the next day. That takes the checks beyond the page. Here’s a brief you can copy into the task.

```text
Goal: Let users enrol in courses they are eligible for and check the result after leaving the page.

Existing rules:
- The application service decides eligibility. The page guides the user.
- A user can hold at most one active enrolment per course.
- Show “You’re enrolled” only after confirming the business outcome.
- If a repeated submission is refused, distinguish this attempt from the current enrolment status.
- If the result cannot be confirmed, give the user a way to check it.

Before implementation, inspect the existing code for course permissions, enrolment records and request error handling.
If a required capability is missing, identify the gap before agreeing on the scope of the change.

Check four cases separately: success, ineligible user, another submission after an active enrolment already exists, and an unconfirmed result.
```

*Code 1-1. A brief you can copy when asking AI to implement enrolment.*

Start with the case the new code is most likely to get right. Press once, wait for confirmation, close the page, sign in again and find the new record. Use a test account that isn’t eligible and check that the service refuses the same course. For duplicates, submit from two windows as the same test student, then count the active records. If the entire change is a button that greys out, half the promise about duplicates is still waiting for someone to keep it. Follow that promise into the service and you’ll know which file to open.

Leave one more condition for the test. The service has confirmed the save and the browser never gets that response. See whether the page calls an unknown result a failure, and use a separate lookup to check that the record is there. There’s an easy way to test the wrong thing. Turn off the network before sending and the browser gets no reply, but the service may never have received the request. To exercise the path in figure 1-2, establish from the service side that the record has been saved and keep that particular success response from reaching the browser. The two situations can look the same on a phone. They tell you different things.

## What happens when you close the page?

Lin closes the browser again. The next morning he can still sign in and look up the course under his own account. If he finds active enrolment R17, the page can say he’s enrolled. If the lookup fails, he’s still waiting for confirmation. The easiest case to misread is the third one. The lookup succeeds and finds no record at that moment.

Move the lookup a little earlier. The original submission is still being processed. The lookup returns first and finds nothing. A moment later the enrolment is saved. Both operations can use the same database and still give this result if the read happens before the write. The empty result describes what the lookup found at that moment. The earlier submission still needs a result we can confirm. When there’s a submission in doubt, keep the way to check it open. With no outstanding submission, an ordinary successful lookup can tell Lin that he currently has no active enrolment.

By the end of the story the teacher has a list and Lin has an enrolment he can find again. It’s a little further from the button to the list than that one line on the page lets on. Leave the diagrams on the table for a moment and go back to [the page in the browser](./02-browser-foundations.md). The title is already there. You can type in the box. How come the course list sometimes stays put when you press Search?

## Sources and further reading

- Where should an application check that someone is allowed in? The [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#verify-that-authorization-checks-are-performed-in-the-right-location) addresses where authorisation checks belong.
- What can the page promise when it receives `202 Accepted`? [RFC 9110, section 15.3.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3) describes acceptance, completion, and checking status later.

[Back to Before We Start](./00-before-we-start.md)
