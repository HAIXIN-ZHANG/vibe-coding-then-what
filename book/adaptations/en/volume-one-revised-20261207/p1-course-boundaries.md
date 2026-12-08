# Does One More Handout Mean More Servers?

The weekend class hasn’t started yet. Ms Wang sends over a handout so the students who’ve enrolled can read it ahead of time. You draw three boxes on a sheet of paper. Course details, enrolment, handout. Your friend looks over and asks whether that means paying for three more machines. You look back at the paper. The bill hadn’t crossed your mind while you were drawing.

We’re back on the same fictional course site. Let Lin go first. He can use the public course description to decide whether to enrol. Once he’s signed in, he can check his own record to see whether he got a place. To give him the handout, the application needs to know which school and course he enrolled in. All three pages open on the same tablet. What they show him comes from different places.

## Three pens in different colours

The course description changes about once a week. You could generate static HTML when the school publishes the course. There’s no need to make those paragraphs afresh for Lin. When he opens My Enrolments, though, the service has to recognise him and look up his current records. Put those records into the same public page and the next person through the door may learn a little more than they came for.

Courses, enrolments and handouts can each have a code module, all packaged and released as one application. Arranging the code around the work it does while deploying it together is often called a modular monolith. The enrolment module keeps track of who has a place in which session. The handout module can ask it whether there’s an enrolment that lets it hand over the original. A student at the same school who hasn’t enrolled can see the course description. The original handout stays out of reach. Next time Ms Wang uploads something, whoever looks after the handouts can use the enrolment rules already in place. The modules still ship together, so a change to the handout code is a good reason to walk through enrolment once more.

Find three pens in different colours. Use one to follow Lin’s screen and see when each page is made. Use another to draw the line between enrolments and handouts. Which code knows who gets that chair? With the third, follow the work itself. Which steps have to finish before the reply goes out, and which can go to another process? Once you can follow all three lines, it’s worth asking how many machines they need.

## Let the teacher close her laptop

Start with the two-page handout. The browser can read the file Ms Wang has just picked and draw two thumbnails. She can tell straight away whether she chose the right one. So far the preview lives on her machine. Close the browser and sign in from another computer, and those two pages are nowhere to be found in the course area. The file hasn’t reached the application yet. A button labelled “Preview” has done its job. Show the same thumbnail and say “The class can read it now” and you’ve made another promise.

For this example, the school decides that students with access can open the original once it’s been checked. The web preview can come later. Save the original and record the school, course and version it belongs to. Have Ms Wang open the current original from another computer. Then ask Lin to open it where he’d normally look for a course handout. Both should be able to turn to page two and recognise the strap buckle the teacher drew. A thumbnail on the upload screen only gets you as far as the teacher.

If a short handout can usually be processed within one request, the application could make both preview pages before it replies. That leaves one less job to keep track of and spares the teacher a return visit to check on it. Now try a handout full of large photos. It’s still being processed when Ms Wang wants to close her laptop. She needs the class to go ahead. She hadn’t planned to sit there keeping the server company. The application can save the original, reliably record a preview job and give her a reference she can look up. A saved file alone gives it no grounds to say the preview has been queued. Once the job is saved durably, the service can send `202 Accepted`. That says it has accepted the work for processing. The preview may still have a way to go. HTTP won’t send another status on the same request when the work finishes. Giving the teacher a number she can look up is another job for this application. [RFC 9110 §15.3.3 on 202 Accepted](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.3)

Once the job is recorded, a background worker can use it to fetch the original. When Ms Wang checks the same job later, the page can tell her whether it’s still running or has failed. She can leave the Upload button alone.

For now the worker can run on the same machine as the site. The upload request can return early. Turning the pages into images will still use that machine’s resources. When both schools start importing at the beginning of term, try the usual enrolment and handout routes separately. If the description page still comes up quickly while enrolment struggles and preview jobs pile up, check whether the work is competing for resources on that machine. If enrolment carries on as usual and only the handouts take longer and longer, measure whether the queue needs more processing capacity. Giving the worker somewhere of its own to run might help. Find out who’s waiting before you change the servers.

The second school can upload a “Lesson One” of its own. The job reference has to lead back to the correct version for that school and course. The worker needs more than a file name to find it. If we later ask a model to draft a three-sentence description, it starts with the original it’s authorised to read. The course team still checks what the draft says, which version it describes and whether it should go out. Adding this step hasn’t given us a fourth place to keep the class list.

## How many pages, exactly?

There’s another field on the form. It asks how many pages to preview. Ms Wang types 3. The page code already declares the value as an integer. The developer who receives it is about to cross the check off the list when they notice what an ordinary form actually sends. This field arrives as a string. Check what actually arrived against the agreement when the service receives it. That’s runtime validation. [WHATWG HTML on constructing form entries](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-entry-list)

For this teaching example, the API accepts whole numbers from 1 to 20 in decimal. The default of 3 applies only when the field is omitted. A blank field needs a message beside the input. “3 pages” has the wrong format. “30” can be read as a number, but it’s outside the range the application has agreed to handle. The value “3” passes, and the worker opens the original to find a grand total of two pages. It returns two. “The original has two pages. Two previews generated” saves Ms Wang a trip back to see if the third is still coming. That was the test file. When School A uploads the official six-page handout, H2, Ms Wang enters 6 and the job records that this version needs a preview of the whole handout. Leave the field out and the API still previews only the first three pages by default.

A type declaration helps you see where your own code expects an integer. At each boundary, check what actually arrived, whether it came from a form or from a job saved by an older version. The twenty-page limit applies to a single preview request. If both schools send a stack of them at once, you still need to see how long the workers take to get through it.

Next time someone says the handout is ready, take the two-page sample through Table 3-1. Change one thing at a time and see who can say what at each stop.

| How far we’ve got | Where to check |
| --- | --- |
| The teacher has selected a file on her computer | Turn both pages on that machine. Sign in on another and the new file won’t be in the course area |
| The original has been checked and published, and the preview job is on record | An authorised student can open the original to page two. The teacher can look up the same job. At this stop in the example it’s still in progress |
| Both preview pages are ready and published | Sign in as the same authorised student, open the preview from the usual place and find the strap buckle on page two |

*Table 3-1. Follow a two-page sample and see what can be checked at each of its three stops.*

Your friend turns the paper face up again. The three boxes are still there. Ms Wang knows how to get the handout to the students who’ve enrolled. Someone from the school office points to the course list. What about the student still at the door, trying to tell which course they want?

[Back to How the Browser Builds a Page](./02-browser-foundations.md)
